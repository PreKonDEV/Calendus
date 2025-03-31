import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { PrismaClient } from '@prisma/client';
import { addWeeks, addDays, endOfDay, startOfDay } from 'date-fns';

const prisma = new PrismaClient();

export async function POST(request: Request) {
  try {
    const { userId } = await auth();
    console.log('Auth userId (clerkId):', userId);

    if (!userId) {
      return NextResponse.json(
        { error: 'User not authenticated' },
        { status: 401 },
      );
    }

    // Get the database userId from the clerkId
    const user = await prisma.user.findUnique({
      where: { clerkId: userId },
    });

    if (!user) {
      console.error(`User not found in database. ClerkId: ${userId}`);
      return NextResponse.json(
        { error: 'User not found in database' },
        { status: 404 },
      );
    }

    const databaseUserId = user.id;
    console.log('Database userId:', databaseUserId);

    const body = await request.json();
    const { calendarId, ruleSetId, startDate, endDate } = body;

    if (!calendarId || !ruleSetId || !startDate || !endDate) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 },
      );
    }

    try {
      // First, delete all existing generated events for this calendar pair
      console.log(
        `Deleting existing generated events for calendar pair: ${calendarId}`,
      );
      const deletetedResult = await prisma.generatedEvent.deleteMany({
        where: {
          calendarPairId: calendarId,
        },
      });
      console.log(`Deleted ${deletetedResult.count} generated events`);
    } catch (error) {
      console.error('Error deleting existing generated events:', error);
      return NextResponse.json(
        { error: 'Failed to delete existing generated events' },
        { status: 500 },
      );
    }

    // Parse dates
    const parsedStartDate = new Date(startDate);
    const parsedEndDate = new Date(endDate);
    console.log(
      `Date range for generation: ${parsedStartDate.toISOString()} to ${parsedEndDate.toISOString()}`,
    );

    // Verify the user has access to this calendar
    console.log(
      `Checking calendar access. CalendarId: ${calendarId}, UserId: ${databaseUserId}`,
    );
    const calendar = await prisma.calendarPair.findUnique({
      where: {
        id: calendarId,
        userId: databaseUserId,
      },
    });
    console.log('Calendar lookup result:', calendar ? 'Found' : 'Not found');

    if (!calendar) {
      console.error(
        `Calendar not found. CalendarId: ${calendarId}, UserId: ${databaseUserId}`,
      );
      return NextResponse.json(
        { error: 'Calendar not found or not owned by user' },
        { status: 404 },
      );
    }

    // Get the ruleset
    const ruleSet = await prisma.ruleSet.findUnique({
      where: {
        id: ruleSetId,
        userId: databaseUserId,
      },
      include: {
        timeBlocks: true,
      },
    });

    if (!ruleSet) {
      return NextResponse.json(
        { error: 'RuleSet not found or not owned by user' },
        { status: 404 },
      );
    }

    // Get all non-completed tasks for this user's calendar in the date range
    console.log(
      `Fetching tasks for calendar ${calendarId} in date range ${parsedStartDate.toISOString()} to ${parsedEndDate.toISOString()}`,
    );
    const tasks = await prisma.createdTask.findMany({
      where: {
        calendarPairId: calendarId,
        completed: false,
        dueDate: {
          gte: parsedStartDate,
          lte: parsedEndDate,
        },
      },
    });
    console.log(`Found ${tasks.length} tasks to process`);
    tasks.forEach((task, index) => {
      console.log(
        `Task ${index + 1}: "${task.title}", Due: ${new Date(task.dueDate).toISOString()}, Duration: ${task.durationInHours}h, Start before: ${task.startBeforeDeadline} weeks`,
      );
    });

    if (tasks.length === 0) {
      return NextResponse.json(
        {
          message: 'No tasks found for generation in the specified date range',
        },
        { status: 200 },
      );
    }

    // Get existing events in the date range to avoid conflicts
    console.log(
      `Fetching existing events for calendar ${calendarId} in date range`,
    );
    const [existingGeneratedEvents, userEvents] = await Promise.all([
      prisma.generatedEvent.findMany({
        where: {
          calendarPairId: calendarId,
          start: {
            gte: parsedStartDate,
          },
          end: {
            lte: parsedEndDate,
          },
        },
      }),
      prisma.createdEvent.findMany({
        where: {
          calendarPairId: calendarId,
          start: {
            gte: parsedStartDate,
          },
          end: {
            lte: parsedEndDate,
          },
        },
      }),
    ]);

    // Combine all events for conflict checking
    const allExistingEvents = [...existingGeneratedEvents, ...userEvents];
    console.log(
      `Found ${allExistingEvents.length} existing events (${existingGeneratedEvents.length} generated, ${userEvents.length} user-created) that might conflict with new generation`,
    );

    // Convert timeBlocks to an easy-to-use format
    console.log('Processing ruleset time blocks for availability');
    const availabilityByDay: {
      [key: string]: {
        start: { hour: number; minute: number };
        end: { hour: number; minute: number };
      }[];
    } = {};

    // Define a mapping for day name normalization
    const dayNameMap: { [key: string]: string } = {
      monday: 'Monday',
      tuesday: 'Tuesday',
      wednesday: 'Wednesday',
      thursday: 'Thursday',
      friday: 'Friday',
      saturday: 'Saturday',
      sunday: 'Sunday',
    };

    ruleSet.timeBlocks.forEach((block) => {
      if (!block.available) return;

      // Normalize day name to ensure consistent capitalization
      const normalizedDay = dayNameMap[block.day.toLowerCase()] || block.day;

      // Debug the day name normalization
      console.log(
        `TimeBlock day "${block.day}" normalized to "${normalizedDay}"`,
      );

      if (!availabilityByDay[normalizedDay]) {
        availabilityByDay[normalizedDay] = [];
      }

      const [startHour, startMinute] = block.startTime.split(':').map(Number);
      const [endHour, endMinute] = block.endTime.split(':').map(Number);

      availabilityByDay[normalizedDay].push({
        start: { hour: startHour, minute: startMinute },
        end: { hour: endHour, minute: endMinute },
      });
    });

    // Log availability by day
    Object.keys(availabilityByDay).forEach((day) => {
      console.log(
        `Availability for ${day}: ${availabilityByDay[day].length} time slots`,
      );
      availabilityByDay[day].forEach((slot) => {
        console.log(
          `  - ${slot.start.hour}:${slot.start.minute.toString().padStart(2, '0')} to ${slot.end.hour}:${slot.end.minute.toString().padStart(2, '0')}`,
        );
      });
    });

    // Track newly created events
    const generatedEvents = [];

    // Track weekly hours to respect maxHoursPerWeek
    const weeklyHours: { [weekKey: string]: number } = {};

    // Track tasks with unallocated hours
    const unallocatedHours: {
      taskId: string;
      taskTitle: string;
      remainingHours: number;
    }[] = [];

    // Helper function to get week identifier from a date
    const getWeekId = (date: Date) => {
      const year = date.getFullYear();
      // Get the ISO week number (1-53)
      const weekNum = Math.ceil(
        ((date.getTime() - new Date(year, 0, 1).getTime()) / 86400000 +
          new Date(year, 0, 1).getDay() +
          1) /
          7,
      );
      return `${year}-${weekNum}`;
    };

    // Helper function to check if adding hours would exceed weekly limit
    const wouldExceedWeeklyHours = (date: Date, hours: number) => {
      const weekId = getWeekId(date);
      const currentWeekHours = weeklyHours[weekId] || 0;
      return currentWeekHours + hours > (ruleSet.maxHoursPerWeek || Infinity);
    };

    // Process each task
    console.log('Starting task processing for event generation');
    for (const task of tasks) {
      console.log(`Processing task: "${task.title}" (ID: ${task.id})`);

      // Skip if task has no duration
      if (!task.durationInHours || task.durationInHours <= 0) {
        console.log(`Skipping task "${task.title}" - no duration specified`);
        continue;
      }

      // Calculate start date based on startBeforeDeadline
      const taskDeadline = new Date(task.dueDate);
      const startBeforeDeadline = task.startBeforeDeadline || 0; // Default to 0 if not specified
      const taskStartDate =
        startBeforeDeadline > 0
          ? addWeeks(taskDeadline, -startBeforeDeadline)
          : taskDeadline;

      console.log(
        `Task "${task.title}" - Deadline: ${taskDeadline.toISOString()}, Start date: ${taskStartDate.toISOString()}, Duration: ${task.durationInHours}h`,
      );

      // If task start date is after the end date of the generation period, skip
      if (taskStartDate > parsedEndDate) {
        console.log(
          `Skipping task "${task.title}" - starts after generation end date`,
        );
        continue;
      }

      // Calculate how many events we need to create based on task duration
      const { maxEventsPerDay = 1, maxConsecutiveHours = 2 } = ruleSet;
      const maxDurationPerEvent = Math.min(
        maxConsecutiveHours,
        task.durationInHours,
      );
      const numEventsNeeded = Math.ceil(
        task.durationInHours / maxDurationPerEvent,
      );

      console.log(
        `Task "${task.title}" - Max duration per event: ${maxDurationPerEvent}h, Estimated events needed: ${numEventsNeeded}`,
      );

      // Track remaining hours to schedule
      let remainingHours = task.durationInHours;

      // Distribute events between start date and deadline
      let currentDate = new Date(
        Math.max(taskStartDate.getTime(), parsedStartDate.getTime()),
      );
      const deadlineDate = new Date(
        Math.min(taskDeadline.getTime(), parsedEndDate.getTime()),
      );

      console.log(
        `Task "${task.title}" - Scheduling window: ${currentDate.toISOString()} to ${deadlineDate.toISOString()}`,
      );

      // Create events until we've scheduled all hours or reached the deadline
      while (remainingHours > 0 && currentDate <= deadlineDate) {
        const dayOfWeek = [
          'Sunday',
          'Monday',
          'Tuesday',
          'Wednesday',
          'Thursday',
          'Friday',
          'Saturday',
        ][currentDate.getDay()];
        const timeSlots = availabilityByDay[dayOfWeek] || [];

        console.log(
          `Checking ${currentDate.toDateString()} (${dayOfWeek}) - ${timeSlots.length} available time slots, ${remainingHours}h remaining`,
        );

        // If no availability for this day, move to next day
        if (timeSlots.length === 0) {
          console.log(`No availability for ${dayOfWeek}, skipping to next day`);
          currentDate = addDays(currentDate, 1);
          continue;
        }

        // Count existing events for this day
        const startOfCurrentDay = startOfDay(currentDate);
        const endOfCurrentDay = endOfDay(currentDate);
        const eventsForDay = allExistingEvents.filter(
          (e) =>
            new Date(e.start) >= startOfCurrentDay &&
            new Date(e.start) <= endOfCurrentDay,
        );

        // Track how many events we've scheduled for this day in the current iteration
        let eventsScheduledForDay = eventsForDay.length;

        console.log(
          `${eventsScheduledForDay} existing events on ${currentDate.toDateString()}, maximum allowed: ${maxEventsPerDay}`,
        );

        // If we already have maximum events for this day, move to next day
        if (eventsScheduledForDay >= maxEventsPerDay) {
          console.log(
            `Maximum events per day (${maxEventsPerDay}) reached for ${currentDate.toDateString()}, skipping to next day`,
          );
          currentDate = addDays(currentDate, 1);
          continue;
        }

        // Flag to check if we managed to schedule any events for this day
        let scheduledEventForThisDay = false;

        // Check all time slots for this day
        for (const slot of timeSlots) {
          // If we've already scheduled the maximum number of events for this day, break
          if (eventsScheduledForDay >= maxEventsPerDay) {
            console.log(
              `Reached maximum events per day (${maxEventsPerDay}) for ${currentDate.toDateString()}`,
            );
            break;
          }

          if (remainingHours <= 0) break;

          // Calculate available time in this slot (in hours)
          const startHour = slot.start.hour;
          const startMinute = slot.start.minute;
          const endHour = slot.end.hour;
          const endMinute = slot.end.minute;

          const slotStartDate = new Date(currentDate);
          slotStartDate.setHours(startHour, startMinute, 0, 0);

          const slotEndDate = new Date(currentDate);
          slotEndDate.setHours(endHour, endMinute, 0, 0);

          const slotDurationHours =
            (slotEndDate.getTime() - slotStartDate.getTime()) /
            (1000 * 60 * 60);

          console.log(
            `Checking time slot ${startHour}:${startMinute.toString().padStart(2, '0')} to ${endHour}:${endMinute.toString().padStart(2, '0')} (${slotDurationHours}h available)`,
          );

          // Skip if the slot is too short for even the minimum event duration
          if (slotDurationHours < Math.min(0.5, maxDurationPerEvent)) {
            console.log('Slot too short, skipping');
            continue;
          }

          // Current position within the time slot
          const currentSlotPosition = new Date(slotStartDate);

          // Try to create multiple events within this time slot
          while (
            remainingHours > 0 &&
            eventsScheduledForDay < maxEventsPerDay &&
            currentSlotPosition < slotEndDate
          ) {
            // Set event duration (either what's left or maximum allowed per event)
            const eventDuration = Math.min(
              remainingHours,
              maxDurationPerEvent,
              (slotEndDate.getTime() - currentSlotPosition.getTime()) /
                (1000 * 60 * 60),
            );

            if (eventDuration < 0.5) {
              console.log(
                'Remaining slot time too short for meaningful event, trying next slot',
              );
              break;
            }

            // Create start and end times for this event
            const eventStart = new Date(currentSlotPosition);

            const eventEnd = new Date(eventStart);
            eventEnd.setTime(
              eventStart.getTime() + eventDuration * 60 * 60 * 1000,
            );

            // Check if this would exceed weekly hours limit
            if (wouldExceedWeeklyHours(eventStart, eventDuration)) {
              console.log(
                `Event would exceed weekly hour limit (${ruleSet.maxHoursPerWeek}h), skipping to next day`,
              );
              break;
            }

            // Check for conflicts with existing events, considering minimum gap between events
            const hasConflict = allExistingEvents.some((event: any) => {
              const eventStartTime = new Date(event.start);
              const eventEndTime = new Date(event.end);

              // Add minimum gap before and after events
              const minGapInMs = (ruleSet.minGapBetweenEvents || 0) * 60 * 1000; // convert minutes to ms
              const effectiveEventStart = new Date(
                eventStartTime.getTime() - minGapInMs,
              );
              const effectiveEventEnd = new Date(
                eventEndTime.getTime() + minGapInMs,
              );

              // Log conflict check details
              console.log(
                `Checking conflict between new event (${eventStart.toTimeString()}-${eventEnd.toTimeString()}) and existing event (${eventStartTime.toTimeString()}-${eventEndTime.toTimeString()})`,
              );

              const isConflict =
                (eventStart >= effectiveEventStart &&
                  eventStart < effectiveEventEnd) ||
                (eventEnd > effectiveEventStart &&
                  eventEnd <= effectiveEventEnd) ||
                (eventStart <= effectiveEventStart &&
                  eventEnd >= effectiveEventEnd);

              if (isConflict) {
                console.log(
                  `Conflict detected with ${event.summary} (${eventStartTime.toTimeString()}-${eventEndTime.toTimeString()})`,
                );
              }

              return isConflict;
            });

            if (hasConflict) {
              console.log(
                `Time slot has conflict with existing event (considering ${ruleSet.minGapBetweenEvents}min gap), trying next position`,
              );
              // Move position forward by minimum gap + 15 min to avoid conflict
              currentSlotPosition.setMinutes(
                currentSlotPosition.getMinutes() +
                  (ruleSet.minGapBetweenEvents || 0) +
                  15,
              );
              continue;
            }

            console.log(
              `Creating event for task "${task.title}" on ${eventStart.toDateString()} from ${eventStart.toTimeString()} to ${eventEnd.toTimeString()}`,
            );

            // Create the event
            const newEvent = await prisma.generatedEvent.create({
              data: {
                calendarPairId: calendarId,
                summary: `Work on: ${task.title}`,
                description: `Generated event for task: ${task.title}${task.description ? '\n\n' + task.description : ''}`,
                start: eventStart,
                end: eventEnd,
                color: task.color || '#3498db',
                type: task.type || 'OTHER',
              },
            });

            // Add to existing events to prevent future conflicts
            allExistingEvents.push(newEvent);
            generatedEvents.push(newEvent);
            eventsScheduledForDay++;
            scheduledEventForThisDay = true;

            // Update weekly hours tracking
            const weekId = getWeekId(eventStart);
            weeklyHours[weekId] = (weeklyHours[weekId] || 0) + eventDuration;
            console.log(
              `Updated weekly hours for week ${weekId}: ${weeklyHours[weekId]}h / ${ruleSet.maxHoursPerWeek}h`,
            );

            // Reduce remaining hours
            remainingHours -= eventDuration;
            console.log(
              `Reduced remaining hours for task "${task.title}" to ${remainingHours}h, events scheduled for today: ${eventsScheduledForDay}/${maxEventsPerDay}`,
            );

            // Move current position for next event, with minimum gap
            currentSlotPosition.setTime(
              eventEnd.getTime() +
                (ruleSet.minGapBetweenEvents || 0) * 60 * 1000,
            );
          }
        }

        // If we still have remaining hours and couldn't schedule anything for this day
        if (remainingHours > 0 && !scheduledEventForThisDay) {
          console.log(
            `WARNING: Could not schedule any events for task "${task.title}" on ${currentDate.toDateString()}`,
          );
        }

        // If all hours are scheduled, log success
        if (remainingHours <= 0) {
          console.log(
            `Successfully allocated all hours for task "${task.title}"`,
          );
        }

        // Move to next day
        currentDate = addDays(currentDate, 1);
      }

      // If we still have remaining hours after trying all available days, add to unallocated list
      if (remainingHours > 0) {
        console.log(
          `WARNING: Could not allocate all hours for task "${task.title}" - ${remainingHours}h remaining unscheduled`,
        );
        unallocatedHours.push({
          taskId: task.id,
          taskTitle: task.title,
          remainingHours: remainingHours,
        });
      }
    }

    // Update the calendar to indicate it has generated events
    console.log(`Updating calendar ${calendarId} with generation metadata`);
    await prisma.calendarPair.update({
      where: {
        id: calendarId,
      },
      data: {
        hasGeneratedCalendar: true,
        generatedCalendarLastModified: new Date(),
      },
    });

    console.log(
      `Generation complete: Created ${generatedEvents.length} events for ${tasks.length} tasks`,
    );
    if (unallocatedHours.length > 0) {
      console.log(
        `WARNING: ${unallocatedHours.length} tasks had unallocated hours due to constraints`,
      );
      unallocatedHours.forEach((task) => {
        console.log(
          `  - "${task.taskTitle}": ${task.remainingHours}h unscheduled`,
        );
      });
    }

    return NextResponse.json(
      {
        message: 'Calendar events generated successfully',
        eventsCreated: generatedEvents.length,
        tasksProcessed: tasks.length,
        unallocatedHours:
          unallocatedHours.length > 0 ? unallocatedHours : undefined,
        hasUnallocatedHours: unallocatedHours.length > 0,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error('Error generating calendar events:', error);
    let errorMessage = 'Failed to generate calendar events';

    // Add more detailed error information
    if (error instanceof Error) {
      console.error('Error details:', error.message);
      console.error('Error stack:', error.stack);
      errorMessage = `Failed to generate calendar events: ${error.message}`;
    }

    return NextResponse.json({ error: errorMessage }, { status: 500 });
  }
}
