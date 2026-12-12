-- CreateTable
CREATE TABLE "site_check" (
    "id" TEXT NOT NULL,
    "ranAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "ranBy" TEXT NOT NULL,
    "result" JSONB NOT NULL,

    CONSTRAINT "site_check_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "site_check_ranAt_idx" ON "site_check"("ranAt");
