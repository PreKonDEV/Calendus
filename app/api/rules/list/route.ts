import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { auth, currentUser } from '@clerk/nextjs/server';

const prisma = new PrismaClient();

export async function GET() {
  try {
    // Obtenir l'utilisateur Clerk
    const { userId: clerkId } = await auth();

    if (!clerkId) {
      return new NextResponse(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const clerk = await currentUser();

    // Utiliser upsert pour créer ou mettre à jour l'utilisateur
    const user = await prisma.user.upsert({
      where: { clerkId },
      update: {
        email: clerk?.emailAddresses[0]?.emailAddress || '',
        name: clerk?.firstName
          ? `${clerk.firstName} ${clerk.lastName || ''}`.trim()
          : null,
      },
      create: {
        clerkId,
        email: clerk?.emailAddresses[0]?.emailAddress || '',
        name: clerk?.firstName
          ? `${clerk.firstName} ${clerk.lastName || ''}`.trim()
          : null,
      },
    });

    // Récupérer tous les ensembles de règles de l'utilisateur avec leurs relations
    const ruleSets = await prisma.ruleSet.findMany({
      where: { userId: user.id },
      include: {
        timeBlocks: true,
      },
      orderBy: { updatedAt: 'desc' },
    });

    return new NextResponse(JSON.stringify(ruleSets), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Error fetching rule sets:', error);
    return new NextResponse(
      JSON.stringify({ error: 'Error fetching rule sets' }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      },
    );
  }
}
