exports.name = '@(Shop)';
exports.icon = 'ti ti-store';
exports.position = 2;

NEWACTION('Settings|public', {
	route: 'API /api/',
	action: async function($) {
		$.callback(FUNC.public_settings(await FUNC.settings()));
	}
});

NEWACTION('Contact|send', {
	input: '*name:String, *email:Email, phone:String, subject:String, *body:String',
	route: 'API /api/',
	action: async function($, model) {
		model.id = UID();
		model.ip = $.ip;
		model.name = model.name.max(120);
		model.subject = (model.subject || '').max(200);
		model.body = model.body.max(5000);
		await DATA.insert('tbl_message', model).promise($);
		$.success();
	}
});

NEWACTION('Newsletter|subscribe', {
	input: '*email:Email',
	route: 'API /api/',
	action: async function($, model) {
		var email = model.email.toLowerCase().trim();
		var exists = await DATA.read('tbl_subscriber').where('email', email).promise($);
		if (!exists)
			await DATA.insert('tbl_subscriber', { id: UID(), email: email, ip: $.ip }).promise($);
		$.success();
	}
});
