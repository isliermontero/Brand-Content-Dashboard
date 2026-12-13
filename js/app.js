/* Content OS · vista de la Fase 1.
   Verifica los cimientos: datos sembrados, pilares, contenidos y quality gate.
   En la Fase 2 se reemplaza por el layout con navegación a los 4 módulos. */
(function (app) {
  "use strict";

  /** Crea un elemento. Siempre textContent (nunca innerHTML) para no ejecutar datos importados. */
  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (key) {
      if (key === "text") node.textContent = attrs[key];
      else if (key === "style") Object.assign(node.style, attrs[key]);
      else if (key.indexOf("on") === 0) node.addEventListener(key.slice(2), attrs[key]);
      else node.setAttribute(key, attrs[key]);
    });
    (children || []).forEach(function (child) { if (child) node.appendChild(child); });
    return node;
  }

  function row(color, label, meta) {
    return el("li", { class: "row" }, [
      el("span", { class: "dot", style: { backgroundColor: color } }),
      el("span", { class: "grow", text: label }),
      el("span", { class: "meta", text: meta }),
    ]);
  }

  function formatDate(iso) {
    if (!iso) return "sin fecha";
    return new Date(iso).toLocaleDateString("es-UY", { day: "numeric", month: "short" });
  }

  function render() {
    var root = document.getElementById("app");
    var brand = app.store.getBrand();
    var pillars = app.store.listPillars();
    var contents = app.store.listContents();
    var pillarById = {};
    pillars.forEach(function (p) { pillarById[p.id] = p; });

    var pillarRows = pillars.map(function (p) {
      var count = contents.filter(function (c) { return c.pillarId === p.id; }).length;
      return row(p.color, p.name, p.targetPercentage + " % · " + count + (count === 1 ? " pieza" : " piezas"));
    });

    var contentRows = contents.map(function (c) {
      var pillar = pillarById[c.pillarId];
      return row(pillar ? pillar.color : "transparent", c.title,
        app.STATUS_LABELS[c.status] + " · " + formatDate(c.publishDate));
    });

    // Demostración del quality gate: las piezas que todavía no pueden pasar a «Listo para grabar».
    var gateNotices = contents
      .filter(function (c) { return !app.requiresCompleteScript(c.status); })
      .map(function (c) {
        var gate = app.canMoveToStatus(c, app.SCRIPT_GATE_STATUS);
        return el("p", {
          class: "notice" + (gate.ok ? "" : " is-blocked"),
          text: "«" + c.title + "»: " +
            (gate.ok ? "puede pasar a «" + app.STATUS_LABELS[app.SCRIPT_GATE_STATUS] + "»." : gate.message),
        });
      });

    var fileInput = el("input", { type: "file", accept: "application/json", hidden: "", onchange: onImport });

    root.replaceChildren(
      el("header", {}, [
        el("p", { class: "eyebrow", text: "Content OS · Fase 1" }),
        el("h1", { text: brand.name }),
        el("p", { class: "muted", text: brand.tagline }),
      ]),
      el("section", {}, [el("h2", { text: "Pilares" }), el("ul", { class: "list" }, pillarRows)]),
      el("section", {}, [el("h2", { text: "Contenidos" }), el("ul", { class: "list" }, contentRows)]),
      el("section", {}, [el("h2", { text: "Quality gate" })].concat(gateNotices)),
      el("section", {}, [
        el("h2", { text: "Tus datos" }),
        el("p", { class: "muted", text: "Se guardan solo en este navegador. Exportá un respaldo de vez en cuando." }),
        el("div", { class: "toolbar", style: { marginTop: "12px" } }, [
          el("button", { type: "button", text: "Exportar respaldo", onclick: app.store.exportToFile }),
          el("button", { type: "button", text: "Importar respaldo", onclick: function () { fileInput.click(); } }),
          el("button", { type: "button", text: "Restablecer datos de ejemplo", onclick: onReset }),
          fileInput,
        ]),
      ])
    );
  }

  function onImport(event) {
    var file = event.target.files[0];
    if (!file) return;
    file.text().then(function (text) {
      var result = app.store.importFromText(text);
      if (!result.ok) alert(result.message);
    });
  }

  function onReset() {
    if (confirm("Se borran tus cambios y vuelven los datos de ejemplo de wije. ¿Seguimos?")) {
      app.store.resetToSeed();
    }
  }

  app.store.init();
  app.store.subscribe(render);
  render();
})((window.ContentOS = window.ContentOS || {}));
