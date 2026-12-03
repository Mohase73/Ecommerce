FUNC.read_header_token = function($) {
	var headers = $.headers || EMPTYOBJECT;
	var token = headers['x-token'] || headers.token || '';
	var auth = headers.authorization || '';
	if (!token && auth && auth.substring(0, 7).toLowerCase() === 'bearer ')
		token = auth.substring(7).trim();
	return token || '';
};

FUNC.create_admin_token = function($) {
	var session = { id: 'admin', email: CONF.admin_email, expires: NOW.add(CONF.admin_expire || '7 days').getTime() };
	return ENCRYPTREQ($, session, CONF.salt);
};

AUTH(function($) {

	var token = FUNC.read_header_token($);
	if (!token || token.length < 20) {
		$.invalid();
		return;
	}

	var data = null;
	try {
		data = DECRYPTREQ($, token, CONF.salt);
	} catch (e) {
		data = null;
	}

	if (!data || data.id !== 'admin' || !data.expires || data.expires < Date.now()) {
		$.invalid();
		return;
	}

	$.success({ id: data.id, email: data.email, sa: true });
});
