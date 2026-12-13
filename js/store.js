/* Content OS · almacén de datos.
   Guarda todo en localStorage del navegador (privado, sin servidor).
   Es la ÚNICA puerta para leer y escribir: las vistas nunca tocan
   localStorage ni mutan objetos directamente.

   Modelo de datos (ver CLAUDE.md):
     data = { version, brand, pillars[], contents[] }

   Todas las escrituras devuelven { ok: true, value } o { ok: false, message }. */
(function (app) {
  "use strict";

  var data = null;
  var listeners = [];

  // ─── Utilidades ──────────────────────────────────────────────────────

  function newId(prefix) {
    var rand = (window.crypto && crypto.randomUUID)
      ? crypto.randomUUID().slice(0, 8)
      : Math.random().toString(36).slice(2, 10);
    return prefix + "-" + Date.now().toString(36) + rand;
  }

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function ok(value) { return { ok: true, value: value }; }
  function fail(message) { return { ok: false, message: message }; }

  function persist() {
    try {
      localStorage.setItem(app.STORAGE_KEY, JSON.stringify(data));
    } catch (e) {
      console.error("No se pudo guardar en localStorage", e);
    }
    listeners.forEach(function (fn) { fn(); });
  }

  function findContent(id) {
    return data.contents.find(function (c) { return c.id === id; });
  }

  function pillarExists(id) {
    return !!id && data.pillars.some(function (p) { return p.id === id; });
  }

  /** Valores por defecto de una pieza nueva (los campos de lista siempre existen). */
  function contentDefaults() {
    return {
      title: "Sin título",
      status: "IDEA",
      format: "REEL",
      platform: "INSTAGRAM",
      crossPostTo: [],
      pillarId: null,
      series: "",
      publishDate: null,
      hook: "",
      body: "",
      cta: "",
      bRollNotes: "",
      notes: "",
      checklist: [],
      referenceLinks: [],
      position: 0,
    };
  }

  /** Valida una pieza completa contra las reglas de negocio. */
  function validateContent(item) {
    // Regla 2: pilar obligatorio.
    if (!pillarExists(item.pillarId)) return "Cada contenido tiene que pertenecer a un pilar.";
    if (!item.title || !String(item.title).trim()) return "El contenido necesita un título.";
    // Regla 1: hook y CTA para «Listo para grabar» y estados posteriores.
    var gate = app.canMoveToStatus(item, item.status);
    if (!gate.ok) return gate.message;
    return null;
  }

  // ─── Carga ───────────────────────────────────────────────────────────

  app.store = {
    /** Carga desde localStorage; si no hay datos, siembra los de ejemplo. */
    init: function () {
      var raw = null;
      try { raw = localStorage.getItem(app.STORAGE_KEY); } catch (e) { /* almacenamiento bloqueado */ }
      if (raw) {
        try {
          data = JSON.parse(raw);
        } catch (e) {
          console.warn("Datos guardados ilegibles; se cargan los de ejemplo.", e);
          data = null;
        }
      }
      if (!data || data.version !== app.SCHEMA_VERSION) {
        // Futuro: migrar versiones anteriores acá en vez de resembrar.
        data = app.createSeedData();
        persist();
      }
    },

    /** Avisa cada vez que cambian los datos. Devuelve una función para desuscribirse. */
    subscribe: function (fn) {
      listeners.push(fn);
      return function () { listeners = listeners.filter(function (l) { return l !== fn; }); };
    },

    // ─── Lecturas (devuelven copias) ───────────────────────────────────

    getBrand: function () { return clone(data.brand); },

    listPillars: function () {
      return clone(data.pillars).sort(function (a, b) { return a.order - b.order; });
    },

    getPillar: function (id) {
      var p = data.pillars.find(function (x) { return x.id === id; });
      return p ? clone(p) : null;
    },

    /** filtros opcionales: { status, pillarId, format } */
    listContents: function (filters) {
      filters = filters || {};
      return clone(data.contents).filter(function (c) {
        return (!filters.status || c.status === filters.status) &&
          (!filters.pillarId || c.pillarId === filters.pillarId) &&
          (!filters.format || c.format === filters.format);
      });
    },

    getContent: function (id) {
      var c = findContent(id);
      return c ? clone(c) : null;
    },

    // ─── Contenidos ────────────────────────────────────────────────────

    createContent: function (fields) {
      var now = new Date().toISOString();
      var item = Object.assign(contentDefaults(), clone(fields || {}), {
        id: newId("content"),
        createdAt: now,
        updatedAt: now,
      });
      var error = validateContent(item);
      if (error) return fail(error);
      data.contents.push(item);
      persist();
      return ok(clone(item));
    },

    /**
     * Actualiza una pieza. Se valida el resultado completo: tampoco se puede
     * vaciar el hook o el CTA de una pieza que ya está en «Listo para grabar» o después.
     */
    updateContent: function (id, patch) {
      var current = findContent(id);
      if (!current) return fail("No existe ese contenido.");
      var next = Object.assign(clone(current), clone(patch || {}), {
        id: current.id,
        createdAt: current.createdAt,
        updatedAt: new Date().toISOString(),
      });
      var error = validateContent(next);
      if (error) return fail(error);
      Object.assign(current, next);
      persist();
      return ok(clone(current));
    },

    /** Cambio de estado (lo usará el Kanban). Pasa por el quality gate. */
    moveContent: function (id, status, position) {
      var patch = { status: status };
      if (typeof position === "number") patch.position = position;
      return app.store.updateContent(id, patch);
    },

    deleteContent: function (id) {
      var before = data.contents.length;
      data.contents = data.contents.filter(function (c) { return c.id !== id; });
      if (data.contents.length === before) return fail("No existe ese contenido.");
      persist();
      return ok(id);
    },

    // ─── Pilares ───────────────────────────────────────────────────────

    createPillar: function (fields) {
      if (!fields || !String(fields.name || "").trim()) return fail("El pilar necesita un nombre.");
      var pillar = Object.assign({
        description: "",
        color: "#3E4A8C",
        targetPercentage: 0,
        funnelStage: null,
        goal: "",
        audienceThought: "",
        callToAction: "",
        primaryMetric: "",
        order: data.pillars.length,
      }, clone(fields), { id: newId("pillar") });
      data.pillars.push(pillar);
      persist();
      return ok(clone(pillar));
    },

    updatePillar: function (id, patch) {
      var pillar = data.pillars.find(function (p) { return p.id === id; });
      if (!pillar) return fail("No existe ese pilar.");
      Object.assign(pillar, clone(patch || {}), { id: pillar.id });
      persist();
      return ok(clone(pillar));
    },

    /** Un pilar con contenidos no se puede borrar (regla 2). */
    deletePillar: function (id) {
      var used = data.contents.filter(function (c) { return c.pillarId === id; }).length;
      if (used > 0) return fail("Este pilar tiene " + used + " contenido(s). Movelos a otro pilar antes de borrarlo.");
      data.pillars = data.pillars.filter(function (p) { return p.id !== id; });
      persist();
      return ok(id);
    },

    // ─── Marca ─────────────────────────────────────────────────────────

    updateBrand: function (patch) {
      Object.assign(data.brand, clone(patch || {}), { updatedAt: new Date().toISOString() });
      persist();
      return ok(clone(data.brand));
    },

    // ─── Respaldo ──────────────────────────────────────────────────────

    /** Descarga un archivo .json con todos los datos. */
    exportToFile: function () {
      var blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
      var a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "content-os-wije-" + new Date().toISOString().slice(0, 10) + ".json";
      a.click();
      URL.revokeObjectURL(a.href);
    },

    /** Reemplaza todos los datos por los de un respaldo (texto JSON). */
    importFromText: function (text) {
      var parsed;
      try { parsed = JSON.parse(text); } catch (e) { return fail("El archivo no es un JSON válido."); }
      if (!parsed || parsed.version !== app.SCHEMA_VERSION || !parsed.brand ||
          !Array.isArray(parsed.pillars) || !Array.isArray(parsed.contents)) {
        return fail("El archivo no es un respaldo de Content OS.");
      }
      data = parsed;
      persist();
      return ok(true);
    },

    /** Borra todo y vuelve a cargar los datos de ejemplo. */
    resetToSeed: function () {
      data = app.createSeedData();
      persist();
      return ok(true);
    },
  };
})((window.ContentOS = window.ContentOS || {}));
