exports.name = '@(Marketing)';
exports.icon = 'ti ti-speakerphone';
exports.position = 6;

const ACTIVE = "isactive=TRUE AND (dtstart IS NULL OR dtstart<=timezone('utc', now())) AND (dtend IS NULL OR dtend>timezone('utc', now()))";

function num(item, keys) {
	for (var key of keys)
		item[key] = item[key] == null ? null : +item[key];
	return item;
}

// ---------- Public ----------

// Everything the storefront needs to render marketing blocks, in one call
NEWACTION('Marketing|public', {
	route: 'API /api/',
	action: async function($) {
		var banners = await DATA.query('SELECT id, kind, title, subtitle, image, cta, url, code, theme, delay FROM tbl_banner WHERE ' + ACTIVE + ' ORDER BY sortindex, dtcreated DESC;').promise($);
		var promos = await DATA.query("SELECT id, name, kind, percent, scope, categoryid, dtend FROM tbl_promotion WHERE isactive=TRUE AND dtstart<=timezone('utc', now()) AND dtend>timezone('utc', now()) ORDER BY kind='flash' DESC, dtend;").promise($);
		var flash = promos.find(n => n.kind === 'flash') || null;
		if (flash) {
			var products = await DATA.find('view_product').where('ispublished', true).where('promoid', flash.id).sort('countsold', true).take(12).promise($);
			flash.products = products.map(FUNC.product);
			if (!flash.products.length)
				flash = null;
		}
		$.callback({
			slides: banners.filter(n => n.kind === 'slide'),
			popup: banners.find(n => n.kind === 'popup') || null,
			flash: flash,
			promotions: promos.map(n => ({ id: n.id, name: n.name, kind: n.kind, percent: n.percent, scope: n.scope, categoryid: n.categoryid, dtend: n.dtend }))
		});
	}
});

NEWACTION('Marketing|click', {
	input: '*id:String',
	route: 'API /api/',
	action: async function($, model) {
		await DATA.query('UPDATE tbl_banner SET countclicks=countclicks+1 WHERE id=$1;', [model.id]).promise($);
		$.success();
	}
});

NEWACTION('Coupons|check', {
	input: '*code:String, *subtotal:Number',
	route: 'API /api/',
	action: async function($, model) {
		var res = await FUNC.coupon(model.code, model.subtotal);
		if (res.error) {
			$.invalid(res.error);
			return;
		}
		$.success({ code: res.coupon.code, type: res.coupon.type, value: +res.coupon.value, discount: res.discount, freeshipping: res.freeshipping, description: res.coupon.description });
	}
});

// ---------- Codes promo ----------

NEWACTION('Coupons|list', {
	route: '+API /api/',
	action: async function($) {
		var items = await DATA.query('SELECT a.*, (SELECT COALESCE(SUM(o.total), 0) FROM tbl_order o WHERE o.coupon=a.code AND o.status<>\'cancelled\') AS revenue FROM tbl_coupon a ORDER BY a.dtcreated DESC;').promise($);
		$.callback(items.map(n => num(n, ['value', 'minamount', 'totaldiscount', 'revenue'])));
	}
});

NEWACTION('Coupons|save', {
	input: 'id:String, *code:String, description:String, *type:{percent|fixed|shipping}, value:Number, minamount:Number, maxuses:Number, dtstart:String, dtend:String, isactive:Boolean',
	route: '+API /api/',
	action: async function($, model) {
		var id = model.id;
		delete model.id;
		model.code = model.code.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '');
		if (model.code.length < 3) {
			$.invalid('Le code doit contenir au moins 3 caractères (lettres, chiffres)');
			return;
		}
		if (model.type === 'percent' && (!model.value || model.value > 100)) {
			$.invalid('Le pourcentage doit être compris entre 1 et 100');
			return;
		}
		if (model.type === 'fixed' && !model.value) {
			$.invalid('Indiquez le montant de la réduction');
			return;
		}
		if (model.type === 'shipping')
			model.value = 0;
		model.dtstart = FUNC.utc(model.dtstart);
		model.dtend = FUNC.utc(model.dtend);
		model.maxuses = Math.max(0, model.maxuses || 0);

		var dup = await DATA.read('tbl_coupon').where('code', model.code).promise($);
		if (dup && dup.id !== id) {
			$.invalid('Ce code existe déjà');
			return;
		}

		if (id) {
			model.dtupdated = NOW;
			await DATA.modify('tbl_coupon', model).id(id).error(404).promise($);
		} else {
			model.id = id = UID();
			await DATA.insert('tbl_coupon', model).promise($);
		}
		$.success(id);
	}
});

