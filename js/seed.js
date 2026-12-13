/* Content OS · datos de ejemplo de wije.
   Fuentes: «wije — Manifiesto de la marca» y «Estrategia de Contenido · wije» (Notion).
   createSeedData() devuelve siempre una copia nueva: se usa en el primer
   arranque y en «Restablecer datos de ejemplo». */
(function (app) {
  "use strict";

  /** Fecha de publicación a las 10:00 de Montevideo (UTC-3), en ISO. */
  function publishAt(isoDate) {
    return new Date(isoDate + "T10:00:00-03:00").toISOString();
  }

  function checklist(items) {
    return items.map(function (pair, i) {
      return { id: "chk-" + (i + 1), label: pair[0], done: pair[1] };
    });
  }

  app.createSeedData = function () {
    var now = new Date().toISOString();

    // ─── Marca (singleton) ─────────────────────────────────────────────
    var brand = {
      name: "wije",
      tagline: "Cuidá tu piel y cabello desde el agua.",
      idea: "Primero el agua",
      purpose: "Cambiar cómo miramos el agua: que la de todos los días cuide la piel y el cabello, en vez de castigarlos.",
      vision: "Que cuidar el agua sea el primer paso de cualquier rutina de cuidado, y que wije sea la marca que la gente asocia a esa idea en el Río de la Plata.",
      mission: "Elegir, explicar y acercar productos simples que mejoran el agua que toca tu cuerpo y acompañan el ritual del baño, con información honesta y atención cercana.",
      promise: "Agua más limpia sobre tu piel y cabello, sin cambiar tu rutina y sin sumar productos.",
      archetype: "Inocente (principal) · Cuidador (secundario): el guardián del agua",
      buyerPersonas: [
        {
          id: "sofia",
          name: "Sofía, alquila",
          role: "primary",
          weight: 55,
          isHypothesis: false,
          who: "Mujer de 25 a 40 años en Pocitos, Punta Carretas o Cordón. Trabaja en diseño o marketing, ingreso medio-alto. Alquila con su pareja y su mascota.",
          pains: [
            "Piel tirante y cabello opaco después de la ducha",
            "Gasta en cremas y tratamientos que no van a la causa",
            "No puede hacer obras porque alquila",
          ],
          desires: ["Lo simple y lo que dura", "Marcas locales honestas", "Un baño que se vea bien"],
          needs: ["Una mejora que pueda instalar sola, sin obras, y llevarse si se muda"],
          objections: [
            "¿Y si no encaja en mi ducha?",
            "¿Baja la presión?",
            "¿Dónde consigo el repuesto?",
            "¿Funciona de verdad o es otra promesa?",
            "En Mercado Libre hay más baratos",
          ],
        },
        {
          id: "regalo",
          name: "Regalo útil",
          role: "secondary",
          weight: 20,
          isHypothesis: true,
          who: "Quien busca un regalo práctico para fin de año, una mudanza o un cumpleaños.",
          pains: ["No sabe qué regalar que se use todos los días"],
          desires: ["Quedar bien con algo útil y lindo"],
          needs: ["Saber que va a servir en la ducha de quien lo recibe"],
          objections: ["¿Le va a servir a quien se lo regalo?"],
        },
        {
          id: "negocios",
          name: "Peluquería o estudio",
          role: "secondary",
          weight: 15,
          isHypothesis: true,
          who: "Peluquería, estudio de yoga o pilates, o posada de Montevideo.",
          pains: ["Cuidar el cabello de sus clientes con agua de la red"],
          desires: ["Un diferencial visible para sus clientes"],
          needs: ["Saber cuánto cuesta mantenerlo"],
          objections: ["¿Cuánto cuesta mantenerlo?"],
        },
        {
          id: "familia",
          name: "Familia con niños chicos",
          role: "secondary",
          weight: 10,
          isHypothesis: true,
          who: "Madre o padre con hijos chicos.",
          pains: ["Piel sensible de los chicos en la ducha diaria"],
          desires: ["Cuidar sin complicarse"],
          needs: ["Que sea seguro y fácil"],
          objections: ["¿Qué hace y qué no hace?"],
        },
      ],
      toneOfVoice: {
        summary:
          "wije es el guardián: alguien que cuida sin hacer ruido, que sabe del tema y te lo explica sin hacerte sentir menos. Más seria que divertida, premium sin ser elitista, minimalista, cálida, tranquila y confiable.",
        traits: [
          { trait: "Calma", weAre: "Pausados, frases cortas, espacio", weAreNot: "Urgentes, «últimas unidades»" },
          { trait: "Honesta", weAre: "Claros sobre lo que hace y lo que no", weAreNot: "Exagerados, técnicos para impresionar" },
          { trait: "Cercana", weAre: "Cálidos y de acá, con voseo en lo escrito", weAreNot: "Formales, distantes, de folleto" },
          { trait: "Con raíz", weAre: "Orgullosos de la historia cubana", weAreNot: "Folclóricos o exóticos de vitrina" },
          { trait: "Simple", weAre: "Una idea por mensaje", weAreNot: "Listas infinitas de beneficios" },
        ],
        writingRules: [
          "Voseo en todo lo escrito: cuidá, mirá, probá.",
          "Títulos en minúscula de oración. wije siempre en minúscula.",
          "Sin signos de exclamación ni emojis en piezas de marca.",
          "Una idea por pieza. Si hace falta un «y además», es otra pieza.",
          "Datos técnicos en segundo plano y siempre comprobables.",
          "Verbos de cuidado (cuidar, proteger, acompañar), no de guerra (eliminar, combatir).",
          "Cabello, no pelo. «Tu piel y cabello», con el posesivo una sola vez.",
          "Sin chistes ni ironía: tono sereno, amable y optimista.",
        ],
        vocabulary: {
          say: ["agua más limpia", "reduce el cloro", "piel más cómoda", "ritual", "pausa", "menos productos", "dura", "se recarga"],
          avoid: ["elimina el 99 %", "tóxicos", "agua contaminada", "cura", "skincare", "eco-friendly", "regadera", "pelo"],
        },
        examples: {
          yes: ["Cambiaste el shampoo y la crema. ¿Y el agua?", "Se pone en minutos, sin herramientas."],
          no: ["¡¡Elimina el 99 % de las toxinas del agua y transforma tu vida!!", "Instalación profesional con tecnología de última generación."],
        },
      },
      quarterlyObjectives: [
        { id: "q1-alcance", quarter: "2027-Q1", title: "Que Montevideo sepa que existimos", metric: "% de reproducciones de no seguidores en reels", target: "60 % a 80 %", stage: "TOFU" },
        { id: "q1-audiencia-local", quarter: "2027-Q1", title: "Audiencia anclada en Uruguay", metric: "% de la audiencia en Montevideo", target: "50 % o más", stage: "TOFU" },
        { id: "q1-confianza", quarter: "2027-Q1", title: "Probado en casa", metric: "Visitas al perfil sobre alcance", target: "5 % a 8 %", stage: "MOFU" },
        {
          id: "q1-consultas",
          quarter: "2027-Q1",
          title: "Primeras conversaciones de venta",
          metric: "Consultas por WhatsApp por semana",
          target: "10 o más",
          stage: "BOFU",
          notes: "Los KPIs de 90 días cuentan desde la llegada del primer lote, no desde el inicio del plan.",
        },
      ],
      cadence: {
        piecesPerMonth: 8,
        feedDays: ["monday", "thursday"],
        shootingDaysPerMonth: 1,
        notes: "Lunes: Reconocimiento (reel). Jueves: Posicionamiento, o Ventas en los jueves de venta de cada fase. Historias diarias a cargo de wije.",
      },
      updatedAt: now,
    };

    // ─── Pilares (equilibrio de la fase 1 · semanas 1–4) ───────────────
    // Colores provisorios inspirados en la paleta Poza v2; se ajustan en la Fase 2.
    var pillars = [
      {
        id: "pillar-reconocimiento",
        slug: "reconocimiento",
        name: "Reconocimiento",
        description: "Que alguien de Montevideo descubra wije y la idea «primero el agua».",
        color: "#2F6FB0",
        targetPercentage: 50,
        funnelStage: "TOFU",
        goal: "Que Montevideo descubra que el cuidado empieza por el agua",
        audienceThought: "«Nunca pensé en el agua»",
        callToAction: "Seguí la cuenta y compartilo con quien se queja del cabello opaco.",
        primaryMetric: "Reproducciones, % de no seguidores, % en Montevideo",
        order: 0,
      },
      {
        id: "pillar-posicionamiento",
        slug: "posicionamiento",
        name: "Posicionamiento",
        description: "Que confíe: ver la prueba y entender cómo funciona.",
        color: "#3E4A8C",
        targetPercentage: 35,
        funnelStage: "MOFU",
        goal: "Demostrar lo que se promete y quitar el miedo a la instalación",
        audienceThought: "«Esto lo probaron de verdad»",
        callToAction: "Guardalo para cuando cambies la ducha.",
        primaryMetric: "Guardados, compartidos, visitas al perfil",
        order: 1,
      },
      {
        id: "pillar-ventas",
        slug: "ventas",
        name: "Ventas",
        description: "Que escriba por WhatsApp o compre en Mercado Libre.",
        color: "#5FA8A0",
        targetPercentage: 15,
        funnelStage: "BOFU",
        goal: "Desarmar objeciones con honestidad y abrir la conversación",
        audienceThought: "«Lo quiero en mi ducha»",
        callToAction: "Mandanos una foto de tu ducha por WhatsApp y te decimos si es compatible.",
        primaryMetric: "Consultas por WhatsApp, ventas, reseñas",
        order: 2,
      },
    ];

    // ─── Contenidos (4 piezas en distintos estados) ────────────────────
    var contents = [
      {
        id: "content-shampoo",
        title: "Cambiaste el shampoo y la crema. ¿Y el agua?",
        status: "SCHEDULED",
        format: "REEL",
        platform: "INSTAGRAM",
        crossPostTo: ["TIKTOK", "FACEBOOK"],
        pillarId: "pillar-reconocimiento",
        series: "Primero el agua",
        publishDate: publishAt("2026-12-21"),
        hook: "Cambiaste el shampoo y la crema. ¿Y el agua?",
        body:
          "Todos los días, el agua es lo primero que te toca. Antes que la crema, antes que el shampoo. " +
          "El agua de la red es segura para tomar, pero llega con cloro, que se agrega para desinfectarla en las cañerías. " +
          "Con el agua caliente de todos los días, ese cloro puede resecar la piel y opacar el cabello. " +
          "Por eso probamos otra cosa: empezar por el agua. Un cabezal con filtro que reduce el cloro, se pone a mano y dura años.",
        cta: "Seguinos para ver la prueba de cloro que hicimos en casa.",
        bRollNotes: "Plano cenital de frascos en el estante del baño · mano abriendo la ducha · vapor a contraluz · primer plano del cabezal.",
        notes: "Etiquetar Montevideo, Pocitos y Punta Carretas. Sin música estridente.",
        checklist: checklist([
          ["Guion aprobado por Rachel", true],
          ["Grabado en la jornada de la semana 0", true],
          ["Editado y con subtítulos", true],
          ["Portada en minúscula de oración", true],
          ["Programado en Instagram", true],
        ]),
        referenceLinks: [
          { id: "ref-1", label: "Estrategia de contenido · Notion", url: "https://app.notion.com/p/435cd2a41a7881c78435d9fd04c9ce6d" },
        ],
        position: 0,
      },
      {
        id: "content-instalacion",
        title: "Instalación en un baño de alquiler",
        status: "READY_TO_SHOOT",
        format: "REEL",
        platform: "INSTAGRAM",
        crossPostTo: ["TIKTOK", "FACEBOOK"],
        pillarId: "pillar-posicionamiento",
        series: "Simple de verdad",
        publishDate: publishAt("2026-12-24"),
        hook: "Alquilás y no podés hacer obras. Mirá esto.",
        body:
          "Sacás el cabezal que tenés. Enroscás wije a mano, sin herramientas. " +
          "Abrís el agua y listo: misma presión, agua más limpia. " +
          "Y si te mudás, lo desenroscás y te lo llevás.",
        cta: "Guardalo para el día que cambies la ducha.",
        bRollNotes: "Baño real de alquiler en Cordón · manos desenroscando el cabezal viejo · cronómetro en pantalla · botón de pausa en uso.",
        notes: "Grabar en un solo plano continuo para que se vea que no hay cortes.",
        checklist: checklist([
          ["Locación confirmada", true],
          ["Cabezal de muestra cargado", false],
          ["Luz natural de mañana", false],
          ["Plano continuo de la instalación", false],
        ]),
        referenceLinks: [],
        position: 0,
      },
      {
        id: "content-compatibilidad",
        title: "¿Entra en mi ducha?",
        status: "SCRIPTING",
        format: "CAROUSEL",
        platform: "INSTAGRAM",
        crossPostTo: ["FACEBOOK"],
        pillarId: "pillar-ventas",
        series: "Lo que nos preguntan",
        publishDate: publishAt("2026-12-31"),
        hook: "La pregunta que más nos hacen: ¿entra en mi ducha?",
        body:
          "Rosca estándar de media pulgada: la de la mayoría de las duchas en Uruguay. " +
          "Si tu ducha tiene brazo fijo o flexible, sirve. " +
          "Si tenés un calefón con ducha incorporada, escribinos antes.",
        cta: "", // vacío a propósito: muestra el quality gate
        bRollNotes: "",
        notes: "Cerrar con la Guía de compatibilidad por mensaje directo al comentar AGUA.",
        checklist: checklist([
          ["Confirmar medida de rosca con la ficha de la fábrica", false],
          ["Fotos de 3 tipos de ducha", false],
        ]),
        referenceLinks: [],
        position: 0,
      },
      {
        id: "content-cuba",
        title: "De Cuba a Montevideo",
        status: "IDEA",
        format: "REEL",
        platform: "INSTAGRAM",
        crossPostTo: [],
        pillarId: "pillar-reconocimiento",
        series: "Desde la poza",
        publishDate: null,
        hook: "",
        body: "Islier cuenta por qué dos cubanos en Montevideo eligieron empezar por el agua. Pozas de agua clara, sin volver la historia la protagonista.",
        cta: "",
        bRollNotes: "",
        notes: "Desde la poza no pasa del 10 % del mix.",
        checklist: [],
        referenceLinks: [],
        position: 0,
      },
    ];

    contents.forEach(function (c) {
      c.createdAt = now;
      c.updatedAt = now;
    });

    return { version: app.SCHEMA_VERSION, brand: brand, pillars: pillars, contents: contents };
  };
})((window.ContentOS = window.ContentOS || {}));
