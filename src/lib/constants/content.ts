import type {
  ContentFormat,
  ContentStatus,
  FunnelStage,
  Platform,
} from "@/generated/prisma/enums";

/** Orden del pipeline (columnas del Kanban, de izquierda a derecha). */
export const STATUS_ORDER: ContentStatus[] = [
  "IDEA",
  "SCRIPTING",
  "READY_TO_SHOOT",
  "EDITING",
  "SCHEDULED",
  "PUBLISHED",
];

export const STATUS_LABELS: Record<ContentStatus, string> = {
  IDEA: "Idea",
  SCRIPTING: "Guionizando",
  READY_TO_SHOOT: "Listo para grabar",
  EDITING: "Edición",
  SCHEDULED: "Programado",
  PUBLISHED: "Publicado",
};

export const FORMAT_LABELS: Record<ContentFormat, string> = {
  REEL: "Reel",
  CAROUSEL: "Carrusel",
  STORY: "Historia",
  STATIC_POST: "Post estático",
  LONG_VIDEO: "Video largo",
  LIVE: "En vivo",
};

export const PLATFORM_LABELS: Record<Platform, string> = {
  INSTAGRAM: "Instagram",
  TIKTOK: "TikTok",
  FACEBOOK: "Facebook",
  YOUTUBE: "YouTube",
  LINKEDIN: "LinkedIn",
  WHATSAPP: "WhatsApp",
};

export const FUNNEL_LABELS: Record<FunnelStage, string> = {
  TOFU: "TOFU · Reconocimiento",
  MOFU: "MOFU · Consideración",
  BOFU: "BOFU · Conversión",
};

/** Velocidad de lectura para estimar duración de grabación. */
export const WORDS_PER_MINUTE = 130;
