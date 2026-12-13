/* Content OS · reglas de negocio (quality gates).
   Funciones puras: no tocan el DOM ni localStorage.
   Todo cambio de estado pasa por canMoveToStatus (store.js lo hace cumplir). */
(function (app) {
  "use strict";

  /** Estado a partir del cual el guion tiene que tener hook y CTA. */
  app.SCRIPT_GATE_STATUS = "READY_TO_SHOOT";

  function isBlank(value) {
    return !value || String(value).trim().length === 0;
  }

  /** true si el estado está en «Listo para grabar» o después. */
  app.requiresCompleteScript = function (status) {
    return app.STATUS_ORDER.indexOf(status) >= app.STATUS_ORDER.indexOf(app.SCRIPT_GATE_STATUS);
  };

  /**
   * Regla 1: una pieza no puede pasar a «Listo para grabar» (ni a ningún
   * estado posterior) si el hook o el CTA están vacíos.
   * Devuelve { ok: true } o { ok: false, missing: ["hook"|"cta"], message }.
   */
  app.canMoveToStatus = function (item, nextStatus) {
    if (app.STATUS_ORDER.indexOf(nextStatus) === -1) {
      return { ok: false, missing: [], message: "Estado desconocido: " + nextStatus };
    }
    if (!app.requiresCompleteScript(nextStatus)) return { ok: true };
    var missing = [];
    if (isBlank(item.hook)) missing.push("hook");
    if (isBlank(item.cta)) missing.push("cta");
    if (missing.length === 0) return { ok: true };
    var names = missing.map(function (m) { return m === "hook" ? "el hook" : "el CTA"; }).join(" y ");
    return { ok: false, missing: missing, message: "Para pasar a «Listo para grabar» falta " + names + "." };
  };

  /** Cuenta las palabras del guion completo (hook + desarrollo + CTA). */
  app.countScriptWords = function (item) {
    var text = [item.hook, item.body, item.cta].filter(Boolean).join(" ").trim();
    return text ? text.split(/\s+/).length : 0;
  };

  /** Duración estimada en segundos (130 palabras = 1 minuto). */
  app.estimateDurationSeconds = function (words) {
    return Math.round((words / app.WORDS_PER_MINUTE) * 60);
  };
})((window.ContentOS = window.ContentOS || {}));
