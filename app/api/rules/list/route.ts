import { NextResponse } from 'next/server';
import { currentUser } from '@clerk/nextjs/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const clerk = await currentUser();
    if (!clerk) {
      return new NextResponse('Unauthorized', { status: 401 });
    }

    // Récupérer l'utilisateur de notre base de données basé sur le clerkId
    let user = await prisma.user.findUnique({
      where: { clerkId: clerk.id },
    });

    // Si l'utilisateur n'existe pas encore, le créer
    if (!user) {
      user = await prisma.user.create({
        data: {
          clerkId: clerk.id,
          email: clerk.emailAddresses[0]?.emailAddress || '',
          name:
            `${clerk.firstName || ''} ${clerk.lastName || ''}`.trim() || null,
        },
      });
    }

    const ruleSets = await prisma.ruleSet.findMany({
      where: {
        userId: user.id,
      },
      include: {
        preferredDays: true,
        timeBlocks: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return NextResponse.json(ruleSets);
  } catch (error: any) {
    console.error('Error fetching rule sets:', error);
    return new NextResponse(`Internal Server Error: ${error.message}`, {
      status: 500,
    });
  }
}
