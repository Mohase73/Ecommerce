exports.name = '@(Orders)';
exports.icon = 'ti ti-receipt';
exports.position = 3;

const STATUSES = ['new', 'confirmed', 'shipped', 'delivered', 'cancelled'];

// Public checkout: prices, stock and shipping are always recomputed on the server
NEWACTION('Orders|create', {
	input: '*name:String, *phone:Phone, email:Email, *city:String, *address:String, note:String, coupon:String, channel:{web|whatsapp}, *items:[productid:String, variantid:String, qty:Number]',
	route: 'API /api/',
	action: async function($, model) {

		if (!model.items.length || model.items.length > 50) {
			$.invalid('Votre panier est vide');
			return;
		}

		var settings = await FUNC.settings();
		var lines = [];
		var subtotal = 0;

		for (var row of model.items) {
			var qty = Math.max(1, Math.min(99, row.qty || 1));
			var product = await DATA.read('view_product').id(row.productid).where('ispublished', true).promise($);
			if (!product) {
				$.invalid('Un produit de votre panier n’est plus disponible');
				return;
			}

			var variant = null;
			if (product.countvariants) {
				variant = row.variantid ? await DATA.read('tbl_variant').id(row.variantid).where('productid', product.id).promise($) : null;
				if (!variant) {
					$.invalid('Choisissez une taille / couleur pour « ' + product.name + ' »');
					return;
				}
			}

			var stock = variant ? variant.stock : product.stock;
			if (stock < qty) {
				$.invalid('Stock insuffisant pour « ' + product.name + (variant ? ' (' + FUNC.variant_label(variant) + ')' : '') + ' »');
				return;
			}

			// view_product already carries the active promotion; variant overrides get the same percent
			var price = variant && variant.price != null ? FUNC.promo_price(variant.price, product.promopercent) : +product.price;
			subtotal += price * qty;
			lines.push({ productid: product.id, variantid: variant ? variant.id : null, name: product.name, variant: variant ? FUNC.variant_label(variant) : null, image: product.image, price: price, qty: qty, total: price * qty });
		}

		var discount = 0;
		var coupon = null;
		var freeshipping = false;
		if (model.coupon) {
			var check = await FUNC.coupon(model.coupon, subtotal);
			if (check.error) {
				$.invalid(check.error);
				return;
			}
			coupon = check.coupon;
			discount = check.discount;
			freeshipping = check.freeshipping;
		}

		var phone = model.phone.replace(/\s/g, '');
		var customer = await DATA.read('tbl_customer').where('phone', phone).promise($);
		if (customer) {
			await DATA.modify('tbl_customer', { name: model.name, email: model.email || customer.email, city: model.city, address: model.address, dtupdated: NOW }).id(customer.id).promise($);
		} else {
			customer = { id: UID(), name: model.name, phone: phone, email: model.email || null, city: model.city, address: model.address };
			await DATA.insert('tbl_customer', customer).promise($);
		}

		var seq = await DATA.query("SELECT nextval('seq_order') AS n;").promise($);
		var shipping = freeshipping ? 0 : FUNC.shipping(settings, subtotal);
		var order = {
			id: UID(),
			number: 'DS-' + seq[0].n,
			customerid: customer.id,
			name: model.name,
			phone: phone,
			email: model.email || null,
			city: model.city,
			address: model.address,
			note: (model.note || '').max(1000),
			channel: model.channel || 'web',
			status: 'new',
			countitems: lines.length,
			subtotal: subtotal,
			shipping: shipping,
			coupon: coupon ? coupon.code : null,
			discount: discount,
			total: subtotal - discount + shipping,
			ip: $.ip
		};

		await DATA.insert('tbl_order', order).promise($);
		for (var line of lines) {
			line.id = UID();
			line.orderid = order.id;
			await DATA.insert('tbl_order_item', line).promise($);
		}

		if (coupon)
			await DATA.query('UPDATE tbl_coupon SET countused=countused+1, totaldiscount=totaldiscount+$1 WHERE id=$2;', [discount, coupon.id]).promise($);

		await FUNC.restock(order.id, -1);
		await FUNC.refresh_customer(customer.id);

		$.success({ number: order.number, total: order.total, subtotal: subtotal, shipping: shipping, discount: discount, coupon: order.coupon, items: lines });
	}
});

NEWACTION('Orders|list', {
	input: 'status:String, search:String, customerid:String, limit:Number',
	route: '+API /api/',
	action: async function($, model) {
		var builder = DATA.find('view_order');
		if (model.status && STATUSES.includes(model.status))
			builder.where('status', model.status);
		if (model.customerid)
			builder.where('customerid', model.customerid);
		if (model.search)
			builder.query('(number ILIKE {0} OR name ILIKE {0} OR phone ILIKE {0})'.format(PG_ESCAPE('%' + model.search.replace(/%/g, '') + '%')));
		builder.sort('dtcreated', true).take(Math.min(model.limit || 300, 500));
		var items = await builder.promise($);
		var counts = await DATA.query('SELECT status, COUNT(1)::int AS count FROM tbl_order GROUP BY status;').promise($);
		$.callback({ items: items.map(FUNC.order), counts: counts });
	}
});

NEWACTION('Orders|read', {
	input: '*id:String',
	route: '+API /api/',
	action: async function($, model) {
		var item = await DATA.read('tbl_order').id(model.id).error(404).promise($);
		item.items = await DATA.find('tbl_order_item').where('orderid', item.id).promise($);
		item.items.forEach(function(n) {
			n.price = +n.price;
			n.total = +n.total;
		});
		item.customer = item.customerid ? await DATA.read('tbl_customer').id(item.customerid).promise($) : null;
		$.callback(FUNC.order(item));
	}
});

NEWACTION('Orders|status', {
	input: '*id:String, *status:{new|confirmed|shipped|delivered|cancelled}',
	route: '+API /api/',
	action: async function($, model) {
		var order = await DATA.read('tbl_order').id(model.id).error(404).promise($);
		if (order.status === model.status) {
			$.success();
			return;
		}

		// cancelling gives the stock back, reopening takes it again
		if (model.status === 'cancelled')
			await FUNC.restock(order.id, 1);
		else if (order.status === 'cancelled')
			if (coupon)
			await DATA.query('UPDATE tbl_coupon SET countused=countused+1, totaldiscount=totaldiscount+$1 WHERE id=$2;', [discount, coupon.id]).promise($);

		await FUNC.restock(order.id, -1);

		var data = { status: model.status, dtupdated: NOW };
		if (model.status === 'delivered')
			data.ispaid = true;

		await DATA.modify('tbl_order', data).id(order.id).promise($);
		await FUNC.refresh_customer(order.customerid);
		$.success();
	}
});

NEWACTION('Orders|paid', {
	input: '*id:String, ispaid:Boolean',
	route: '+API /api/',
	action: async function($, model) {
		await DATA.modify('tbl_order', { ispaid: model.ispaid, dtupdated: NOW }).id(model.id).error(404).promise($);
		$.success();
	}
});
