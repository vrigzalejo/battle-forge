-- CreateTable
CREATE TABLE "saved_characters" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "look" TEXT NOT NULL,
    "power" TEXT NOT NULL,
    "saved_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "user_id" TEXT NOT NULL,

    CONSTRAINT "saved_characters_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "saved_characters_user_id_saved_at_idx" ON "saved_characters"("user_id", "saved_at");

-- AddForeignKey
ALTER TABLE "saved_characters" ADD CONSTRAINT "saved_characters_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