NEWACTION('Coupons|toggle', {
	input: '*id:String, isactive:Boolean',
	route: '+API /api/',
	action: async function($, model) {
		await DATA.modify('tbl_coupon', { isactive: model.isactive, dtupdated: NOW }).id(model.id).error(404).promise($);
		$.success();
	}
});

NEWACTION('Coupons|remove', {
	input: '*id:String',
	route: '+API /api/',
	action: async function($, model) {
		await DATA.remove('tbl_coupon').id(model.id).error(404).promise($);
		$.success();
	}
});

// ---------- Promotions (ventes flash & soldes) ----------

NEWACTION('Promotions|list', {
	route: '+API /api/',
	action: async function($) {
		var items = await DATA.query("SELECT a.*, c.name AS categoryname, (SELECT COUNT(1)::int FROM view_product v WHERE v.promoid=a.id) AS countproducts, (a.isactive AND a.dtstart<=timezone('utc', now()) AND a.dtend>timezone('utc', now())) AS islive FROM tbl_promotion a LEFT JOIN cl_category c ON c.id=a.categoryid ORDER BY a.dtend DESC;").promise($);
		$.callback(items);
	}
});

NEWACTION('Promotions|save', {
	input: 'id:String, *name:String, *kind:{flash|sale}, *percent:Number, *scope:{all|category|products}, categoryid:String, productids:[String], *dtstart:String, *dtend:String, isactive:Boolean',
	route: '+API /api/',
	action: async function($, model) {
		var id = model.id;
		delete model.id;
		if (model.percent < 1 || model.percent > 90) {
			$.invalid('La remise doit être comprise entre 1 et 90 %');
			return;
		}
		model.dtstart = FUNC.utc(model.dtstart);
		model.dtend = FUNC.utc(model.dtend);
		if (!model.dtstart || !model.dtend || model.dtend <= model.dtstart) {
			$.invalid('La date de fin doit être après la date de début');
			return;
		}
		if (model.scope === 'category' && !model.categoryid) {
			$.invalid('Choisissez un rayon');
			return;
		}
		if (model.scope === 'products' && !(model.productids || []).length) {
			$.invalid('Choisissez au moins un produit');
			return;
		}
		if (model.scope !== 'category')
			model.categoryid = null;
		model.productids = model.scope === 'products' ? model.productids : null;

		if (id) {
			model.dtupdated = NOW;
			await DATA.modify('tbl_promotion', model).id(id).error(404).promise($);
		} else {
			model.id = id = UID();
			await DATA.insert('tbl_promotion', model).promise($);
		}
		$.success(id);
	}
});

NEWACTION('Promotions|toggle', {
	input: '*id:String, isactive:Boolean',
	route: '+API /api/',
	action: async function($, model) {
		await DATA.modify('tbl_promotion', { isactive: model.isactive, dtupdated: NOW }).id(model.id).error(404).promise($);
		$.success();
	}
});

NEWACTION('Promotions|remove', {
	input: '*id:String',
	route: '+API /api/',
	action: async function($, model) {
		await DATA.remove('tbl_promotion').id(model.id).error(404).promise($);
		$.success();
	}
});

// ---------- Bannières & pop-up ----------

