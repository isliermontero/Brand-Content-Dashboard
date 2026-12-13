-- CreateTable
CREATE TABLE "BrandConfig" (
    "id" TEXT NOT NULL PRIMARY KEY DEFAULT 'brand',
    "name" TEXT NOT NULL,
    "tagline" TEXT,
    "idea" TEXT,
    "purpose" TEXT,
    "vision" TEXT,
    "mission" TEXT,
    "promise" TEXT,
    "archetype" TEXT,
    "buyerPersonas" JSONB NOT NULL,
    "toneOfVoice" JSONB NOT NULL,
    "quarterlyObjectives" JSONB NOT NULL,
    "cadence" JSONB NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "Pillar" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "description" TEXT,
    "color" TEXT NOT NULL,
    "targetPercentage" INTEGER NOT NULL,
    "funnelStage" TEXT,
    "goal" TEXT,
    "audienceThought" TEXT,
    "callToAction" TEXT,
    "primaryMetric" TEXT,
    "order" INTEGER NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "ContentItem" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "title" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'IDEA',
    "format" TEXT NOT NULL,
    "platform" TEXT NOT NULL,
    "crossPostTo" JSONB NOT NULL,
    "pillarId" TEXT NOT NULL,
    "series" TEXT,
    "publishDate" DATETIME,
    "hook" TEXT,
    "body" TEXT,
    "cta" TEXT,
    "bRollNotes" TEXT,
    "notes" TEXT,
    "checklist" JSONB NOT NULL,
    "referenceLinks" JSONB NOT NULL,
    "position" INTEGER NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "ContentItem_pillarId_fkey" FOREIGN KEY ("pillarId") REFERENCES "Pillar" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "Pillar_name_key" ON "Pillar"("name");

-- CreateIndex
CREATE UNIQUE INDEX "Pillar_slug_key" ON "Pillar"("slug");

-- CreateIndex
CREATE INDEX "ContentItem_pillarId_idx" ON "ContentItem"("pillarId");

-- CreateIndex
CREATE INDEX "ContentItem_status_position_idx" ON "ContentItem"("status", "position");

-- CreateIndex
CREATE INDEX "ContentItem_publishDate_idx" ON "ContentItem"("publishDate");
