exports.name = '@(Settings)';
exports.icon = 'ti ti-cog';
exports.position = 6;

NEWACTION('Settings|read', {
	route: '+API /api/',
	action: async function($) {
		$.callback(FUNC.public_settings(await FUNC.settings()));
	}
});

NEWACTION('Settings|save', {
	input: '*storename:String, tagline:String, announcement:String, whatsapp:String, phone:String, email:String, address:String, hours:String, freeshipping:Number, shippingfee:Number, herotitle:String, herosubtitle:String, heroimage:String, herocta:String',
	route: '+API /api/',
	action: async function($, model) {
		model.whatsapp = (model.whatsapp || '').replace(/\D/g, '');
		for (var key in model) {
			var value = model[key] == null ? '' : String(model[key]);
			await DATA.query("INSERT INTO tbl_setting (id, value, dtupdated) VALUES ($1, $2, timezone('utc', now())) ON CONFLICT (id) DO UPDATE SET value=EXCLUDED.value, dtupdated=EXCLUDED.dtupdated;", [key, value]).promise($);
		}
		MAIN.settings = null;
		$.success();
	}
});