NEWACTION('Banners|list', {
	route: '+API /api/',
	action: async function($) {
		var items = await DATA.query('SELECT a.*, (' + ACTIVE.replace(/(isactive|dtstart|dtend)/g, 'a.$1') + ') AS islive FROM tbl_banner a ORDER BY a.kind DESC, a.sortindex, a.dtcreated DESC;').promise($);
		$.callback(items);
	}
});

NEWACTION('Banners|save', {
	input: 'id:String, *kind:{slide|popup}, *title:String, subtitle:String, image:String, cta:String, url:String, code:String, theme:{light|dark|blue}, delay:Number, sortindex:Number, dtstart:String, dtend:String, isactive:Boolean',
	route: '+API /api/',
	action: async function($, model) {
		var id = model.id;
		delete model.id;
		model.dtstart = FUNC.utc(model.dtstart);
		model.dtend = FUNC.utc(model.dtend);
		model.code = model.code ? model.code.trim().toUpperCase() : null;
		model.delay = Math.max(0, Math.min(120, model.delay || 0));
		if (id) {
			model.dtupdated = NOW;
			await DATA.modify('tbl_banner', model).id(id).error(404).promise($);
		} else {
			model.id = id = UID();
			await DATA.insert('tbl_banner', model).promise($);
		}
		$.success(id);
	}
});

NEWACTION('Banners|toggle', {
	input: '*id:String, isactive:Boolean',
	route: '+API /api/',
	action: async function($, model) {
		await DATA.modify('tbl_banner', { isactive: model.isactive, dtupdated: NOW }).id(model.id).error(404).promise($);
		$.success();
	}
});

NEWACTION('Banners|remove', {
	input: '*id:String',
	route: '+API /api/',
	action: async function($, model) {
		await DATA.remove('tbl_banner').id(model.id).error(404).promise($);
		$.success();
	}
});

// ---------- Campagnes clients ----------

const SEGMENTS = ['all', 'inactive', 'vip', 'new', 'city', 'subscribers'];

async function audience($, channel, segment, filter) {
	filter = filter || {};
	if (segment === 'subscribers') {
		// newsletter subscribers who are not already customers with this e-mail
		var subs = await DATA.query('SELECT s.id, s.email, s.dtcreated FROM tbl_subscriber s ORDER BY s.dtcreated DESC;').promise($);
		return channel === 'email' ? subs.map(n => ({ id: n.id, name: n.email.split('@')[0], email: n.email, phone: null, city: null, totalspent: 0, countorders: 0, dtlastorder: null })) : [];
	}
	var where = ['1=1'];
	var args = [];
	if (segment === 'inactive') {
		args.push(Math.max(1, +filter.days || 30));
		where.push("(dtlastorder IS NULL OR dtlastorder < timezone('utc', now()) - make_interval(days => $" + args.length + "::int))");
	} else if (segment === 'vip') {
		args.push(Math.max(0, +filter.minspent || 100000));
		where.push('totalspent >= $' + args.length);
	} else if (segment === 'new') {
		where.push('countorders <= 1');
	} else if (segment === 'city' && filter.city) {
		args.push(filter.city);
		where.push('city ILIKE $' + args.length);
	}
	if (channel === 'email')
		where.push("email IS NOT NULL AND email<>''");
	var rows = await DATA.query('SELECT id, name, phone, email, city, countorders, totalspent, dtlastorder FROM tbl_customer WHERE ' + where.join(' AND ') + ' ORDER BY totalspent DESC;', args).promise($);
	rows.forEach(n => n.totalspent = +n.totalspent || 0);
	return rows;
}

NEWACTION('Campaigns|audience', {
	input: '*channel:{whatsapp|email}, *segment:String, days:Number, minspent:Number, city:String',
	route: '+API /api/',
	action: async function($, model) {
		if (!SEGMENTS.includes(model.segment)) {
			$.invalid('Segment inconnu');
			return;
		}
		var rows = await audience($, model.channel, model.segment, model);
		var cities = await DATA.query("SELECT city, COUNT(1)::int AS count FROM tbl_customer WHERE city IS NOT NULL AND city<>'' GROUP BY city ORDER BY count DESC;").promise($);
		$.callback({ items: rows, cities: cities });
	}
});

