-- CreateTable
CREATE TABLE "Company" (
    "id" SERIAL NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "legalName" TEXT,
    "cin" TEXT,
    "website" TEXT,
    "status" TEXT,
    "industry" TEXT,
    "sector" TEXT,
    "services" TEXT,
    "state" TEXT NOT NULL,
    "city" TEXT NOT NULL,
    "placeSlug" TEXT NOT NULL,
    "precision" TEXT NOT NULL DEFAULT 'city',
    "dpiitRecognised" BOOLEAN NOT NULL DEFAULT true,
    "source" TEXT NOT NULL DEFAULT 'dpiit',
    "sourceAsOf" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Company_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Company_slug_key" ON "Company"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "Company_cin_key" ON "Company"("cin");

-- CreateIndex
CREATE INDEX "Company_placeSlug_idx" ON "Company"("placeSlug");

-- CreateIndex
CREATE INDEX "Company_state_idx" ON "Company"("state");

-- CreateIndex
CREATE INDEX "Company_industry_idx" ON "Company"("industry");

-- CreateIndex
CREATE INDEX "Company_name_idx" ON "Company"("name");

