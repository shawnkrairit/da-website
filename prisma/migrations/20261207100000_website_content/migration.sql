-- CreateTable
CREATE TABLE "web_person" (
    "slug" TEXT NOT NULL,
    "order" INTEGER NOT NULL,
    "published" JSONB,
    "draft" JSONB,
    "hidden" BOOLEAN NOT NULL DEFAULT false,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "updatedBy" TEXT,
    "publishedAt" TIMESTAMP(3),
    "publishedBy" TEXT,

    CONSTRAINT "web_person_pkey" PRIMARY KEY ("slug")
);

-- CreateTable
CREATE TABLE "web_insight" (
    "slug" TEXT NOT NULL,
    "published" JSONB,
    "draft" JSONB,
    "hidden" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "updatedBy" TEXT,
    "publishedAt" TIMESTAMP(3),
    "publishedBy" TEXT,

    CONSTRAINT "web_insight_pkey" PRIMARY KEY ("slug")
);

-- CreateTable
CREATE TABLE "content_change" (
    "id" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "userName" TEXT NOT NULL,
    "what" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "content_change_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "content_change_kind_slug_idx" ON "content_change"("kind", "slug");

