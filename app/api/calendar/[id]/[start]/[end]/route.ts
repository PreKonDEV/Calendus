import { NextResponse, NextRequest } from "next/server";
import { auth } from "@clerk/nextjs/server";
import prisma, { getCalendarEventsBetweenDates } from "@/prisma/prisma";


/**
 * Handles GET requests to fetch calendar events between specific dates.
 * 
 * @param request - The incoming request object.
 * @param id - The calendar ID.
 * @param start - The start date in ISO format.
 * @param end - The end date in ISO format.
 * @returns A JSON response containing the calendar events or an error message.
 * 
 * Example request URL:
 * `/api/calendar/{id}/{start}/{end}`
 * 
 * Example request URL:
 * `/api/calendar/123/2025-05-01/2025-05-07`
 */

export async function GET( request : NextRequest) {
    const id = request.nextUrl.searchParams.get("id")?.toString();
    const start = request.nextUrl.searchParams.get("start")?.toString();
    const end = request.nextUrl.searchParams.get("end")?.toString();
    if (!id || !start || !end) {
        return NextResponse.json({ error: "Calendar ID, start date, and end date are required" }, { status: 400 });
    }
    const { userId, redirectToSignIn } = await auth();
    const calendarId = id;
    const startDate = new Date(start);
    const endDate = new Date(end);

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
    const calendarEvents = await getCalendarEventsBetweenDates(calendarId, user.id, startDate, endDate);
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
    const { title, description} = data;
    const date = new Date(Date.now());
    console.log(userId);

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

    if (!title || !description) {
        return NextResponse.json({ error: "Title, description, and date are required" }, { status: 400 });
    }

    const newEvent = await prisma.calendar.create({
        data: {
            title,
            description,
            createdAt: date,
            createdByUser: user.firstName + " " + user.lastName,
            calendarSubscriptions: {
                create: {
                    userId: user.id,
                    permission: "READWRITE",
                },
            },
        }
    });

    return NextResponse.json({ event: newEvent });
}