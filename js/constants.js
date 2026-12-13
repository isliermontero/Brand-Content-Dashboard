/* Content OS · constantes y etiquetas en español.
   Las claves (IDEA, REEL…) son las que se guardan en los datos;
   las etiquetas son lo único que ve la persona. */
(function (app) {
  "use strict";

  /** Orden del pipeline = columnas del Kanban, de izquierda a derecha. */
  app.STATUS_ORDER = ["IDEA", "SCRIPTING", "READY_TO_SHOOT", "EDITING", "SCHEDULED", "PUBLISHED"];

  app.STATUS_LABELS = {
    IDEA: "Idea",
    SCRIPTING: "Guionizando",
    READY_TO_SHOOT: "Listo para grabar",
    EDITING: "Edición",
    SCHEDULED: "Programado",
    PUBLISHED: "Publicado",
  };

  app.FORMAT_LABELS = {
    REEL: "Reel",
    CAROUSEL: "Carrusel",
    STORY: "Historia",
    STATIC_POST: "Post estático",
    LONG_VIDEO: "Video largo",
    LIVE: "En vivo",
  };

  app.PLATFORM_LABELS = {
    INSTAGRAM: "Instagram",
    TIKTOK: "TikTok",
    FACEBOOK: "Facebook",
    YOUTUBE: "YouTube",
    LINKEDIN: "LinkedIn",
    WHATSAPP: "WhatsApp",
  };

  app.FUNNEL_LABELS = {
    TOFU: "TOFU · Reconocimiento",
    MOFU: "MOFU · Consideración",
    BOFU: "BOFU · Conversión",
  };

  /** Velocidad de lectura para estimar la duración de grabación. */
  app.WORDS_PER_MINUTE = 130;

  /** Clave de localStorage. Si cambia la forma de los datos, subí la versión y migrá en store.js. */
  app.STORAGE_KEY = "contentos:wije";
  app.SCHEMA_VERSION = 1;
})((window.ContentOS = window.ContentOS || {}));
