import type { ContentStatus } from "@/generated/prisma/enums";
import { STATUS_ORDER, WORDS_PER_MINUTE } from "@/lib/constants/content";

/**
 * Reglas de negocio (Quality Gates) del Content OS.
 * Funciones puras: se usan en Server Actions, en la UI (para deshabilitar
 * acciones) y en el seed. Cualquier cambio de estado DEBE pasar por aquí.
 */

export type ScriptFields = {
  hook?: string | null;
  body?: string | null;
  cta?: string | null;
};

/** Estado a partir del cual el guion tiene que tener hook y CTA. */
export const SCRIPT_GATE_STATUS: ContentStatus = "READY_TO_SHOOT";

const isBlank = (v?: string | null) => !v || v.trim().length === 0;

/** true si `status` está en o después de «Listo para grabar». */
export function requiresCompleteScript(status: ContentStatus): boolean {
  return STATUS_ORDER.indexOf(status) >= STATUS_ORDER.indexOf(SCRIPT_GATE_STATUS);
}

export type GateResult = { ok: true } | { ok: false; missing: ("hook" | "cta")[]; message: string };

/**
 * Quality gate: una pieza no puede pasar a «Listo para grabar» (ni a ningún
 * estado posterior) si `hook` o `cta` están vacíos.
 */
export function canMoveToStatus(item: ScriptFields, next: ContentStatus): GateResult {
  if (!requiresCompleteScript(next)) return { ok: true };
  const missing: ("hook" | "cta")[] = [];
  if (isBlank(item.hook)) missing.push("hook");
  if (isBlank(item.cta)) missing.push("cta");
  if (missing.length === 0) return { ok: true };
  const names = missing.map((m) => (m === "hook" ? "el hook" : "el CTA")).join(" y ");
  return {
    ok: false,
    missing,
    message: `Para pasar a «Listo para grabar» falta ${names}.`,
  };
}

/** Cuenta palabras del guion completo (hook + desarrollo + CTA). */
export function countScriptWords(item: ScriptFields): number {
  return [item.hook, item.body, item.cta]
    .filter(Boolean)
    .join(" ")
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
}

/** Duración estimada en segundos (130 palabras = 1 minuto). */
export function estimateDurationSeconds(words: number): number {
  return Math.round((words / WORDS_PER_MINUTE) * 60);
}
