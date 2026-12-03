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

// Contenu du site public (textes, sections de l'accueil, avantages, à propos…), stocké en JSON
NEWACTION('Site|save', {
	input: '*data:String',
	route: '+API /api/',
	action: async function($, model) {
		var data;
		try { data = JSON.parse(model.data); } catch (e) { data = null; }
		if (!data || typeof data !== 'object' || Array.isArray(data) || model.data.length > 200000) {
			$.invalid('Contenu invalide');
			return;
		}
		await DATA.query("INSERT INTO tbl_setting (id, value, dtupdated) VALUES ('site', $1, timezone('utc', now())) ON CONFLICT (id) DO UPDATE SET value=EXCLUDED.value, dtupdated=EXCLUDED.dtupdated;", [JSON.stringify(data)]).promise($);
		MAIN.settings = null;
		$.success();
	}
});
