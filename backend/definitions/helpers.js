FUNC.slugify = function(value) {
	return (value || '').toString().slug();
};

// numeric columns come back as strings from PG; normalize them for the client
FUNC.product = function(item) {
	if (!item)
		return item;
	item.price = +item.price || 0;
	item.oldprice = item.oldprice == null ? null : +item.oldprice;
	item.rating = +item.rating || 0;
	if (item.baseprice !== undefined) {
		item.baseprice = +item.baseprice || 0;
		item.baseoldprice = item.baseoldprice == null ? null : +item.baseoldprice;
	}
	item.sizes = item.sizes || [];
	item.colors = item.colors || [];
	return item;
};

FUNC.variant = function(item) {
	item.price = item.price == null ? null : +item.price;
	return item;
};

FUNC.order = function(item) {
	if (!item)
		return item;
	item.subtotal = +item.subtotal || 0;
	item.shipping = +item.shipping || 0;
	item.discount = +item.discount || 0;
	item.total = +item.total || 0;
	return item;
};

FUNC.variant_label = function(variant) {
	return [variant.size, variant.color].filter(Boolean).join(' / ');
};

// Store settings: key/value rows cached on MAIN
MAIN.settings = null;

FUNC.settings = async function() {
	if (MAIN.settings)
		return MAIN.settings;
	var rows = await DATA.find('tbl_setting').promise();
	var obj = {};
	for (var row of rows)
		obj[row.id] = row.value;
	MAIN.settings = obj;
	return obj;
};

FUNC.public_settings = function(s) {
	var keys = ['storename', 'tagline', 'announcement', 'whatsapp', 'phone', 'email', 'address', 'hours', 'freeshipping', 'shippingfee', 'herotitle', 'herosubtitle', 'heroimage', 'herocta'];
	var obj = {};
	for (var key of keys)
		obj[key] = s[key] || '';
	obj.freeshipping = +obj.freeshipping || 0;
	obj.shippingfee = +obj.shippingfee || 0;
	// Contenu du site public modifié dans Admin → Site public (seulement les changements ; défauts côté front)
	try { obj.site = s.site ? JSON.parse(s.site) : {}; } catch (e) { obj.site = {}; }
	return obj;
};

FUNC.shipping = function(settings, subtotal) {
	var free = +settings.freeshipping || 0;
	if (!subtotal || (free && subtotal >= free))
		return 0;
	return +settings.shippingfee || 0;
};

// Recomputes customer aggregates from their orders
FUNC.refresh_customer = async function(customerid) {
	if (!customerid)
		return;
	await DATA.query("UPDATE tbl_customer c SET countorders=s.n, totalspent=s.t, dtlastorder=s.d, dtupdated=timezone('utc', now()) FROM (SELECT COUNT(1) n, COALESCE(SUM(CASE WHEN status<>'cancelled' THEN total ELSE 0 END), 0) t, MAX(dtcreated) d FROM tbl_order WHERE customerid=$1) s WHERE c.id=$1;", [customerid]).promise();
};

// Adds (or removes with sign=-1) the stock of every order line
FUNC.restock = async function(orderid, sign) {
	var items = await DATA.find('tbl_order_item').where('orderid', orderid).promise();
	for (var item of items) {
		if (item.variantid)
			await DATA.query('UPDATE tbl_variant SET stock=GREATEST(0, stock+$1) WHERE id=$2;', [sign * item.qty, item.variantid]).promise();
		else if (item.productid)
			await DATA.query('UPDATE tbl_product SET stock=GREATEST(0, stock+$1) WHERE id=$2;', [sign * item.qty, item.productid]).promise();
		if (item.productid)
			await DATA.query('UPDATE tbl_product SET countsold=GREATEST(0, countsold-$1) WHERE id=$2;', [sign * item.qty, item.productid]).promise();
	}
};

// Price after an automatic promotion (rounded to 100 FCFA, same rule as view_product)
FUNC.promo_price = function(price, percent) {
	price = +price || 0;
	return percent ? Math.round(price * (100 - percent) / 10000) * 100 : price;
};

// "2026-12-03T10:00:00.000Z" -> "2026-12-03 10:00:00" (UTC, for timestamp columns)
FUNC.utc = function(value) {
	if (!value)
		return null;
	var d = value instanceof Date ? value : new Date(value);
	return isNaN(d.getTime()) ? null : d.toISOString().replace('T', ' ').substring(0, 19);
};

// Validates a promo code against a cart subtotal. Returns { coupon, discount, freeshipping } or { error }
FUNC.coupon = async function(code, subtotal) {
	code = (code || '').trim().toUpperCase();
	if (!code)
		return { error: 'Saisissez un code' };
	var coupon = await DATA.read('tbl_coupon').where('code', code).promise();
	var now = new Date();
	if (!coupon || !coupon.isactive)
		return { error: 'Ce code n’existe pas ou n’est plus actif' };
	if (coupon.dtstart && coupon.dtstart > now)
		return { error: 'Ce code n’est pas encore valable' };
	if (coupon.dtend && coupon.dtend < now)
		return { error: 'Ce code a expiré' };
	if (coupon.maxuses && coupon.countused >= coupon.maxuses)
		return { error: 'Ce code a atteint sa limite d’utilisation' };
	var min = +coupon.minamount || 0;
	if (min && subtotal < min)
		return { error: 'Code valable dès ' + Math.round(min).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' FCFA d’achat' };
	var value = +coupon.value || 0;
	var discount = 0;
	if (coupon.type === 'percent')
		discount = Math.round(subtotal * Math.min(100, value) / 100);
	else if (coupon.type === 'fixed')
		discount = Math.min(subtotal, value);
	return { coupon: coupon, discount: discount, freeshipping: coupon.type === 'shipping' };
};
