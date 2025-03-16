-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "clerkId" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "name" TEXT,
    "token" TEXT,
    "profilePicture" TEXT,
    "phoneNumber" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "lastLoginAt" TIMESTAMP(3),
    "lastActiveCalendarPairId" TEXT,
    "settings" JSONB NOT NULL DEFAULT '{}',
    "calendarGlobalGenerationSettings" JSONB NOT NULL DEFAULT '{}',

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CalendarPair" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "color" TEXT,
    "hasGeneratedCalendar" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "userId" TEXT NOT NULL,
    "createdCalendarLastModified" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "generatedCalendarLastModified" TIMESTAMP(3),
    "generatedCalendarSettings" JSONB NOT NULL DEFAULT '{}',

    CONSTRAINT "CalendarPair_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CreatedEvent" (
    "id" TEXT NOT NULL,
    "summary" TEXT NOT NULL,
    "start" TIMESTAMP(3) NOT NULL,
    "end" TIMESTAMP(3) NOT NULL,
    "description" TEXT,
    "location" TEXT,
    "attendees" JSONB,
    "color" TEXT,
    "calendarPairId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CreatedEvent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CreatedTask" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "dueDate" TIMESTAMP(3) NOT NULL,
    "completed" BOOLEAN NOT NULL,
    "color" TEXT,
    "calendarPairId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CreatedTask_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GeneratedEvent" (
    "id" TEXT NOT NULL,
    "summary" TEXT NOT NULL,
    "start" TIMESTAMP(3) NOT NULL,
    "end" TIMESTAMP(3) NOT NULL,
    "description" TEXT,
    "location" TEXT,
    "attendees" JSONB,
    "color" TEXT,
    "calendarPairId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "GeneratedEvent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GeneratedTask" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "dueDate" TIMESTAMP(3) NOT NULL,
    "completed" BOOLEAN NOT NULL,
    "color" TEXT,
    "calendarPairId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "GeneratedTask_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "GlobalCalendar" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "type" TEXT NOT NULL,
    "category" TEXT,
    "color" TEXT,
    "isDefaultSubscription" BOOLEAN NOT NULL DEFAULT true,
    "calendarIcs" TEXT NOT NULL,

    CONSTRAINT "GlobalCalendar_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "_UserGlobalCalendarSubscriptions" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_UserGlobalCalendarSubscriptions_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_clerkId_key" ON "User"("clerkId");

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "User_token_key" ON "User"("token");

-- CreateIndex
CREATE UNIQUE INDEX "User_phoneNumber_key" ON "User"("phoneNumber");

-- CreateIndex
CREATE UNIQUE INDEX "User_lastActiveCalendarPairId_key" ON "User"("lastActiveCalendarPairId");

-- CreateIndex
CREATE INDEX "_UserGlobalCalendarSubscriptions_B_index" ON "_UserGlobalCalendarSubscriptions"("B");

-- AddForeignKey
ALTER TABLE "User" ADD CONSTRAINT "User_lastActiveCalendarPairId_fkey" FOREIGN KEY ("lastActiveCalendarPairId") REFERENCES "CalendarPair"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CalendarPair" ADD CONSTRAINT "CalendarPair_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CreatedEvent" ADD CONSTRAINT "CreatedEvent_calendarPairId_fkey" FOREIGN KEY ("calendarPairId") REFERENCES "CalendarPair"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CreatedTask" ADD CONSTRAINT "CreatedTask_calendarPairId_fkey" FOREIGN KEY ("calendarPairId") REFERENCES "CalendarPair"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GeneratedEvent" ADD CONSTRAINT "GeneratedEvent_calendarPairId_fkey" FOREIGN KEY ("calendarPairId") REFERENCES "CalendarPair"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "GeneratedTask" ADD CONSTRAINT "GeneratedTask_calendarPairId_fkey" FOREIGN KEY ("calendarPairId") REFERENCES "CalendarPair"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_UserGlobalCalendarSubscriptions" ADD CONSTRAINT "_UserGlobalCalendarSubscriptions_A_fkey" FOREIGN KEY ("A") REFERENCES "GlobalCalendar"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_UserGlobalCalendarSubscriptions" ADD CONSTRAINT "_UserGlobalCalendarSubscriptions_B_fkey" FOREIGN KEY ("B") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
