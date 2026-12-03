exports.name = '@(Admin)';
exports.icon = 'ti ti-lock';
exports.position = 5;

NEWACTION('Admin|login', {
	input: '*email:Email, *password:String',
	route: 'API /api/',
	action: function($, model) {
		if (model.email.toLowerCase().trim() !== CONF.admin_email || model.password.sha256(CONF.salt) !== CONF.admin_password) {
			$.invalid('Identifiants invalides');
			return;
		}
		$.success({ token: FUNC.create_admin_token($), email: CONF.admin_email });
	}
});

NEWACTION('Admin|me', {
	route: '+API /api/',
	action: async function($) {
		var counts = await DATA.query("SELECT (SELECT COUNT(1)::int FROM tbl_order WHERE status='new') AS neworders, (SELECT COUNT(1)::int FROM tbl_message WHERE isread=FALSE) AS unread;").promise($);
		$.callback({ email: $.user.email, neworders: counts[0].neworders, unread: counts[0].unread });
	}
});

NEWACTION('Admin|dashboard', {
	input: 'days:Number',
	route: '+API /api/',
	action: async function($, model) {

		var days = [7, 30, 90].includes(model.days) ? model.days : 30;

		var kpi = await DATA.query(`SELECT
			COALESCE(SUM(total) FILTER (WHERE dtcreated>=NOW() - $1::interval), 0)::float AS revenue,
			COALESCE(SUM(total) FILTER (WHERE dtcreated<NOW() - $1::interval AND dtcreated>=NOW() - $2::interval), 0)::float AS revenueprev,
			COUNT(1) FILTER (WHERE dtcreated>=NOW() - $1::interval)::int AS orders,
			COUNT(1) FILTER (WHERE dtcreated<NOW() - $1::interval AND dtcreated>=NOW() - $2::interval)::int AS ordersprev
			FROM tbl_order WHERE status<>'cancelled';`, [days + ' days', (days * 2) + ' days']).promise($);

		var cust = await DATA.query(`SELECT
			COUNT(1) FILTER (WHERE dtcreated>=NOW() - $1::interval)::int AS customers,
			COUNT(1) FILTER (WHERE dtcreated<NOW() - $1::interval AND dtcreated>=NOW() - $2::interval)::int AS customersprev,
			COUNT(1)::int AS customerstotal
			FROM tbl_customer;`, [days + ' days', (days * 2) + ' days']).promise($);

		var series = await DATA.query(`SELECT to_char(d, 'YYYY-MM-DD') AS date,
			COALESCE((SELECT SUM(total) FROM tbl_order o WHERE o.status<>'cancelled' AND o.dtcreated::date=d::date), 0)::float AS revenue,
			COALESCE((SELECT COUNT(1) FROM tbl_order o WHERE o.status<>'cancelled' AND o.dtcreated::date=d::date), 0)::int AS orders
			FROM generate_series((NOW() - ($1 - 1) * INTERVAL '1 day')::date, NOW()::date, INTERVAL '1 day') d;`, [days]).promise($);

		var statuses = await DATA.query('SELECT status, COUNT(1)::int AS count FROM tbl_order WHERE dtcreated>=NOW() - $1::interval GROUP BY status;', [days + ' days']).promise($);

		var top = await DATA.query(`SELECT i.productid AS id, MAX(i.name) AS name, MAX(i.image) AS image, SUM(i.qty)::int AS qty, SUM(i.total)::float AS revenue
			FROM tbl_order_item i JOIN tbl_order o ON o.id=i.orderid
			WHERE o.status<>'cancelled' AND o.dtcreated>=NOW() - $1::interval
			GROUP BY i.productid ORDER BY revenue DESC LIMIT 5;`, [days + ' days']).promise($);

		var lowstock = await DATA.query(`SELECT * FROM (
			SELECT p.id, p.name, p.image, NULL AS variant, p.stock FROM tbl_product p WHERE p.isremoved=FALSE AND NOT EXISTS (SELECT 1 FROM tbl_variant v WHERE v.productid=p.id)
			UNION ALL
			SELECT p.id, p.name, p.image, CONCAT_WS(' / ', v.size, v.color) AS variant, v.stock FROM tbl_variant v JOIN tbl_product p ON p.id=v.productid WHERE p.isremoved=FALSE
			) s WHERE stock<=3 ORDER BY stock, name LIMIT 8;`).promise($);

		var countlow = await DATA.query(`SELECT COUNT(1)::int AS n FROM (
			SELECT p.stock FROM tbl_product p WHERE p.isremoved=FALSE AND NOT EXISTS (SELECT 1 FROM tbl_variant v WHERE v.productid=p.id)
			UNION ALL SELECT v.stock FROM tbl_variant v JOIN tbl_product p ON p.id=v.productid WHERE p.isremoved=FALSE) s WHERE stock<=3;`).promise($);

		var recent = await DATA.find('view_order').sort('dtcreated', true).take(6).promise($);

		var k = kpi[0];
		$.callback({
			days: days,
			revenue: k.revenue,
			revenueprev: k.revenueprev,
			orders: k.orders,
			ordersprev: k.ordersprev,
			basket: k.orders ? k.revenue / k.orders : 0,
			basketprev: k.ordersprev ? k.revenueprev / k.ordersprev : 0,
			customers: cust[0].customers,
			customersprev: cust[0].customersprev,
			customerstotal: cust[0].customerstotal,
			series: series,
			statuses: statuses,
			top: top,
			lowstock: lowstock,
			countlow: countlow[0].n,
			recent: recent.map(FUNC.order)
		});
	}
});

