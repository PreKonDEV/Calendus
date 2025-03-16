import { NextResponse } from 'next/server';
import { uploadIcsCalendar } from '@/lib/prisma';
import { currentUser } from '@clerk/nextjs/server';
import { SimplifiedClerkUser } from '@/types/calendus-type';
import logger from '@/lib/logger';

export interface RequestImportCalendarPayload {
  icsString: string;
  calendarId: string;
}

export async function POST(
  request: Request,
): Promise<NextResponse<{ error: string } | { success: boolean }>> {
  const user = await currentUser();
  if (!user) {
    logger.error('User not found');
    return NextResponse.json({ error: 'User not found' }, { status: 404 });
  }
  const { icsString, calendarId }: RequestImportCalendarPayload =
    await request.json();
  if (!icsString) {
    logger.error('No icsString provided');
    return NextResponse.json(
      { error: 'No icsString provided' },
      { status: 400 },
    );
  }
  if (!user.emailAddresses || user.emailAddresses.length === 0) {
    logger.error('User has no email addresses');
    return NextResponse.json(
      { error: 'User has no email addresses' },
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
    await uploadIcsCalendar(simplifiedUser, icsString, calendarId);
  } catch (error) {
    logger.error(
      `Error uploading ics calendar for user ${simplifiedUser.id} with email ${simplifiedUser.emailAddresses[0].emailAddress} at calendarID ${calendarId} : ${error}`,
    );
    return NextResponse.json(
      { error: 'Error upserting user' },
      { status: 500 },
    );
  }
  logger.info(
    `Uploaded ics calendar for user ${simplifiedUser.id} with email ${simplifiedUser.emailAddresses[0].emailAddress} at calendarID ${calendarId}`,
  );
  return NextResponse.json({ success: true });
}
