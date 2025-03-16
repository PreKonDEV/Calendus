import { PrismaClient } from '@prisma/client/edge';
import { withAccelerate } from '@prisma/extension-accelerate';
import { Calendar } from '@/lib/icsParser';
import {
  BackendCalendar,
  BackendEvent,
  SimplifiedClerkUser,
} from '@/types/calendus-type';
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
        cacheStrategy: { ttl: 60 },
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

export async function addEventToCalendar(
  event: BackendEvent,
  simplifiedUser: SimplifiedClerkUser,
  calendarId?: string,
): Promise<BackendCalendar> {
  try {
    logger.info(
      `Adding event to calendar at date: ${event.start.date} to ${event.end?.date} with summary: ${event.summary} for user ${simplifiedUser.fullName}`,
    );
    if (!simplifiedUser.id) {
      logger.error('No clerkId provided');
      throw new Error('No clerkId provided');
    }
    if (!event) {
      logger.error('No event provided');
      throw new Error('No event provided');
    }
    if (!calendarId) {
      const user = await prisma.user.findUnique({
        where: { clerkId: simplifiedUser.id },
        select: { calendarPairs: { take: 1, select: { id: true } } },
      });
      if (!user || user.calendarPairs.length === 0) {
        logger.error('No calendar found');
        throw new Error('No calendarId provided');
      }
      calendarId = user.calendarPairs[0].id;
    }
    const calendarPair = await prisma.calendarPair.findFirst({
      where: { id: calendarId },
    });
    if (!calendarPair) {
      logger.error('No calendar found');
      throw new Error('No calendar found');
    }
    const updatedCalendar = new Calendar(
      calendarPair.createdCalendarIcs,
    ).addEvent(event);
    await prisma.calendarPair.update({
      where: { id: calendarId },
      data: { createdCalendarIcs: updatedCalendar.toIcsString() },
    });
    return updatedCalendar.getCalendar();
  } catch (error) {
    logger.error(`Error adding event to calendar: ${error}`);
    throw new Error('Error adding event to calendar');
  }
}
