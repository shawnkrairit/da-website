-- AlterTable
ALTER TABLE "email_log" ADD COLUMN     "cc" TEXT;

-- AlterTable
ALTER TABLE "user" ADD COLUMN     "active" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "mustChangePassword" BOOLEAN NOT NULL DEFAULT false;

-- CreateTable
CREATE TABLE "desk_department" (
    "key" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "senderName" JSONB NOT NULL,
    "sendTo" TEXT[],
    "copyTo" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "order" INTEGER NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "updatedBy" TEXT,

    CONSTRAINT "desk_department_pkey" PRIMARY KEY ("key")
);

-- CreateTable
CREATE TABLE "desk_route" (
    "source" TEXT NOT NULL,
    "department" TEXT NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "updatedBy" TEXT,

    CONSTRAINT "desk_route_pkey" PRIMARY KEY ("source")
);

-- CreateTable
CREATE TABLE "desk_setting" (
    "key" TEXT NOT NULL,
    "value" JSONB NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "updatedBy" TEXT,

    CONSTRAINT "desk_setting_pkey" PRIMARY KEY ("key")
);

