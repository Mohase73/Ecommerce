exports.name = '@(Catalog)';
exports.icon = 'ti ti-shopping-cart';
exports.position = 1;

NEWACTION('Catalog|categories', {
	route: 'API /api/',
	action: async function($) {
		var items = await DATA.query('SELECT a.id, a.name, a.slug, a.icon, a.image, a.description, a.sortindex, (SELECT COUNT(1)::int FROM tbl_product b WHERE b.categoryid=a.id AND b.isremoved=FALSE AND b.ispublished=TRUE) AS countproducts FROM cl_category a WHERE a.isremoved=FALSE ORDER BY a.sortindex, a.name;').promise($);
		$.callback(items);
	}
});

NEWACTION('Catalog|products', {
	input: 'search:String, category:String, brand:String, size:String, color:String, sort:{popular|new|price_asc|price_desc|rating}, minprice:Number, maxprice:Number, featured:Boolean, sale:Boolean, promo:String, ids:[String], limit:Number',
	route: 'API /api/',
	action: async function($, model) {

		var builder = DATA.find('view_product').where('ispublished', true);

		if (model.search)
			builder.search('name', model.search);

		if (model.category)
			builder.where('categoryslug', model.category);

		if (model.brand)
			builder.where('brand', model.brand);

		if (model.size)
			builder.query('$1=ANY(sizes)'.replace('$1', PG_ESCAPE(model.size)));

		if (model.color)
			builder.query('$1=ANY(colors)'.replace('$1', PG_ESCAPE(model.color)));

		if (model.minprice)
			builder.where('price', '>=', model.minprice);

		if (model.maxprice)
			builder.where('price', '<=', model.maxprice);

		if (model.featured)
			builder.where('isfeatured', true);

		if (model.sale)
			builder.query('oldprice>price');

		if (model.promo)
			builder.where('promoid', model.promo);

		if (model.ids && model.ids.length)
			builder.in('id', model.ids.slice(0, 50));

		switch (model.sort) {
			case 'price_asc':
				builder.sort('price', false);
				break;
			case 'price_desc':
				builder.sort('price', true);
				break;
			case 'new':
				builder.sort('dtcreated', true);
				break;
			case 'rating':
				builder.sort('rating', true);
				break;
			default:
				builder.sort('countreviews', true);
				break;
		}

		builder.take(Math.min(model.limit || 200, 200));

		var items = await builder.promise($);
		$.callback(items.map(FUNC.product));
	}
});

NEWACTION('Catalog|facets', {
	input: 'category:String',
	route: 'API /api/',
	action: async function($, model) {
		var where = 'p.isremoved=FALSE AND p.ispublished=TRUE';
		if (model.category)
			where += ' AND p.categoryid IN (SELECT id FROM cl_category WHERE slug=' + PG_ESCAPE(model.category) + ')';
		var sizes = await DATA.query('SELECT DISTINCT v.size FROM tbl_variant v JOIN tbl_product p ON p.id=v.productid WHERE ' + where + ' AND v.size IS NOT NULL;').promise($);
		var colors = await DATA.query('SELECT v.color, MIN(v.colorhex) AS hex FROM tbl_variant v JOIN tbl_product p ON p.id=v.productid WHERE ' + where + ' AND v.color IS NOT NULL GROUP BY v.color ORDER BY v.color;').promise($);
		var order = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
		var rank = function(size) {
			var index = order.indexOf(size);
			if (index !== -1)
				return index;
			var num = parseFloat(size) || 0;
			if (/mois/.test(size))
				return 100 + num / 12;
			if (/ans/.test(size))
				return 100 + num;
			return 1000 + num;
		};
		var list = sizes.map(n => n.size).sort((a, b) => rank(a) - rank(b) || a.localeCompare(b));
		$.callback({ sizes: list, colors: colors });
	}
});

NEWACTION('Catalog|product', {
	input: '*slug:String',
	route: 'API /api/',
	action: async function($, model) {
		var item = await DATA.read('view_product').where('slug', model.slug).where('ispublished', true).error(404).promise($);
		var variants = await DATA.find('tbl_variant').where('productid', item.id).sort('sortindex', false).promise($);
		var related = await DATA.find('view_product').where('categoryid', item.categoryid).where('id', '<>', item.id).where('ispublished', true).sort('countreviews', true).take(4).promise($);
		FUNC.product(item);
		item.variants = variants.map(FUNC.variant);
		if (item.promopercent) {
			item.variants.forEach(function(v) {
				if (v.price != null)
					v.price = FUNC.promo_price(v.price, item.promopercent);
			});
		}
		item.related = related.map(FUNC.product);
		$.callback(item);
	}
});
