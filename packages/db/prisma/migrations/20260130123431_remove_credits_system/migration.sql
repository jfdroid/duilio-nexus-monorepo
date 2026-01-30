-- DropForeignKey
ALTER TABLE "credit_transactions" DROP CONSTRAINT IF EXISTS "credit_transactions_userId_fkey";

-- DropTable
DROP TABLE IF EXISTS "credit_transactions";

-- AlterTable
ALTER TABLE "users" DROP COLUMN IF EXISTS "credits";