NEWACTION('Products|list', {
	route: '+API /api/',
	action: async function($) {
		var items = await DATA.find('view_product').sort('dtcreated', true).promise($);
		$.callback(items.map(FUNC.product));
	}
});

NEWACTION('Products|read', {
	input: '*id:String',
	route: '+API /api/',
	action: async function($, model) {
		var item = await DATA.read('tbl_product').id(model.id).where('isremoved', false).error(404).promise($);
		item.variants = (await DATA.find('tbl_variant').where('productid', item.id).sort('sortindex', false).promise($)).map(FUNC.variant);
		$.callback(FUNC.product(item));
	}
});

NEWACTION('Products|save', {
	input: 'id:String, *categoryid:String, *name:String, slug:String, brand:String, sku:String, summary:String, description:String, *image:String, gallery:[String], badge:String, *price:Number, oldprice:Number, rating:Number, countreviews:Number, stock:Number, isfeatured:Boolean, ispublished:Boolean, variants:[id:String, size:String, color:String, colorhex:String, sku:String, price:Number, stock:Number]',
	route: '+API /api/',
	action: async function($, model) {

		var id = model.id;
		var variants = model.variants || [];
		delete model.variants;
		delete model.id;

		model.slug = FUNC.slugify(model.slug || model.name);
		model.oldprice = model.oldprice || null;
		model.gallery = (model.gallery || []).filter(Boolean);
		if (!model.gallery.length)
			model.gallery = [model.image];
		model.rating = Math.max(0, Math.min(5, model.rating || 0));
		model.badge = model.badge || null;

		var dup = await DATA.read('tbl_product').where('slug', model.slug).where('isremoved', false).promise($);
		if (dup && dup.id !== id) {
			$.invalid('Ce slug est déjà utilisé par un autre produit');
			return;
		}

		if (id) {
			model.dtupdated = NOW;
			await DATA.modify('tbl_product', model).id(id).where('isremoved', false).error(404).promise($);
		} else {
			id = UID();
			model.id = id;
			await DATA.insert('tbl_product', model).promise($);
		}

		// variants: keep ids that still exist, insert new ones, drop the others
		var current = await DATA.find('tbl_variant').where('productid', id).fields('id').promise($);
		var keep = [];
		for (var i = 0; i < variants.length; i++) {
			var v = variants[i];
			if (!v.size && !v.color)
				continue;
			var row = { size: v.size || null, color: v.color || null, colorhex: v.colorhex || null, sku: v.sku || null, price: v.price || null, stock: Math.max(0, v.stock || 0), sortindex: i };
			if (v.id && current.find(n => n.id === v.id)) {
				await DATA.modify('tbl_variant', row).id(v.id).promise($);
				keep.push(v.id);
			} else {
				row.id = UID();
				row.productid = id;
				await DATA.insert('tbl_variant', row).promise($);
				keep.push(row.id);
			}
		}
		for (var c of current) {
			if (!keep.includes(c.id))
				await DATA.remove('tbl_variant').id(c.id).promise($);
		}

		$.success(id);
	}
});

