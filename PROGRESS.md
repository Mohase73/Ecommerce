# Digital Store — Suivi de progression

Site vitrine e-commerce + mini back-office.
Stack : **React (Vite + TypeScript)** · **Node.js 20** · **Total.js 5** · **PostgreSQL 18** · **pm2**

| Élément | Valeur |
|---|---|
| Lien de prévisualisation | http://194.163.190.79:8510 |
| Back-office | http://194.163.190.79:8510/admin |
| Process pm2 | `digital-store` (port 8510) |
| Base PostgreSQL | `digitalstore` (rôle `digitalstore`, localhost:5432) |

## Étapes

- [x] **1. Analyse** — logo `digital_store.png` (noir #0B0F1A + bleu #1E6BFF→#3FA9FF), règles Total.js dans `aicontext/` — 2026-12-02
- [x] **2. Base de données** — `database/schema.sql` (cl_category, tbl_product, tbl_message, tbl_subscriber, view_product) + `database/seed.sql` (6 catégories, 24 produits) — 2026-12-02
- [x] **3. Backend Total.js** — `backend/` : plugins `catalog`, `contact`, `admin` (API Routing `POST /api/`), `AUTH()` par jeton chiffré, fallback SPA — 2026-12-02
- [x] **4. Frontend React** — `frontend/` (Vite + React 18 + TS + framer-motion) : accueil animé, boutique (recherche/filtres/tri), fiche produit, panier (localStorage + commande WhatsApp), contact, à propos, 404, back-office (tableau de bord, produits, catégories, messages/abonnés) — 2026-12-02
- [x] **5. Build + déploiement pm2** — build Vite → `backend/public/`, `ecosystem.config.js`, `pm2 start` + `pm2 save` — 2026-12-02
- [x] **6. Vérification** — routes 200 sur l'IP publique, captures headless desktop/mobile sans erreur console, CRUD admin testé — 2026-12-02
- [x] **7. Retour client n°1 : nouveau design (v2)** — style « bento » minimal (fond clair, cartes à bordure fine, en-tête en pilule flottante, police Plus Jakarta Sans), boutons pilules compacts de 32 px partout (plus aucun bouton large ou pleine largeur) — 2026-12-02
- [x] **8. Retour client n°2 : boutique généraliste + design v3 + back-office complet** — 2026-12-03
  - Catalogue élargi : 9 univers (Femme, Homme, Enfants, Sacs & chaussures, Bijoux & accessoires, Beauté, Maison & déco, Sport, High-tech), 47 produits avec **variantes taille × couleur** et stock par variante.
  - Design « éditorial mode » : fond crème, titres serif Fraunces, hero plein écran, mosaïque photo des catégories, bandeau défilant, fiche produit avec choix couleur/taille ; boutons pilules compacts 32 px conservés.
  - Back-office refait (structure SaaS) : tableau de bord (CA avec comparaison de période, courbe, statuts, meilleures ventes, stock bas), **commandes** (onglets par statut, fiche avec suivi d'étapes, paiement, WhatsApp, impression), **clients** (historique, notes, export CSV), **produits** (filtres, publication/vedette en un clic, duplication, éditeur avec générateur de variantes), **catégories** (image + icône), **messages & abonnés**, **paramètres boutique** (infos, contact/WhatsApp, livraison, page d'accueil).
  - **Upload d'images** (glisser-déposer) stocké côté serveur (FileStorage Total.js, `backend/databases/`), servi via `/photos/<id>`.
  - Le checkout crée désormais une vraie commande (n° DS-xxxx) : prix et stock recalculés côté serveur, client enregistré par téléphone, stock remis en cas d'annulation.
- [x] **9. Retour client n°3 : design v4 neutre + marketing + gestion produits rapide** — 2026-12-03
  - Design public « minimal neutre premium » (blanc / gris clair, accent bleu du logo, police Inter Tight) : aucun univers ne domine. Le carrousel d'accueil est géré depuis l'admin. Ajouts : rangée « Explorer par rayon », bloc vente flash avec compte à rebours, nouveautés filtrables par rayon, cartes « Offre en cours », méga-menu « Tous les rayons » avec icônes, logo horizontal.
  - **Produits** : édition rapide en liste (prix, prix barré, stock, puis enregistrement groupé) et actions groupées (publier/dépublier, vedette, changer de rayon, remise %, restaurer le prix, badge, supprimer), plus export CSV.
  - **Marketing** (nouvel espace admin) :
    - **Codes promo** : %, montant fixe ou livraison offerte ; minimum d'achat, plafond d'utilisations, dates ; suivi des utilisations, remises et ventes générées.
    - **Promotions** : ventes flash ou soldes sur tout le catalogue, un rayon ou des produits choisis, avec planification. Le prix barré est automatique.
    - **Bannières & pop-up** : carrousel d'accueil (3 thèmes) et pop-up de bienvenue avec code, aperçu en direct, compteur de clics.
    - **Campagnes clients** : segments (tous, inactifs, meilleurs clients, nouveaux, par ville, abonnés), message personnalisé, WhatsApp en un clic par client avec suivi des envois, e-mail par lots (mailto) et export CSV.
  - Panier et commande : champ code promo validé côté serveur ; la remise est enregistrée sur la commande et visible dans l'admin.
  - Correctif : fuseau horaire pm2 forcé en UTC (`TZ: 'UTC'` dans `ecosystem.config.js`).
- [x] **10. Retour client n°4 : design public v5 « sombre premium »** — 2026-12-03
  - Fond anthracite, accent bleu électrique du logo, titres Sora, logo blanc (`logo-mark-light.png`), cartes sombres et halo lumineux.
  - Nouvel accueil : grand titre et atouts à gauche, carrousel des bannières en carte image à droite ; bandeau défilant des 9 rayons ; mosaïque des rayons à égalité (3 × 3) ; vente flash sur panneau lumineux ; nouveautés par rayon ; offres en cours sur la photo du rayon ; classement « Les plus demandés » (N° 1 à 8).
  - Toutes les pages publiques passent en sombre (boutique, fiche produit, panier, commande, pop-up, à propos, contact). L'admin reste clair.
- [x] **11. Retour client n°5 : design public v6 « magazine lifestyle »** (remplace le sombre v5) — 2026-12-03
  - Fond blanc net, titres Bricolage Grotesque, photos en grand, coins discrets ; l'admin reste inchangé.
  - Accueil type magazine : couverture photo pleine largeur (bannières de l'admin) ; « édito » qui cite les 9 rayons avec leur vignette ; vente flash ; 4 sélections thématiques numérotées 01 à 04 qui mélangent les rayons (Idées cadeaux < 15 000 F, Prêts pour le week-end, Chez soi en mieux, Prendre soin de soi ; un produit n'apparaît que dans une seule) ; offre en cours en bandeau photo ; sommaire des rayons ; nouveautés ; les plus demandés.
- [x] **12. Retour client n°6 : design public v7 « simple »** (remplace le magazine v6) — 2026-12-03
  - Fond blanc, une seule police (Inter), bleu du logo pour les boutons d'action, coins arrondis 12 px, aucun effet superflu.
  - Accueil court : bannière (carrousel de l'admin), « Nos rayons » (9 vignettes carrées identiques), vente flash (5 produits + compte à rebours), onglets Nouveautés / Meilleures ventes / Promotions (8 produits), bandeau bleu de l'offre en cours.
- [x] **13. Retour client n°7 : design public v8 « coloré & commerçant »** (remplace v7) — 2026-12-03
  - Le client voulait tout changer : couleurs, accueil, cartes produits, en-tête.
  - Couleurs : bleu du logo en vedette, bleu nuit, orange pour les bonnes affaires, jaune pour les mises en avant ; fond bleuté très clair.
  - En-tête : bandeau orange (vente flash), barre bleue avec logo blanc, grande recherche (bouton orange), contact, panier ; menu blanc avec tous les rayons et leurs icônes + Promos / Nouveautés.
  - Cartes produits : cartes blanches encadrées, rayon en bleu, prix en gras, petit bouton « Ajouter » / « Choisir » à côté du prix.
  - Accueil : bannière + 2 tuiles (vente flash orange, code bienvenue bleu nuit), bandeau d'avantages, rayons en tuiles de couleurs douces, vente flash sur fond orange, onglets Nouveautés / Meilleures ventes / Bonnes affaires (10 produits), deux bannières (offre en cours bleue, nouveautés jaune) ; pied de page bleu nuit.
- [x] **14. Retour client n°8 : uniquement les couleurs du logo** — 2026-12-03
  - Palette limitée au logo : noir #0B0F1A, dégradé bleu #1E6BFF → #3FA9FF, blanc (+ gris neutres). Orange, jaune, rouge des prix, vert « en stock », étoiles jaunes et couleurs pastel des rayons supprimés.
  - En-tête noir (logo blanc, « store » bleu clair), bandeau et tuile vente flash en dégradé bleu, prix promo en bleu, badges remise en noir. Seule exception : le rouge des messages d'erreur des formulaires.
- [x] **15. Retour client n°9 : même disposition, nouvelles couleurs et animations (v9)** — 2026-12-03
  - Couleurs (toujours celles du logo) : base blanche, en-tête blanc avec logo d'origine, bandeau noir, noir pour la structure, dégradé bleu en accent ; vente flash sur fond noir avec bordure bleue lumineuse qui tourne ; pied de page clair.
  - Animations : cartes qui apparaissent en cascade avec effet « mise au point » (flou → net), zoom lent sur la bannière, titre de bannière qui se dévoile, point actif du carrousel qui se remplit, tuiles qui glissent depuis la droite, trait bleu qui se dessine sous les titres, chiffres du compte à rebours qui basculent, reflet sur les boutons, icônes qui pivotent au survol, soulignement animé du menu. Désactivées si l'appareil demande moins d'animations.
- [ ] **16. Retours du client** — prochaines corrections

## Journal

- 2026-12-02 — Base `digitalstore` créée, schéma + données de démo chargés ; API testée (catalogue, fiche produit, login admin, stats, contact).
- 2026-12-02 — Correctif : la minification statique de Total.js cassait le bundle Vite (page blanche) → `$minifyjs/$minifycss/$minifyhtml : false` dans `backend/config`.
- 2026-12-02 — Site déployé sous pm2 (`digital-store`) sur http://194.163.190.79:8510.

- 2026-12-02 — Design v2 déployé : accueil en grille bento, cartes produit avec bouton « + Ajouter » compact, offre du moment sur fond sombre, pied de page avec grand logotype ; correctifs : badge de remise en double, mise en page mobile de l'accueil.

- 2026-12-03 — v3 déployée : schéma v3 (variantes, clients, commandes, paramètres), générateur de données `database/generate_seed.py`, nouveau design public et back-office ; facettes taille/couleur filtrées par catégorie ; test de bout en bout (création produit + variantes depuis l'admin) OK.

- 2026-12-03 — v4 déployée : schéma v4 (tbl_coupon, tbl_promotion, tbl_banner, tbl_campaign, remise sur commande, `view_product` qui applique la meilleure promotion active), plugin `marketing`, données de démo marketing (3 codes, vente flash, soldes maison, 3 bannières, pop-up) ; vérifié : promo appliquée, code BIENVENUE10 refusé sous 20 000 FCFA puis accepté, édition rapide et actions groupées OK.

- 2026-12-03 — v5 déployée : thème sombre premium du site public, nouvelle mise en page de l'accueil ; l'API publique des promotions renvoie aussi le rayon concerné (image de l'offre) ; fenêtres modales de l'admin avec défilement interne.

- 2026-12-03 — v6 déployée : design « magazine lifestyle », thème clair rétabli (feuilles v4/v5 conservées seulement dans l'historique de session).

- 2026-12-03 — v7 déployée : design « simple » demandé par le client (« good et simple »).

- 2026-12-03 — v8 déployée : design « coloré & commerçant ».

## À personnaliser

- Nom, slogan, bandeau, WhatsApp, téléphone, adresse, horaires, frais de livraison, image d'accueil : **Admin → Paramètres** (plus besoin de toucher au code).
- Données de démo : 93 commandes et 18 clients fictifs (identifiants `demo-…`) pour remplir le tableau de bord. Pour repartir de zéro :
  `DELETE FROM tbl_order WHERE id LIKE 'demo-%'; DELETE FROM tbl_customer WHERE id LIKE 'demo-%';`
- Marketing : les codes, promotions, bannières et le pop-up de démo (`demo-…`) se modifient ou se suppriment dans **Admin → Marketing**. Les campagnes n'envoient rien automatiquement : WhatsApp ouvre un message prêt par client ; un envoi e-mail automatique nécessiterait un serveur SMTP.
- Identifiants admin : `admin_email` / `admin_password` (hash sha256 du mot de passe + `salt`) dans `backend/config` (fichier non versionné).

## Commandes utiles

```bash
# rebuild du frontend puis redémarrage
cd /root/ecommerce/frontend && npm run build && pm2 restart digital-store
# logs
pm2 logs digital-store
# régénérer puis recharger les données de démo (ATTENTION : vide les tables)
cd database && python3 -I generate_seed.py && psql -h 127.0.0.1 -U digitalstore -d digitalstore -f schema.sql -f seed.sql
```
