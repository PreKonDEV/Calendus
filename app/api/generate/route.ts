

import { currentUser } from '@clerk/nextjs/server';
import { NextRequest, NextResponse } from 'next/server';
import { generateTaskSchedule } from '@/lib/taskScheduler';
import { prisma } from '@/lib/prisma';

interface GenerateRequestPayload {
    taskId: string;
    ruleSetId: string;
}

export async function POST(request: NextRequest) : Promise<NextResponse> {
    const { taskId, ruleSetId } = (await request.json()) as GenerateRequestPayload;
    // Validate the request payload
    if (!taskId || !ruleSetId) {
        return NextResponse.json({ error: 'Invalid request payload' }, { status: 400 });
    }
    const user = await currentUser();
    if (!user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    // Assuming you have a function to generate the task schedule
    const generatedEvents = await generateTaskSchedule(taskId, ruleSetId);
    const calendarPairId = await prisma.createdTask.findFirst({
        where: {
            id: taskId,
        },
        select: {
            calendarPairId: true,
        },
    });
    if (!calendarPairId) {
        return NextResponse.json({ error: 'Calendar pair not found' }, { status: 404 });
    }

    try {
        for (const event of generatedEvents) {
            console.log('Saving event to the database:', event);
            await prisma.generatedEvent.create({
                data: {
                    ...event,
                    summary: event.title, // Map title to summary
                    calendarPair: {
                        connect: {
                            id: calendarPairId.calendarPairId,
                        },
                    },
                },
            });
        }
    } catch (error) {
        console.error('Error saving events to the database:', error);
        return NextResponse.json({ error: 'Failed to save events to the database' }, { status: 500 });
    }

    // Return the generated tasks as a response
    return NextResponse.json({ generatedEvents }, { status: 200 });
}
