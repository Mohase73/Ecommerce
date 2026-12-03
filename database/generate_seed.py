"""Generates database/seed.sql (demo catalogue, settings and 30 days of demo orders).
Usage: python3 database/generate_seed.py  (deterministic output)"""
import random, datetime, pathlib

HERE = pathlib.Path(__file__).parent
IDS = HERE.joinpath('unsplash_ids.txt').read_text().split()
U = lambda i: 'https://images.unsplash.com/photo-' + (IDS[i] if isinstance(i, int) else i)
q = lambda s: 'NULL' if s is None else "'" + str(s).replace("'", "''") + "'"
arr = lambda xs: 'ARRAY[' + ','.join(q(x) for x in xs) + ']::text[]'

CATEGORIES = [
	('cat-femme', 'Femme', 'femme', 'shirt', 25, 'Robes, tops et pièces fortes pour toutes les saisons.'),
	('cat-homme', 'Homme', 'homme', 'user', 20, 'Essentiels, chemises, vestes et costumes.'),
	('cat-enfant', 'Enfants', 'enfants', 'baby', 69, 'Des tenues confortables pour les petits aventuriers.'),
	('cat-sacs', 'Sacs & chaussures', 'sacs-chaussures', 'bag', 35, 'Sacs, baskets et escarpins pour compléter votre look.'),
	('cat-bijoux', 'Bijoux & accessoires', 'bijoux-accessoires', 'gem', 40, 'Bijoux délicats, lunettes et petits plus.'),
	('cat-beaute', 'Beauté', 'beaute', 'sparkles', 43, 'Maquillage et soins pour sublimer votre routine.'),
	('cat-maison', 'Maison & déco', 'maison-deco', 'sofa', 51, 'Mobilier, luminaires et objets pour un intérieur qui vous ressemble.'),
	('cat-sport', 'Sport', 'sport', 'dumbbell', 66, 'Équipement et tenues pour bouger avec style.'),
	('cat-tech', 'High-tech', 'high-tech', 'smartphone', '1517336714731-489689fd1ca8', 'Smartphones, audio, ordinateurs et gaming.'),
]

