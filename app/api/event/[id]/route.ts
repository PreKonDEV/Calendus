import { NextResponse, NextRequest } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import prisma from '@/prisma/prisma';

export async function GET(request: NextRequest) {
    const id = request.nextUrl.searchParams.get('id')?.toString();
    if (!id) {
        return NextResponse.json({ error: 'Event ID is required' }, { status: 400 });
    }
    const { userId, redirectToSignIn } = await auth();
    if (!userId) {
        return redirectToSignIn();
    }
    try {
        // Check if the user has a subscription to the event
        const eventSubscription = await prisma.eventSubscription.findFirst({
            where: {
                eventId: id,
                userId: userId,
            },
        });

        if (!eventSubscription) {
            // If no event subscription, check if the event has a calendarId and if the user has a subscription to the calendar
            const event = await prisma.event.findUnique({
                where: { id },
                select: { calendarId: true },
            });
            if (!event) {
                return NextResponse.json({ error: 'Event not found' }, { status: 404 });
            }

            const calendarSubscription = await prisma.calendarSubscription.findFirst({
                where: {
                    calendarId: event.calendarId,
                    userId: userId,
                },
            });

            if (!calendarSubscription) {
                return NextResponse.json({ error: 'User does not have permission to view this event' }, { status: 403 });
            }
        }

        const event = await prisma.event.findUnique({
            where: { id },
        });

        if (!event) {
            return NextResponse.json({ error: 'Event not found' }, { status: 404 });
        }

        return NextResponse.json(event);
    } catch {
        return NextResponse.json({ error: 'Error fetching event' }, { status: 500 });
    }
}