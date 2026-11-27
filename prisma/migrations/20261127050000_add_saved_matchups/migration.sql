-- CreateTable
CREATE TABLE "saved_matchups" (
    "id" TEXT NOT NULL,
    "name1" TEXT NOT NULL,
    "look1" TEXT NOT NULL,
    "power1" TEXT NOT NULL,
    "name2" TEXT NOT NULL,
    "look2" TEXT NOT NULL,
    "power2" TEXT NOT NULL,
    "arena" TEXT NOT NULL,
    "style" TEXT NOT NULL,
    "duration" TEXT NOT NULL,
    "tone" TEXT NOT NULL,
    "ending" TEXT NOT NULL,
    "saved_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "user_id" TEXT NOT NULL,

    CONSTRAINT "saved_matchups_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "saved_matchups_user_id_saved_at_idx" ON "saved_matchups"("user_id", "saved_at");

-- AddForeignKey
ALTER TABLE "saved_matchups" ADD CONSTRAINT "saved_matchups_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
