import { PrismaClient } from '@prisma/client';
import { auth } from '@clerk/nextjs/server';

const prisma = new PrismaClient();

export default prisma;


export async function getCalendarEventsForMonth(month: number, year: number, userId: string) {
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0);

    const events = await prisma.event.findMany({
        where: {
            calendar: {
                calendarSubscriptions: {
                    some: {
                        userId: userId,
                    },
                },
            },
            OR: [
                {
                    startDate: {
                        gte: startDate,
                        lte: endDate,
                    },
                },
                {
                    endDate: {
                        gte: startDate,
                        lte: endDate,
                    },
                },
                {
                    startDate: {
                        lte: startDate,
                    },
                    endDate: {
                        gte: endDate,
                    },
                },
            ],
        },
    });

    return events;
}

export async function getCalendarEventsForWeek(startDate: Date, userId: string) {
    const endDate = new Date(startDate);
    endDate.setDate(startDate.getDate() + 6);

    const events = await prisma.event.findMany({
        where: {
            calendar: {
                calendarSubscriptions: {
                    some: {
                        userId: userId,
                    },
                },
            },
            OR: [
                {
                    startDate: {
                        gte: startDate,
                        lte: endDate,
                    },
                },
                {
                    endDate: {
                        gte: startDate,
                        lte: endDate,
                    },
                },
                {
                    startDate: {
                        lte: startDate,
                    },
                    endDate: {
                        gte: endDate,
                    },
                },
            ],
        },
    });

    return events;
}

export async function getCalendarEventsForDay(date: Date, userId: string) {
    const events = await prisma.event.findMany({
        where: {
            calendar: {
                calendarSubscriptions: {
                    some: {
                        userId: userId,
                    },
                },
            },
            OR: [
                {
                    startDate: {
                        gte: date,
                        lt: new Date(date.getTime() + 24 * 60 * 60 * 1000),
                    },
                },
                {
                    endDate: {
                        gte: date,
                        lt: new Date(date.getTime() + 24 * 60 * 60 * 1000),
                    },
                },
                {
                    startDate: {
                        lte: date,
                    },
                    endDate: {
                        gte: date,
                    },
                },
            ],
        },
    });

    return events;
}

export async function getCalendarEventsBetweenDates(startDate: Date, endDate: Date, userId: string) {
    const events = await prisma.event.findMany({
        where: {
            calendar: {
                calendarSubscriptions: {
                    some: {
                        userId: userId,
                    },
                },
            },
            OR: [
                {
                    startDate: {
                        gte: startDate,
                        lte: endDate,
                    },
                },
                {
                    endDate: {
                        gte: startDate,
                        lte: endDate,
                    },
                },
                {
                    startDate: {
                        lte: startDate,
                    },
                    endDate: {
                        gte: endDate,
                    },
                },
            ],
        },
    });

    return events;
}