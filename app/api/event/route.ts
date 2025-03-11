import { NextResponse} from 'next/server';
import { auth } from '@clerk/nextjs/server';
import prisma from '@/prisma/prisma';

export async function POST(request : Request) {
    const { userId, redirectToSignIn } = await auth();
    if (!userId) {
        return redirectToSignIn();
    }
    const data = await request.json();
    const {
        title, description, startTime, endTime, calendarId, type, location, url, organizer, status, transparency,
        recurrenceRule, recurrenceId, exDate, alarmTrigger, alarmAction, attendees, categories, uid, sequence,
        timeZone
    } = data as {
        title?: string, description?: string, startTime?: string, endTime?: string, calendarId?: string, type?: number,
        location?: string, url?: string, organizer?: string, status?: string, transparency?: string, recurrenceRule?: string,
        recurrenceId?: string, exDate?: string, alarmTrigger?: string, alarmAction?: string, attendees?: string,
        categories?: string, uid?: string, sequence?: number, timeZone?: string
    };
    const user = await prisma.user.findUnique({
        where: { clerkId: userId },
    });
    if (!user) {
        return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }
    if (!title || !startTime || !endTime) {
        return NextResponse.json({ error: 'Title, start time, and end time are required' }, { status: 400 });
    }
    let firstCalendarId = calendarId;
    try {
        if (!calendarId) {
            const userCalendars = await prisma.calendar.findMany({
                where: {
                    OR: [
                        { createdByUser: user.id },
                        {
                            calendarSubscriptions: {
                                some: {
                                    userId: user.id,
                                    permission: 'READWRITE',
                                },
                            },
                        },
                    ],
                },
                orderBy: { createdAt: 'asc' },
            });

            if (userCalendars.length === 0) {
                return NextResponse.json({ message: 'No calendars found for user' }, { status: 400 });
            }

            firstCalendarId = userCalendars[0].id;
        }
        const calendar = await prisma.calendar.findFirst({
            where: {
                id: firstCalendarId,
                OR: [
                    { createdByUser: user.id },
                    {
                        calendarSubscriptions: {
                            some: {
                                userId: user.id,
                                permission: 'READWRITE',
                            },
                        },
                    },
                ],
            },
        });

        if (!calendar) {
            return NextResponse.json({ message: 'User does not have access to this calendar or lacks READWRITE permission' }, { status: 403 });
        }
        
        const event = await prisma.event.create({
            data: {
                title : title,
                description: description || '',
                startDate: new Date(startTime),
                endDate: new Date(endTime),
                calendarId: calendarId!,
                type: type || 0,
                location,
                createdByUser: user.id,
                url,
                organizer,
                status,
                transparency,
                recurrenceRule,
                recurrenceId,
                exDate,
                alarmTrigger,
                alarmAction,
                attendees,
                categories,
                uid,
                sequence,
                timeZone
            },
        });

        return NextResponse.json(event, { status: 201 });
    } catch (error) {
        console.error(error);
        return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
    }
}