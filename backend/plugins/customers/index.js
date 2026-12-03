exports.name = '@(Customers)';
exports.icon = 'ti ti-users';
exports.position = 4;

NEWACTION('Customers|list', {
	input: 'search:String, sort:{recent|spent|orders|name}',
	route: '+API /api/',
	action: async function($, model) {
		var builder = DATA.find('tbl_customer');
		if (model.search)
			builder.query('(name ILIKE {0} OR phone ILIKE {0} OR email ILIKE {0} OR city ILIKE {0})'.format(PG_ESCAPE('%' + model.search.replace(/%/g, '') + '%')));
		switch (model.sort) {
			case 'spent':
				builder.sort('totalspent', true);
				break;
			case 'orders':
				builder.sort('countorders', true);
				break;
			case 'name':
				builder.sort('name', false);
				break;
			default:
				builder.sort('dtlastorder', true);
				break;
		}
		var items = await builder.take(1000).promise($);
		items.forEach(n => n.totalspent = +n.totalspent || 0);
		$.callback(items);
	}
});

NEWACTION('Customers|read', {
	input: '*id:String',
	route: '+API /api/',
	action: async function($, model) {
		var item = await DATA.read('tbl_customer').id(model.id).error(404).promise($);
		item.totalspent = +item.totalspent || 0;
		item.orders = (await DATA.find('view_order').where('customerid', item.id).sort('dtcreated', true).promise($)).map(FUNC.order);
		$.callback(item);
	}
});

NEWACTION('Customers|save', {
	input: '*id:String, *name:String, email:String, city:String, address:String, note:String',
	route: '+API /api/',
	action: async function($, model) {
		var id = model.id;
		delete model.id;
		model.dtupdated = NOW;
		await DATA.modify('tbl_customer', model).id(id).error(404).promise($);
		$.success();
	}
});