NEWACTION('Campaigns|list', {
	route: '+API /api/',
	action: async function($) {
		var items = await DATA.query('SELECT id, name, channel, segment, filter, message, code, countrecipients, COALESCE(array_length(sent, 1), 0)::int AS countsent, dtcreated FROM tbl_campaign ORDER BY dtcreated DESC;').promise($);
		$.callback(items);
	}
});

NEWACTION('Campaigns|save', {
	input: 'id:String, *name:String, *channel:{whatsapp|email}, *segment:String, days:Number, minspent:Number, city:String, *message:String, code:String',
	route: '+API /api/',
	action: async function($, model) {
		if (!SEGMENTS.includes(model.segment)) {
			$.invalid('Segment inconnu');
			return;
		}
		var filter = { days: model.days || null, minspent: model.minspent || null, city: model.city || null };
		var rows = await audience($, model.channel, model.segment, filter);
		var data = { name: model.name, channel: model.channel, segment: model.segment, filter: JSON.stringify(filter), message: model.message, code: model.code ? model.code.trim().toUpperCase() : null, countrecipients: rows.length };
		var id = model.id;
		if (id) {
			data.dtupdated = NOW;
			await DATA.modify('tbl_campaign', data).id(id).error(404).promise($);
		} else {
			data.id = id = UID();
			await DATA.insert('tbl_campaign', data).promise($);
		}
		$.success(id);
	}
});

NEWACTION('Campaigns|read', {
	input: '*id:String',
	route: '+API /api/',
	action: async function($, model) {
		var item = await DATA.read('tbl_campaign').id(model.id).error(404).promise($);
		var filter = item.filter ? JSON.parse(item.filter) : {};
		item.filter = filter;
		item.recipients = await audience($, item.channel, item.segment, filter);
		item.sent = item.sent || [];
		$.callback(item);
	}
});

NEWACTION('Campaigns|sent', {
	input: '*id:String, *recipientid:String, sent:Boolean',
	route: '+API /api/',
	action: async function($, model) {
		if (model.sent === false)
			await DATA.query('UPDATE tbl_campaign SET sent=array_remove(sent, $1) WHERE id=$2;', [model.recipientid, model.id]).promise($);
		else
			await DATA.query('UPDATE tbl_campaign SET sent=array_append(array_remove(sent, $1), $1) WHERE id=$2;', [model.recipientid, model.id]).promise($);
		$.success();
	}
});

NEWACTION('Campaigns|remove', {
	input: '*id:String',
	route: '+API /api/',
	action: async function($, model) {
		await DATA.remove('tbl_campaign').id(model.id).error(404).promise($);
		$.success();
	}
});

// ---------- Vue d'ensemble ----------

NEWACTION('Marketing|overview', {
	route: '+API /api/',
	action: async function($) {
		var res = await DATA.query("SELECT (SELECT COUNT(1)::int FROM tbl_coupon WHERE " + ACTIVE + ") AS coupons, (SELECT COALESCE(SUM(countused), 0)::int FROM tbl_coupon) AS couponuses, (SELECT COALESCE(SUM(totaldiscount), 0) FROM tbl_coupon) AS coupondiscount, (SELECT COUNT(1)::int FROM tbl_promotion WHERE isactive=TRUE AND dtstart<=timezone('utc', now()) AND dtend>timezone('utc', now())) AS promotions, (SELECT COUNT(1)::int FROM tbl_banner WHERE " + ACTIVE + ") AS banners, (SELECT COALESCE(SUM(countclicks), 0)::int FROM tbl_banner) AS clicks, (SELECT COUNT(1)::int FROM tbl_subscriber) AS subscribers, (SELECT COUNT(1)::int FROM tbl_customer) AS customers;").promise($);
		var item = res[0];
		item.coupondiscount = +item.coupondiscount || 0;
		$.callback(item);
	}
});