NEWACTION('Products|stock', {
	input: '*id:String, variantid:String, *stock:Number',
	route: '+API /api/',
	action: async function($, model) {
		if (model.variantid)
			await DATA.modify('tbl_variant', { stock: Math.max(0, model.stock) }).id(model.variantid).where('productid', model.id).error(404).promise($);
		else
			await DATA.modify('tbl_product', { stock: Math.max(0, model.stock), dtupdated: NOW }).id(model.id).error(404).promise($);
		$.success();
	}
});

// Inline edit from the product list (base price, crossed price, stock when there are no variants)
NEWACTION('Products|quick', {
	input: '*id:String, price:Number, oldprice:Number, stock:Number',
	route: '+API /api/',
	action: async function($, model) {
		var item = await DATA.read('view_product').id(model.id).error(404).promise($);
		var data = { dtupdated: NOW };
		if (model.price != null) {
			if (model.price <= 0) {
				$.invalid('Le prix doit être supérieur à 0');
				return;
			}
			data.price = model.price;
		}
		if (model.oldprice !== undefined)
			data.oldprice = model.oldprice || null;
		if (model.stock != null && !item.countvariants)
			data.stock = Math.max(0, model.stock);
		await DATA.modify('tbl_product', data).id(model.id).promise($);
		var fresh = await DATA.read('view_product').id(model.id).promise($);
		$.callback(FUNC.product(fresh));
	}
});

// Bulk actions on several products at once
NEWACTION('Products|bulk', {
	input: '*ids:[String], *action:{publish|unpublish|feature|unfeature|category|discount|restore|badge|remove}, value:String',
	route: '+API /api/',
	action: async function($, model) {
		var ids = model.ids.slice(0, 500);
		if (!ids.length) {
			$.invalid('Aucun produit sélectionné');
			return;
		}
		var list = ids.map(PG_ESCAPE).join(',');
		var where = ' WHERE id IN (' + list + ') AND isremoved=FALSE;';
		var sql;
		switch (model.action) {
			case 'publish':
			case 'unpublish':
				sql = 'UPDATE tbl_product SET ispublished=' + (model.action === 'publish') + ", dtupdated=timezone('utc', now())" + where;
				break;
			case 'feature':
			case 'unfeature':
				sql = 'UPDATE tbl_product SET isfeatured=' + (model.action === 'feature') + ", dtupdated=timezone('utc', now())" + where;
				break;
			case 'category':
				var cat = await DATA.read('cl_category').id(model.value || '').where('isremoved', false).promise($);
				if (!cat) {
					$.invalid('Choisissez une catégorie');
					return;
				}
				sql = 'UPDATE tbl_product SET categoryid=' + PG_ESCAPE(cat.id) + ", dtupdated=timezone('utc', now())" + where;
				break;
			case 'discount':
				// permanent markdown: keeps the current price as crossed price
				var percent = +model.value || 0;
				if (percent < 1 || percent > 90) {
					$.invalid('La remise doit être comprise entre 1 et 90 %');
					return;
				}
				sql = 'UPDATE tbl_product SET oldprice=GREATEST(COALESCE(oldprice, 0), price), price=GREATEST(100, ROUND(price*' + (100 - percent) + "/10000)*100), dtupdated=timezone('utc', now())" + where;
				break;
			case 'restore':
				sql = "UPDATE tbl_product SET price=oldprice, oldprice=NULL, dtupdated=timezone('utc', now())" + where.replace(';', ' AND oldprice IS NOT NULL AND oldprice>0;');
				break;
			case 'badge':
				sql = 'UPDATE tbl_product SET badge=' + (model.value ? PG_ESCAPE(model.value.max(30)) : 'NULL') + ", dtupdated=timezone('utc', now())" + where;
				break;
			case 'remove':
				sql = "UPDATE tbl_product SET isremoved=TRUE, slug=id || '-removed', dtupdated=timezone('utc', now())" + where;
				break;
		}
		await DATA.query(sql).promise($);
		$.success(ids.length);
	}
});