S = ['S', 'M', 'L', 'XL']
SX = ['S', 'M', 'L', 'XL', 'XXL']
# (id, cat, name, brand, price, oldprice, badge, featured, images, summary, description, sizes, colors[(name,hex)])
P = [
	('f1', 'cat-femme', 'Robe fleurie Saint-Louis', 'Maison Awa', 24500, 29000, 'Nouveau', True, [6], 'Robe légère imprimé floral, coupe fluide', 'Une robe aérienne en viscose imprimée, parfaite pour les journées chaudes. Coupe fluide, manches courtes et ceinture à nouer.', S, [('Écru fleuri', '#efe6d8')]),
	('f2', 'cat-femme', 'Robe longue Écarlate', 'Maison Awa', 39000, None, None, True, [24], 'Robe longue plissée, tombé spectaculaire', 'Une robe longue rouge au plissé spectaculaire, idéale pour les cérémonies et les soirées.', S, [('Rouge', '#c8102e')]),
	('f3', 'cat-femme', 'Robe ceinturée Rubis', 'Nafi Studio', 32000, 38000, None, False, [25], 'Robe midi à pois, taille marquée', 'Robe midi à imprimé, ceinture assortie pour marquer la taille. Un classique revisité.', S, [('Rubis', '#b5121b')]),
	('f4', 'cat-femme', 'Top épaules dénudées Prune', 'Nafi Studio', 18500, None, None, False, [26], 'Top élégant en jersey stretch', 'Top en jersey doux et extensible, encolure bardot pour une silhouette élégante.', S, [('Prune', '#5b1f4b'), ('Noir', '#111111')]),
	('f5', 'cat-femme', 'Pull maille Crème', 'Atelier Sahel', 21000, None, None, False, [22], 'Maille ajourée et franges', 'Pull en maille ajourée avec finitions frangées, à porter sur un top ou une robe.', S, [('Crème', '#f1e7d3'), ('Sable', '#d8c3a0')]),
	('f6', 'cat-femme', 'Pantalon fluide Rose poudré', 'Atelier Sahel', 17500, None, None, False, [19], 'Pantalon taille haute, jambe large', 'Pantalon taille haute à jambe large, tissu fluide et infroissable.', S, [('Rose poudré', '#e7b9a8')]),
	('f7', 'cat-femme', 'Ensemble jogging Soleil', 'Urban Faso', 27000, None, 'Tendance', True, [3], 'Sweat + jogging coordonnés', 'Un ensemble coordonné en molleton doux pour un look streetwear lumineux.', S, [('Jaune', '#f2c230')]),
	('f8', 'cat-femme', 'Manteau Bleu Ciel', 'Nafi Studio', 54000, 62000, None, False, [7], 'Manteau long en laine mélangée', 'Manteau long à double boutonnage, laine mélangée et doublure satinée.', S, [('Bleu ciel', '#9cc3e6')]),
	('h1', 'cat-homme', 'T-shirt Essentiel', 'Urban Faso', 7500, None, None, True, [10, 11], 'Coton bio 180 g, coupe droite', 'Le t-shirt indispensable : coton biologique épais, col rond renforcé et coupe droite.', SX, [('Blanc', '#ffffff'), ('Noir', '#111111')]),
	('h2', 'cat-homme', 'T-shirt graphique Origin', 'Urban Faso', 9500, None, None, False, [12], 'Sérigraphie artisanale', 'T-shirt en coton avec sérigraphie artisanale, pour un style affirmé.', SX, [('Blanc cassé', '#f3efe6')]),
	('h3', 'cat-homme', 'Chemise denim à pois', 'Kora', 16500, None, None, False, [14], 'Denim léger, motif micro-pois', 'Chemise en denim léger au motif micro-pois, manches retroussables.', SX, [('Denim', '#5b7fa6')]),
	('h4', 'cat-homme', 'Lot de 3 chemises Oxford', 'Kora', 29000, 36000, 'Pack', False, [13], 'Trois chemises, trois ambiances', 'Lot de trois chemises Oxford en coton : blanc, bleu et bordeaux.', SX, []),
	('h5', 'cat-homme', 'Bomber Terracotta', 'Kora', 35000, None, None, True, [15], 'Blouson léger col montant', 'Bomber en nylon satiné, col et poignets côtelés, poches zippées.', SX, [('Terracotta', '#c46a45')]),
	('h6', 'cat-homme', 'Veste cuir Rebel', 'Kora', 79000, 95000, None, False, [16], 'Cuir pleine fleur, coupe perfecto', 'Veste perfecto en cuir pleine fleur, fermetures métalliques et doublure matelassée.', SX, [('Noir', '#111111')]),
	('h7', 'cat-homme', 'Jean slim brut', 'Urban Faso', 22000, None, None, False, [17], 'Denim stretch indigo', 'Jean slim en denim stretch indigo, cinq poches, finitions surpiquées.', ['30', '32', '34', '36'], [('Indigo', '#26324a')]),
	('h8', 'cat-homme', 'Costume Bleu Nuit', 'Maison Kaboré', 125000, None, None, True, [20, 21], 'Costume deux pièces ajusté', 'Costume deux pièces en laine froide : veste cintrée et pantalon droit. Retouches offertes.', ['48', '50', '52', '54'], [('Bleu nuit', '#1d2a4d')]),
	('h9', 'cat-homme', 'Sweat Cloud', 'Urban Faso', 18000, None, None, False, [75], 'Molleton gratté ultra-doux', 'Sweat col rond en molleton gratté, coupe légèrement oversize.', SX, [('Blanc', '#ffffff')]),
	('e1', 'cat-enfant', 'Ensemble Petit Gentleman', 'Mini Faso', 19500, None, 'Nouveau', True, [70], 'Cardigan, chemise et short', 'Un ensemble chic pour les grandes occasions : cardigan, chemise et short.', ['2 ans', '4 ans', '6 ans', '8 ans'], [('Marine', '#1f2d5a')]),
	('e2', 'cat-enfant', 'Ciré jaune Aventure', 'Mini Faso', 21000, None, None, False, [69], 'Imperméable à capuche', 'Ciré imperméable à capuche, coutures étanches et bandes réfléchissantes.', ['2 ans', '4 ans', '6 ans', '8 ans'], [('Jaune', '#f2b705')]),
	('e3', 'cat-enfant', 'T-shirt Doudou', 'Mini Faso', 5500, None, None, False, [71], 'Coton tout doux', 'T-shirt en coton peigné tout doux pour bébés et enfants.', ['6 mois', '12 mois', '2 ans', '4 ans'], [('Blanc', '#ffffff')]),
	('s1', 'cat-sacs', 'Escarpins Fleurs', 'Pas de Danse', 32000, None, None, False, [30], 'Talon 9 cm, imprimé floral', 'Escarpins pointus à imprimé floral, talon de 9 cm et semelle confort.', ['36', '37', '38', '39', '40', '41'], []),
	('s2', 'cat-sacs', 'Baskets Skate Bordeaux', 'Urban Faso', 28000, None, None, True, [31], 'Daim et toile, semelle vulcanisée', 'Baskets basses en daim et toile, semelle vulcanisée pour une accroche parfaite.', ['39', '40', '41', '42', '43', '44', '45'], [('Bordeaux', '#6d1a2a')]),
	('s3', 'cat-sacs', 'Sac cartable Corail', 'Maison Awa', 45000, 52000, None, True, [35], 'Cuir grainé, fermoir métal', 'Sac cartable en cuir grainé, fermoir doré et bandoulière amovible.', [], [('Corail', '#e2573b')]),
	('s4', 'cat-sacs', 'Panier osier Cognac', 'Atelier Sahel', 26000, None, 'Fait main', False, [36], 'Osier tressé et cuir', 'Panier en osier tressé à la main, rabat et anses en cuir cognac.', [], []),
	('s5', 'cat-sacs', 'Sac à dos Urbain', 'Kora', 19500, None, None, False, [37], 'Compartiment ordinateur 15"', 'Sac à dos déperlant avec compartiment matelassé pour ordinateur 15".', [], [('Bleu nuit', '#1f2a44')]),
	('b1', 'cat-bijoux', 'Lunettes rondes Dorées', 'Soleil d’Or', 15000, None, None, False, [38], 'Verres UV400, monture métal', 'Lunettes de soleil rondes, monture fine dorée et verres teintés UV400.', [], []),
	('b2', 'cat-bijoux', 'Bracelet Rosé Filigrane', 'Soleil d’Or', 12500, None, None, False, [40], 'Plaqué or rose', 'Bracelet jonc en plaqué or rose, motif filigrane ciselé.', [], []),
	('b3', 'cat-bijoux', 'Pendentif Saphir', 'Soleil d’Or', 18500, None, None, True, [41], 'Chaîne fine et pierre bleue', 'Pendentif orné d’une pierre bleue facettée sur chaîne fine dorée.', [], []),
	('b4', 'cat-bijoux', 'Collier de perles', 'Soleil d’Or', 34000, None, None, False, [42], 'Perles d’eau douce', 'Collier de perles d’eau douce, fermoir argenté. Livré en écrin.', [], []),
	('be1', 'cat-beaute', 'Kit pinceaux maquillage', 'Belle Peau', 14500, 18000, None, True, [43], '12 pinceaux synthétiques', 'Kit de 12 pinceaux à poils synthétiques ultra-doux, avec trousse.', [], []),
	('be2', 'cat-beaute', 'Mascara Volume Intense', 'Belle Peau', 6500, None, None, False, [77], 'Volume et longueur 24 h', 'Mascara volumateur, tenue 24 h, formule sans grumeaux.', [], []),
	('m1', 'cat-maison', 'Fauteuil Moutarde Scandi', 'Casa Nord', 89000, None, None, True, [51], 'Velours côtelé, pieds chêne', 'Fauteuil au style scandinave, velours côtelé moutarde et pieds en chêne massif.', [], []),
	('m2', 'cat-maison', 'Canapé velours Émeraude', 'Casa Nord', 285000, 320000, None, False, [52], '3 places, velours profond', 'Canapé trois places en velours émeraude, assise ferme et pieds laiton.', [], []),
	('m3', 'cat-maison', 'Lampe Atelier Graphite', 'Lumen', 24000, None, None, False, [57], 'Bras articulé, culot E27', 'Lampe de bureau à bras articulé en métal laqué graphite.', [], []),
	('m4', 'cat-maison', 'Suspension Nordique', 'Lumen', 19000, None, None, False, [58], 'Abat-jour métal Ø 35 cm', 'Suspension en métal laqué blanc, diffusion douce et chaleureuse.', [], []),
	('m5', 'cat-maison', 'Aloe & pot Menthe', 'Casa Nord', 8500, None, None, False, [59], 'Plante facile + pot céramique', 'Aloe vera livré dans un pot en céramique menthe. Facile d’entretien.', [], []),
	('m6', 'cat-maison', 'Set de 4 tasses céramique', 'Atelier Sahel', 13500, None, 'Fait main', False, [60], 'Grès émaillé, pièces uniques', 'Quatre tasses en grès émaillé façonnées à la main. Chaque pièce est unique.', [], []),
	('m7', 'cat-maison', 'Chaise capitonnée Ivoire', 'Casa Nord', 46000, None, None, False, [54], 'Assise capitonnée, pieds laqués', 'Chaise élégante à dossier capitonné, tissu bouclette ivoire.', [], []),
	('sp1', 'cat-sport', 'Tapis de yoga Grip', 'Move', 15000, None, None, True, [67], '6 mm, antidérapant', 'Tapis de yoga 6 mm en TPE antidérapant, sangle de transport incluse.', [], [('Vert sauge', '#8fa58c'), ('Gris', '#8a8f98'), ('Violet', '#7b5ea7')]),
	('sp2', 'cat-sport', 'Barre & disques 20 kg', 'Move', 65000, None, None, False, [63], 'Kit musculation complet', 'Barre droite et disques revêtus pour un total de 20 kg.', [], []),
	('sp3', 'cat-sport', 'Legging Performance', 'Move', 16500, None, None, False, [64], 'Taille haute, séchage rapide', 'Legging taille haute en tissu respirant à séchage rapide, poche téléphone.', ['XS', 'S', 'M', 'L'], [('Corail', '#ff6b4a'), ('Noir', '#111111')]),
	('t1', 'cat-tech', 'Nova X Pro 256 Go', 'Nova', 549000, 599000, 'Nouveau', True, ['1592899677977-9c10ca588bbd', '1511707171634-5f897ff02aa9'], 'Écran OLED 6,7", triple capteur 50 Mpx', 'Écran OLED 120 Hz, triple appareil photo 50 Mpx, batterie 5000 mAh et charge rapide 65 W.', [], []),
	('t2', 'cat-tech', 'AirBook 14', 'AirBook', 899000, 990000, None, True, ['1517336714731-489689fd1ca8', '1496181133206-80ce9b88a853'], 'Ultra-fin, 18 h d’autonomie', 'Châssis aluminium de 1,2 kg, écran 14", 16 Go de RAM et SSD 512 Go.', [], []),
	('t3', 'cat-tech', 'Casque SonicMax 700', 'Sonic', 189000, 229000, None, False, ['1505740420928-5e560c06d30e', '1583394838336-acd977736f90'], 'Réduction de bruit active, 30 h', 'Casque sans fil à réduction de bruit adaptative, son haute résolution et 30 h d’autonomie.', [], []),
	('t4', 'cat-tech', 'Écouteurs AirBuds Pro', 'AirBuds', 129000, None, None, False, ['1600294037681-c80b4cb5b434', '1572569511254-d8f925fe2cbb'], 'True wireless, ANC', 'Écouteurs avec réduction de bruit, mode transparence et boîtier de charge sans fil.', [], []),
	('t5', 'cat-tech', 'Montre Pulse 9', 'Pulse', 259000, None, None, False, ['1546868871-7041f2a55e12', '1579586337278-3befd40fd17a'], 'ECG, GPS, écran toujours actif', 'Montre connectée avec ECG, oxymètre, GPS double fréquence et boîtier aluminium.', [], [('Minuit', '#1b1f2a'), ('Argent', '#c9ccd1')]),
	('t6', 'cat-tech', 'Console Nexus 5', 'Nexus', 399000, 449000, None, False, ['1606144042614-b2417e99c4e3', '1612287230202-1ff1d85d1bdf'], '4K 120 fps, SSD ultra-rapide', 'Console nouvelle génération : 4K à 120 fps, ray tracing et chargements quasi instantanés.', [], []),
]

