import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET(request: Request) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json(
        { error: 'User not authenticated' },
        { status: 401 },
      );
    }

    // Fetch all rule sets for the current user
    const ruleSets = await prisma.ruleSet.findMany({
      where: {
        userId,
      },
      select: {
        id: true,
        name: true,
      },
      orderBy: {
        updatedAt: 'desc',
      },
    });

    return NextResponse.json(ruleSets, { status: 200 });
  } catch (error) {
    console.error('Error fetching rule sets:', error);
    return NextResponse.json(
      { error: 'Failed to fetch rule sets' },
      { status: 500 },
    );
  }
}