NEWACTION('Products|toggle', {
	input: '*id:String, *field:{ispublished|isfeatured}, value:Boolean',
	route: '+API /api/',
	action: async function($, model) {
		var data = { dtupdated: NOW };
		data[model.field] = model.value;
		await DATA.modify('tbl_product', data).id(model.id).error(404).promise($);
		$.success();
	}
});

NEWACTION('Products|remove', {
	input: '*id:String',
	route: '+API /api/',
	action: async function($, model) {
		await DATA.modify('tbl_product', { isremoved: true, slug: model.id + '-removed', dtupdated: NOW }).id(model.id).error(404).promise($);
		$.success();
	}
});

NEWACTION('Categories|list', {
	route: '+API /api/',
	action: async function($) {
		$.callback(await DATA.query('SELECT a.*, (SELECT COUNT(1)::int FROM tbl_product b WHERE b.categoryid=a.id AND b.isremoved=FALSE) AS countproducts FROM cl_category a WHERE a.isremoved=FALSE ORDER BY a.sortindex, a.name;').promise($));
	}
});

NEWACTION('Categories|save', {
	input: 'id:String, *name:String, slug:String, icon:String, image:String, description:String, sortindex:Number',
	route: '+API /api/',
	action: async function($, model) {
		var id = model.id;
		model.slug = FUNC.slugify(model.slug || model.name);
		delete model.id;

		var dup = await DATA.read('cl_category').where('slug', model.slug).where('isremoved', false).promise($);
		if (dup && dup.id !== id) {
			$.invalid('Ce slug est déjà utilisé par une autre catégorie');
			return;
		}

		if (id) {
			model.dtupdated = NOW;
			await DATA.modify('cl_category', model).id(id).error(404).promise($);
		} else {
			id = model.id = UID();
			await DATA.insert('cl_category', model).promise($);
		}
		$.success(id);
	}
});

NEWACTION('Categories|remove', {
	input: '*id:String',
	route: '+API /api/',
	action: async function($, model) {
		await DATA.modify('cl_category', { isremoved: true, slug: model.id + '-removed', dtupdated: NOW }).id(model.id).error(404).promise($);
		$.success();
	}
});

NEWACTION('Messages|list', {
	route: '+API /api/',
	action: async function($) {
		$.callback(await DATA.find('tbl_message').sort('dtcreated', true).take(500).promise($));
	}
});

NEWACTION('Messages|read', {
	input: '*id:String',
	route: '+API /api/',
	action: async function($, model) {
		await DATA.modify('tbl_message', { isread: true }).id(model.id).error(404).promise($);
		$.success();
	}
});

NEWACTION('Messages|remove', {
	input: '*id:String',
	route: '+API /api/',
	action: async function($, model) {
		await DATA.remove('tbl_message').id(model.id).error(404).promise($);
		$.success();
	}
});

NEWACTION('Subscribers|list', {
	route: '+API /api/',
	action: async function($) {
		$.callback(await DATA.find('tbl_subscriber').sort('dtcreated', true).promise($));
	}
});

NEWACTION('Subscribers|remove', {
	input: '*id:String',
	route: '+API /api/',
	action: async function($, model) {
		await DATA.remove('tbl_subscriber').id(model.id).error(404).promise($);
		$.success();
	}
});
