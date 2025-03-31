import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { currentUser } from '@clerk/nextjs/server';
import logger from '@/lib/logger';

interface SetDefaultCalendarRequest {
  calendarId: string;
}

export async function POST(request: Request): Promise<NextResponse<{ success: boolean } | { error: string }>> {
  const user = await currentUser();
  if (!user) {
    logger.error('User not found');
    return NextResponse.json({ error: 'User not found' }, { status: 404 });
  }

  try {
    const { calendarId }: SetDefaultCalendarRequest = await request.json();
    
    if (!calendarId) {
      return NextResponse.json(
        { error: 'Calendar ID is required' },
        { status: 400 },
      );
    }
    
    // Verify the calendar exists and belongs to the user
    const calendarExists = await prisma.calendarPair.findFirst({
      where: {
        id: calendarId,
        user: {
          clerkId: user.id,
        },
      },
    });
    
    if (!calendarExists) {
      return NextResponse.json(
        { error: 'Calendar not found or does not belong to user' },
        { status: 404 },
      );
    }
    
    // Update the user's last active calendar pair
    await prisma.user.update({
      where: {
        clerkId: user.id,
      },
      data: {
        lastActiveCalendarPairId: calendarId,
      },
    });
    
    logger.info(`Set default calendar ${calendarId} for user ${user.id}`);
    
    return NextResponse.json({ success: true });
  } catch (error) {
    logger.error(`Error setting default calendar for user ${user.id}: ${error}`);
    return NextResponse.json(
      { error: 'Error setting default calendar' },
      { status: 500 },
    );
  }
} 