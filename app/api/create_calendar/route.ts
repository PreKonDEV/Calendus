import { NextResponse, NextRequest } from 'next/server';
import { createCalendar } from '@/lib/prisma'; // Adjust the import path as necessary
import { auth } from '@clerk/nextjs/server';

interface CreateCalendarRequest {
  calendarName: string;
  calendarDescription: string;
  calendarColor?: string;
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  const { userId, redirectToSignIn } = await auth();
  let calendar;
  if (!userId) {
    return NextResponse.redirect(redirectToSignIn());
  }
  const {
    calendarName,
    calendarDescription,
    calendarColor,
  }: CreateCalendarRequest = await request.json();
  if (!calendarName || !calendarDescription) {
    return NextResponse.json(
      { error: 'Calendar name and description are required' },
      { status: 400 },
    );
  }
  if (calendarColor && typeof calendarColor !== 'string') {
    return NextResponse.json(
      { error: 'Calendar color must be a string' },
      { status: 400 },
    );
  }
  if (calendarColor) {
    calendar = await createCalendar(
      userId,
      calendarName,
      calendarDescription,
      calendarColor,
    );
  } else {
    calendar = await createCalendar(userId, calendarName, calendarDescription);
  }
  if (!calendar) {
    return NextResponse.json(
      { error: 'Failed to create calendar' },
      { status: 500 },
    );
  }
  return NextResponse.json(
    { message: 'Calendar created successfully' },
    { status: 200 },
  );
}
