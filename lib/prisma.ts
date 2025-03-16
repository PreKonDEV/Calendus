import { PrismaClient } from '@prisma/client/edge';
import { withAccelerate } from '@prisma/extension-accelerate';
import { Calendar } from '@/lib/icsParser';
import { BackendCalendar, SimplifiedClerkUser } from '@/types/calendus-type';
import logger from '@/lib/logger';

/**
 * Here only use BackendCalendar and BackendEvent, leave the mapping to frontendEvents to the very end
 * to be called by the route handler
 */

export const prisma = new PrismaClient().$extends(withAccelerate());

export async function getCalendar(
  clerkUser: SimplifiedClerkUser,
  calendarId?: string,
): Promise<BackendCalendar> {
  if (!clerkUser.id) {
    throw new Error('No clerkId provided');
  }
  let CalendarPairDatabseObject;
  try {
    if (calendarId !== undefined) {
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
      logger.info('No calendarId provided, selecting the first calendar');
      CalendarPairDatabseObject = await prisma.user.findUnique({
        where: { clerkId: clerkUser.id },
        select: {
          calendarPairs: { take: 1, select: { createdCalendarIcs: true } },
        },
      });
    }
  } catch (e) {
    logger.error(e);
    throw new Error('Error getting calendar');
  }
  if (
    !CalendarPairDatabseObject ||
    CalendarPairDatabseObject.calendarPairs.length === 0
  ) {
    logger.error('No calendar found');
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

export async function uploadIcsCalendar(
  clerkUser: SimplifiedClerkUser,
  icsString: string,
  calendarId?: string,
): Promise<null> {
  if (!clerkUser.id) {
    logger.error('No clerkId provided');
    throw new Error('No clerkId provided');
  }
  if (!icsString) {
    logger.error('No icsString provided');
    throw new Error('No icsString provided');
  }
  if (!calendarId) {
    const user = await prisma.user.findUnique({
      where: { clerkId: clerkUser.id },
      select: { calendarPairs: { take: 1, select: { id: true } } },
    });
    if (!user || user.calendarPairs.length === 0) {
      logger.error('No calendar found');
      throw new Error('No calendarId provided');
    }
    calendarId = user.calendarPairs[0].id;
  }
  await prisma.calendarPair.update({
    where: { id: calendarId },
    data: { createdCalendarIcs: icsString },
  });
  return null;
}
