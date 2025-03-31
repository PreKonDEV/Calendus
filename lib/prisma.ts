import { PrismaClient, Prisma, CreatedTask } from '@prisma/client/edge';
import { withAccelerate } from '@prisma/extension-accelerate';
import {
  BackendCalendar,
  BackendEvent,
  SimplifiedClerkUser,
  BackendEventColor,
  BackendTask,
} from '@/types/calendus-type';
import logger from '@/lib/logger';
import { parseICS } from './icsParser';

export const prisma = new PrismaClient().$extends(withAccelerate());

export async function createCalendar(
  clerkId: string,
  calendarName: string,
  calendarDescription: string,
  calendarColor?: string,
): Promise<BackendCalendar> {
  if (!clerkId) {
    logger.error('No clerkId provided');
    throw new Error('No clerkId provided');
  }
  if (!calendarName) {
    logger.error('No calendarName provided');
    throw new Error('No calendarName provided');
  }
  if (!calendarDescription) {
    logger.error('No calendarDescription provided');
    throw new Error('No calendarDescription provided');
  }
  if (!calendarColor) {
    calendarColor = 'bg-blue-500';
  }
  await prisma.calendarPair.create({
    data: {
      name: calendarName,
      description: calendarDescription,
      color: calendarColor,
      hasGeneratedCalendar: false,
      createdCalendarLastModified: new Date(),
      generatedCalendarSettings: {},
      user: {
        connect: {
          clerkId: clerkId,
        },
      },
    },
  });
  const calendar = await prisma.calendarPair.findFirst({
    where: {
      name: calendarName,
      user: {
        clerkId: clerkId,
      },
    },
  });
  if (!calendar) {
    logger.error('No calendar found');
    throw new Error('No calendar found');
  }
  logger.info(`Created calendar ${calendar.id}`);
  return helperGetCalendar(calendar.id);
}

export async function getCalendar(
  clerkUser: SimplifiedClerkUser,
  calendarId?: string,
): Promise<BackendCalendar> {
  if (!clerkUser.id) {
    logger.error('No clerkId provided');
    throw new Error('No clerkId provided');
  }

  // If no calendarId is provided, try to get the user's default calendar
  if (!calendarId) {
    const user = await prisma.user.findUnique({
      where: { clerkId: clerkUser.id },
      select: {
        lastActiveCalendarPairId: true,
        calendarPairs: { take: 1, select: { id: true } },
      },
    });

    if (!user) {
      logger.error('No user found');
      throw new Error('No user found');
    }

    // First try to use the last active calendar if set
    if (user.lastActiveCalendarPairId) {
      logger.info(
        `Using user's last active calendar: ${user.lastActiveCalendarPairId}`,
      );
      calendarId = user.lastActiveCalendarPairId;
    }
    // Otherwise fall back to the first calendar if available
    else if (user.calendarPairs.length > 0) {
      logger.info(
        `No default calendar set, using first calendar: ${user.calendarPairs[0].id}`,
      );
      calendarId = user.calendarPairs[0].id;
    }
    // If no calendars at all, throw an error
    else {
      logger.error('No calendar found');
      throw new Error('No calendarId provided');
    }
  }

  return helperGetCalendar(calendarId);
}

