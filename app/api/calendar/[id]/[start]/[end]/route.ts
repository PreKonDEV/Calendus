import { NextResponse, NextRequest } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import prisma, { getCalendarEventsBetweenDates } from '@/prisma/prisma';

/**
 * Handles GET requests to fetch calendar events between specific dates.
 *
 * @param request - The incoming request object.
 * @param id - The calendar ID.
 * @param start - The start date in ISO format.
 * @param end - The end date in ISO format.
 * @returns A JSON response containing the calendar events or an error message.
 *
 * Example request URL:
 * `/api/calendar/{id}/{start}/{end}`
 *
 * Example request URL:
 * `/api/calendar/123/2025-05-01/2025-05-07`
 */

type Params = Promise<{
  id: string;
  start: string;
  end: string;
}>;
export async function GET(
  req: NextRequest,
  { params }: { params: Params },
): Promise<NextResponse> {
  const { id, start, end } = await params;
  if (!id || !start || !end) {
    return NextResponse.json(
      { error: 'Calendar ID, start date, and end date are required' },
      { status: 400 },
    );
  }
  const { userId, redirectToSignIn } = await auth();
  const calendarId = id;
  const parsedStart = new Date(start);
  const parsedEnd = new Date(end);

  if (!userId) {
    return redirectToSignIn();
  }

  const user = await prisma.user.findUnique({
    where: {
      clerkId: userId,
    },
  });
  if (!user) {
    return NextResponse.json(
      {
        error:
          'User not found but clerk authenticated, perhaps database corrupted or not up to date ?',
      },
      { status: 404 },
    );
  }
  const calendarEvents = await getCalendarEventsBetweenDates(
    calendarId,
    user.id,
    parsedStart,
    parsedEnd,
  );
  return NextResponse.json({ events: calendarEvents });
}
