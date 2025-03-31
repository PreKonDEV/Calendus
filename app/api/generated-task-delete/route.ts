import { NextResponse } from 'next/server';
import { currentUser } from '@clerk/nextjs/server';
import { deleteGeneratedTaskFromCalendar } from '@/lib/prisma';
import { mapBackendCalendarToFrontend } from '@/lib/mapper-frontend-to-backend';
import logger from '@/lib/logger';
import { SimplifiedClerkUser } from '@/types/calendus-type';

export interface RequestDeleteGeneratedTaskPayload {
  taskId: string;
  calendarId?: string;
}

export async function POST(request: Request) {
  try {
    const clerkUser = await currentUser();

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
      (await request.json()) as RequestDeleteGeneratedTaskPayload;

    if (!taskId) {
      return NextResponse.json(
        {
          error: 'No task ID provided',
        },
        { status: 400 },
      );
    }

    logger.info(
      `Deleting generated task with id: ${taskId} for user ${simplifiedUser.fullName}`,
    );

    const backendCalendar = await deleteGeneratedTaskFromCalendar(
      taskId,
      simplifiedUser,
      calendarId,
    );

    const frontendCalendar = mapBackendCalendarToFrontend(backendCalendar);

    return NextResponse.json(frontendCalendar);
  } catch (error) {
    logger.error('Error in generated-task-delete API:', error);
    return NextResponse.json(
      {
        error: 'Failed to delete generated task',
      },
      { status: 500 },
    );
  }
}
