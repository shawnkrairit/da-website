-- CreateTable
CREATE TABLE "web_popup" (
    "id" TEXT NOT NULL,
    "title" JSONB NOT NULL,
    "imageText" TEXT NOT NULL DEFAULT '',
    "startsOn" TEXT,
    "endsOn" TEXT,
    "active" BOOLEAN NOT NULL DEFAULT false,
    "image" BYTEA NOT NULL,
    "imageType" TEXT NOT NULL,
    "imageWidth" INTEGER NOT NULL,
    "imageHeight" INTEGER NOT NULL,
    "imageHash" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "updatedBy" TEXT,

    CONSTRAINT "web_popup_pkey" PRIMARY KEY ("id")
);
