import { NextResponse } from 'next/server';
import { currentUser } from '@clerk/nextjs/server';
import { addTaskToCalendar } from '@/lib/prisma';
import { mapFrontendTaskToBackend } from '@/lib/mapper-frontend-to-backend';
import { FrontEndTask, SimplifiedClerkUser } from '@/types/calendus-type';
import { mapBackendCalendarToFrontend } from '@/lib/mapper-frontend-to-backend';
import logger from '@/lib/logger';

export interface RequestAddTaskPayload {
  FrontEndTask: FrontEndTask;
  calendarId?: string;
}

// Mostly copy pasted (the logic is always the same), so may have sneaky bugs
export async function POST(request: Request) {
  try {
    const clerkUser = await currentUser();

    // Better error logic, will have to update the other API (those for events) to use this
    if (!clerkUser) {
      return NextResponse.json(
        {
          error: 'User not authenticated',
        },
        { status: 401 },
      );
    }

    const simplifiedUser: SimplifiedClerkUser = {
      id: clerkUser.id,
      emailAddresses: clerkUser.emailAddresses.map((email) => ({
        emailAddress: email.emailAddress,
      })),
      fullName: `${clerkUser.firstName} ${clerkUser.lastName}`,
    };

    const { FrontEndTask, calendarId } =
      (await request.json()) as RequestAddTaskPayload;

    if (!FrontEndTask) {
      return NextResponse.json(
        {
          error: 'No task provided',
        },
        { status: 400 },
      );
    }

    logger.info(
      `Adding task with title: ${FrontEndTask.title} for user ${simplifiedUser.fullName}`,
    );

    const backendTask = mapFrontendTaskToBackend(FrontEndTask);

    const backendCalendar = await addTaskToCalendar(
      backendTask,
      simplifiedUser,
      calendarId,
    );

    const frontendCalendar = mapBackendCalendarToFrontend(backendCalendar);

    return NextResponse.json(frontendCalendar);
  } catch (error) {
    logger.error('Error in task-add API:', error);
    return NextResponse.json(
      {
        error: 'Failed to add task',
      },
      { status: 500 },
    );
  }
}
