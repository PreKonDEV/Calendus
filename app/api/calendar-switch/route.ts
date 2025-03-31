import { NextResponse } from 'next/server';
import { currentUser } from '@clerk/nextjs/server';
import { PrismaClient } from '@prisma/client';
import logger from '@/lib/logger';

const prisma = new PrismaClient();

export interface RequestCalendarSwitchPayload {
  calendarId: string;
}

export async function POST(request: Request) {
  try {
    const clerkUser = await currentUser();

    if (!clerkUser) {
      return NextResponse.json(
        {
          error: 'User not authenticated',
        },
        { status: 401 },
      );
    }

    const { calendarId } =
      (await request.json()) as RequestCalendarSwitchPayload;

    if (!calendarId) {
      return NextResponse.json(
        {
          error: 'No calendar ID provided',
        },
        { status: 400 },
      );
    }

    logger.info(
      `Switching active calendar to ${calendarId} for user ${clerkUser.id}`,
    );

    // Check if the calendar belongs to this user
    const calendarPair = await prisma.calendarPair.findFirst({
      where: {
        id: calendarId,
        user: {
          clerkId: clerkUser.id,
        },
      },
    });

    if (!calendarPair) {
      return NextResponse.json(
        {
          error: 'Calendar not found or does not belong to this user',
        },
        { status: 404 },
      );
    }

    // Update the user's lastActiveCalendarPairId
    await prisma.user.update({
      where: {
        clerkId: clerkUser.id,
      },
      data: {
        lastActiveCalendarPairId: calendarId,
      },
    });

    return NextResponse.json({ success: true, activeCalendarId: calendarId });
  } catch (error) {
    logger.error('Error in calendar-switch API:', error);
    return NextResponse.json(
      {
        error: 'Failed to switch active calendar',
      },
      { status: 500 },
    );
  }
}