rnd = random.Random(42)
out = ['-- Generated by database/generate_seed.py — do not edit by hand', 'BEGIN;',
	'TRUNCATE tbl_order_item, tbl_order, tbl_customer, tbl_variant, tbl_product, cl_category, tbl_setting, tbl_coupon, tbl_promotion, tbl_banner, tbl_campaign CASCADE;',
	"SELECT setval('seq_order', 1001, false);"]

for i, (cid, name, slug, icon, im, desc) in enumerate(CATEGORIES):
	out.append(f"INSERT INTO cl_category (id, name, slug, icon, image, description, sortindex) VALUES ({q(cid)}, {q(name)}, {q(slug)}, {q(icon)}, {q(U(im))}, {q(desc)}, {i + 1});")

variants = {}
now = datetime.datetime(2026, 12, 2, 12, 0)
for n, (pid, cat, name, brand, price, old, badge, feat, imgs, summary, desc, sizes, colors) in enumerate(P):
	slug = name.lower()
	for a, b in (('é', 'e'), ('è', 'e'), ('ê', 'e'), ('à', 'a'), ('ç', 'c'), ('’', '-'), ('"', ''), (' & ', '-'), (' ', '-'), ('ô', 'o'), ('î', 'i')):
		slug = slug.replace(a, b)
	slug = ''.join(c for c in slug if c.isalnum() or c == '-').strip('-')
	gallery = [U(i) for i in imgs]
	rating = round(rnd.uniform(4.2, 4.9), 1)
	reviews = rnd.randint(12, 420)
	stock = rnd.randint(4, 60)
	dt = now - datetime.timedelta(days=(n * 13) % 47 + 1, hours=n % 9)  # entrelace les univers
	out.append(f"INSERT INTO tbl_product (id, categoryid, name, slug, brand, sku, summary, description, image, gallery, badge, price, oldprice, rating, countreviews, stock, isfeatured, dtcreated) VALUES ({q(pid)}, {q(cat)}, {q(name)}, {q(slug)}, {q(brand)}, {q('DS-' + pid.upper())}, {q(summary)}, {q(desc)}, {q(gallery[0])}, {arr(gallery)}, {q(badge)}, {price}, {old or 'NULL'}, {rating}, {reviews}, {stock}, {'TRUE' if feat else 'FALSE'}, {q(dt.isoformat(sep=' '))});")
	vs = []
	for ci, color in enumerate(colors or [(None, None)]):
		for si, size in enumerate(sizes or [None]):
			if size is None and color[0] is None:
				continue
			vid = f'{pid}-v{ci}{si}'
			st = rnd.choice([2, 4, 6, 8, 12, 15, 20, 25, 30]) if rnd.random() > 0.05 else 0
			vs.append((vid, size, color[0]))
			out.append(f"INSERT INTO tbl_variant (id, productid, size, color, colorhex, sku, stock, sortindex) VALUES ({q(vid)}, {q(pid)}, {q(size)}, {q(color[0])}, {q(color[1])}, {q(('DS-' + pid + '-' + (size or '') + '-' + (color[0] or '')).upper().replace(' ', ''))}, {st}, {ci * 10 + si});")
	variants[pid] = vs

