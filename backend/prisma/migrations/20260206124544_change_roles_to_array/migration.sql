-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('VIEWER', 'ATTACKER', 'ADMIN');

-- AlterTable
ALTER TABLE "users" ADD COLUMN     "role" "UserRole"[] DEFAULT ARRAY['VIEWER']::"UserRole"[],
ADD COLUMN     "username" TEXT;
