-- CreateEnum
CREATE TYPE "EventTaskType" AS ENUM ('WORK', 'ENTERTAINMENT', 'HEALTH', 'SCHOOL', 'OTHER');

-- AlterTable
ALTER TABLE "CreatedEvent" ADD COLUMN     "type" "EventTaskType" NOT NULL DEFAULT 'OTHER';

-- AlterTable
ALTER TABLE "CreatedTask" ADD COLUMN     "type" "EventTaskType" NOT NULL DEFAULT 'OTHER';

-- AlterTable
ALTER TABLE "GeneratedEvent" ADD COLUMN     "type" "EventTaskType" NOT NULL DEFAULT 'OTHER';

-- AlterTable
ALTER TABLE "GeneratedTask" ADD COLUMN     "type" "EventTaskType" NOT NULL DEFAULT 'OTHER';
