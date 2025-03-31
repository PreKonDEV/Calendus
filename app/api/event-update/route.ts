import { NextResponse } from 'next/server';
import { updateEventInCalendar } from '@/lib/prisma';
import { currentUser } from '@clerk/nextjs/server';
import {
  FrontEndCalendar,
  FrontEndEvent,
  SimplifiedClerkUser,
} from '@/types/calendus-type';
import logger from '@/lib/logger';
import {
  mapFrontendEventToBackend,
  mapBackendCalendarToFrontend,
} from '@/lib/mapper-frontend-to-backend';

export interface RequestUpdateEventPayload {
  FrontEndEvent: FrontEndEvent;
  calendarId?: string;
}

export async function POST(
  request: Request,
): Promise<NextResponse<FrontEndCalendar | { error: string }>> {
  const user = await currentUser();

  if (!user) {
    logger.error('No user provided');
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const simplifiedUser: SimplifiedClerkUser = {
    id: user.id,
    emailAddresses: user.emailAddresses,
    fullName: `${user.firstName || ''} ${user.lastName || ''}`.trim(),
  };

  const { FrontEndEvent, calendarId } = await request.json();

  if (!FrontEndEvent) {
    logger.error('Missing event data');
    return NextResponse.json({ error: 'Missing event data' }, { status: 400 });
  }

  if (!FrontEndEvent.id) {
    logger.error('Missing event ID');
    return NextResponse.json({ error: 'Missing event ID' }, { status: 400 });
  }

  try {
    logger.info(
      `Updating event with id: ${FrontEndEvent.id}${calendarId ? ` for calendar: ${calendarId}` : ''}`,
    );
    const ret: FrontEndCalendar = mapBackendCalendarToFrontend(
      await updateEventInCalendar(
        mapFrontendEventToBackend(FrontEndEvent),
        simplifiedUser,
        calendarId,
      ),
    );
    logger.info(
      `Updated event with id: ${FrontEndEvent.id} for user ${simplifiedUser.id} with email ${simplifiedUser.emailAddresses[0].emailAddress}`,
    );
    return NextResponse.json(ret);
  } catch (error) {
    logger.error(
      `Error updating event: user ${simplifiedUser.id} with email ${simplifiedUser.emailAddresses[0].emailAddress}: ${error}`,
    );
    return NextResponse.json(
      { error: 'Error updating event' },
      { status: 500 },
    );
  }
}