async function helperGetCalendar(calendarId: string): Promise<BackendCalendar> {
  const calendarPair = await prisma.calendarPair.findFirst({
    where: { id: calendarId },
    include: {
      createdEvents: true,
      createdTasks: true,
      generatedEvents: true,
      generatedTasks: true,
    },
  });
  if (!calendarPair) {
    logger.error('No calendar found');
    throw new Error('No calendar found');
  }
  logger.info(`Retrieved calendar ${calendarPair.id}`);
  logger.info(`number of events: ${calendarPair.createdEvents.length}`);

  return {
    CalendarId: calendarPair.id,
    name: calendarPair.name,
    events: calendarPair.createdEvents.map((event) => ({
      id: event.id,
      title: event.summary,
      summary: event.summary,
      start: event.start,
      end: event.end,
      description: event.description || '',
      location: event.location || undefined,
      attendees: [],
      color: (event.color as BackendEventColor) || 'bg-blue-500',
      type: event.type || 'OTHER',
    })),
    tasks: calendarPair.createdTasks.map((task) => ({
      id: task.id,
      title: task.title,
      description: task.description,
      dueDate: task.dueDate,
      completed: task.completed,
      color: (task.color as BackendEventColor) || 'bg-blue-500',
      durationInHours: task.durationInHours || 0,
      type: task.type || 'OTHER',
      startBeforeDeadline: task.startBeforeDeadline || 0,
    })),
    generatedEvents: calendarPair.generatedEvents.map((event) => ({
      id: event.id,
      title: event.summary,
      summary: event.summary,
      start: event.start,
      end: event.end,
      description: event.description || '',
      location: event.location || undefined,
      attendees: [],
      color: (event.color as BackendEventColor) || 'bg-blue-500',
      type: event.type || 'OTHER',
    })),
    generatedTasks: calendarPair.generatedTasks.map((task) => ({
      id: task.id,
      title: task.title,
      description: task.description,
      dueDate: task.dueDate,
      completed: task.completed,
      color: (task.color as BackendEventColor) || 'bg-blue-500',
      durationInHours: task.durationInHours || 0,
      type: task.type || 'OTHER',
      startBeforeDeadline: 0,
    })),
  };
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
  try {
    await prisma.user.upsert({
      where: { clerkId: clerkUser.id },
      update: {
        name: defaultName,
        email: clerkUser.emailAddresses[0].emailAddress,
      },
      create: {
        clerkId: clerkUser.id,
        name: defaultName,
        email: clerkUser.emailAddresses[0].emailAddress,
        calendarPairs: {
          create: {
            name: 'Default Calendar',
            description: 'Your primary calendar',
            color: 'bg-blue-500',
            hasGeneratedCalendar: false,
            createdCalendarLastModified: new Date(),
            generatedCalendarSettings: {},
          },
        },
      },
    });
  } catch (e) {
    console.error(e);
    throw new Error('Error upserting user');
  }
  logger.info(`Upserted user ${clerkUser.id}`);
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
  const parsedCalendar = parseICS(icsString);

  try {
    await prisma.calendarPair.update({
      where: { id: calendarId },
      data: {
        createdCalendarLastModified: new Date(),
        createdEvents: {
          deleteMany: {}, // Delete all existing events for this calendar
          createMany: {
            data: parsedCalendar.events.map((event) => ({
              summary: event.summary,
              start: event.start,
              end: event.end,
              description: event.description || null,
              location: event.location || null,
              color: event.color || null,
              attendees: {},
              type: event.type || 'OTHER',
            })),
          },
        },
      },
    });

    logger.info(`Successfully uploaded ICS calendar for user ${clerkUser.id}`);
    return null;
  } catch (error) {
    logger.error(`Error uploading ICS calendar: ${error}`);
    throw new Error('Failed to upload calendar');
  }
}

