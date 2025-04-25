import { NextResponse } from 'next/server';
import { currentUser } from '@clerk/nextjs/server';
import logger from '@/lib/logger';
import { FrontEndEvent, SimplifiedClerkUser } from '@/types/calendus-type';

// Interface pour les tool calls
interface ToolCall {
  type: string;
  name: string;
  args: Record<string, any>;
}

// Interface pour la requête
interface ToolCallRequest {
  toolCall: ToolCall;
  conversation_id: string;
}

export async function POST(
  request: Request,
): Promise<NextResponse<any>> {
  try {
    const user = await currentUser();
    if (!user) {
      logger.error('User not found');
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }
    
    if (!user.emailAddresses || user.emailAddresses.length === 0) {
      logger.error('User has no email addresses');
      return NextResponse.json(
        { error: 'User has no email addresses' },
        { status: 400 },
      );
    }

    const simplifiedUser: SimplifiedClerkUser = {
      id: user.id,
      emailAddresses: [
        { emailAddress: user.emailAddresses[0].emailAddress || '' },
      ],
      fullName: user.firstName && user.lastName 
        ? `${user.firstName} ${user.lastName}`
        : undefined,
    };

    // Récupérer le tool call
    const { toolCall, conversation_id }: ToolCallRequest = await request.json();
    
    // Vérifier si le tool call est valide
    if (!toolCall || !toolCall.name) {
      logger.error('Invalid tool call');
      return NextResponse.json(
        { error: 'Invalid tool call' },
        { status: 400 },
      );
    }

    // Gérer les différents types de tool calls
    if (toolCall.name === 'createEvent') {
      return await handleCreateEvent(toolCall, simplifiedUser);
    }
    
    // Pour les tool calls non supportés
    logger.error(`Unsupported tool call: ${toolCall.name}`);
    return NextResponse.json(
      { error: `Unsupported tool call: ${toolCall.name}` },
      { status: 400 },
    );
  } catch (error) {
    logger.error(`Error in tool call handler: ${error}`);
    return NextResponse.json(
      { error: 'Error processing tool call' },
      { status: 500 },
    );
  }
}

// Gestionnaire pour la création d'événements
async function handleCreateEvent(toolCall: ToolCall, simplifiedUser: SimplifiedClerkUser): Promise<NextResponse> {
  try {
    const event = toolCall.args.event as FrontEndEvent;
    if (!event) {
      logger.error('No event provided in tool call');
      return NextResponse.json(
        { error: 'No event provided in tool call' },
        { status: 400 },
      );
    }

    // S'assurer que les dates sont au bon format
    const formattedEvent = {
      ...event,
      start: event.start instanceof Date ? event.start.toISOString() : event.start,
      end: event.end instanceof Date ? event.end.toISOString() : event.end,
    };

    logger.info(`Attempting to create event: ${JSON.stringify(formattedEvent)}`);

    try {
      const { addEventToCalendar } = await import('@/lib/prisma');
      const { mapFrontendEventToBackend, mapBackendCalendarToFrontend } = await import('@/lib/mapper-frontend-to-backend');
      
      const backendCalendar = await addEventToCalendar(
        mapFrontendEventToBackend(formattedEvent as any),
        simplifiedUser
      );

      const frontendCalendar = mapBackendCalendarToFrontend(backendCalendar);
      
      logger.info(`Event created successfully: ${event.title}`);

      return NextResponse.json({
        success: true,
        message: `Événement "${event.title}" ajouté au calendrier`,
        calendar: frontendCalendar
      });
    } catch (directError) {
      logger.error(`Direct method failed: ${directError}. Trying HTTP fallback...`);
      
      const response = await fetch(`${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/event-add`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          FrontEndEvent: formattedEvent,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`API error: ${errorData.error || response.statusText}`);
      }

      const result = await response.json();
      logger.info(`Event created successfully via HTTP: ${event.title}`);

      return NextResponse.json({
        success: true,
        message: `Événement "${event.title}" ajouté au calendrier`,
        calendar: result
      });
    }
  } catch (error) {
    // Être plus explicite sur l'erreur
    const errorMessage = error instanceof Error ? error.message : 'Erreur inconnue';
    logger.error(`Error creating event: ${errorMessage}`);
    return NextResponse.json(
      { error: `Error creating event: ${errorMessage}` },
      { status: 500 },
    );
  }
}