/* Espace d'administration Wouf Voyage */
(function () {
  "use strict";
  function $(s) { return document.querySelector(s); }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function euros(n) { return n.toFixed(2).replace(".", ",") + " €"; }
  function date(ms) {
    return new Date(ms).toLocaleString("fr-FR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });
  }
  function api(url, opts) {
    return fetch(url, Object.assign({ credentials: "same-origin", headers: { "Content-Type": "application/json" } }, opts || {}))
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (d) { d._status = r.status; return d; }); });
  }

  function showLogin() {
    $("#login-view").hidden = false;
    $("#dash-view").hidden = true;
    $("#logout").hidden = true;
    $("#email").focus();
  }
  function showDash() {
    $("#login-view").hidden = true;
    $("#dash-view").hidden = false;
    $("#logout").hidden = false;
    loadOrders();
    loadProducts();
  }

  function loadOrders() {
    $("#orders").innerHTML = '<p class="muted">Chargement des commandes…</p>';
    api("/api/admin/orders").then(function (d) {
      if (d._status === 401) return showLogin();
      if (!d.configured) {
        $("#mode").textContent = "Paiement Stripe non configuré";
        $("#stats").innerHTML = "";
        $("#sales").innerHTML = '<div class="admin-empty">Les ventes apparaîtront ici une fois Stripe configuré.</div>';
        $("#orders").innerHTML = '<div class="admin-empty">Ajoutez la variable STRIPE_SECRET_KEY sur Railway pour voir les commandes ici.</div>';
        return;
      }
      $("#mode").textContent = d.test ? "Stripe en mode test : les commandes affichées sont des tests." : "Stripe en mode réel.";
      if (d.error) { $("#orders").innerHTML = '<div class="admin-empty">' + esc(d.error) + "</div>"; return; }
      var list = d.orders || [];
      var paid = list.filter(function (o) { return o.paid; });
      var ca = paid.reduce(function (s, o) { return s + o.total; }, 0);
      $("#stats").innerHTML =
        '<div class="stat"><span>Commandes payées</span><strong>' + paid.length + "</strong></div>" +
        '<div class="stat"><span>Chiffre d\'affaires</span><strong>' + euros(ca) + "</strong></div>" +
        '<div class="stat"><span>Panier moyen</span><strong>' + euros(paid.length ? ca / paid.length : 0) + "</strong></div>";
      renderSales(paid);
      if (!list.length) { $("#orders").innerHTML = '<div class="admin-empty">Aucune commande pour le moment.</div>'; return; }
      $("#orders").innerHTML = '<div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>Commande</th><th>Client</th><th>Livraison</th><th>Articles</th><th class="num">Total</th></tr></thead><tbody>' +
        list.map(function (o) {
          return "<tr><td><strong>" + esc(o.number) + "</strong><br><span class=\"muted\">" + esc(date(o.created)) + "</span><br>" +
            (o.test ? '<span class="pill pill--test">Test</span> ' : "") + (o.paid ? '<span class="pill">Payée</span>' : '<span class="pill pill--test">Non payée</span>') +
            (o.retractation ? '<br><span class="pill pill--retract">Rétractation le ' + esc(date(new Date(o.retractation.at).getTime())) + "</span>" + (o.retractation.items ? '<br><span class="muted">' + esc(o.retractation.items) + "</span>" : "") : "") + "</td>" +
            "<td>" + esc(o.name) + "<br><a href=\"mailto:" + esc(o.email) + "\">" + esc(o.email) + "</a>" + (o.phone ? "<br>" + esc(o.phone) : "") + "</td>" +
            "<td>" + esc(o.address) + "</td>" +
            '<td><ul class="admin-items">' + o.items.map(function (i) {
              return "<li>" + i.qty + " × " + esc(i.name) + (i.details ? "<small>" + esc(i.details) + "</small>" : "") + "</li>";
            }).join("") + "</ul></td>" +
            '<td class="num"><strong>' + euros(o.total) + "</strong>" + (o.shipping ? '<br><span class="muted">dont port ' + euros(o.shipping) + "</span>" : "") + "</td></tr>";
        }).join("") + "</tbody></table></div>";
    });
  }

  // Ventes : quantités et montants par produit, puis par mois.
  function renderSales(paid) {
    if (!paid.length) { $("#sales").innerHTML = '<div class="admin-empty">Aucune vente pour le moment.</div>'; return; }
    var byProduct = {}, byMonth = {};
    paid.forEach(function (o) {
      var m = new Date(o.created).toLocaleDateString("fr-FR", { month: "long", year: "numeric" });
      if (!byMonth[m]) byMonth[m] = { orders: 0, total: 0, at: o.created };
      byMonth[m].orders += 1; byMonth[m].total += o.total;
      o.items.forEach(function (i) {
        var key = i.productId || i.name.replace(/\s*\(.*\)$/, "");
        var name = i.name.replace(/\s*\(.*\)$/, "");
        if (!byProduct[key]) byProduct[key] = { name: name, qty: 0, total: 0, variants: {} };
        var p = byProduct[key];
        p.qty += i.qty; p.total += i.total;
        var v = (i.name.match(/\((.*)\)$/) || [])[1];
        if (v) p.variants[v] = (p.variants[v] || 0) + i.qty;
      });
    });
    var prods = Object.keys(byProduct).map(function (k) { return byProduct[k]; }).sort(function (a, b) { return b.total - a.total; });
    var months = Object.keys(byMonth).map(function (k) { return { name: k, o: byMonth[k] }; }).sort(function (a, b) { return b.o.at - a.o.at; });
    $("#sales").innerHTML =
      '<h2 class="admin__h2">Par produit</h2><div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>Produit</th><th>Détail des variantes</th><th class="num">Quantité</th><th class="num">Montant</th></tr></thead><tbody>' +
      prods.map(function (p) {
        var vs = Object.keys(p.variants).map(function (v) { return esc(v) + " × " + p.variants[v]; }).join("<br>");
        return "<tr><td>" + esc(p.name) + '</td><td class="muted">' + (vs || "—") + '</td><td class="num">' + p.qty + '</td><td class="num"><strong>' + euros(p.total) + "</strong></td></tr>";
      }).join("") + "</tbody></table></div>" +
      '<h2 class="admin__h2">Par mois</h2><div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>Mois</th><th class="num">Commandes</th><th class="num">Chiffre d\'affaires</th></tr></thead><tbody>' +
      months.map(function (m) {
        return "<tr><td>" + esc(m.name.charAt(0).toUpperCase() + m.name.slice(1)) + '</td><td class="num">' + m.o.orders + '</td><td class="num"><strong>' + euros(m.o.total) + "</strong></td></tr>";
      }).join("") + "</tbody></table></div>";
  }

  var CATS = { museliere: "Muselières", accessoire: "Boire et manger", voiture: "Voiture", kit: "Kits" };
  function loadProducts() {
    api("/api/admin/products").then(function (d) {
      if (d._status === 401) return;
      $("#products").innerHTML = '<p class="muted" style="margin-bottom:12px">Livraison offerte dès ' + euros(d.shipping.freeFrom) + ", sinon " + euros(d.shipping.price) + ". Pour modifier un prix ou un produit, demandez la modification : le catalogue est dans le code du site.</p>" +
        '<div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>Produit</th><th>Catégorie</th><th>Tailles</th><th>Couleurs</th><th>Photos</th><th class="num">Prix</th></tr></thead><tbody>' +
        d.products.map(function (p) {
          return '<tr><td><a href="/produit.html?id=' + encodeURIComponent(p.id) + '" target="_blank" rel="noopener">' + esc(p.name) + "</a></td><td>" + esc(CATS[p.category] || p.category) + "</td><td>" +
            esc(p.kit ? "Au choix par article" : p.sizes.join(", ") || "—") + "</td><td>" + esc(p.colors.join(", ") || "—") + "</td><td>" + p.photos + '</td><td class="num">' + euros(p.price) + "</td></tr>";
        }).join("") + "</tbody></table></div>";
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    $("#login-form").addEventListener("submit", function (e) {
      e.preventDefault();
      var msg = $("#login-msg");
      msg.textContent = "";
      var email = $("#email").value.trim(), code = $("#code").value;
      if (!email || !code) { msg.textContent = "Saisissez votre email et votre code."; return; }
      api("/api/admin/login", { method: "POST", body: JSON.stringify({ email: email, code: code }) }).then(function (d) {
        if (d.ok) { $("#code").value = ""; showDash(); } else msg.textContent = d.error || "Connexion impossible.";
      });
    });
    $("#logout").addEventListener("click", function () {
      api("/api/admin/logout", { method: "POST" }).then(showLogin);
    });
    document.querySelectorAll("[data-tab]").forEach(function (b) {
      b.addEventListener("click", function () {
        var t = b.getAttribute("data-tab");
        document.querySelectorAll("[data-tab]").forEach(function (x) {
          var on = x === b; x.setAttribute("aria-selected", on); x.setAttribute("aria-pressed", on);
        });
        $("#tab-orders").hidden = t !== "orders";
        $("#tab-products").hidden = t !== "products";
        $("#tab-sales").hidden = t !== "sales";
      });
    });
    api("/api/admin/me").then(function (d) { if (d.ok) showDash(); else showLogin(); });
  });
})();
