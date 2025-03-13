import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import prisma , { createCalendar } from "@/prisma/prisma";



export async function GET() : Promise<NextResponse> {
    const { userId } = await auth();
    if (!userId) {
        return NextResponse.json({ error: "User not found but clerk authenticated, perhaps database corrupted or not up to date ?" }, { status: 404 });
    }
    
    const user = await prisma.user.findUnique({
        where: {
            clerkId: userId,
        },
    });
    if (user) {
        const calendars = await prisma.calendar.findMany({
            where: {
                OR: [
                    { createdByUser: user.id },
                    {
                        calendarSubscriptions: {
                            some: {
                                userId: user.id,
                            },
                        },
                    },
                ],
            },
        });
        if (calendars.length === 0) {
            const newCalendar = createCalendar({
                title: 'Default Calendar',
                description: 'This is your default calendar',
                userId: user.id,
            });
            return NextResponse.json({ message: 'No calendars found for user, created a new default calendar', calendar: newCalendar }, { status: 201 });
        }
        return NextResponse.json({ calendars });
    } else {
        return NextResponse.json({ error: "User not found but clerk authenticated, perhaps database corrupted or not up to date ?" }, { status: 404 });
    }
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
export async function POST(request : Request) : Promise<NextResponse> {
    const { userId, redirectToSignIn } = await auth();
    const data = await request.json();
    const { title, description} = data;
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

    const newEvent = createCalendar({
        title: title,
        description: description,
        userId: user.id,
    });
    return NextResponse.json({ event: newEvent });
}