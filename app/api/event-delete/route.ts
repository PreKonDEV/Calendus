import { NextResponse } from 'next/server';
import { deleteEventFromCalendar } from '@/lib/prisma';
import { currentUser } from '@clerk/nextjs/server';
import { FrontEndCalendar, SimplifiedClerkUser } from '@/types/calendus-type';
import logger from '@/lib/logger';
import { mapBackendCalendarToFrontend } from '@/lib/mapper-frontend-to-backend';

export interface RequestDeleteEventPayload {
  eventId: string;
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

  const { eventId, calendarId } = await request.json();

  if (!eventId) {
    logger.error('Missing event ID');
    return NextResponse.json({ error: 'Missing event ID' }, { status: 400 });
  }

  try {
    logger.info(
      `Deleting event with id: ${eventId}${calendarId ? ` for calendar: ${calendarId}` : ''}`,
    );
    const ret: FrontEndCalendar = mapBackendCalendarToFrontend(
      await deleteEventFromCalendar(eventId, simplifiedUser, calendarId),
    );
    logger.info(
      `Deleted event with id: ${eventId} for user ${simplifiedUser.id} with email ${simplifiedUser.emailAddresses[0].emailAddress}`,
    );
    return NextResponse.json(ret);
  } catch (error) {
    logger.error(
      `Error deleting event: user ${simplifiedUser.id} with email ${simplifiedUser.emailAddresses[0].emailAddress}: ${error}`,
    );
    return NextResponse.json(
      { error: 'Error deleting event' },
      { status: 500 },
    );
  }
}
