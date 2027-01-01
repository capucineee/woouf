/* Woouf Voyage — en-tête, pied de page, panier et pages boutique. */
(function () {
  "use strict";

  var PRODUCTS = window.WOUF_PRODUCTS || [];
  var CATEGORIES = window.WOUF_CATEGORIES || {};
  var SHIPPING = window.WOUF_SHIPPING || { freeFrom: 49, price: 4.9 };
  var CHECKOUT = window.WOUF_CHECKOUT || { mode: "simulation" };
  var CART_KEY = "wouf-cart";

  /* ---------- Outils ---------- */
  function euros(n) {
    return n.toLocaleString("fr-FR", { style: "currency", currency: "EUR" });
  }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function findProduct(id) {
    for (var i = 0; i < PRODUCTS.length; i++) if (PRODUCTS[i].id === id) return PRODUCTS[i];
    return null;
  }
  function $(sel, root) { return (root || document).querySelector(sel); }

  /* ---------- Illustrations (en attendant les photos) ---------- */
  var G = "#1F3329", O = "#C8A97E";
  var ILLUS = {
    "muzzle-short": '<ellipse cx="100" cy="92" rx="52" ry="40" fill="none" stroke="' + G + '" stroke-width="5"/><path d="M60 80 H140 M56 98 H144 M66 116 H134 M100 54 V130 M76 60 V126 M124 60 V126" stroke="' + G + '" stroke-width="3"/><path d="M48 70 C40 40 70 24 100 24 C130 24 160 40 152 70" fill="none" stroke="' + O + '" stroke-width="5" stroke-linecap="round"/>',
    "muzzle-medium": '<path d="M40 70 C40 50 70 44 100 44 L150 52 C166 56 168 108 150 114 L100 122 C70 122 40 112 40 92 Z" fill="none" stroke="' + G + '" stroke-width="5" stroke-linejoin="round"/><path d="M66 48 V120 M92 44 V122 M118 47 V119 M142 51 V115 M40 82 H166" stroke="' + G + '" stroke-width="3"/><path d="M40 70 C24 60 26 36 44 30" fill="none" stroke="' + O + '" stroke-width="5" stroke-linecap="round"/>',
    "muzzle-long": '<path d="M24 74 C24 56 46 50 70 50 L172 64 C182 68 182 100 172 104 L70 116 C46 116 24 108 24 92 Z" fill="none" stroke="' + G + '" stroke-width="5" stroke-linejoin="round"/><path d="M52 52 V114 M80 52 V116 M108 56 V112 M136 60 V108 M160 63 V104 M24 84 H180" stroke="' + G + '" stroke-width="3"/><path d="M24 74 C10 64 12 40 30 34" fill="none" stroke="' + O + '" stroke-width="5" stroke-linecap="round"/>',
    "bag": '<rect x="30" y="54" width="140" height="84" rx="14" fill="none" stroke="' + G + '" stroke-width="5"/><path d="M70 54 C70 26 130 26 130 54" fill="none" stroke="' + O + '" stroke-width="5" stroke-linecap="round"/><path d="M44 70 V122 M56 70 V122 M144 70 V122 M156 70 V122" stroke="' + G + '" stroke-width="3"/><rect x="76" y="76" width="48" height="34" rx="6" fill="none" stroke="' + G + '" stroke-width="3"/>',
    "bottle": '<rect x="78" y="36" width="44" height="110" rx="16" fill="none" stroke="' + G + '" stroke-width="5"/><rect x="88" y="22" width="24" height="14" rx="4" fill="none" stroke="' + G + '" stroke-width="4"/><path d="M122 46 C156 46 164 70 152 88 C144 98 128 96 122 92" fill="none" stroke="' + O + '" stroke-width="5" stroke-linecap="round"/><path d="M88 100 H112" stroke="' + G + '" stroke-width="3"/>',
    "bowl": '<path d="M40 86 H160 L146 130 H54 Z" fill="none" stroke="' + G + '" stroke-width="5" stroke-linejoin="round"/><path d="M50 98 H150 M56 112 H144" stroke="' + G + '" stroke-width="3"/><circle cx="150" cy="62" r="12" fill="none" stroke="' + O + '" stroke-width="5"/><path d="M150 74 V86" stroke="' + O + '" stroke-width="5"/>',
    "car-seat": '<path d="M30 40 L60 120 H160 L170 40" fill="none" stroke="' + G + '" stroke-width="5" stroke-linejoin="round"/><path d="M30 40 C20 30 22 20 34 20 M170 40 C180 30 178 20 166 20" fill="none" stroke="' + O + '" stroke-width="5" stroke-linecap="round"/><path d="M48 80 H166 M62 120 V140 M158 120 V140" stroke="' + G + '" stroke-width="3"/><path d="M80 60 L90 100 M110 60 L110 100 M140 60 L130 100" stroke="' + G + '" stroke-width="2" stroke-dasharray="4 6"/>',
    "harness": '<path d="M30 120 C60 120 70 60 100 60" fill="none" stroke="' + G + '" stroke-width="6" stroke-linecap="round"/><rect x="100" y="48" width="26" height="24" rx="5" fill="none" stroke="' + G + '" stroke-width="5"/><path d="M126 60 H150" stroke="' + G + '" stroke-width="5"/><circle cx="160" cy="60" r="10" fill="none" stroke="' + O + '" stroke-width="5"/><rect x="18" y="112" width="24" height="18" rx="4" fill="none" stroke="' + O + '" stroke-width="5"/>',
    "dispenser": '<rect x="70" y="50" width="60" height="80" rx="24" fill="none" stroke="' + G + '" stroke-width="5"/><path d="M100 50 V34" stroke="' + G + '" stroke-width="5"/><circle cx="100" cy="28" r="8" fill="none" stroke="' + O + '" stroke-width="5"/><path d="M100 130 C100 146 120 146 128 140" fill="none" stroke="' + O + '" stroke-width="5" stroke-linecap="round"/><path d="M82 72 H118 M82 90 H118 M82 108 H118" stroke="' + G + '" stroke-width="3"/>',
    "kit": '<rect x="34" y="62" width="132" height="76" rx="8" fill="none" stroke="' + G + '" stroke-width="5"/><path d="M34 84 H166 M100 62 V138" stroke="' + G + '" stroke-width="3"/><path d="M100 62 C84 34 62 40 72 56 M100 62 C116 34 138 40 128 56" fill="none" stroke="' + O + '" stroke-width="5" stroke-linecap="round"/>'
  };
  // Versions allégées des photos produit : "carte" (640 px) pour les listes, "mini" (200 px) pour les vignettes.
  function sized(src, kind) {
    return /^assets\/img\/produits\/[^/]+\.jpg$/.test(src) ? src.replace("assets/img/", "assets/img/" + kind + "/") : src;
  }
  function illustration(p, size) {
    if (p.image) return '<img src="' + esc(sized(p.image, "carte")) + '" alt="' + esc(p.name) + '" loading="lazy" decoding="async">';
    var s = size || 200;
    return '<svg width="' + s + '" height="' + Math.round(s * 0.8) + '" viewBox="0 0 200 160" role="img" aria-label="' + esc(p.name) + '">' + (ILLUS[p.illustration] || ILLUS.kit) + "</svg>";
  }
  window.WOUF_ILLUSTRATION = illustration;

  /* ---------- Panier (stocké dans le navigateur) ---------- */
  function getCart() {
    try { return JSON.parse(localStorage.getItem(CART_KEY)) || []; } catch (e) { return []; }
  }
  function saveCart(cart) {
    try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch (e) { /* stockage indisponible */ }
    updateCount();
  }
  function optionsLabel(l) {
    var p = findProduct(l.id);
    if (!p || !p.choices || !l.options) return "";
    var groups = [];
    p.choices.forEach(function (c) {
      var v = l.options[c.key];
      if (!v) return;
      var g = groups.filter(function (x) { return x.name === c.group; })[0];
      if (!g) { g = { name: c.group, values: [] }; groups.push(g); }
      g.values.push(v);
    });
    return groups.map(function (g) { return g.name + " : " + g.values.join(", "); }).join(" · ");
  }
  function variantLabel(l) {
    return [l.size, l.color, optionsLabel(l)].filter(Boolean).join(" · ");
  }
  function addToCart(id, size, qty, color, options) {
    var cart = getCart();
    var line = null;
    var optKey = JSON.stringify(options || {});
    for (var i = 0; i < cart.length; i++) if (cart[i].id === id && cart[i].size === (size || "") && (cart[i].color || "") === (color || "") && JSON.stringify(cart[i].options || {}) === optKey) line = cart[i];
    if (line) line.qty += qty || 1;
    else cart.push({ id: id, size: size || "", color: color || "", options: options || {}, qty: qty || 1 });
    saveCart(cart);
    var p = findProduct(id);
    toast((p ? p.name : "Produit") + " ajouté au panier.");
  }
  function cartCount() {
    return getCart().reduce(function (n, l) { return n + l.qty; }, 0);
  }
  function updateCount() {
    var n = cartCount();
    document.querySelectorAll(".cart-count").forEach(function (el) {
      el.textContent = n;
      el.hidden = n === 0;
    });
  }

  var toastTimer;
  function toast(msg) {
    var t = $("#toast");
    if (!t) {
      t = document.createElement("div");
      t.id = "toast";
      t.className = "toast";
      t.setAttribute("role", "status");
      document.body.appendChild(t);
    }
    t.innerHTML = "<span>" + esc(msg) + '</span><a href="panier.html">Voir le panier</a>';
    t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.hidden = true; }, 4000);
  }

  /* ---------- En-tête et pied de page ---------- */
  var CART_ICON = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="' + G + '" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 8h14l-1.2 11H6.2z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>';

  function renderLayout() {
    var page = document.body.getAttribute("data-page") || "";
    var links = [
      ["boutique", "boutique.html", "Boutique"],
      ["engagements", "engagements.html", "Nos engagements"],
      ["tailles", "guide-des-tailles.html", "Guide des tailles"],
      ["guides", "guides.html", "Guides de voyage"],
      ["blog", "blog.html", "Blog"]
    ];
    var nav = links.map(function (l) {
      return '<a href="' + l[1] + '"' + (page === l[0] ? ' aria-current="page"' : "") + ">" + l[2] + "</a>";
    }).join("");
    var cartLink = function (extra) {
      return '<a class="cart-link ' + (extra || "") + '" href="panier.html" aria-label="Panier">' + CART_ICON + '<span class="cart-count" hidden>0</span></a>';
    };

    var header = $("#site-header");
    if (header) {
      header.outerHTML =
        '<div class="topbar">Livraison offerte dès ' + SHIPPING.freeFrom + " € · Échange de taille gratuit · Retours 30 jours</div>" +
        '<header class="header"><div class="wrap header__inner">' +
        '<a class="brand" href="index.html"><img src="assets/img/logo.svg" alt="Woouf Voyage, accueil" width="141" height="38"><span aria-hidden="true">VOYAGE</span></a>' +
        '<div class="header__actions">' + cartLink("cart-link--mobile") +
        '<button class="menu-toggle" type="button" aria-expanded="false" aria-controls="main-nav" aria-label="Menu"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="' + G + '" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button></div>' +
        '<nav class="nav" id="main-nav" aria-label="Navigation principale">' + nav + cartLink() + "</nav>" +
        "</div></header>";
      var toggle = $(".menu-toggle");
      if (toggle) toggle.addEventListener("click", function () {
        var navEl = $("#main-nav");
        var open = navEl.classList.toggle("is-open");
        toggle.setAttribute("aria-expanded", open ? "true" : "false");
      });
    }

    var footer = $("#site-footer");
    if (footer) {
      footer.outerHTML =
        '<footer class="footer"><div class="wrap footer__inner">' +
        '<div class="footer__col footer__col--brand"><img src="assets/img/logo.svg" alt="Woouf Voyage" width="140" height="38" style="filter: brightness(0) invert(0.95)"><p>Des accessoires de voyage pensés pour le bien-être de votre chien.</p></div>' +
        '<div class="footer__col"><strong>Boutique</strong><a href="boutique.html?cat=museliere">Muselières</a><a href="boutique.html?cat=accessoire">Boire et manger</a><a href="boutique.html?cat=voiture">Voiture</a><a href="boutique.html?cat=kit">Kits</a></div>' +
        '<div class="footer__col"><strong>Aide</strong><a href="guide-des-tailles.html">Guide des tailles</a><a href="livraison-retours.html">Livraison et retours</a><a href="guides.html">Guides de voyage</a><a href="blog.html">Blog</a><a href="mailto:contact@veyliria.com">Contact</a></div>' +
        '<div class="footer__col"><strong>La marque</strong><a href="engagements.html">Nos engagements</a><a href="mentions-legales.html">Mentions légales</a><a href="mentions-legales.html#cgv">CGV</a><a href="mentions-legales.html#donnees">Données personnelles</a><a href="retractation.html">Renoncer au contrat ici</a></div>' +
        '</div><div class="wrap footer__legal"><span>© ' + new Date().getFullYear() + ' Woouf Voyage</span><a class="footer__credit" href="https://veyliria.com/studio/" target="_blank" rel="noopener">Site réalisé par <img src="assets/img/veyliria.svg" alt="" width="20" height="20"><strong>Veyliria</strong></a></div></footer>';
    }
    updateCount();
  }

  /* ---------- Carte produit ---------- */
  function productCard(p) {
    var needsChoice = (p.sizes && p.sizes.length) || (p.colors && p.colors.length) || (p.choices && p.choices.length);
    return '<article class="card">' +
      '<div class="visual visual--card">' + illustration(p, 180) + "</div>" +
      '<div class="card__body"><span class="tag">' + esc(p.tag) + "</span>" +
      '<h3 class="card__title"><a href="produit.html?id=' + encodeURIComponent(p.id) + '">' + esc(p.name) + "</a></h3>" +
      "<p>" + esc(p.short) + "</p>" +
      (p.colors && p.colors.length
        ? '<div class="card__colors" aria-label="' + p.colors.length + ' couleurs disponibles">' + p.colors.map(function (c) {
            return '<span class="dot" title="' + esc(c.name) + '" style="background:' + esc(c.hex) + '"></span>';
          }).join("") + '<span class="card__colors-label">' + p.colors.length + " couleurs</span></div>"
        : "") +
      '<div class="card__foot"><span class="price">' + euros(p.price) + "</span>" +
      (needsChoice
        ? '<a class="btn btn--small" href="produit.html?id=' + encodeURIComponent(p.id) + '">Choisir</a>'
        : '<button class="btn btn--small" type="button" data-add="' + esc(p.id) + '">Ajouter</button>') +
      "</div></div></article>";
  }
  function bindAddButtons(root) {
    root.querySelectorAll("[data-add]").forEach(function (b) {
      b.addEventListener("click", function () { addToCart(b.getAttribute("data-add"), "", 1); });
    });
  }

  /* ---------- Accueil : produits mis en avant ---------- */
  function renderFeatured() {
    var el = $("#featured");
    if (!el) return;
    var ids = (el.getAttribute("data-ids") || "").split(",");
    var list = ids.map(findProduct).filter(Boolean);
    if (el.getAttribute("data-list")) {
      el.innerHTML = list.map(function (p) {
        var bits = [p.tag];
        if (p.colors && p.colors.length > 1) bits.push(p.colors.length + " couleurs");
        if (p.sizes && p.sizes.length) bits.push(p.sizes.length > 3 ? p.sizes.length + " tailles" : p.sizes.join(", "));
        return '<a class="selection__row" href="produit.html?id=' + encodeURIComponent(p.id) + '"><span class="selection__name">' + esc(p.name) + '</span><span class="selection__meta">' + esc(bits.join(" · ")) + '</span><span class="selection__price">' + euros(p.price) + "</span></a>";
      }).join("");
      return;
    }
    el.innerHTML = list.map(productCard).join("");
    bindAddButtons(el);
  }

  /* ---------- Accueil : illustration en attendant une photo ---------- */
  /* ---------- Boutique ---------- */
  function renderShop() {
    var grid = $("#shop-grid");
    if (!grid) return;
    var filters = $("#shop-filters");
    var MUSEAUX = window.WOUF_MUSEAUX || {};
    var params = new URLSearchParams(location.search);
    var current = params.get("cat") || "all";
    var museau = params.get("museau") || "all";
    if (museau !== "all") current = "museliere";
    var cats = [["all", "Tout"]].concat(Object.keys(CATEGORIES).map(function (k) { return [k, CATEGORIES[k]]; }));
    var shapes = [["all", "Toutes les formes"]].concat(Object.keys(MUSEAUX).map(function (k) { return [k, MUSEAUX[k]]; }));

    function chips(list, attr, value) {
      return list.map(function (c) {
        return '<button class="chip" type="button" ' + attr + '="' + c[0] + '" aria-pressed="' + (c[0] === value) + '">' + esc(c[1]) + "</button>";
      }).join("");
    }
    function draw() {
      filters.innerHTML = '<div class="filters__row" role="group" aria-label="Catégorie">' + chips(cats, "data-cat", current) + "</div>" +
        (current === "museliere"
          ? '<div class="filters__row" role="group" aria-label="Forme de museau"><span class="filters__label">Forme de museau :</span>' + chips(shapes, "data-museau", museau) + ' <a href="guide-des-tailles.html" class="filters__help">Comment savoir ?</a></div>'
          : "");
      var list = PRODUCTS.filter(function (p) {
        if (current !== "all" && p.category !== current) return false;
        if (current === "museliere" && museau !== "all" && p.museau !== museau) return false;
        return true;
      });
      grid.innerHTML = list.length ? list.map(productCard).join("") : '<p class="muted">Aucun produit dans cette sélection pour le moment.</p>';
      bindAddButtons(grid);
      var count = $("#shop-count");
      if (count) count.textContent = list.length + (list.length > 1 ? " produits" : " produit");
      function sync() {
        var q = [];
        if (current !== "all") q.push("cat=" + current);
        if (current === "museliere" && museau !== "all") q.push("museau=" + museau);
        history.replaceState(null, "", "boutique.html" + (q.length ? "?" + q.join("&") : ""));
        draw();
      }
      filters.querySelectorAll("[data-cat]").forEach(function (b) {
        b.addEventListener("click", function () { current = b.getAttribute("data-cat"); museau = "all"; sync(); });
      });
      filters.querySelectorAll("[data-museau]").forEach(function (b) {
        b.addEventListener("click", function () { museau = b.getAttribute("data-museau"); sync(); });
      });
    }
    draw();
  }

  /* ---------- Fiche produit ---------- */
  function renderProduct() {
    var el = $("#product");
    if (!el) return;
    var p = findProduct(new URLSearchParams(location.search).get("id"));
    if (!p) {
      el.innerHTML = '<div class="stack"><h1>Produit introuvable</h1><p class="muted">Ce produit n\'existe pas ou n\'est plus disponible.</p><p><a class="btn" href="boutique.html">Retour à la boutique</a></p></div>';
      return;
    }
    document.title = p.name + " — Woouf Voyage";
    var metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc && p.short) metaDesc.setAttribute("content", p.short);
    // Données structurées pour Google (prix, disponibilité).
    var ld = document.createElement("script");
    ld.type = "application/ld+json";
    ld.textContent = JSON.stringify({
      "@context": "https://schema.org", "@type": "Product", name: p.name, description: p.description || p.short || "",
      image: (p.images || [p.image]).filter(Boolean).map(function (src) { return new URL(src, location.href).href; }),
      brand: { "@type": "Brand", name: "Woouf Voyage" }, sku: p.id,
      offers: { "@type": "Offer", priceCurrency: "EUR", price: p.price.toFixed(2), availability: "https://schema.org/InStock", url: location.href }
    });
    document.head.appendChild(ld);
    var isMuzzle = p.category === "museliere" || /muselière/i.test(p.optionLabel || "");
    var sizeField = p.sizes.length
      ? '<div class="field"><label for="size">' + esc(p.optionLabel || "Option") + '</label><select class="input" id="size" required><option value="">Choisir…</option>' +
        p.sizes.map(function (s) { return "<option>" + esc(s) + "</option>"; }).join("") + "</select>" +
        (isMuzzle ? '<a href="guide-des-tailles.html">Comment choisir ? Voir le guide des tailles</a>' : "") + "</div>"
      : "";
    var colors = p.colors || [];
    function swatches(name, list, legend) {
      return '<fieldset class="field swatches"><legend>' + esc(legend) + ' : <span data-color-name="' + esc(name) + '">' + esc(list[0].name) + "</span></legend><div class=\"swatches__row\">" +
        list.map(function (c, i) {
          return '<label class="swatch" title="' + esc(c.name) + '"><input type="radio" name="' + esc(name) + '" value="' + esc(c.name) + '"' + (i === 0 ? " checked" : "") + '><span style="background:' + esc(c.hex) + '"></span><span class="sr-only">' + esc(c.name) + "</span></label>";
        }).join("") + "</div></fieldset>";
    }
    var colorField = colors.length ? swatches("color", colors, "Couleur") : "";
    var choices = p.choices || [];
    var kitField = "";
    if (choices.length) {
      var groupNames = [];
      choices.forEach(function (c) { if (groupNames.indexOf(c.group) < 0) groupNames.push(c.group); });
      kitField = '<div class="kit-choices"><h2 class="kit-choices__title">Personnalisez votre kit</h2>' + groupNames.map(function (g, gi) {
        return '<div class="kit-choice"><h3><span>' + (gi + 1) + "</span>" + esc(g) + "</h3>" +
          choices.filter(function (c) { return c.group === g; }).map(function (c) {
            var name = "opt-" + c.key;
            if (c.colors) return swatches(name, c.colors, c.label);
            return '<div class="field"><label for="' + esc(name) + '">' + esc(c.label) + '</label><select class="input" id="' + esc(name) + '" data-choice="' + esc(c.key) + '"><option value="">Choisir…</option>' +
              c.values.map(function (v) { return "<option>" + esc(v) + "</option>"; }).join("") + "</select></div>";
          }).join("") + "</div>";
      }).join("") + (isMuzzle || p.category === "kit" ? '<a href="guide-des-tailles.html">Comment choisir la taille ? Voir le guide des tailles</a>' : "") + "</div>";
    }
    el.innerHTML =
      '<p class="breadcrumb"><a href="boutique.html">Boutique</a> / <a href="boutique.html?cat=' + p.category + '">' + esc(CATEGORIES[p.category] || "") + "</a></p>" +
      '<div class="product"><div class="product__visual"><div class="visual visual--square visual--product" id="main-visual">' + illustration(p, 320) + "</div>" +
      (p.images && p.images.length > 1
        ? '<div class="thumbs" role="group" aria-label="Photos du produit">' + p.images.map(function (src, i) {
            return '<button type="button" class="thumb" data-src="' + esc(src) + '" aria-label="Photo ' + (i + 1) + '" aria-pressed="' + (i === 0) + '"><img src="' + esc(sized(src, "mini")) + '" alt="" loading="lazy" decoding="async"></button>';
          }).join("") + "</div>"
        : "") +
      "</div>" +
      '<div class="product__info"><span class="tag">' + esc(p.tag) + "</span><h1>" + esc(p.name) + '</h1><span class="price">' + euros(p.price) + "</span>" +
      '<p class="muted">' + esc(p.description) + "</p>" +
      '<ul class="checklist">' + p.points.map(function (t) {
        return '<li><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#3E5B4D" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5L19 7"/></svg><span>' + esc(t) + "</span></li>";
      }).join("") + "</ul>" +
      colorField +
      sizeField +
      kitField +
      '<div class="actions" style="align-items:center"><div class="qty"><button type="button" data-q="-1" aria-label="Retirer un">−</button><input id="qty" type="number" min="1" max="20" value="1" aria-label="Quantité"><button type="button" data-q="1" aria-label="Ajouter un">+</button></div>' +
      '<button class="btn" type="button" id="add">Ajouter au panier</button></div>' +
      '<p class="form-msg" id="add-msg" role="status"></p>' +
      '<p class="muted" style="font-size:0.95rem">Livraison offerte dès ' + SHIPPING.freeFrom + " €. Échange de taille gratuit et 30 jours pour changer d'avis.</p>" +
      "</div></div>";

    el.querySelectorAll(".thumb").forEach(function (b) {
      b.addEventListener("click", function () {
        var img = $("#main-visual img");
        if (img) img.src = b.getAttribute("data-src");
        el.querySelectorAll(".thumb").forEach(function (x) { x.setAttribute("aria-pressed", x === b ? "true" : "false"); });
      });
    });
    el.querySelectorAll(".swatch input").forEach(function (r) {
      r.addEventListener("change", function () {
        var label = el.querySelector('[data-color-name="' + r.name + '"]');
        if (label) label.textContent = r.value;
      });
    });
    var qty = $("#qty");
    el.querySelectorAll("[data-q]").forEach(function (b) {
      b.addEventListener("click", function () {
        var v = Math.min(20, Math.max(1, (parseInt(qty.value, 10) || 1) + parseInt(b.getAttribute("data-q"), 10)));
        qty.value = v;
      });
    });
    function addMsg(text, isError) {
      var m = $("#add-msg");
      m.textContent = text;
      m.classList.toggle("form-msg--error", !!isError);
    }
    $("#add").addEventListener("click", function () {
      var size = $("#size") ? $("#size").value : "";
      if (p.sizes.length && !size) {
        addMsg("Choisissez d'abord " + (p.optionLabel ? "la " + p.optionLabel.toLowerCase() : "une option") + ".", true);
        $("#size").focus();
        return;
      }
      var picked = el.querySelector('input[name="color"]:checked');
      var color = picked ? picked.value : "";
      if (colors.length && !color) {
        addMsg("Choisissez d'abord une couleur.", true);
        return;
      }
      var options = {};
      for (var ci = 0; ci < choices.length; ci++) {
        var c = choices[ci];
        var v = "";
        if (c.colors) {
          var r = el.querySelector('input[name="opt-' + c.key + '"]:checked');
          v = r ? r.value : "";
        } else {
          v = el.querySelector('[data-choice="' + c.key + '"]').value;
        }
        if (!v) {
          addMsg("Choisissez " + (c.colors ? "la couleur" : "la " + c.label.toLowerCase()) + " : " + c.group + ".", true);
          return;
        }
        options[c.key] = v;
      }
      addMsg("", false);
      addToCart(p.id, size, Math.min(20, Math.max(1, parseInt(qty.value, 10) || 1)), color, options);
    });
  }

  /* ---------- Panier ---------- */
  function renderCart() {
    var el = $("#cart");
    if (!el) return;
    var cart = getCart().filter(function (l) { return findProduct(l.id); });
    if (!cart.length) {
      el.innerHTML = '<div class="stack" style="align-items:flex-start"><p class="lead">Votre panier est vide.</p><a class="btn" href="boutique.html">Découvrir la boutique</a></div>';
      return;
    }
    var subtotal = cart.reduce(function (s, l) { return s + findProduct(l.id).price * l.qty; }, 0);
    var shipping = subtotal >= SHIPPING.freeFrom ? 0 : SHIPPING.price;
    var missing = Math.max(0, SHIPPING.freeFrom - subtotal);
    var pct = Math.min(100, Math.round((subtotal / SHIPPING.freeFrom) * 100));

    el.innerHTML = '<div class="cart"><div class="cart__items">' +
      cart.map(function (l, i) {
        var p = findProduct(l.id);
        return '<div class="line"><div class="line__visual">' + illustration(p, 80) + "</div>" +
          '<div class="line__info"><a href="produit.html?id=' + encodeURIComponent(p.id) + '" style="font-weight:600;text-decoration:none">' + esc(p.name) + "</a>" +
          (variantLabel(l) ? '<span class="muted">' + esc(variantLabel(l)) + "</span>" : "") +
          '<span class="muted">' + euros(p.price) + "</span></div>" +
          '<div class="qty"><button type="button" data-line="' + i + '" data-q="-1" aria-label="Retirer un">−</button><input type="number" value="' + l.qty + '" readonly aria-label="Quantité"><button type="button" data-line="' + i + '" data-q="1" aria-label="Ajouter un">+</button></div>' +
          '<strong style="min-width:80px;text-align:right">' + euros(p.price * l.qty) + "</strong>" +
          '<button class="line__remove" type="button" data-remove="' + i + '">Retirer</button></div>';
      }).join("") +
      '</div><aside class="cart__summary" aria-label="Récapitulatif"><h2 style="font-size:1.4rem">Récapitulatif</h2>' +
      (missing > 0
        ? '<p class="muted">Plus que <strong>' + euros(missing) + "</strong> pour la livraison offerte.</p>"
        : '<p class="muted">La livraison est offerte.</p>') +
      '<div class="progress" aria-hidden="true"><span style="width:' + pct + '%"></span></div>' +
      '<div class="row"><span>Sous-total</span><span>' + euros(subtotal) + "</span></div>" +
      '<div class="row"><span>Livraison</span><span>' + (shipping ? euros(shipping) : "Offerte") + "</span></div>" +
      '<div class="row row--total"><span>Total</span><span>' + euros(subtotal + shipping) + "</span></div>" +
      '<p class="muted" style="font-size:0.8rem;margin:0">TVA non applicable, art. 293 B du CGI</p>' +
      (CHECKOUT.mode === "stripe"
        ? '<button class="btn" type="button" id="checkout-btn">Commander avec obligation de paiement</button><p class="form-msg" id="checkout-msg" role="status"></p>'
        : '<a class="btn" href="commande.html">Commander</a>') +
      '<p class="muted" style="font-size:0.85rem">En commandant, vous acceptez nos <a href="mentions-legales.html#cgv">conditions générales de vente</a>. Paiement sécurisé par Stripe. Échange de taille gratuit · 30 jours pour changer d\'avis.</p>' +
      "</aside></div>";

    el.querySelectorAll("[data-q]").forEach(function (b) {
      b.addEventListener("click", function () {
        var all = getCart().filter(function (l) { return findProduct(l.id); });
        var line = all[parseInt(b.getAttribute("data-line"), 10)];
        line.qty = Math.min(20, line.qty + parseInt(b.getAttribute("data-q"), 10));
        if (line.qty < 1) all.splice(all.indexOf(line), 1);
        saveCart(all);
        renderCart();
    renderCheckout();
    renderConfirmation();
      });
    });
    var payBtn = $("#checkout-btn");
    if (payBtn) payBtn.addEventListener("click", function () { startStripeCheckout(payBtn); });
    el.querySelectorAll("[data-remove]").forEach(function (b) {
      b.addEventListener("click", function () {
        var all = getCart().filter(function (l) { return findProduct(l.id); });
        all.splice(parseInt(b.getAttribute("data-remove"), 10), 1);
        saveCart(all);
        renderCart();
    renderCheckout();
    renderConfirmation();
      });
    });
  }


  /* ---------- Paiement Stripe Checkout ---------- */
  function startStripeCheckout(btn) {
    var msg = $("#checkout-msg");
    var items = getCart().filter(function (l) { return findProduct(l.id); });
    btn.disabled = true;
    btn.textContent = "Redirection vers le paiement…";
    msg.classList.remove("form-msg--error");
    msg.textContent = "";
    fetch(CHECKOUT.endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items: items })
    })
      .then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (data) {
          if (!r.ok || !data.url) throw new Error(data.error || "Le paiement est indisponible sur cette version du site.");
          location.href = data.url;
        });
      })
      .catch(function (err) {
        btn.disabled = false;
        btn.textContent = "Commander avec obligation de paiement";
        msg.classList.add("form-msg--error");
        msg.textContent = err && err.message && err.message.indexOf("fetch") === -1 ? err.message : "Le paiement est indisponible pour le moment.";
      });
  }

  /* ---------- Totaux ---------- */
  function totals(cart) {
    var subtotal = cart.reduce(function (s, l) { return s + findProduct(l.id).price * l.qty; }, 0);
    var shipping = subtotal >= SHIPPING.freeFrom ? 0 : SHIPPING.price;
    return { subtotal: subtotal, shipping: shipping, total: subtotal + shipping };
  }
  function summaryHtml(lines, t) {
    return lines.map(function (l) {
      return '<div class="row"><span>' + esc(l.name) + (variantLabel(l) ? " · " + esc(variantLabel(l)) : "") + " × " + l.qty + "</span><span>" + euros(l.price * l.qty) + "</span></div>";
    }).join("") +
      '<div class="row" style="border-top:1px solid var(--bordure);padding-top:12px"><span>Sous-total</span><span>' + euros(t.subtotal) + "</span></div>" +
      '<div class="row"><span>Livraison</span><span>' + (t.shipping ? euros(t.shipping) : "Offerte") + "</span></div>" +
      '<div class="row row--total"><span>Total</span><span>' + euros(t.total) + "</span></div>";
  }

  /* ---------- Commande (mode test : aucun paiement réel) ---------- */
  var ORDER_KEY = "wouf-last-order";
  function renderCheckout() {
    var el = $("#checkout");
    if (!el) return;
    // Avec Stripe, la commande se fait depuis le panier : la page de simulation n'est plus utilisée.
    if (CHECKOUT.mode === "stripe") { location.replace("panier.html"); return; }
    var cart = getCart().filter(function (l) { return findProduct(l.id); });
    if (!cart.length) {
      el.innerHTML = '<div class="stack" style="align-items:flex-start"><p class="lead">Votre panier est vide.</p><a class="btn" href="boutique.html">Découvrir la boutique</a></div>';
      return;
    }
    var lines = cart.map(function (l) { var p = findProduct(l.id); return { id: p.id, name: p.name, price: p.price, size: l.size, color: l.color || "", options: l.options || {}, qty: l.qty }; });
    var t = totals(cart);
    $("#checkout-summary").innerHTML = summaryHtml(lines, t);

    var form = $("#checkout-form");
    var msg = $("#pay-msg");
    function pay(success) {
      if (!form.checkValidity()) {
        msg.textContent = "Merci de compléter les champs obligatoires.";
        msg.classList.add("form-msg--error");
        var bad = form.querySelector(":invalid");
        if (bad) bad.focus();
        return;
      }
      if (!success) {
        msg.textContent = "Paiement refusé par la banque (simulation). Aucun montant n'a été débité. Vous pouvez réessayer.";
        msg.classList.add("form-msg--error");
        return;
      }
      var data = new FormData(form);
      var order = {
        number: "WV-" + Date.now().toString().slice(-6),
        date: new Date().toISOString(),
        test: true,
        firstName: data.get("prenom"),
        email: data.get("email"),
        address: [data.get("adresse"), data.get("cp") + " " + data.get("ville")].join(", "),
        lines: lines,
        totals: t
      };
      try { localStorage.setItem(ORDER_KEY, JSON.stringify(order)); } catch (e) { /* stockage indisponible */ }
      saveCart([]);
      location.href = "confirmation.html";
    }
    $("#pay-ok").addEventListener("click", function () { pay(true); });
    $("#pay-ko").addEventListener("click", function () { pay(false); });
    form.addEventListener("submit", function (e) { e.preventDefault(); pay(true); });
  }

  function renderConfirmation() {
    var el = $("#confirmation");
    if (!el) return;
    var sessionId = new URLSearchParams(location.search).get("session_id");
    if (sessionId) {
      el.innerHTML = '<p class="lead">Confirmation de votre paiement…</p>';
      fetch("/api/session?id=" + encodeURIComponent(sessionId))
        .then(function (r) { return r.json(); })
        .then(function (o) {
          if (!o || o.error) throw new Error();
          saveCart([]);
          el.innerHTML =
            '<div class="stack" style="max-width:720px">' +
            '<span class="eyebrow">Commande ' + esc(o.number) + "</span>" +
            "<h1>Merci" + (o.firstName ? " " + esc(o.firstName) : "") + ", votre commande est confirmée.</h1>" +
            '<p class="lead">Montant payé : ' + euros(o.amountTotal) + (o.email ? ". Le reçu a été envoyé à " + esc(o.email) : "") + ".</p>" +
            (o.test ? '<p class="test-banner">Paiement de test Stripe : aucun argent réel n\'a été débité.</p>' : "") +
            '<div class="actions"><a class="btn" href="boutique.html">Continuer mes achats</a><a class="btn btn--ghost" href="guides.html">Préparer le voyage</a></div></div>';
        })
        .catch(function () {
          el.innerHTML = '<div class="stack" style="align-items:flex-start"><h1>Merci pour votre commande</h1><p class="lead">Nous n\'avons pas pu afficher le détail, mais votre reçu vous sera envoyé par email.</p><a class="btn" href="boutique.html">Retour à la boutique</a></div>';
        });
      return;
    }
    var order = null;
    try { order = JSON.parse(localStorage.getItem(ORDER_KEY)); } catch (e) { order = null; }
    if (!order) {
      el.innerHTML = '<div class="stack" style="align-items:flex-start"><h1>Aucune commande récente</h1><a class="btn" href="boutique.html">Découvrir la boutique</a></div>';
      return;
    }
    el.innerHTML =
      '<div class="stack" style="max-width:720px">' +
      '<span class="eyebrow">Commande ' + esc(order.number) + "</span>" +
      "<h1>Merci " + esc(order.firstName) + ", votre commande est confirmée.</h1>" +
      '<p class="lead">Un email de confirmation sera envoyé à ' + esc(order.email) + ". Livraison à : " + esc(order.address) + ".</p>" +
      (order.test ? '<p class="test-banner">Commande de test : aucun paiement n\'a été effectué et aucun email n\'est réellement envoyé.</p>' : "") +
      '<div class="cart__summary" style="flex:none">' + summaryHtml(order.lines, order.totals) + "</div>" +
      '<div class="actions"><a class="btn" href="boutique.html">Continuer mes achats</a><a class="btn btn--ghost" href="guides.html">Préparer le voyage</a></div>' +
      "</div>";
  }

  /* ---------- Rétractation en ligne ---------- */
  function bindRetractation() {
    var form = $("#retract-form");
    if (!form) return;
    var confirmBox = $("#retract-confirm"), done = $("#retract-done"), msg = form.querySelector(".form-msg"), msg2 = $("#retract-msg");
    var data = null;
    function esc(t) { return String(t).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var order = $("#r-commande").value.trim().toUpperCase().replace(/^WV-?/, "");
      if (!form.checkValidity() || !/^[A-Z0-9]{8}$/.test(order)) {
        msg.textContent = !/^[A-Z0-9]{8}$/.test(order) && $("#r-commande").value ? "Le numéro de commande ressemble à WV-1A2B3C4D (8 caractères après WV-)." : "Merci de compléter les champs obligatoires.";
        msg.classList.add("form-msg--error");
        return;
      }
      msg.textContent = "";
      data = { name: $("#r-nom").value.trim(), email: $("#r-email").value.trim(), order: "WV-" + order, items: $("#r-articles").value.trim() };
      $("#retract-recap").innerHTML = "<p>Je vous notifie par la présente ma rétractation du contrat portant sur la vente des biens suivants :</p>" +
        "<p><strong>Commande :</strong> " + esc(data.order) + "<br><strong>Articles :</strong> " + esc(data.items || "toute la commande") +
        "<br><strong>Nom :</strong> " + esc(data.name) + "<br><strong>Email :</strong> " + esc(data.email) + "</p>";
      form.hidden = true; confirmBox.hidden = false; $("#retract-ok").focus();
    });
    $("#retract-back").addEventListener("click", function () { confirmBox.hidden = true; form.hidden = false; });
    $("#retract-ok").addEventListener("click", function () {
      var btn = this; btn.disabled = true; msg2.textContent = "Envoi en cours…"; msg2.classList.remove("form-msg--error");
      fetch("/api/retractation", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name: data.name, email: data.email, order: data.order, items: data.items, confirm: true }) })
        .then(function (r) { return r.json().catch(function () { return { error: "Le service est momentanément indisponible." }; }); })
        .then(function (d) {
          btn.disabled = false;
          if (!d.ok) { msg2.textContent = d.error || "Votre demande n'a pas pu être enregistrée."; msg2.classList.add("form-msg--error"); return; }
          var when = new Date(d.receivedAt).toLocaleString("fr-FR", { day: "2-digit", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" });
          confirmBox.hidden = true; done.hidden = false;
          done.innerHTML = "<h2>Accusé de réception</h2><div class=\"legal__box\"><p>Nous avons bien reçu votre rétractation" + (d.already ? " (déjà enregistrée)" : "") + ".</p>" +
            "<p><strong>Commande :</strong> " + esc(d.number) + "<br><strong>Articles :</strong> " + esc(d.items) + "<br><strong>Reçue le :</strong> " + esc(when) + "</p>" +
            (d.emailed ? "<p>Une copie de cet accusé vient de vous être envoyée par email.</p>" : "") +
            "<p>Renvoyez les produits dans les 14 jours. Nous vous indiquons l'adresse de retour par email et vous remboursons sous 14 jours.</p></div>" +
            "<div class=\"actions\"><button class=\"btn btn--ghost\" type=\"button\" onclick=\"window.print()\">Imprimer ou enregistrer en PDF</button></div>";
          done.focus();
        })
        .catch(function () { btn.disabled = false; msg2.textContent = "Connexion impossible. Réessayez ou écrivez-nous."; msg2.classList.add("form-msg--error"); });
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    renderLayout();
    renderFeatured();
    renderShop();
    renderProduct();
    renderCart();
    renderCheckout();
    renderConfirmation();
    bindRetractation();
  });
})();
