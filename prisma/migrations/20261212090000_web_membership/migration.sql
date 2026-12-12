-- CreateTable
CREATE TABLE "web_membership" (
    "key" TEXT NOT NULL,
    "order" INTEGER NOT NULL,
    "short" TEXT NOT NULL,
    "name" JSONB NOT NULL,
    "whose" TEXT NOT NULL DEFAULT 'firm',
    "services" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "shown" BOOLEAN NOT NULL DEFAULT true,
    "logo" BYTEA,
    "logoType" TEXT,
    "logoWidth" INTEGER,
    "logoHeight" INTEGER,
    "logoHash" TEXT,
    "logoCleared" BOOLEAN NOT NULL DEFAULT false,
    "note" TEXT NOT NULL DEFAULT '',
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "updatedBy" TEXT,

    CONSTRAINT "web_membership_pkey" PRIMARY KEY ("key")
);
