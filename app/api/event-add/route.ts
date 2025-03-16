import { NextResponse } from 'next/server';
import { addEventToCalendar } from '@/lib/prisma';
import { currentUser } from '@clerk/nextjs/server';
import {
  FrontEndCalendar,
  FrontEndEvent,
  SimplifiedClerkUser,
} from '@/types/calendus-type';
import logger from '@/lib/logger';
import { mapFrontendEventToBackend } from '@/lib/mapper-frontend-to-backend';
import { mapBackendCalendarToFrontend } from '@/lib/mapper-backend-to-frontend';

export interface RequestAddEventPayload {
  FrontEndEvent: FrontEndEvent;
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
  const { FrontEndEvent, calendarId }: RequestAddEventPayload =
    await request.json();
  if (FrontEndEvent === undefined) {
    logger.error('No FrontEndEvent provided');
    return NextResponse.json(
      { error: 'No FrontEndEvent provided' },
      { status: 400 },
    );
  }
  const simplifiedUser: SimplifiedClerkUser = {
    id: user.id,
    emailAddresses: [
      { emailAddress: user.emailAddresses[0].emailAddress || '' },
    ],
  };
  try {
    if (calendarId === undefined) {
      logger.info('No calendarId provided, adding to the first one');
      const ret: FrontEndCalendar = mapBackendCalendarToFrontend(
        await addEventToCalendar(
          mapFrontendEventToBackend(FrontEndEvent),
          simplifiedUser,
        ),
      );
      logger.info(
        `Added to first calendar for user ${simplifiedUser.id} with email ${simplifiedUser.emailAddresses[0].emailAddress}`,
      );
      return NextResponse.json(ret);
    } else {
      logger.info(`Adding to calendar with id: ${calendarId}`);
      const ret: FrontEndCalendar = mapBackendCalendarToFrontend(
        await addEventToCalendar(
          mapFrontendEventToBackend(FrontEndEvent),
          simplifiedUser,
          calendarId,
        ),
      );
      logger.info(
        `Added to calendar id : ${calendarId} for user ${simplifiedUser.id} with email ${simplifiedUser.emailAddresses[0].emailAddress}`,
      );
      return NextResponse.json(ret);
    }
  } catch (error) {
    logger.error(
      `Error adding to calendar: user ${simplifiedUser.id} with email ${simplifiedUser.emailAddresses[0].emailAddress}: ${error}`,
    );
    return NextResponse.json(
      { error: 'Error getting calendar' },
      { status: 500 },
    );
  }
}
