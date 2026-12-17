/* Catalogue Wouf Voyage.
   Pour ajouter ou modifier un produit, il suffit d'éditer ce tableau.
   - id : identifiant unique (utilisé dans l'adresse produit.html?id=...)
   - price : prix en euros TTC
   - image : chemin d'une photo (ex. "assets/img/produits/museliere-court.jpg").
     Laisser vide ("") pour afficher l'illustration en attendant la photo.
   - sizes : tailles proposées (laisser [] si taille unique) */
(function (root) {
root.WOUF_PRODUCTS = [
  {
    id: "museliere-museau-court",
    name: "Muselière panier — museau court",
    category: "museliere",
    tag: "Bouledogue, carlin, boxer",
    price: 19.9,
    image: "",
    illustration: "muzzle-short",
    short: "Forme large et peu profonde, très ouverte devant le nez. Pensée pour les chiens brachycéphales.",
    description: "Les chiens à museau court respirent déjà moins facilement que les autres. Cette muselière panier est large, peu profonde et très ouverte devant le nez, pour ne jamais gêner la respiration. Elle tient grâce à une sangle sur la tête plutôt qu'en serrant le museau.",
    points: [
      "Il halète et boit librement.",
      "Très ouverte devant le nez, rien n'appuie sur la truffe.",
      "Maintien par sangle de tête réglable.",
      "Silicone souple, sans odeur ni bord coupant."
    ],
    sizes: ["S", "M", "L"]
  },
  {
    id: "museliere-museau-moyen",
    name: "Muselière panier — museau moyen",
    category: "museliere",
    tag: "Labrador, berger australien, beagle",
    price: 19.9,
    image: "",
    illustration: "muzzle-medium",
    short: "Le panier classique, le plus courant. Il peut haleter, boire et prendre une friandise.",
    description: "La forme qui convient à la majorité des chiens. Le panier laisse la gueule s'ouvrir : votre chien halète normalement, boit pendant le trajet et peut recevoir une friandise à travers.",
    points: [
      "Il halète, boit et prend une friandise.",
      "Silicone souple, sans odeur ni bord coupant.",
      "Sangles réglables et rembourrées.",
      "Du XS au XL."
    ],
    sizes: ["XS", "S", "M", "L", "XL"]
  },
  {
    id: "museliere-museau-long",
    name: "Muselière panier — museau long",
    category: "museliere",
    tag: "Lévrier, colley, berger allemand",
    price: 19.9,
    image: "",
    illustration: "muzzle-long",
    short: "Panier allongé et étroit, qui suit la ligne du museau sans appuyer sur le bout du nez.",
    description: "Pour les chiens dolichocéphales, une muselière classique est souvent trop courte et appuie sur le bout du nez. Ce modèle allongé suit la forme du museau et laisse la gueule s'ouvrir librement.",
    points: [
      "Forme allongée, rien n'appuie sur la truffe.",
      "Il halète et boit librement.",
      "Silicone souple, sans odeur ni bord coupant.",
      "Sangles réglables."
    ],
    sizes: ["S", "M", "L", "XL"]
  },
  {
    id: "sac-transport-cabine",
    name: "Sac de transport cabine",
    category: "transport",
    tag: "Petits chiens",
    price: 54.9,
    image: "",
    illustration: "bag",
    short: "Aéré des deux côtés, base rigide, 45 × 30 × 25 cm : le format accepté dans la plupart des trains.",
    description: "Un sac souple et pliable aux dimensions acceptées dans la plupart des trains en France (45 × 30 × 25 cm maximum). Les aérations des deux côtés et la base rigide lui permettent de voyager allongé, au calme.",
    points: [
      "Dimensions : 45 × 30 × 25 cm.",
      "Aérations en filet des deux côtés.",
      "Base rigide et coussin lavable.",
      "Poche pour les papiers et le carnet de santé."
    ],
    sizes: []
  },
  {
    id: "gourde-bol-integre",
    name: "Gourde avec bol intégré",
    category: "accessoire",
    tag: "Essentiel",
    price: 12.9,
    image: "",
    illustration: "bottle",
    short: "Une main suffit pour le faire boire, sans rien renverser. En train comme en balade.",
    description: "Le bol se déplie, vous appuyez, l'eau monte. Ce qu'il ne boit pas retourne dans la gourde. Indispensable sur un long trajet, surtout quand il fait chaud.",
    points: [
      "S'utilise d'une seule main.",
      "L'eau non bue retourne dans la gourde.",
      "Bouchon anti-fuite.",
      "Sans BPA."
    ],
    sizes: []
  },
  {
    id: "gamelle-pliable",
    name: "Gamelle pliable",
    category: "accessoire",
    tag: "Essentiel",
    price: 9.9,
    image: "",
    illustration: "bowl",
    short: "Se range à plat dans la poche. Pour l'eau et les croquettes, partout.",
    description: "Une gamelle en silicone qui se replie à plat et s'accroche au sac avec son mousqueton.",
    points: [
      "Se plie à plat.",
      "Mousqueton inclus.",
      "Silicone alimentaire, se lave facilement."
    ],
    sizes: []
  },
  {
    id: "kit-grand-chien",
    name: "Kit grand chien",
    category: "kit",
    tag: "Kit",
    price: 59.9,
    image: "",
    illustration: "kit",
    short: "Muselière panier, tapis de voyage pliable et gourde. Tout pour qu'il reste couché, au calme.",
    description: "En train, un grand chien doit porter une muselière et rester couché aux pieds de son maître. Ce kit réunit tout ce qu'il faut pour que ça se passe bien, pour lui comme pour vous.",
    points: [
      "Une muselière panier (forme et taille au choix).",
      "Un tapis de voyage pliable.",
      "Une gourde avec bol intégré."
    ],
    sizes: ["Museau court", "Museau moyen", "Museau long"]
  },
  {
    id: "kit-premier-voyage",
    name: "Kit premier voyage",
    category: "kit",
    tag: "Le plus complet",
    price: 79.9,
    image: "",
    illustration: "kit",
    short: "Sac de transport, gamelle pliable, jouet à mâcher et pochette pour le carnet de santé.",
    description: "Pour un petit chien qui part pour la première fois : tout le nécessaire dans un seul colis, et notre guide pour bien préparer le voyage.",
    points: [
      "Le sac de transport cabine.",
      "Une gamelle pliable.",
      "Un jouet à mâcher pour l'occuper.",
      "Une pochette pour le carnet de santé et les papiers."
    ],
    sizes: []
  }
];

root.WOUF_CATEGORIES = {
  museliere: "Muselières",
  transport: "Transport",
  accessoire: "Accessoires",
  kit: "Kits"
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
