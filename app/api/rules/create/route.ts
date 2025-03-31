import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { auth, currentUser } from '@clerk/nextjs/server';

const prisma = new PrismaClient();

export async function POST(request: Request) {
  try {
    // Obtenir l'utilisateur Clerk
    const { userId: clerkId } = await auth();

    if (!clerkId) {
      return new NextResponse(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: {
          'Content-Type': 'application/json',
        },
      });
    }

    const clerk = await currentUser();

    // Récupérer l'utilisateur interne correspondant à l'ID Clerk
    let user = await prisma.user.findUnique({
      where: { clerkId },
    });

    // Si l'utilisateur n'existe pas encore, le créer
    if (!user) {
      user = await prisma.user.create({
        data: {
          clerkId,
          email: clerk?.emailAddresses[0]?.emailAddress || '',
          name: clerk?.firstName
            ? `${clerk.firstName} ${clerk.lastName || ''}`.trim()
            : null,
        },
      });
    }

    const data = await request.json();

    // Validate required fields
    if (!data.name) {
      return new NextResponse(JSON.stringify({ error: 'Name is required' }), {
        status: 400,
        headers: {
          'Content-Type': 'application/json',
        },
      });
    }

    // Create the ruleSet
    const ruleSet = await prisma.ruleSet.create({
      data: {
        name: data.name,
        userId: user.id, // Utiliser l'ID interne, pas l'ID Clerk

        // Workload Limits
        maxEventsPerDay: data.maxEventsPerDay || 0,
        minGapBetweenEvents: data.minGapBetweenEvents || 0,
        maxConsecutiveHours: data.maxConsecutiveHours || 0,
        maxHoursPerWeek: data.maxHoursPerWeek || 0,

        // Time blocks
        timeBlocks: {
          create: Array.isArray(data.timeBlocks)
            ? data.timeBlocks.map((block: any) => ({
                day: block.day,
                startTime: block.startTime,
                endTime: block.endTime,
                available: block.available,
              }))
            : [],
        },
      },
      include: {
        timeBlocks: true,
      },
    });

    return new NextResponse(JSON.stringify(ruleSet), {
      status: 201,
      headers: {
        'Content-Type': 'application/json',
      },
    });
  } catch (error) {
    console.error('Error creating rule set:', error);
    return new NextResponse(
      JSON.stringify({ error: 'Internal server error' }),
      {
        status: 500,
        headers: {
          'Content-Type': 'application/json',
        },
      },
    );
  }
}
