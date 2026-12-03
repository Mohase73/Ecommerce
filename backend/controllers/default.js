const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif'];

exports.install = function() {
	ROUTE('GET /health', health);
	ROUTE('+POST /api/upload/', upload, ['upload'], 1024 * 8);
	ROUTE('GET /photos/{id}', photo);
	ROUTE('GET /*', spa);
};

function health($) {
	$.json({ ok: true, name: CONF.name, ts: new Date().toISOString() });
}

// Admin image upload → Total.js FileStorage "photos" (kept outside /public, which the frontend build empties)
async function upload($) {
	var files = ($.files || []).filter(f => IMAGE_TYPES.includes(f.type));
	if (!files.length) {
		$.invalid('Format d’image non supporté (JPG, PNG, WEBP, GIF)');
		return;
	}

	var urls = [];
	for (var file of files.slice(0, 10)) {
		var id = UID();
		await new Promise((resolve, reject) => file.fs('photos', id, err => err ? reject(err) : resolve()));
		urls.push('/photos/' + id);
	}

	$.json({ success: true, value: urls });
}

function photo($) {
	var id = $.params.id || '';
	if (!(/^[a-zA-Z0-9]+$/).test(id)) {
		$.invalid(404);
		return;
	}
	$.filefs('photos', id);
}

// React Router handles client-side routes: always return the built index.html.
// Read from disk on each request and never cached, so a new frontend build shows up immediately
// (the hashed /assets/* files keep their long cache).
function spa($) {
	require('fs').readFile(PATH.public('index.html'), 'utf8', function(err, html) {
		if (err) {
			$.invalid(404);
			return;
		}
		$.response.headers['cache-control'] = 'no-cache, no-store, must-revalidate';
		$.response.headers.expires = '0';
		$.html(html);
	});
}
