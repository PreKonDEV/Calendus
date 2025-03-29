import { NextResponse } from 'next/server';
import { currentUser } from '@clerk/nextjs/server';
import { prisma } from '@/lib/prisma';
import { CreateRuleSetInput } from '@/types/rules';

export async function PUT(
  request: Request,
  { params }: { params: { id: string } },
) {
  try {
    const clerk = await currentUser();
    if (!clerk) {
      return new NextResponse('Unauthorized', { status: 401 });
    }

    // Récupérer l'utilisateur de notre base de données basé sur le clerkId
    const user = await prisma.user.findUnique({
      where: { clerkId: clerk.id },
    });

    // Si l'utilisateur n'existe pas, retourner une erreur
    if (!user) {
      return new NextResponse('User not found', { status: 404 });
    }

    const body: CreateRuleSetInput = await request.json();

    // First, delete existing related records
    await prisma.preferredDay.deleteMany({
      where: { ruleSetId: params.id },
    });
    await prisma.timeBlock.deleteMany({
      where: { ruleSetId: params.id },
    });

    // Then update the rule set with new data
    const ruleSet = await prisma.ruleSet.update({
      where: {
        id: params.id,
        userId: user.id, // Ensure the user owns this rule set
      },
      data: {
        name: body.name,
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
        // Create new related records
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
    console.error('Error updating rule set:', error);
    return new NextResponse(`Internal Server Error: ${error.message}`, {
      status: 500,
    });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: { id: string } },
) {
  try {
    const clerk = await currentUser();
    if (!clerk) {
      return new NextResponse('Unauthorized', { status: 401 });
    }

    // Récupérer l'utilisateur de notre base de données basé sur le clerkId
    const user = await prisma.user.findUnique({
      where: { clerkId: clerk.id },
    });

    // Si l'utilisateur n'existe pas, retourner une erreur
    if (!user) {
      return new NextResponse('User not found', { status: 404 });
    }

    // Delete the rule set (related records will be deleted due to cascade)
    await prisma.ruleSet.delete({
      where: {
        id: params.id,
        userId: user.id, // Ensure the user owns this rule set
      },
    });

    return new NextResponse(null, { status: 204 });
  } catch (error: any) {
    console.error('Error deleting rule set:', error);
    return new NextResponse(`Internal Server Error: ${error.message}`, {
      status: 500,
    });
  }
}
