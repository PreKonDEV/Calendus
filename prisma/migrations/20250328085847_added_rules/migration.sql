-- CreateTable
CREATE TABLE "RuleSet" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "userId" TEXT NOT NULL,
    "allowOverrides" BOOLEAN NOT NULL DEFAULT false,
    "respectHolidays" BOOLEAN NOT NULL DEFAULT false,
    "autoAdjustWorkload" BOOLEAN NOT NULL DEFAULT false,
    "prioritizeDeadlines" BOOLEAN NOT NULL DEFAULT false,
    "maxEventsPerDay" INTEGER NOT NULL DEFAULT 0,
    "minGapBetweenEvents" INTEGER NOT NULL DEFAULT 0,
    "maxConsecutiveHours" INTEGER NOT NULL DEFAULT 0,
    "maxHoursPerWeek" INTEGER NOT NULL DEFAULT 0,
    "stressLevel" INTEGER NOT NULL DEFAULT 0,
    "preferredTimeOfDay" TEXT NOT NULL DEFAULT 'no-preference',
    "lunchBreakEnabled" BOOLEAN NOT NULL DEFAULT false,
    "lunchBreakStart" TEXT,
    "lunchBreakEnd" TEXT,
    "focusTimeEnabled" BOOLEAN NOT NULL DEFAULT false,
    "focusTimeStart" TEXT,
    "focusTimeEnd" TEXT,
    "allowOverlapping" BOOLEAN NOT NULL DEFAULT false,
    "overlapStrategy" TEXT NOT NULL DEFAULT 'priority',
    "maxRecurrences" TEXT NOT NULL DEFAULT 'unlimited',
    "limitConsecutiveRecurrences" BOOLEAN NOT NULL DEFAULT false,
    "maxConsecutiveRecurrences" TEXT NOT NULL DEFAULT '3',

    CONSTRAINT "RuleSet_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PreferredDay" (
    "id" TEXT NOT NULL,
    "day" TEXT NOT NULL,
    "preferred" BOOLEAN NOT NULL DEFAULT false,
    "ruleSetId" TEXT NOT NULL,

    CONSTRAINT "PreferredDay_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TimeBlock" (
    "id" TEXT NOT NULL,
    "day" TEXT NOT NULL,
    "startTime" TEXT NOT NULL,
    "endTime" TEXT NOT NULL,
    "available" BOOLEAN NOT NULL DEFAULT true,
    "ruleSetId" TEXT NOT NULL,

    CONSTRAINT "TimeBlock_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "RuleSet_userId_idx" ON "RuleSet"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "PreferredDay_ruleSetId_day_key" ON "PreferredDay"("ruleSetId", "day");

-- CreateIndex
CREATE UNIQUE INDEX "TimeBlock_ruleSetId_day_startTime_endTime_key" ON "TimeBlock"("ruleSetId", "day", "startTime", "endTime");

-- AddForeignKey
ALTER TABLE "RuleSet" ADD CONSTRAINT "RuleSet_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PreferredDay" ADD CONSTRAINT "PreferredDay_ruleSetId_fkey" FOREIGN KEY ("ruleSetId") REFERENCES "RuleSet"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TimeBlock" ADD CONSTRAINT "TimeBlock_ruleSetId_fkey" FOREIGN KEY ("ruleSetId") REFERENCES "RuleSet"("id") ON DELETE CASCADE ON UPDATE CASCADE;
