import { PrismaClient } from '@prisma/client';

import ical from 'ical';

const prisma = new PrismaClient();

export default prisma;


export async function createCalendar(data: {
    title: string;
    description: string;
    userId: string;
}) {
    const calendar = await prisma.calendar.create({
        data: {
            title: data.title,
            description: data.description,
            createdByUser: data.userId,
        },
    });
    await prisma.calendarSubscription.create({
        data: {
            userId: data.userId,
            calendarId: calendar.id,
            permission: 'READWRITE',
        },
    });
    return calendar;
}


export async function getCalendarEventsBetweenDates(calendarId: string, userId: string, start: Date, end: Date) {
    const calendarSubscription = await prisma.calendarSubscription.findUnique({
        where: {
            calendarId_userId: {
                calendarId,
                userId,
            },
        },
    });

    if (!calendarSubscription) {
        throw new Error('User is not subscribed to the calendar');
    }
    const events = await prisma.event.findMany({
        where: {
            calendarId: calendarId,
            OR: [
                {
                    start: {
                        gte: start,
                        lte: end,
                    },
                },
                {
                    end: {
                        gte: start,
                        lte: end,
                    },
                },
            ],
        },
    });
    return events;
}

export async function createEvent(data: {
    title: string;
    calendarId: string;
    description: string;
    start: Date;
    end: Date;
    type: number;
    createdByUser: string;
    location?: string;
    url?: string;
    organizer?: string;
    status?: string;
    transparency?: string;
    recurrenceRule?: string;
    recurrenceId?: string;
    exDate?: string;
    alarmTrigger?: string;
    alarmAction?: string;
    attendees?: string;
    categories?: string;
    timeZone?: string;
}) {
    const event = await prisma.event.create({
        data: {
            title: data.title, 
            calendarId: data.calendarId,
            description: data.description,
            start: data.start,
            end: data.end,
            type: data.type,
            createdByUser: data.createdByUser,
            location: data.location,
            url: data.url,
            organizer: data.organizer,
            status: data.status,
            transparency: data.transparency,
            recurrenceRule: data.recurrenceRule,
            recurrenceId: data.recurrenceId,
            exDate: data.exDate,
            alarmTrigger: data.alarmTrigger,
            alarmAction: data.alarmAction,
            attendees: data.attendees,
            categories: data.categories,
            timeZone: data.timeZone,
        },
    });

    return event;
}

export async function importEventsFromICS(icsData: string, calendarId: string, createdByUser: string) {
    const parsedData = ical.parseICS(icsData);
    const events = [];

    for (const key in parsedData) {
        if (parsedData.hasOwnProperty(key)) {
            const event = parsedData[key];
            if (event.type === 'VEVENT') {
                if (event.start && event.end) {
                    const newEvent = {
                        title: event.summary!,
                        calendarId: calendarId,
                        description: event.description || '',
                        start: new Date(event.start),
                        end: new Date(event.end),
                        type: 0, 
                        createdByUser: createdByUser,
                        location: event.location || '',
                        url: event.url || '',
                        organizer: event.organizer ? event.organizer.toString() : '',
                        status: event.status?.toString() || '',
                        transparency: event.transparency || '',
                        recurrenceRule: event.rrule ? event.rrule.toString() : '',
                        recurrenceId: event.recurrenceId?.toString() || '',
                        exDate: event.exdate ? event.exdate.toString() : '',
                        alarmTrigger: event.alarm?.toString() || '',
                        alarmAction: event.alarm?.toString() || '',
                        attendees: event.attendee ? event.attendee.toString() : '',
                        categories: event.categories ? event.categories.toString() : '',
                        timeZone: event.timezone?.toString() || '',
                    };

                    events.push(newEvent);
                }
            }
        }
    }

    const createdEvents = await prisma.event.createMany({
        data: events,
    });

    return createdEvents;
}

export async function updateEvent(userId:string, eventId: string, data: {
    description?: string;
    start?: Date;
    end?: Date;
    location?: string;
    url?: string;
    organizer?: string;
    status?: string;
    transparency?: string;
    recurrenceRule?: string;
    recurrenceId?: string;
    exDate?: string;
    alarmTrigger?: string;
    alarmAction?: string;
    attendees?: string;
    categories?: string;
    timeZone?: string;
}) {
    const eventExists = await prisma.event.findFirst({
        where: {
            id: eventId,
            calendar: {
                calendarSubscriptions: {
                    some: {
                        userId: userId,
                    },
                },
            },
        },
    });

    if (!eventExists) {
        throw new Error('User is not subscribed to the event or the calendar containing the event');
    }
    const event = await prisma.event.update({
        where: {
            id: eventId,
        },
        data: {
            description: data.description,
            start: data.start,
            end: data.end,
            location: data.location,
            url: data.url,
            organizer: data.organizer,
            status: data.status,
        },
    });

    return event;
}


export async function deleteEvent(userId: string, eventId: string) {
    // Check if the user has READWRITE permission via EventSubscription
    const eventPermission = await prisma.eventSubscription.findFirst({
        where: {
            userId: userId,
            eventId: eventId,
            permission: "READWRITE",
        }
    });

    if (eventPermission) {
        // User has direct permission to delete the event
        return await prisma.event.delete({ where: { id: eventId } });
    }

    // If no direct event permission, check CalendarSubscription
    const event = await prisma.event.findUnique({
        where: { id: eventId },
        select: { calendarId: true },
    });

    if (!event) {
        throw new Error('Event not found');
    }

    // Check if the user has READWRITE permission for the calendar
    const calendarPermission = await prisma.calendarSubscription.findFirst({
        where: {
            userId: userId,
            calendarId: event.calendarId,
            permission: "READWRITE",
        }
    });

    if (!calendarPermission) {
        throw new Error('User does not have permission to modify this event');
    }

    // If user has READWRITE permission on the calendar, proceed with deletion
    return await prisma.event.delete({ where: { id: eventId } });
}
