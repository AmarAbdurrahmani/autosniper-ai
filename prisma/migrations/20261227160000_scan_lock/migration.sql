-- CreateTable
CREATE TABLE "ScanLock" (
    "id" INTEGER NOT NULL DEFAULT 1,
    "startedAt" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "ScanLock_pkey" PRIMARY KEY ("id")
);