SETTINGS = {
	'storename': 'Digital Store',
	'tagline': 'Mode · Maison · Beauté · Sport · High-tech',
	'announcement': 'Livraison offerte dès 50 000 FCFA · Paiement à la livraison · Retours sous 7 jours',
	'whatsapp': '22600000000',
	'phone': '+226 00 00 00 00',
	'email': 'contact@digitalstore.local',
	'address': 'Avenue Kwame Nkrumah, Ouagadougou',
	'hours': 'Lun – Sam : 8h – 20h',
	'freeshipping': '50000',
	'shippingfee': '2000',
	'herotitle': 'Tout ce dont vous avez besoin, au même endroit.',
	'herosubtitle': 'Des milliers d’envies réunies dans une seule boutique, livrées chez vous en 24 h et payées à la livraison.',
	'heroimage': U(74),
	'herocta': 'Découvrir la boutique',
}
for k, v in SETTINGS.items():
	out.append(f"INSERT INTO tbl_setting (id, value) VALUES ({q(k)}, {q(v)});")

# demo customers & orders (60 days)
first = ['Awa', 'Moussa', 'Fatoumata', 'Issouf', 'Aminata', 'Boukary', 'Clarisse', 'Ousmane', 'Mariam', 'Salif', 'Rasmata', 'Yacouba', 'Aïcha', 'Hamidou', 'Pauline', 'Ibrahim', 'Nafissatou', 'Arnaud']
last = ['Ouédraogo', 'Sawadogo', 'Traoré', 'Kaboré', 'Zongo', 'Compaoré', 'Ilboudo', 'Sanou', 'Kiemtoré', 'Diallo', 'Kaboré', 'Ouattara', 'Nikiéma', 'Tapsoba', 'Bationo', 'Coulibaly', 'Sorgho', 'Yaméogo']
cities = ['Ouagadougou', 'Ouagadougou', 'Ouagadougou', 'Bobo-Dioulasso', 'Koudougou', 'Ouahigouya']
customers = []
for i in range(18):
	cid = f'demo-c{i:02d}'
	name = f'{first[i]} {last[i]}'
	phone = f'+226 7{rnd.randint(0, 9)} {rnd.randint(10, 99)} {rnd.randint(10, 99)} {rnd.randint(10, 99)}'
	email = first[i].lower().replace('ï', 'i') + '.' + last[i].lower().replace('é', 'e') + '@exemple.bf'
	city = rnd.choice(cities)
	customers.append((cid, name, phone, email, city))
	out.append(f"INSERT INTO tbl_customer (id, name, phone, email, city, address, dtcreated) VALUES ({q(cid)}, {q(name)}, {q(phone)}, {q(email)}, {q(city)}, {q('Secteur ' + str(rnd.randint(1, 30)))}, {q((now - datetime.timedelta(days=70 - i * 3)).isoformat(sep=' '))});")