export async function addEventToCalendar(
  event: BackendEvent,
  simplifiedUser: SimplifiedClerkUser,
  calendarId?: string,
): Promise<BackendCalendar> {
  try {
    logger.info(
      `Adding event to calendar at date: ${event.start} to ${event.end} with summary: ${event.summary} for user ${simplifiedUser.fullName}`,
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

    await prisma.createdEvent.create({
      data: {
        calendarPairId: calendarId,
        summary: event.title,
        start: event.start,
        end: event.end,
        description: event.description || null,
        location: event.location || null,
        color: event.color || null,
        attendees: event.attendees
          ? JSON.parse(JSON.stringify(event.attendees))
          : Prisma.JsonNull,
        type: event.type || 'OTHER',
      },
    });
    return helperGetCalendar(calendarId);
  } catch (error) {
    logger.error(`Error adding event to calendar: ${error}`);
    throw new Error('Failed to add event to calendar');
  }
}

export async function addTaskToCalendar(
  task: BackendTask,
  simplifiedUser: SimplifiedClerkUser,
  calendarId?: string,
): Promise<BackendCalendar> {
  try {
    logger.info(
      `Adding task to calendar with due date: ${task.dueDate} with title: ${task.title} for user ${simplifiedUser.fullName}`,
    );
    if (!simplifiedUser.id) {
      logger.error('No clerkId provided');
      throw new Error('No clerkId provided');
    }
    if (!task) {
      logger.error('No task provided');
      throw new Error('No task provided');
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

    await prisma.createdTask.create({
      data: {
        calendarPairId: calendarId,
        title: task.title,
        description: task.description,
        dueDate: task.dueDate,
        completed: task.completed,
        color: task.color || null,
        durationInHours: task.durationInHours || 0,
        type: task.type || 'OTHER',
        startBeforeDeadline: task.startBeforeDeadline || 0,
      } as CreatedTask,
    });
    return helperGetCalendar(calendarId);
  } catch (error) {
    logger.error(`Error adding task to calendar: ${error}`);
    throw new Error('Failed to add task to calendar');
  }
}

export async function updateTaskInCalendar(
  task: BackendTask,
  simplifiedUser: SimplifiedClerkUser,
  calendarId?: string,
): Promise<BackendCalendar> {
  try {
    logger.info(
      `Updating task with id: ${task.id} for user ${simplifiedUser.fullName}`,
    );

    // Log the task data for debugging
    console.log('Task data for update:', task);
    console.log(
      'startBeforeDeadline value:',
      task.startBeforeDeadline,
      'type:',
      typeof task.startBeforeDeadline,
    );

    if (!simplifiedUser.id) {
      logger.error('No clerkId provided');
      throw new Error('No clerkId provided');
    }
    if (!task || !task.id) {
      logger.error('Invalid task or task id');
      throw new Error('Invalid task or task id');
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

    // Update the task
    await prisma.createdTask.update({
      where: { id: task.id },
      data: {
        title: task.title,
        description: task.description,
        dueDate: task.dueDate,
        completed: task.completed,
        color: task.color || null,
        durationInHours: task.durationInHours || 0,
        type: task.type || 'OTHER',
        startBeforeDeadline: task.startBeforeDeadline || 0,
      } as Partial<CreatedTask>,
    });

    return helperGetCalendar(calendarId);
  } catch (error) {
    logger.error(`Error updating task in calendar: ${error}`);
    throw new Error('Failed to update task in calendar');
  }
}

export async function deleteTaskFromCalendar(
  taskId: string,
  simplifiedUser: SimplifiedClerkUser,
  calendarId?: string,
): Promise<BackendCalendar> {
  try {
    logger.info(
      `Deleting task with id: ${taskId} for user ${simplifiedUser.fullName}`,
    );
    if (!simplifiedUser.id) {
      logger.error('No clerkId provided');
      throw new Error('No clerkId provided');
    }
    if (!taskId) {
      logger.error('No task id provided');
      throw new Error('No task id provided');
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

    await prisma.createdTask.delete({
      where: { id: taskId },
    });

    return helperGetCalendar(calendarId);
  } catch (error) {
    logger.error(`Error deleting task from calendar: ${error}`);
    throw new Error('Failed to delete task from calendar');
  }
}

export async function updateEventInCalendar(
  event: BackendEvent,
  simplifiedUser: SimplifiedClerkUser,
  calendarId?: string,
): Promise<BackendCalendar> {
  try {
    logger.info(
      `Updating event with id ${event.id} in calendar at date: ${event.start} to ${event.end} with summary: ${event.summary} for user ${simplifiedUser.fullName}`,
    );
    if (!simplifiedUser.id) {
      logger.error('No clerkId provided');
      throw new Error('No clerkId provided');
    }
    if (!event) {
      logger.error('No event provided');
      throw new Error('No event provided');
    }
    if (!event.id) {
      logger.error('No event ID provided');
      throw new Error('No event ID provided');
    }

    const existingEvent = await prisma.createdEvent.findUnique({
      where: { id: event.id },
      include: { calendarPair: true },
    });

    if (!existingEvent) {
      logger.error(`Event with ID ${event.id} not found`);
      throw new Error(`Event with ID ${event.id} not found`);
    }

    const user = await prisma.user.findUnique({
      where: { clerkId: simplifiedUser.id },
      include: {
        calendarPairs: {
          select: { id: true },
        },
      },
    });

    if (!user) {
      logger.error(`User with Clerk ID ${simplifiedUser.id} not found`);
      throw new Error(`User not found`);
    }

    const userCalendarIds = user.calendarPairs.map((pair) => pair.id);
    if (!userCalendarIds.includes(existingEvent.calendarPairId)) {
      logger.error(
        `Event with ID ${event.id} does not belong to user ${simplifiedUser.id}`,
      );
      throw new Error('Unauthorized to update this event');
    }

    await prisma.createdEvent.update({
      where: { id: event.id },
      data: {
        summary: event.title,
        start: event.start,
        end: event.end,
        description: event.description || null,
        location: event.location || null,
        color: event.color || null,
        attendees: event.attendees
          ? JSON.parse(JSON.stringify(event.attendees))
          : Prisma.JsonNull,
        type: event.type || 'OTHER',
      },
    });

    // Return the requested calendar if specified, otherwise return the calendar that contains the event
    const calendarIdToReturn = calendarId || existingEvent.calendarPairId;
    return helperGetCalendar(calendarIdToReturn);
  } catch (error) {
    logger.error(`Error updating event in calendar: ${error}`);
    throw new Error('Failed to update event in calendar');
  }
}

export async function deleteEventFromCalendar(
  eventId: string,
  simplifiedUser: SimplifiedClerkUser,
  calendarId?: string,
): Promise<BackendCalendar> {
  try {
    logger.info(
      `Deleting event with id ${eventId} for user ${simplifiedUser.fullName}`,
    );

    if (!simplifiedUser.id) {
      logger.error('No clerkId provided');
      throw new Error('No clerkId provided');
    }

    if (!eventId) {
      logger.error('No event ID provided');
      throw new Error('No event ID provided');
    }

    const existingEvent = await prisma.createdEvent.findUnique({
      where: { id: eventId },
      include: { calendarPair: true },
    });

    if (!existingEvent) {
      logger.error(`Event with ID ${eventId} not found`);
      throw new Error(`Event with ID ${eventId} not found`);
    }

    const user = await prisma.user.findUnique({
      where: { clerkId: simplifiedUser.id },
      include: {
        calendarPairs: {
          select: { id: true },
        },
      },
    });

    if (!user) {
      logger.error(`User with Clerk ID ${simplifiedUser.id} not found`);
      throw new Error(`User not found`);
    }

    const userCalendarIds = user.calendarPairs.map((pair) => pair.id);
    if (!userCalendarIds.includes(existingEvent.calendarPairId)) {
      logger.error(
        `Event with ID ${eventId} does not belong to user ${simplifiedUser.id}`,
      );
      throw new Error('Unauthorized to delete this event');
    }

    await prisma.createdEvent.delete({
      where: { id: eventId },
    });

    // Return the requested calendar if specified, otherwise return the calendar that contained the event
    const calendarIdToReturn = calendarId || existingEvent.calendarPairId;
    return helperGetCalendar(calendarIdToReturn);
  } catch (error) {
    logger.error(`Error deleting event from calendar: ${error}`);
    throw new Error('Failed to delete event from calendar');
  }
}

export async function getUserCalendars(
  clerkUser: SimplifiedClerkUser,
): Promise<{ id: string; name: string; description: string | null }[]> {
  if (!clerkUser.id) {
    logger.error('No clerkId provided');
    throw new Error('No clerkId provided');
  }

  try {
    const user = await prisma.user.findUnique({
      where: { clerkId: clerkUser.id },
      select: {
        calendarPairs: {
          select: {
            id: true,
            name: true,
            description: true,
          },
        },
      },
    });

    if (!user || user.calendarPairs.length === 0) {
      logger.info(`No calendars found for user ${clerkUser.id}`);
      return [];
    }

    logger.info(
      `Retrieved ${user.calendarPairs.length} calendars for user ${clerkUser.id}`,
    );
    return user.calendarPairs;
  } catch (error) {
    logger.error(`Error getting calendars for user ${clerkUser.id}: ${error}`);
    throw new Error('Error getting user calendars');
  }
}

export async function deleteGeneratedTaskFromCalendar(
  taskId: string,
  simplifiedUser: SimplifiedClerkUser,
  calendarId?: string,
): Promise<BackendCalendar> {
  try {
    logger.info(
      `Deleting generated task with id: ${taskId} for user ${simplifiedUser.fullName}`,
    );
    if (!simplifiedUser.id) {
      logger.error('No clerkId provided');
      throw new Error('No clerkId provided');
    }
    if (!taskId) {
      logger.error('No task id provided');
      throw new Error('No task id provided');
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

    await prisma.generatedTask.delete({
      where: { id: taskId },
    });

    return helperGetCalendar(calendarId);
  } catch (error) {
    logger.error(`Error deleting generated task from calendar: ${error}`);
    throw new Error('Failed to delete generated task from calendar');
  }
}
