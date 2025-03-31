import { NextResponse } from 'next/server';
import { currentUser } from '@clerk/nextjs/server';
import { getUserCalendars } from '@/lib/prisma';
import logger from '@/lib/logger';

export async function GET() {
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

    const simplifiedUser = {
      id: clerkUser.id,
      emailAddresses: clerkUser.emailAddresses.map((email) => ({
        emailAddress: email.emailAddress,
      })),
      fullName: `${clerkUser.firstName} ${clerkUser.lastName}`,
    };

    logger.info(`Fetching calendars for user ${simplifiedUser.id}`);

    const calendars = await getUserCalendars(simplifiedUser);

    return NextResponse.json({ calendars });
  } catch (error) {
    logger.error('Error in user-calendars API:', error);
    return NextResponse.json(
      {
        error: 'Failed to fetch user calendars',
      },
      { status: 500 },
    );
  }
} 