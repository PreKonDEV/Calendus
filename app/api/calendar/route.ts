import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import prisma, { getCalendarEventsForMonth } from "@/prisma/prisma";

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

    const calendarEvents = await getCalendarEventsForMonth(month, year, user.id);

    return NextResponse.json({ events: calendarEvents });
}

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