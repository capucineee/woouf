# Wouf Voyage

Site vitrine et boutique de **Wouf Voyage** : des accessoires de voyage pour chiens (muselières panier adaptées à chaque forme de museau, sacs de transport, gourdes, kits), autour d'un message : le respect de l'animal et son bien-être.

Le site est fait en HTML, CSS et JavaScript, sans outil à installer. Il est publié gratuitement avec GitHub Pages.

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
| `livraison-retours.html` | Livraison, échange de taille, retours |
| `mentions-legales.html` | Mentions légales et CGV (à compléter) |

## Modifier le site

- **Produits, prix, tailles, photos** : tout est dans `assets/js/products.js`. Pour mettre une photo, déposez-la dans `assets/img/produits/` et indiquez son chemin dans le champ `image` du produit.
- **Frais de livraison** : en bas de `assets/js/products.js` (`freeFrom` et `price`).
- **Couleurs** : en haut de `assets/css/style.css`.
- **Menu et pied de page** : dans `assets/js/main.js` (fonction `renderLayout`).

## À faire avant d'ouvrir la boutique

- [ ] Remplir les tableaux de tailles (`guide-des-tailles.html`) avec les mesures réelles des fournisseurs.
- [ ] Compléter les mentions légales, les CGV, les délais et le transporteur de livraison.
- [ ] Remplacer l'adresse `contact@exemple.fr` dans `assets/js/main.js`.
- [ ] Ajouter les photos des produits.
- [ ] Passer le paiement du mode test au mode réel (voir ci-dessous).
- [ ] Brancher la newsletter sur un outil d'emailing (Brevo, Klaviyo, Mailchimp…).
- [ ] Vérifier que la marque « Wouf Voyage » est disponible à l'INPI et acheter le nom de domaine.

## Paiement

Le site est en **mode test** (`window.WOUF_CHECKOUT = { mode: "test" }` dans `assets/js/products.js`) : la page `commande.html` simule tout le parcours d'achat (coordonnées, paiement réussi ou refusé, confirmation) sans aucun paiement réel ni envoi de données. Un bandeau « Mode test » l'indique clairement aux visiteurs.

Pour encaisser de vrais paiements, deux options :
- **Shopify** (le plus simple pour démarrer) : reprendre ce design dans un thème Shopify, qui gère paiement, stocks, commandes et emails.
- **Stripe Checkout** : nécessite une petite fonction serveur (Netlify, Vercel ou Cloudflare) qui crée la session de paiement, car GitHub Pages ne peut héberger que des pages statiques. Stripe propose aussi un mode test avec la carte 4242 4242 4242 4242.

## Voir le site en local

Ouvrez un terminal dans ce dossier, lancez `python3 -m http.server`, puis allez sur http://localhost:8000.
