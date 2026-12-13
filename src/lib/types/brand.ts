/**
 * Forma de los campos Json de BrandConfig y ContentItem.
 * Prisma guarda Json sin validar: estos tipos son el contrato.
 */

export type BuyerPersona = {
  id: string;
  name: string; // «Sofía, alquila»
  role: "primary" | "secondary";
  weight: number; // % del contenido dirigido a este perfil
  isHypothesis: boolean; // perfil aún no validado con clientes reales
  who: string;
  pains: string[];
  desires: string[];
  needs: string[];
  objections: string[];
};

export type ToneTrait = {
  trait: string;
  weAre: string;
  weAreNot: string;
};

export type ToneOfVoice = {
  summary: string;
  traits: ToneTrait[];
  writingRules: string[];
  vocabulary: { say: string[]; avoid: string[] };
  examples: { yes: string[]; no: string[] };
};

export type QuarterlyObjective = {
  id: string;
  quarter: string; // «2027-Q1»
  title: string;
  metric: string;
  target: string;
  stage?: "TOFU" | "MOFU" | "BOFU";
  notes?: string;
};

export type PublishingCadence = {
  piecesPerMonth: number;
  feedDays: string[]; // ["monday", "thursday"]
  shootingDaysPerMonth: number;
  notes?: string;
};

export type ChecklistItem = {
  id: string;
  label: string;
  done: boolean;
};

export type ReferenceLink = {
  id: string;
  label: string;
  url: string;
};
