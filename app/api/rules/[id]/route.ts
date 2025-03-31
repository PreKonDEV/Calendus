import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { auth, currentUser } from '@clerk/nextjs/server';

const prisma = new PrismaClient();

// Cette fonction est utilisée à la fois pour PUT et DELETE
export async function PUT(
  request: Request,
  { params }: { params: { id: string } },
) {
  try {
    // S'assurer que params est bien traité comme un objet async
    const resolvedParams = await Promise.resolve(params);
    const id = resolvedParams.id;

    // Obtenir l'utilisateur Clerk
    const { userId: clerkId } = await auth();

    if (!clerkId) {
      return new NextResponse(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const clerk = await currentUser();

    // Récupérer l'utilisateur interne correspondant à l'ID Clerk
    const user = await prisma.user.findUnique({
      where: { clerkId },
    });

    if (!user) {
      return new NextResponse(JSON.stringify({ error: 'User not found' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // Vérifier que l'utilisateur est le propriétaire de ce ruleset
    const existingRuleSet = await prisma.ruleSet.findUnique({
      where: { id },
      include: { timeBlocks: true },
    });

    if (!existingRuleSet) {
      return new NextResponse(JSON.stringify({ error: 'Rule set not found' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    if (existingRuleSet.userId !== user.id) {
      return new NextResponse(
        JSON.stringify({ error: 'Unauthorized - not the owner' }),
        {
          status: 403,
          headers: { 'Content-Type': 'application/json' },
        },
      );
    }

    // Récupérer les données de la requête
    const data = await request.json();
    const { timeBlocks, ...otherData } = data;

    // Supprimer les blocs de temps existants pour cet ensemble de règles
    await prisma.timeBlock.deleteMany({
      where: { ruleSetId: id },
    });

    // Mettre à jour l'ensemble de règles et ajouter les nouveaux blocs de temps
    const updatedRuleSet = await prisma.ruleSet.update({
      where: { id },
      data: {
        // Mise à jour des champs simples
        name: data.name,
        maxEventsPerDay: data.maxEventsPerDay || 0,
        minGapBetweenEvents: data.minGapBetweenEvents || 0,
        maxConsecutiveHours: data.maxConsecutiveHours || 0,
        maxHoursPerWeek: data.maxHoursPerWeek || 0,

        // Ajout des nouveaux blocs de temps
        timeBlocks: {
          create: Array.isArray(timeBlocks)
            ? timeBlocks.map((block: any) => ({
                day: block.day,
                startTime: block.startTime,
                endTime: block.endTime,
                available: block.available,
              }))
            : [],
        },

        // Mise à jour du timestamp
        updatedAt: new Date(),
      },
      include: {
        timeBlocks: true,
      },
    });

    return new NextResponse(JSON.stringify(updatedRuleSet), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Error updating rule set:', error);
    return new NextResponse(
      JSON.stringify({ error: 'Internal server error' }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      },
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: { id: string } },
) {
  try {
    // S'assurer que params est bien traité comme un objet async
    const resolvedParams = await Promise.resolve(params);
    const id = resolvedParams.id;

    // Obtenir l'utilisateur Clerk
    const { userId: clerkId } = await auth();

    if (!clerkId) {
      return new NextResponse(JSON.stringify({ error: 'Unauthorized' }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    const clerk = await currentUser();

    // Récupérer l'utilisateur interne correspondant à l'ID Clerk
    const user = await prisma.user.findUnique({
      where: { clerkId },
    });

    if (!user) {
      return new NextResponse(JSON.stringify({ error: 'User not found' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    // Vérifier que l'utilisateur est le propriétaire de ce ruleset
    const existingRuleSet = await prisma.ruleSet.findUnique({
      where: { id },
    });

    if (!existingRuleSet) {
      return new NextResponse(JSON.stringify({ error: 'Rule set not found' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' },
      });
    }

    if (existingRuleSet.userId !== user.id) {
      return new NextResponse(
        JSON.stringify({ error: 'Unauthorized - not the owner' }),
        {
          status: 403,
          headers: { 'Content-Type': 'application/json' },
        },
      );
    }

    // Supprimer l'ensemble de règles (les relations seront automatiquement supprimées grâce à la cascade)
    const deletedRuleSet = await prisma.ruleSet.delete({
      where: { id },
    });

    return new NextResponse(JSON.stringify(deletedRuleSet), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (error) {
    console.error('Error deleting rule set:', error);
    return new NextResponse(
      JSON.stringify({ error: 'Internal server error' }),
      {
        status: 500,
        headers: { 'Content-Type': 'application/json' },
      },
    );
  }
}
