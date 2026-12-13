import { Suspense } from "react";
import { connection } from "next/server";
import { db } from "@/lib/db";
import { STATUS_LABELS } from "@/lib/constants/content";

// Fase 1: página de verificación de cimientos (base de datos + seed).
// En la Fase 2 se reemplaza por el layout con navegación a los 4 módulos.
export default function Home() {
  return (
    <Suspense fallback={<p className="p-16 text-neutral-500">Cargando…</p>}>
      <Overview />
    </Suspense>
  );
}

// Lee SQLite en cada request (Cache Components: connection() marca el render como dinámico).
async function Overview() {
  await connection();
  const [brand, pillars, contents] = await Promise.all([
    db.brandConfig.findUnique({ where: { id: "brand" } }),
    db.pillar.findMany({ orderBy: { order: "asc" }, include: { _count: { select: { contents: true } } } }),
    db.contentItem.findMany({ orderBy: { createdAt: "asc" }, include: { pillar: true } }),
  ]);

  return (
    <main className="mx-auto w-full max-w-2xl px-6 py-16 space-y-10">
      <header className="space-y-1">
        <p className="text-sm text-neutral-500">Content OS · Fase 1</p>
        <h1 className="text-2xl font-semibold tracking-tight">{brand?.name ?? "Sin marca"}</h1>
        <p className="text-neutral-500">{brand?.tagline}</p>
      </header>

      <section className="space-y-3">
        <h2 className="text-sm font-medium text-neutral-500">Pilares</h2>
        <ul className="space-y-2">
          {pillars.map((p) => (
            <li key={p.id} className="flex items-center gap-3">
              <span className="size-2.5 rounded-full" style={{ backgroundColor: p.color }} />
              <span className="flex-1">{p.name}</span>
              <span className="tabular-nums text-neutral-500">
                {p.targetPercentage} % · {p._count.contents} piezas
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="text-sm font-medium text-neutral-500">Contenidos</h2>
        <ul className="space-y-2">
          {contents.map((c) => (
            <li key={c.id} className="flex items-center gap-3">
              <span className="size-2.5 rounded-full" style={{ backgroundColor: c.pillar.color }} />
              <span className="flex-1">{c.title}</span>
              <span className="text-sm text-neutral-500">{STATUS_LABELS[c.status]}</span>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
