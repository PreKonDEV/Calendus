import { NextResponse } from 'next/server';
import { currentUser } from '@clerk/nextjs/server';
import { prisma } from '@/lib/prisma';
import { CreateRuleSetInput } from '@/types/rules';

export async function POST(request: Request) {
  try {
    const clerk = await currentUser();
    if (!clerk) {
      return new NextResponse('Unauthorized', { status: 401 });
    }

    // Récupérer l'utilisateur de notre base de données basé sur le clerkId
    let user = await prisma.user.findUnique({
      where: { clerkId: clerk.id },
    });

    // Si l'utilisateur n'existe pas encore, le créer
    if (!user) {
      user = await prisma.user.create({
        data: {
          clerkId: clerk.id,
          email: clerk.emailAddresses[0]?.emailAddress || '',
          name:
            `${clerk.firstName || ''} ${clerk.lastName || ''}`.trim() || null,
        },
      });
    }

    const body: CreateRuleSetInput = await request.json();

    console.log('User ID from DB:', user.id);
    console.log('Clerk ID:', clerk.id);
    console.log('Request body:', body);

    // Create the rule set with all its related data
    const ruleSet = await prisma.ruleSet.create({
      data: {
        name: body.name,
        userId: user.id, // Utiliser l'ID de notre base de données, pas l'ID Clerk
        // General Constraints
        allowOverrides: body.allowOverrides,
        respectHolidays: body.respectHolidays,
        autoAdjustWorkload: body.autoAdjustWorkload,
        prioritizeDeadlines: body.prioritizeDeadlines,
        // Workload Limits
        maxEventsPerDay: body.maxEventsPerDay,
        minGapBetweenEvents: body.minGapBetweenEvents,
        maxConsecutiveHours: body.maxConsecutiveHours,
        maxHoursPerWeek: body.maxHoursPerWeek,
        stressLevel: body.stressLevel,
        // Preferences
        preferredTimeOfDay: body.preferredTimeOfDay,
        // Lunch Break Settings
        lunchBreakEnabled: body.lunchBreakEnabled,
        lunchBreakStart: body.lunchBreakStart,
        lunchBreakEnd: body.lunchBreakEnd,
        // Focus Time Settings
        focusTimeEnabled: body.focusTimeEnabled,
        focusTimeStart: body.focusTimeStart,
        focusTimeEnd: body.focusTimeEnd,
        // Overlapping & Recurrence Settings
        allowOverlapping: body.allowOverlapping,
        overlapStrategy: body.overlapStrategy,
        maxRecurrences: body.maxRecurrences,
        limitConsecutiveRecurrences: body.limitConsecutiveRecurrences,
        maxConsecutiveRecurrences: body.maxConsecutiveRecurrences,
        // Create related records
        preferredDays: {
          create:
            body.preferredDays && Array.isArray(body.preferredDays)
              ? body.preferredDays.map((day) => ({
                  day: day.day,
                  preferred: day.preferred,
                }))
              : [],
        },
        timeBlocks: {
          create:
            body.timeBlocks && Array.isArray(body.timeBlocks)
              ? body.timeBlocks.map((block) => ({
                  day: block.day,
                  startTime: block.startTime,
                  endTime: block.endTime,
                  available: block.available,
                }))
              : [],
        },
      },
      include: {
        preferredDays: true,
        timeBlocks: true,
      },
    });

    return NextResponse.json(ruleSet);
  } catch (error: any) {
    console.error('Error creating rule set:', error);
    return new NextResponse(`Internal Server Error: ${error.message}`, {
      status: 500,
    });
  }
}
