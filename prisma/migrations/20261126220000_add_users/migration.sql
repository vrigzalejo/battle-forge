-- CreateTable
CREATE TABLE "users" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "name" TEXT,
    "password_hash" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- AlterTable
DELETE FROM "saved_stories";
DROP INDEX IF EXISTS "saved_stories_seed_key";
ALTER TABLE "saved_stories" ADD COLUMN "user_id" TEXT NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "saved_stories_user_id_seed_key" ON "saved_stories"("user_id", "seed");

-- AddForeignKey
ALTER TABLE "saved_stories" ADD CONSTRAINT "saved_stories_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