prices = {p[0]: p for p in P}
statuses = ['delivered'] * 6 + ['shipped'] * 2 + ['confirmed'] * 2 + ['new'] * 2 + ['cancelled']
k = 0
for day in range(59, -1, -1):
	for _ in range(rnd.choice([0, 1, 1, 2, 2, 3])):
		k += 1
		c = rnd.choice(customers)
		oid = f'demo-o{k:03d}'
		number = f'DS-{1000 + k}'
		dt = now - datetime.timedelta(days=day, hours=rnd.randint(0, 10), minutes=rnd.randint(0, 59))
		status = 'new' if day < 1 else ('confirmed' if day < 3 and rnd.random() < 0.6 else rnd.choice(statuses))
		items = rnd.sample([p for p in P if p[4] < 300000], rnd.choice([1, 1, 2, 3]))
		subtotal = 0
		lines = []
		for j, p in enumerate(items):
			qty = 1 if p[4] > 50000 else rnd.choice([1, 1, 2])
			v = rnd.choice(variants[p[0]]) if variants[p[0]] else None
			label = ' / '.join(x for x in (v[1], v[2]) if x) if v else None
			total = p[4] * qty
			subtotal += total
			img = U(p[8][0])
			lines.append(f"INSERT INTO tbl_order_item (id, orderid, productid, variantid, name, variant, image, price, qty, total) VALUES ({q(oid + '-' + str(j))}, {q(oid)}, {q(p[0])}, {q(v[0] if v else None)}, {q(p[2])}, {q(label)}, {q(img)}, {p[4]}, {qty}, {total});")
		shipping = 0 if subtotal >= 50000 else 2000
		channel = rnd.choice(['web', 'web', 'whatsapp'])
		coupon, discount = (None, 0)
		if k % 7 == 0 and subtotal >= 20000:
			coupon, discount = ('BIENVENUE10', round(subtotal * 0.1))
		elif k % 11 == 0 and subtotal >= 50000:
			coupon, discount = ('FIDELE5000', 5000)
		out.append(f"INSERT INTO tbl_order (id, number, customerid, name, phone, email, city, address, status, channel, countitems, subtotal, shipping, coupon, discount, total, ispaid, dtcreated) VALUES ({q(oid)}, {q(number)}, {q(c[0])}, {q(c[1])}, {q(c[2])}, {q(c[3])}, {q(c[4])}, 'Secteur 12', {q(status)}, {q(channel)}, {len(items)}, {subtotal}, {shipping}, {q(coupon)}, {discount}, {subtotal - discount + shipping}, {'TRUE' if status == 'delivered' else 'FALSE'}, {q(dt.isoformat(sep=' '))});")
		out.extend(lines)

