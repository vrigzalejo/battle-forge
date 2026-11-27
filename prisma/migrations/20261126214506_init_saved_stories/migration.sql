-- CreateTable
CREATE TABLE "saved_stories" (
    "id" TEXT NOT NULL,
    "seed" INTEGER NOT NULL,
    "title" TEXT NOT NULL,
    "mood" TEXT NOT NULL,
    "logline" TEXT NOT NULL,
    "saved_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "saved_stories_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "saved_stories_seed_key" ON "saved_stories"("seed");
