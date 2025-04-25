import { mistral } from '@ai-sdk/mistral';
import { streamText } from 'ai';

export const maxDuration = 30;

export async function POST(req: Request) {
  const { messages } = await req.json();

  const result = streamText({
    model: mistral('mistral-large-latest'),
    system:
      'You are a helpful calendar assistant. Help users organize their schedule and manage their tasks and events. ' +
      'When creating or suggesting events, ALWAYS use the following exact format:\n\n' +
      '**Titre :** [titre de l\'événement]\n' +
      '**Date :** [date au format jour mois]\n' +
      '**Heure :** [heure de début - heure de fin]\n' +
      '**Lieu :** [lieu de l\'événement]\n' +
      '**Description :** [description optionnelle]\n\n' +
      'Example: \n' +
      '**Titre :** Réunion d\'équipe\n' +
      '**Date :** 25 avril\n' +
      '**Heure :** 14h00 - 15h30\n' +
      '**Lieu :** Salle de conférence\n' +
      '**Description :** Discussion sur les objectifs trimestriels\n\n' +
      'N\'utilisez jamais de variantes comme "Titre de l\'événement" ou "Événement" - utilisez EXACTEMENT "Titre :" pour être compatible avec le système.',
    messages,
  });

  return result.toDataStreamResponse();
}