out.append(f"SELECT setval('seq_order', {1001 + k}, false);")
out.append("UPDATE tbl_customer c SET countorders=s.n, totalspent=s.t, dtlastorder=s.d FROM (SELECT customerid, COUNT(1) n, SUM(CASE WHEN status<>'cancelled' THEN total ELSE 0 END) t, MAX(dtcreated) d FROM tbl_order GROUP BY customerid) s WHERE s.customerid=c.id;")
out.append("UPDATE tbl_product p SET countsold=s.n FROM (SELECT i.productid, SUM(i.qty) n FROM tbl_order_item i JOIN tbl_order o ON o.id=i.orderid WHERE o.status<>'cancelled' GROUP BY i.productid) s WHERE s.productid=p.id;")
# marketing demo: promo codes, promotions, banners, popup (dates relative to load time)
NOW = "timezone('utc', now())"
COUPONS = [
	('demo-cp1', 'BIENVENUE10', 'Offre de bienvenue (pop-up)', 'percent', 10, 20000, 0),
	('demo-cp2', 'LIVRAISON', 'Livraison offerte sans minimum', 'shipping', 0, 0, 200),
	('demo-cp3', 'FIDELE5000', 'Relance clients fidèles', 'fixed', 5000, 50000, 50),
]
for cid, code, desc, typ, val, minamount, maxuses in COUPONS:
	out.append(f"INSERT INTO tbl_coupon (id, code, description, type, value, minamount, maxuses, isactive, dtcreated) VALUES ({q(cid)}, {q(code)}, {q(desc)}, {q(typ)}, {val}, {minamount}, {maxuses}, TRUE, {NOW} - interval '60 days');")
