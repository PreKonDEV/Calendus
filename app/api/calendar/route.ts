import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import prisma, { getCalendarEventsForMonth, getCalendarEventsBetweenDates, getCalendarEventsForDay, getCalendarEventsForWeek } from "@/prisma/prisma";


/**
 * Handles GET requests to fetch calendar events.
 * 
 * @param request - The incoming request object.
 * @returns A JSON response containing the calendar events or an error message.
 * 
 * The request JSON should contain:
 * - `month` (number): The month for which to fetch events (1-12).
 * - `year` (number): The year for which to fetch events.
 * - `day` (optional, number): The specific day for which to fetch events.
 * - `week` (optional, number): The starting day of the week for which to fetch events.
 * - `days` (optional, object): An object containing `start` and `end` dates to fetch events between.
 * 
 * Example request JSON:
 * ```json
 * {
 *   "month": 5,
 *   "year": 2025,
 *   "day": 15
 * }
 * ```
 * 
 * Example request JSON for week:
 * ```json
 * {
 *   "month": 5,
 *   "year": 2025,
 *   "week": 1
 * }
 * ```
 * 
 * Example request JSON for days range (Prefered method, as it is less error prone)
 * ```json
 * {
 *   "month": 5,
 *   "year": 2025,
 *   "days": {
 *     "start": "2025-05-01",
 *     "end": "2025-05-07"
 *   }
 * }
 * ```
 */

export async function GET(request : Request){ 
    const { userId, redirectToSignIn } = await auth();
    const data = await request.json();
    const { month, year } = data;
    if (!userId) {
        return redirectToSignIn();
    }

    const user = await prisma.user.findUnique({
        where: {
            clerkId: userId,
        }});
    if (!user) { // this should never happen. If it does, it means the database is corrupted or not up to date, and the initial fetch to the user route failed.
        return NextResponse.json({ error: "User not found but clerk authenticated, perhaps database corrupted or not up to date ?" }, { status: 404 });
    }
    if (!month) {
        return NextResponse.json({ error: "Month parameter is required" }, { status: 400 });
    }
    if (!year) {
        return NextResponse.json({ error: "Year parameter is required" }, { status: 400 });
    }
    let calendarEvents;

    if (data.day) {
        const day = new Date(year, month - 1, data.day);
        calendarEvents = await getCalendarEventsForDay(day, user.id);
    } else if (data.week) {
        const startDate = new Date(year, month - 1, data.week);
        calendarEvents = await getCalendarEventsForWeek(startDate, user.id);
    } else if (data.days) {
        const startDate = new Date(data.days.start);
        const endDate = new Date(data.days.end);
        calendarEvents = await getCalendarEventsBetweenDates(startDate, endDate, user.id);
    } else {
        calendarEvents = await getCalendarEventsForMonth(month, year, user.id);
    }

    return NextResponse.json({ events: calendarEvents });
}



/**
 * Handles POST requests to create a new calendar event.
 * 
 * @param request - The incoming request object.
 * @returns A JSON response containing the newly created event or an error message.
 * 
 * The request JSON should contain:
 * - `title` (string): The title of the event.
 * - `description` (string): The description of the event.
 * - `date` (string): The date of the event in ISO format.
 * 
 * Example request JSON:
 * ```json
 * {
 *   "title": "Meeting",
 *   "description": "Discuss project updates",
 *   "date": "2025-05-15T10:00:00Z"
 * }
 * ```
 */
export async function POST(request : Request){
    const { userId, redirectToSignIn } = await auth();
    const data = await request.json();
    const { title, description, date } = data;

    if (!userId) {
        return redirectToSignIn();
    }

    const user = await prisma.user.findUnique({
        where: {
            clerkId: userId,
        }
    });

    if (!user) {
        return NextResponse.json({ error: "User not found but clerk authenticated, perhaps database corrupted or not up to date ?" }, { status: 404 });
    }

    if (!title || !description || !date) {
        return NextResponse.json({ error: "Title, description, and date are required" }, { status: 400 });
    }

    const newEvent = await prisma.calendar.create({
        data: {
            title,
            description,
            createdAt: new Date(date),
            createdByUser: user.firstName + " " + user.lastName,
            calendarSubscriptions: {
                create: {
                    userId: user.id,
                },
            },
        }
    });

    return NextResponse.json({ event: newEvent });
}