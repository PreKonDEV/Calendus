/*
  Warnings:

  - You are about to drop the column `allowOverlapping` on the `RuleSet` table. All the data in the column will be lost.
  - You are about to drop the column `allowOverrides` on the `RuleSet` table. All the data in the column will be lost.
  - You are about to drop the column `autoAdjustWorkload` on the `RuleSet` table. All the data in the column will be lost.
  - You are about to drop the column `focusTimeEnabled` on the `RuleSet` table. All the data in the column will be lost.
  - You are about to drop the column `focusTimeEnd` on the `RuleSet` table. All the data in the column will be lost.
  - You are about to drop the column `focusTimeStart` on the `RuleSet` table. All the data in the column will be lost.
  - You are about to drop the column `limitConsecutiveRecurrences` on the `RuleSet` table. All the data in the column will be lost.
  - You are about to drop the column `lunchBreakEnabled` on the `RuleSet` table. All the data in the column will be lost.
  - You are about to drop the column `lunchBreakEnd` on the `RuleSet` table. All the data in the column will be lost.
  - You are about to drop the column `lunchBreakStart` on the `RuleSet` table. All the data in the column will be lost.
  - You are about to drop the column `maxConsecutiveRecurrences` on the `RuleSet` table. All the data in the column will be lost.
  - You are about to drop the column `maxRecurrences` on the `RuleSet` table. All the data in the column will be lost.
  - You are about to drop the column `overlapStrategy` on the `RuleSet` table. All the data in the column will be lost.
  - You are about to drop the column `preferredTimeOfDay` on the `RuleSet` table. All the data in the column will be lost.
  - You are about to drop the column `prioritizeDeadlines` on the `RuleSet` table. All the data in the column will be lost.
  - You are about to drop the column `respectHolidays` on the `RuleSet` table. All the data in the column will be lost.
  - You are about to drop the column `stressLevel` on the `RuleSet` table. All the data in the column will be lost.
  - Made the column `durationInHours` on table `CreatedTask` required. This step will fail if there are existing NULL values in that column.

*/
-- DropIndex
DROP INDEX "RuleSet_userId_idx";

-- AlterTable
ALTER TABLE "CreatedTask" ALTER COLUMN "durationInHours" SET NOT NULL,
ALTER COLUMN "durationInHours" SET DEFAULT 1;

-- AlterTable
ALTER TABLE "RuleSet" DROP COLUMN "allowOverlapping",
DROP COLUMN "allowOverrides",
DROP COLUMN "autoAdjustWorkload",
DROP COLUMN "focusTimeEnabled",
DROP COLUMN "focusTimeEnd",
DROP COLUMN "focusTimeStart",
DROP COLUMN "limitConsecutiveRecurrences",
DROP COLUMN "lunchBreakEnabled",
DROP COLUMN "lunchBreakEnd",
DROP COLUMN "lunchBreakStart",
DROP COLUMN "maxConsecutiveRecurrences",
DROP COLUMN "maxRecurrences",
DROP COLUMN "overlapStrategy",
DROP COLUMN "preferredTimeOfDay",
DROP COLUMN "prioritizeDeadlines",
DROP COLUMN "respectHolidays",
DROP COLUMN "stressLevel";