out.append("UPDATE tbl_coupon c SET countused=s.n, totaldiscount=s.d FROM (SELECT coupon, COUNT(1) n, SUM(discount) d FROM tbl_order WHERE coupon IS NOT NULL GROUP BY coupon) s WHERE s.coupon=c.code;")
out.append(f"INSERT INTO tbl_promotion (id, name, kind, percent, scope, productids, dtstart, dtend, isactive) VALUES ('demo-flash', 'Vente flash du week-end', 'flash', 20, 'products', {arr(['h1', 'be1', 'm3', 's2', 'b3', 'e1', 'sp1', 't4', 'f7', 'm6'])}, {NOW} - interval '6 hours', {NOW} + interval '2 days 5 hours', TRUE);")
out.append(f"INSERT INTO tbl_promotion (id, name, kind, percent, scope, categoryid, dtstart, dtend, isactive) VALUES ('demo-soldes-maison', 'Soldes maison & déco', 'sale', 15, 'category', 'cat-maison', {NOW} - interval '1 day', {NOW} + interval '12 days', TRUE);")
out.append(f"INSERT INTO tbl_promotion (id, name, kind, percent, scope, categoryid, dtstart, dtend, isactive) VALUES ('demo-sport', 'Semaine du sport', 'sale', 10, 'category', 'cat-sport', {NOW} + interval '5 days', {NOW} + interval '12 days', TRUE);")
BANNERS = [
	('demo-bn1', 'slide', 'Jusqu’à -15 % sur la maison', 'Fauteuils, luminaires, vaisselle : de quoi réinventer votre intérieur, à prix doux.', U(51), 'Voir les soldes', '/boutique?promo=demo-soldes-maison', None, 'light', 1),
	('demo-bn2', 'slide', 'Le meilleur de la tech, livré en 24 h', 'Smartphones, audio, ordinateurs et gaming, garantis et payables à la livraison.', U('1517336714731-489689fd1ca8'), 'Explorer le high-tech', '/boutique?cat=high-tech', None, 'dark', 2),
	('demo-bn3', 'slide', 'La mode de la saison', 'Robes, ensembles et accessoires : des pièces faciles à porter, au juste prix.', U('1572804013309-59a88b7e92f1'), 'Voir la mode femme', '/boutique?cat=femme', None, 'dark', 3),
]
for bid, kind, title, sub, image, cta, url, code, theme, order in BANNERS:
	out.append(f"INSERT INTO tbl_banner (id, kind, title, subtitle, image, cta, url, code, theme, sortindex, isactive, countclicks) VALUES ({q(bid)}, {q(kind)}, {q(title)}, {q(sub)}, {q(image)}, {q(cta)}, {q(url)}, {q(code)}, {q(theme)}, {order}, TRUE, {rnd.randint(20, 140)});")
out.append(f"INSERT INTO tbl_banner (id, kind, title, subtitle, image, cta, url, code, theme, delay, isactive) VALUES ('demo-popup', 'popup', 'Bienvenue chez Digital Store', '-10 % sur votre première commande dès 20 000 FCFA d’achat avec ce code :', {q(U(43))}, 'Je fais mon shopping', '/boutique', 'BIENVENUE10', 'light', 8, TRUE);")
out.append('COMMIT;')
HERE.joinpath('seed.sql').write_text('\n'.join(out) + '\n')
print('products', len(P), 'orders', k)
