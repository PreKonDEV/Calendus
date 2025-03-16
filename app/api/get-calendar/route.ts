import { NextResponse } from 'next/server';
import { getCalendar } from '@/lib/prisma';
import { currentUser } from '@clerk/nextjs/server';
import { FrontEndCalendar, SimplifiedClerkUser } from '@/types/calendus-type';
import logger from '@/lib/logger';
import { mapBackendCalendarToFrontend } from '@/lib/mapper-frontend-to-backend';

export interface RequestGetCalendarPayload {
  calendarId?: string;
}
export async function POST(
  request: Request,
): Promise<NextResponse<FrontEndCalendar | { error: string }>> {
  const user = await currentUser();
  if (!user) {
    logger.error('User not found');
    return NextResponse.json({ error: 'User not found' }, { status: 404 });
  }
  if (!user.emailAddresses || user.emailAddresses.length === 0) {
    logger.error('User has no email addresses');
    return NextResponse.json(
      { error: 'User has no email addresses' },
      { status: 400 },
    );
  }
  const { calendarId }: RequestGetCalendarPayload = await request.json();
  const simplifiedUser: SimplifiedClerkUser = {
    id: user.id,
    emailAddresses: [
      { emailAddress: user.emailAddresses[0].emailAddress || '' },
    ],
  };
  try {
    if (calendarId === undefined) {
      logger.info('No calendarId provided, selecting the first calendar');
      const ret = mapBackendCalendarToFrontend(
        await getCalendar(simplifiedUser),
      );
      logger.info(
        `Retrieved first calendar for user ${simplifiedUser.id} with email ${simplifiedUser.emailAddresses[0].emailAddress}`,
      );
      return NextResponse.json(ret);
    } else {
      logger.info(`Getting calendar with id: ${calendarId}`);
      const ret = mapBackendCalendarToFrontend(
        await getCalendar(simplifiedUser, calendarId),
      );
      logger.info(
        `Retrieved calendar id : ${calendarId} for user ${simplifiedUser.id} with email ${simplifiedUser.emailAddresses[0].emailAddress}`,
      );
      return NextResponse.json(ret);
    }
  } catch (error) {
    logger.error(
      `Error getting calendar: user ${simplifiedUser.id} with email ${simplifiedUser.emailAddresses[0].emailAddress}: ${error}`,
    );
    return NextResponse.json(
      { error: 'Error getting calendar' },
      { status: 500 },
    );
  }
}
