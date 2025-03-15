import { PrismaClient } from '@prisma/client/edge';
import { withAccelerate } from '@prisma/extension-accelerate';
import { Calendar } from '@/lib/icsParser';
import { BackendCalendar, SimplifiedClerkUser } from '@/types/calendus-type';

/**
 * Here only use BackendCalendar and BackendEvent, leave the mapping to frontendEvents to the very end
 * to be called by the route handler
 */

export const prisma = new PrismaClient().$extends(withAccelerate());

export async function getCalendars(
  clerkUser: SimplifiedClerkUser,
  calendarId?: string,
): Promise<BackendCalendar> {
  if (!clerkUser.id) {
    throw new Error('No clerkId provided');
  }
  let CalendarPairDatabseObject;
  if (calendarId) {
    CalendarPairDatabseObject = await prisma.user.findUnique({
      where: { clerkId: clerkUser.id },
      select: {
        calendarPairs: {
          take: 1,
          where: { id: calendarId },
          select: { createdCalendarIcs: true },
        },
      },
    });
  } else {
    // select the first calendar
    CalendarPairDatabseObject = await prisma.user.findUnique({
      where: { clerkId: clerkUser.id },
      select: {
        calendarPairs: { take: 1, select: { createdCalendarIcs: true } },
      },
    });
  }
  if (!CalendarPairDatabseObject) {
    throw new Error('No calendar found');
  }

  return new Calendar(
    CalendarPairDatabseObject.calendarPairs[0].createdCalendarIcs,
  ).getCalendar();
}

export async function upsertUser(
  clerkUser: SimplifiedClerkUser,
): Promise<null> {
  if (!clerkUser.id) {
    console.error(clerkUser);
    throw new Error('No clerkId provided');
  }
  if (!clerkUser.emailAddresses[0].emailAddress) {
    console.error(clerkUser);
    throw new Error('No email address provided');
  }
  if (!clerkUser.fullName && clerkUser.emailAddresses.length === 0) {
    console.error(clerkUser);
    throw new Error('No name provided');
  }
  const defaultName =
    clerkUser.fullName || clerkUser.emailAddresses[0].emailAddress;
  // if update
  const updateData = {
    email: clerkUser.emailAddresses[0].emailAddress,
    name: defaultName,
  };

  function defaultCalendarIcsString(): string {
    return new Calendar().toIcsString();
  }

  // if create
  const createData = {
    clerkId: clerkUser.id,
    email: clerkUser.emailAddresses[0].emailAddress,
    name: defaultName,
    calendarPairs: {
      create: {
        name: 'Default Calendar',
        createdCalendarIcs: defaultCalendarIcsString(),
      },
    },
  };
  try {
    await prisma.user.upsert({
      where: { clerkId: clerkUser.id },
      update: updateData,
      create: createData,
    });
  } catch (e) {
    console.error(e);
    throw new Error('Error upserting user');
  }
  return null;
}
