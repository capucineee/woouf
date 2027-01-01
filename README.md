# Woouf Voyage

Site vitrine et boutique de **Woouf Voyage** : des accessoires de voyage pour chiens (muselières panier adaptées à chaque forme de museau, sacs de transport, gourdes, kits), autour d'un message : le respect de l'animal et son bien-être.

Le site est fait en HTML, CSS et JavaScript. Il est hébergé sur **Railway** grâce à un petit serveur Node (`server.mjs`) qui sert les pages et le paiement Stripe. Il fonctionne aussi sur Netlify.

## Pages

| Fichier | Contenu |
|---|---|
| `index.html` | Accueil : engagements, produits phares, comparatif tissu / panier, formes de museau, guides, newsletter |
| `boutique.html` | Tous les produits, avec filtres par catégorie |
| `produit.html?id=…` | Fiche produit (générée à partir du catalogue) |
| `panier.html` | Panier (enregistré dans le navigateur du visiteur) |
| `commande.html` | Commande : coordonnées, adresse, paiement (en mode test pour l'instant) |
| `confirmation.html` | Confirmation de commande |
| `engagements.html` | Nos engagements et le respect de l'animal |
| `guide-des-tailles.html` | Comment mesurer le museau et tableaux des tailles |
| `guides.html` | Voyager en train, en voiture et en avion |
| `blog.html` | Le blog : liste des articles |
| `blog-….html` | Un article du blog (5 articles pour commencer) |
| `livraison-retours.html` | Livraison, échange de taille, retours |
| `mentions-legales.html` | Mentions légales, CGV et données personnelles (remplir les champs entre crochets rouges) |
| `retractation.html` | « Renoncer au contrat ici » : rétractation en ligne (API `/api/retractation`, visible dans /admin) |

## Modifier le site

- **Produits, prix, tailles, photos** : tout est dans `assets/js/products.js` (15 produits, repris du fichier de sourcing `wouf-voyage-sourcing-aliexpress.xlsx` avec ses prix de vente conseillés). Pour mettre une photo, déposez-la dans `assets/img/produits/` et indiquez son chemin dans le champ `image` du produit.
- **Frais de livraison** : en bas de `assets/js/products.js` (`freeFrom` et `price`).
- **Couleurs** : en haut de `assets/css/style.css`.
- **Menu et pied de page** : dans `assets/js/main.js` (fonction `renderLayout`).

## À faire avant d'ouvrir la boutique

- [ ] Remplir les tableaux de tailles (`guide-des-tailles.html`) avec les mesures réelles des fournisseurs.
- [ ] Compléter les champs entre crochets des mentions légales et CGV : identité, SIRET, TVA, adresse Railway, médiateur, frais de retour, délais et transporteur.
- [ ] Brancher un envoi d'emails (confirmation de commande, accusé de rétractation par email).
- [ ] Remplacer l'adresse `contact@veyliria.com` dans `assets/js/main.js`.
- [ ] Brancher Stripe en mode test, puis en mode réel (voir « Paiement avec Stripe »).
- [ ] Vérifier que la marque « Woouf Voyage » est disponible à l'INPI et acheter le nom de domaine.

## Paiement avec Stripe (mode test)

Le panier envoie le visiteur vers **Stripe Checkout**, la page de paiement sécurisée de Stripe. Les prix sont recalculés côté serveur à partir de `assets/js/products.js`, donc personne ne peut les modifier depuis son navigateur.

Deux petites routes gèrent le paiement (code dans `lib/`) :
- `/api/checkout` crée la session de paiement ;
- `/api/session` affiche le récapitulatif sur la page de confirmation.

### Sur Railway

1. Dans le service Railway relié à ce dépôt, Railway lance `npm start` (le fichier `server.mjs`) à chaque mise à jour de la branche `main`.
2. Dans l'onglet **Variables**, ajoutez `STRIPE_SECRET_KEY` avec votre clé de test `sk_test_…`.
3. Dans **Settings › Networking**, générez un domaine public si ce n'est pas déjà fait.

### Sur Netlify (alternative)

1. **Stripe** : créez un compte sur stripe.com et restez en **mode test**. Dans Développeurs › Clés API, copiez la **clé secrète de test** (elle commence par `sk_test_`).
2. **Netlify** : créez un compte sur netlify.com, puis « Add new site » › « Import an existing project » › GitHub › choisissez ce dépôt. Laissez les réglages par défaut (ils sont dans `netlify.toml`).
3. Dans Netlify › Site configuration › Environment variables, ajoutez `STRIPE_SECRET_KEY` avec votre clé `sk_test_…`, puis relancez un déploiement.
4. Testez un achat avec la carte **4242 4242 4242 4242**, une date future et n'importe quel code à 3 chiffres. La commande apparaît dans le tableau de bord Stripe (mode test).

Ne mettez jamais la clé secrète dans le code ni dans le dépôt : uniquement dans les variables d'environnement de Netlify.

### Passer en paiement réel

Quand la boutique est prête (mentions légales, CGV, stock) : remplacez la clé par la clé réelle `sk_live_…` et ajoutez la variable `STRIPE_ALLOW_LIVE` = `true`. Sans cette variable, seules les clés de test sont acceptées, par sécurité.

### Sans Stripe

Pour tester le parcours sans compte Stripe, mettez `mode: "simulation"` dans `window.WOUF_CHECKOUT` (fin de `assets/js/products.js`) : la page `commande.html` simule alors l'achat.

## Administration (/admin)

Une page réservée à la propriétaire : `/admin` (par exemple `https://woouf-production.up.railway.app/admin`). Elle affiche les commandes Stripe (client, adresse, articles avec tailles et couleurs, total) et le catalogue.

Pour l'activer, ajoutez sur Railway, dans **Variables** :

| Variable | Valeur |
|---|---|
| `ADMIN_EMAIL` | votre adresse email |
| `ADMIN_CODE` | un code d'au moins 8 caractères, que vous seule connaissez |
| `ADMIN_SECRET` | facultatif : une longue chaîne aléatoire pour signer la session |

Ces valeurs ne sont jamais écrites dans le code. La session dure 8 heures. Après 5 essais ratés, la connexion est bloquée 15 minutes. Changer `ADMIN_CODE` déconnecte toutes les sessions ouvertes.
La page /admin ne fonctionne qu'avec le serveur Node (Railway), pas sur Netlify.

## Emails (Brevo)

Le site envoie trois emails : la confirmation de commande au client (avec copie à la boutique), et l'accusé de réception d'une rétractation (avec copie à la boutique). Ils partent via [Brevo](https://www.brevo.com) (offre gratuite : 300 emails par jour).

1. Créez un compte Brevo, puis validez l'adresse d'expédition (ou mieux, le domaine) dans **Expéditeurs, domaines et IP dédiées**.
2. Créez une clé API dans **SMTP et API**, onglet **Clés API**.
3. Ajoutez sur Railway, dans **Variables** :

| Variable | Valeur |
|---|---|
| `BREVO_API_KEY` | la clé API Brevo (`xkeysib-…`) |
| `MAIL_FROM` | facultatif : adresse d'expédition validée (par défaut `contact@veyliria.com`) |
| `SHOP_EMAIL` ou `ORDER_EMAIL` | facultatif : adresse qui reçoit les copies des commandes et rétractations (par défaut `MAIL_FROM`) |

Sans `BREVO_API_KEY`, rien n'est envoyé et le site fonctionne normalement. Dans /admin, un encart indique si les emails sont actifs, avec un bouton « Envoyer un email de test » qui affiche l'erreur de Brevo en cas de refus (souvent : expéditeur non validé). Chaque commande a un bouton « Envoyer / Renvoyer l'email ».

L'email de commande part quand le client revient sur la page de confirmation. Pour qu'il parte même si le client ferme la page, ajoutez le webhook Stripe (facultatif) :

1. Stripe, **Développeurs**, **Webhooks**, **Ajouter un endpoint** : URL `https://<votre site>/api/stripe/webhook`, événement `checkout.session.completed`.
2. Copiez le secret de signature (`whsec_…`) dans la variable Railway `STRIPE_WEBHOOK_SECRET`.

En mode test, Stripe n'envoie pas ses propres reçus : seul l'email du site (Brevo) part.

## Visites (onglet « Visites » de /admin)

Le site compte lui-même ses visites, sans cookie ni bandeau : pages vues, visiteurs par jour (empreinte anonyme renouvelée chaque jour, aucune IP enregistrée), provenance (Instagram, TikTok, Google… ou `?utm_source=` dans vos liens) et pages les plus vues. Les robots et vos propres visites quand vous êtes connectée à l'admin ne sont pas comptés.

Les chiffres sont enregistrés dans `visites.json`. **Sur Railway, ajoutez un volume pour qu'ils survivent aux mises à jour** : dans le projet, clic droit sur le service woouf, puis **Attach volume**, chemin de montage `/data`. Railway fournit alors `RAILWAY_VOLUME_MOUNT_PATH`, que le site utilise automatiquement (ou forcez un dossier avec `STATS_DIR`). Sans volume, un avertissement s'affiche dans l'onglet et les chiffres repartent à zéro à chaque déploiement.

## Adresse du site (référencement)

Les balises de partage (Open Graph) et l'adresse canonique utilisent `SITE_URL` dans le générateur, aujourd'hui `https://wooufvoyage.veyliria.fr`. Si le domaine change, il faut régénérer les pages et mettre à jour `robots.txt` et `sitemap.xml`. Le retour après paiement et les liens des emails utilisent l'adresse par laquelle le client est arrivé, sauf si la variable Railway `URL` (ou `SITE_URL`) est définie : elle doit alors contenir l'adresse exacte.

## Voir le site en local

Ouvrez un terminal dans ce dossier, lancez `python3 -m http.server`, puis allez sur http://localhost:8000 (le paiement Stripe ne fonctionne pas dans ce mode). Pour tester aussi le paiement : `npm install`, puis `STRIPE_SECRET_KEY=sk_test_… npm start` et ouvrez http://localhost:3000.
