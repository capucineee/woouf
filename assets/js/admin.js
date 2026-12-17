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
      if (!list.length) { $("#orders").innerHTML = '<div class="admin-empty">Aucune commande pour le moment.</div>'; return; }
      $("#orders").innerHTML = '<div class="admin-table-wrap"><table class="admin-table"><thead><tr><th>Commande</th><th>Client</th><th>Livraison</th><th>Articles</th><th class="num">Total</th></tr></thead><tbody>' +
        list.map(function (o) {
          return "<tr><td><strong>" + esc(o.number) + "</strong><br><span class=\"muted\">" + esc(date(o.created)) + "</span><br>" +
            (o.test ? '<span class="pill pill--test">Test</span> ' : "") + (o.paid ? '<span class="pill">Payée</span>' : '<span class="pill pill--test">Non payée</span>') + "</td>" +
            "<td>" + esc(o.name) + "<br><a href=\"mailto:" + esc(o.email) + "\">" + esc(o.email) + "</a>" + (o.phone ? "<br>" + esc(o.phone) : "") + "</td>" +
            "<td>" + esc(o.address) + "</td>" +
            '<td><ul class="admin-items">' + o.items.map(function (i) {
              return "<li>" + i.qty + " × " + esc(i.name) + (i.details ? "<small>" + esc(i.details) + "</small>" : "") + "</li>";
            }).join("") + "</ul></td>" +
            '<td class="num"><strong>' + euros(o.total) + "</strong>" + (o.shipping ? '<br><span class="muted">dont port ' + euros(o.shipping) + "</span>" : "") + "</td></tr>";
        }).join("") + "</tbody></table></div>";
    });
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
      });
    });
    api("/api/admin/me").then(function (d) { if (d.ok) showDash(); else showLogin(); });
  });
})();
