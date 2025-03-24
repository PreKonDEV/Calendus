import { NextResponse } from 'next/server';
import { currentUser } from '@clerk/nextjs/server';
import { deleteTaskFromCalendar } from '@/lib/prisma';
import { mapBackendCalendarToFrontend } from '@/lib/mapper-frontend-to-backend';
import logger from '@/lib/logger';
import { SimplifiedClerkUser } from '@/types/calendus-type';

export interface RequestDeleteTaskPayload {
  taskId: string;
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

    const { taskId, calendarId } =
      (await request.json()) as RequestDeleteTaskPayload;

    if (!taskId) {
      return NextResponse.json(
        {
          error: 'No task ID provided',
        },
        { status: 400 },
      );
    }

    logger.info(
      `Deleting task with id: ${taskId} for user ${simplifiedUser.fullName}`,
    );

    const backendCalendar = await deleteTaskFromCalendar(
      taskId,
      simplifiedUser,
      calendarId,
    );

    const frontendCalendar = mapBackendCalendarToFrontend(backendCalendar);

    return NextResponse.json(frontendCalendar);
  } catch (error) {
    logger.error('Error in task-delete API:', error);
    return NextResponse.json(
      {
        error: 'Failed to delete task',
      },
      { status: 500 },
    );
  }
}
