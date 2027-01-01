/* Catalogue Woouf Voyage.
   Source : wouf-voyage-sourcing-aliexpress.xlsx (prix de vente conseillés).
   Pour ajouter ou modifier un produit, il suffit d'éditer ce tableau.
   - id : identifiant unique (utilisé dans l'adresse produit.html?id=...)
   - category : museliere, accessoire, voiture ou kit
   - museau : court, moyen ou long pour les muselières (null sinon)
   - price : prix en euros TTC
   - image : photo principale (dossier assets/img/produits/).
     Laisser vide ("") pour afficher l'illustration en attendant une photo.
   - images : toutes les photos de la fiche produit (galerie), la première en premier
   - sizes : options proposées (tailles, contenances), [] si modèle unique
   - optionLabel : nom de l'option affiché sur la fiche (ex. "Taille") */
(function (root) {
root.WOUF_PRODUCTS = [
  {
    "id": "museliere-panier-museau-long",
    "name": "Muselière panier — museau long",
    "category": "museliere",
    "museau": "long",
    "tag": "Lévrier, whippet, galgo",
    "price": 24.9,
    "image": "assets/img/produits/museliere-panier-museau-long-1.jpg",
    "images": ["assets/img/produits/museliere-panier-museau-long-1.jpg", "assets/img/produits/museliere-panier-museau-long-2.jpg", "assets/img/produits/museliere-panier-museau-long-3.jpg", "assets/img/produits/museliere-panier-museau-long-4.jpg", "assets/img/produits/museliere-panier-museau-long-5.jpg", "assets/img/produits/museliere-panier-museau-long-6.jpg"],
    "illustration": "muzzle-long",
    "short": "Panier allongé pensé pour les museaux fins et longs. Il halète et boit librement.",
    "description": "Les lévriers et les chiens à museau long ont besoin d'une muselière qui suit la ligne de leur tête. Ce panier allongé laisse la gueule s'ouvrir : votre chien halète, boit et peut recevoir une friandise.",
    "colors": [{ "name": "Noir", "hex": "#1E1E1E" }, { "name": "Blanc", "hex": "#F7F7F2" }, { "name": "Vert d'eau", "hex": "#B9DEC4" }, { "name": "Rose", "hex": "#E0329A" }, { "name": "Rouge", "hex": "#D9312B" }, { "name": "Jaune", "hex": "#F5C02A" }, { "name": "Bleu", "hex": "#3A86E0" }],
    "points": [
      "Forme allongée, adaptée aux museaux longs.",
      "Il peut haleter et boire.",
      "Sangles réglables.",
      "Trois tailles : S, M et L."
    ],
    "sizes": [
      "S",
      "M",
      "L"
    ],
    "optionLabel": "Taille"
  },
  {
    "id": "museliere-panier-reglable",
    "name": "Muselière panier réglable",
    "category": "museliere",
    "museau": "moyen",
    "tag": "Petits et moyens chiens, 1 à 30 kg",
    "price": 24.9,
    "image": "assets/img/produits/museliere-panier-reglable-1.jpg",
    "images": ["assets/img/produits/museliere-panier-reglable-1.jpg", "assets/img/produits/museliere-panier-reglable-2.jpg", "assets/img/produits/museliere-panier-reglable-3.jpg", "assets/img/produits/museliere-panier-reglable-4.jpg"],
    "illustration": "muzzle-medium",
    "short": "Le panier classique, en 7 tailles, pour les chiens de 1 à 30 kg.",
    "description": "Une muselière panier légère qui convient à la plupart des chiens à museau moyen. La gueule reste libre : il halète normalement et boit pendant le trajet.",
    "colors": [{ "name": "Noir", "hex": "#1E1E1E" }, { "name": "Rose", "hex": "#E8A3A8" }, { "name": "Beige", "hex": "#D9B48F" }],
    "points": [
      "Il peut haleter et boire.",
      "Sangles réglables.",
      "7 tailles, pour les chiens de 1 à 30 kg.",
      "Un guide pour mesurer son museau."
    ],
    "sizes": [
      "Taille 1",
      "Taille 2",
      "Taille 3",
      "Taille 4",
      "Taille 5",
      "Taille 6",
      "Taille 7"
    ],
    "optionLabel": "Taille"
  },
  {
    "id": "museliere-silicone-souple",
    "name": "Muselière panier en silicone souple",
    "category": "museliere",
    "museau": "moyen",
    "tag": "Moyens et grands chiens",
    "price": 34.9,
    "image": "assets/img/produits/museliere-silicone-souple-0.jpg",
    "images": ["assets/img/produits/museliere-silicone-souple-0.jpg", "assets/img/produits/museliere-silicone-souple-1.jpg", "assets/img/produits/museliere-silicone-souple-2.jpg"],
    "illustration": "muzzle-medium",
    "short": "Un panier en silicone souple, plus doux au contact, avec une attache rapide.",
    "description": "La version la plus douce de nos muselières panier : le silicone souple épouse la forme du museau sans le serrer. L'attache rapide la met et l'enlève en quelques secondes.",
    "colors": [{ "name": "Noir", "hex": "#1E1E1E" }, { "name": "Orange", "hex": "#F2A12E" }, { "name": "Rose", "hex": "#EE6F6A" }, { "name": "Bleu", "hex": "#2F95E6" }, { "name": "Taupe", "hex": "#B9A794" }],
    "points": [
      "Silicone souple, doux au contact.",
      "Il peut haleter et boire.",
      "Attache rapide.",
      "Tailles 3 à 8, pour les moyens et grands chiens."
    ],
    "sizes": [
      "Taille 3",
      "Taille 4",
      "Taille 5",
      "Taille 6",
      "Taille 7",
      "Taille 8"
    ],
    "optionLabel": "Taille"
  },
  {
    "id": "museliere-panier-reflechissante",
    "name": "Muselière panier réfléchissante",
    "category": "museliere",
    "museau": "moyen",
    "tag": "Moyens et grands chiens",
    "price": 19.9,
    "image": "assets/img/produits/museliere-panier-reflechissante-1.jpg",
    "images": ["assets/img/produits/museliere-panier-reflechissante-1.jpg"],
    "illustration": "muzzle-medium",
    "short": "Un panier aéré avec des bandes réfléchissantes, pour être vu le soir et dans les gares.",
    "description": "Une muselière panier respirante, avec des bandes réfléchissantes pour les promenades du soir et les quais mal éclairés. La gueule reste libre pour haleter et boire.",
    "points": [
      "Bandes réfléchissantes.",
      "Il peut haleter et boire.",
      "Sangles réglables.",
      "Tailles 0 à 6."
    ],
    "sizes": [
      "Taille 0",
      "Taille 1",
      "Taille 2",
      "Taille 3",
      "Taille 4",
      "Taille 5",
      "Taille 6"
    ],
    "optionLabel": "Taille"
  },
  {
    "id": "museliere-museau-court",
    "name": "Muselière museau court",
    "category": "museliere",
    "museau": "court",
    "tag": "Bouledogue, carlin, boxer",
    "price": 39.9,
    "image": "assets/img/produits/museliere-museau-court-1.jpg",
    "images": ["assets/img/produits/museliere-museau-court-1.jpg", "assets/img/produits/museliere-museau-court-2.jpg", "assets/img/produits/museliere-museau-court-3.jpg"],
    "illustration": "muzzle-short",
    "short": "Une forme large et peu profonde, très ouverte devant le nez, pour les chiens brachycéphales.",
    "description": "Les chiens à museau court respirent déjà moins facilement que les autres, et les muselières classiques ne leur vont pas. Celle-ci, ajourée et en matériau souple, est large et peu profonde, pour ne pas gêner la respiration. Ce modèle est rare : nous le sélectionnons spécialement pour eux.",
    "colors": [{ "name": "Noir", "hex": "#1E1E1E" }, { "name": "Gris", "hex": "#9EA3A6" }],
    "points": [
      "Pensée pour les museaux courts.",
      "Large et très ouverte devant le nez.",
      "Design ajouré et respirant, matériau souple.",
      "Tailles M (tour de tête 33 à 37 cm) et L (38 à 43 cm), en noir ou gris."
    ],
    "sizes": [
      "M",
      "L"
    ],
    "optionLabel": "Taille"
  },
  {
    "id": "gourde-inox-bol-silicone",
    "name": "Gourde inox avec bol en silicone",
    "category": "accessoire",
    "museau": null,
    "tag": "Petits et moyens chiens",
    "price": 29.9,
    "image": "assets/img/produits/gourde-inox-bol-silicone-1.jpg",
    "images": ["assets/img/produits/gourde-inox-bol-silicone-1.jpg", "assets/img/produits/gourde-inox-bol-silicone-2.jpg", "assets/img/produits/gourde-inox-bol-silicone-3.jpg", "assets/img/produits/gourde-inox-bol-silicone-4.jpg"],
    "illustration": "bottle",
    "short": "Gourde en inox de 285 ml avec un bol en silicone amovible. Pratique et durable.",
    "description": "Une gourde en inox avec un bol en silicone qui se détache. Idéale pour faire boire un petit ou moyen chien en train, en voiture ou en balade.",
    "colors": [{ "name": "Rose", "hex": "#EBB8C8" }, { "name": "Turquoise", "hex": "#5FCFC9" }],
    "points": [
      "Inox, 285 ml.",
      "Bol en silicone amovible.",
      "Pour les petits et moyens chiens."
    ],
    "sizes": [],
    "optionLabel": ""
  },
  {
    "id": "bouteille-voyage-bol-integre",
    "name": "Bouteille de voyage à bol intégré",
    "category": "accessoire",
    "museau": null,
    "tag": "Existe en 500 ml pour les grands chiens",
    "price": 24.9,
    "image": "assets/img/produits/bouteille-voyage-bol-integre-1.jpg",
    "images": ["assets/img/produits/bouteille-voyage-bol-integre-1.jpg", "assets/img/produits/bouteille-voyage-bol-integre-2.jpg", "assets/img/produits/bouteille-voyage-bol-integre-3.jpg"],
    "illustration": "bottle",
    "short": "Le bol se déplie, l'eau monte. En 300 ml ou 500 ml pour les grands chiens.",
    "description": "Une bouteille avec un bol intégré : vous appuyez, l'eau remplit le bol, il boit. Le format 500 ml est fait pour les grands chiens et les longs trajets.",
    "points": [
      "Bol intégré.",
      "Deux contenances : 300 ml ou 500 ml.",
      "S'utilise d'une main."
    ],
    "sizes": [
      "300 ml",
      "500 ml"
    ],
    "optionLabel": "Contenance"
  },
  {
    "id": "gamelle-pliable",
    "name": "Gamelle pliable en silicone",
    "category": "accessoire",
    "museau": null,
    "tag": "Tous les chiens",
    "price": 12.9,
    "image": "assets/img/produits/gamelle-pliable-1.jpg",
    "images": ["assets/img/produits/gamelle-pliable-1.jpg", "assets/img/produits/gamelle-pliable-2.jpg"],
    "illustration": "bowl",
    "short": "Se replie à plat dans la poche. Pour l'eau et les croquettes, partout.",
    "description": "Une gamelle en silicone qui se replie à plat et se glisse dans une poche ou un sac.",
    "colors": [{ "name": "Rose", "hex": "#EDB9C0" }, { "name": "Vert", "hex": "#A9C49A" }, { "name": "Bleu", "hex": "#A3BEDB" }, { "name": "Gris", "hex": "#A9ADB0" }],
    "points": [
      "Se replie à plat.",
      "Silicone.",
      "Mousqueton pour l'accrocher au sac ou à la laisse.",
      "Deux contenances : 350 ml ou 1 L."
    ],
    "sizes": [
      "350 ml",
      "1 L"
    ],
    "optionLabel": "Contenance"
  },
  {
    "id": "distributeur-sacs",
    "name": "Distributeur de sacs à déjections",
    "category": "accessoire",
    "museau": null,
    "tag": "Tous les chiens",
    "price": 9.9,
    "image": "assets/img/produits/distributeur-sacs-1.jpg",
    "images": ["assets/img/produits/distributeur-sacs-1.jpg"],
    "illustration": "dispenser",
    "short": "S'accroche à la laisse pour avoir toujours un sac sous la main.",
    "description": "Un petit distributeur en silicone en forme de goutte, qui s'accroche à la laisse ou au sac de voyage. Le sac se tire par la fente en Y.",
    "colors": [{ "name": "Rose", "hex": "#F7B6CF" }, { "name": "Fuchsia", "hex": "#EC3F96" }, { "name": "Turquoise", "hex": "#86E6DA" }, { "name": "Bleu ciel", "hex": "#9AD5F5" }, { "name": "Bleu marine", "hex": "#14309A" }, { "name": "Noir", "hex": "#1E1E1E" }, { "name": "Lilas", "hex": "#E2A6EA" }, { "name": "Rouge", "hex": "#EE2A2A" }, { "name": "Pêche", "hex": "#FBAE8E" }, { "name": "Brique", "hex": "#B9372E" }],
    "points": [
      "Silicone souple.",
      "Mousqueton pour l'accrocher à la laisse ou au sac.",
      "Fente en Y : on tire un sac d'une main.",
      "Compact."
    ],
    "sizes": [],
    "optionLabel": ""
  },
  {
    "id": "housse-banquette-hamac",
    "name": "Housse de banquette hamac",
    "category": "voiture",
    "museau": null,
    "tag": "Voiture · grands chiens",
    "price": 49.9,
    "image": "assets/img/produits/housse-banquette-hamac-1.jpg",
    "images": ["assets/img/produits/housse-banquette-hamac-1.jpg", "assets/img/produits/housse-banquette-hamac-2.jpg", "assets/img/produits/housse-banquette-hamac-3.jpg"],
    "illustration": "car-seat",
    "short": "Protège la banquette arrière et empêche votre chien de glisser vers l'avant. Imperméable.",
    "description": "La housse se fixe aux appuie-têtes avant et arrière et forme un hamac : votre chien voyage à plat, il ne glisse pas dans le pied de la banquette, et vos sièges restent propres.",
    "points": [
      "Imperméable.",
      "Forme hamac : il ne glisse pas vers l'avant.",
      "Pour les grands chiens."
    ],
    "sizes": [],
    "optionLabel": ""
  },
  {
    "id": "ceinture-securite-reglable",
    "name": "Ceinture de sécurité réglable",
    "category": "voiture",
    "museau": null,
    "tag": "Voiture · tous les chiens",
    "price": 16.9,
    "image": "assets/img/produits/ceinture-securite-reglable-1.jpg",
    "images": ["assets/img/produits/ceinture-securite-reglable-1.jpg", "assets/img/produits/ceinture-securite-reglable-2.jpg", "assets/img/produits/ceinture-securite-reglable-3.jpg"],
    "illustration": "harness",
    "short": "Relie le harnais de votre chien à la ceinture de la voiture. Longueur réglable.",
    "description": "Un chien attaché ne gêne pas le conducteur et reste à sa place en cas de freinage. Cette ceinture se clipse sur la boucle de la voiture et s'attache à son harnais.",
    "colors": [{ "name": "Noir", "hex": "#1E1E1E" }, { "name": "Violet", "hex": "#7E4BB3" }],
    "points": [
      "Se clipse sur la boucle de ceinture.",
      "Longueur réglable.",
      "À utiliser avec un harnais, jamais avec un collier."
    ],
    "sizes": [],
    "optionLabel": ""
  },
  {
    "id": "kit-premier-voyage",
    "name": "Kit premier voyage",
    "category": "kit",
    "museau": null,
    "tag": "Train ou voiture · 5 objets",
    "price": 79.9,
    "image": "assets/img/produits/kit-premier-voyage-1.jpg",
    "images": ["assets/img/produits/kit-premier-voyage-1.jpg", "assets/img/produits/museliere-panier-reglable-1.jpg", "assets/img/produits/gourde-inox-bol-silicone-1.jpg", "assets/img/produits/gamelle-pliable-1.jpg", "assets/img/produits/ceinture-securite-reglable-1.jpg", "assets/img/produits/distributeur-sacs-1.jpg"],
    "illustration": "kit",
    "short": "Muselière panier, gourde inox, gamelle pliable, ceinture de sécurité et distributeur de sacs.",
    "description": "Pour un premier voyage avec votre chien, en train ou en voiture : tout l'essentiel réuni dans un seul kit.",
    "points": [
      "La muselière panier réglable (taille au choix).",
      "La gourde inox avec bol en silicone.",
      "La gamelle pliable.",
      "La ceinture de sécurité réglable.",
      "Le distributeur de sacs."
    ],
    "components": [
      { "id": "museliere-panier-reglable", "label": "Muselière panier réglable", "size": true, "color": true },
      { "id": "gourde-inox-bol-silicone", "label": "Gourde inox", "color": true },
      { "id": "gamelle-pliable", "label": "Gamelle pliable", "size": true, "color": true },
      { "id": "ceinture-securite-reglable", "label": "Ceinture de sécurité", "size": true, "color": true },
      { "id": "distributeur-sacs", "label": "Distributeur de sacs", "color": true }
    ],
    "sizes": [],
    "optionLabel": ""
  },
  {
    "id": "kit-grand-chien",
    "name": "Kit grand chien",
    "category": "kit",
    "museau": null,
    "tag": "Grands chiens · 5 objets",
    "price": 99.9,
    "image": "assets/img/produits/kit-grand-chien-1.jpg",
    "images": ["assets/img/produits/kit-grand-chien-1.jpg", "assets/img/produits/museliere-silicone-souple-0.jpg", "assets/img/produits/bouteille-voyage-bol-integre-1.jpg", "assets/img/produits/gamelle-pliable-1.jpg", "assets/img/produits/housse-banquette-hamac-1.jpg", "assets/img/produits/ceinture-securite-reglable-1.jpg"],
    "illustration": "kit",
    "short": "Muselière en silicone souple, bouteille 500 ml, gamelle, housse de banquette et ceinture de sécurité.",
    "description": "Tout pour voyager avec un grand chien : en train avec sa muselière souple, en voiture avec la housse hamac et la ceinture.",
    "points": [
      "La muselière panier en silicone souple (taille au choix).",
      "La bouteille de voyage 500 ml.",
      "La gamelle pliable.",
      "La housse de banquette hamac.",
      "La ceinture de sécurité réglable."
    ],
    "components": [
      { "id": "museliere-silicone-souple", "label": "Muselière silicone souple", "size": true, "color": true },
      { "id": "bouteille-voyage-bol-integre", "label": "Bouteille de voyage 500 ml" },
      { "id": "gamelle-pliable", "label": "Gamelle pliable", "size": true, "color": true },
      { "id": "housse-banquette-hamac", "label": "Housse de banquette hamac", "size": true, "color": true },
      { "id": "ceinture-securite-reglable", "label": "Ceinture de sécurité", "size": true, "color": true }
    ],
    "sizes": [],
    "optionLabel": ""
  }
];

/* Kits : les choix (taille, couleur) de chaque article du kit viennent de sa fiche produit. */
root.WOUF_PRODUCTS.forEach(function (kit) {
  if (!kit.components) return;
  kit.choices = [];
  kit.components.forEach(function (c) {
    var item = root.WOUF_PRODUCTS.filter(function (p) { return p.id === c.id; })[0];
    if (!item) return;
    if (c.size && item.sizes && item.sizes.length) {
      kit.choices.push({ key: c.id + ":size", group: c.label, label: item.optionLabel || "Taille", values: item.sizes.slice() });
    }
    if (c.color && item.colors && item.colors.length) {
      kit.choices.push({ key: c.id + ":color", group: c.label, label: "Couleur", colors: item.colors.slice() });
    }
  });
});

root.WOUF_CATEGORIES = {
  museliere: "Muselières",
  accessoire: "Boire et manger",
  voiture: "Voiture",
  kit: "Kits"
};

root.WOUF_MUSEAUX = {
  court: "Museau court",
  moyen: "Museau moyen",
  long: "Museau long"
};

/* Livraison : modifier ces deux valeurs selon vos tarifs réels. */
root.WOUF_SHIPPING = { freeFrom: 49, price: 4.9 };

/* Paiement.
   mode "stripe" : paiement via Stripe Checkout (clé de test ou réelle, voir le README).
   mode "simulation" : commande simulée sur commande.html, sans Stripe ni paiement. */
root.WOUF_CHECKOUT = { mode: "stripe", endpoint: "/api/checkout" };

/* Permet aussi aux fonctions serveur (paiement) de lire ce catalogue. */
if (typeof module !== "undefined" && module.exports) {
  module.exports = { products: root.WOUF_PRODUCTS, shipping: root.WOUF_SHIPPING };
}
})(typeof window !== "undefined" ? window : globalThis);
