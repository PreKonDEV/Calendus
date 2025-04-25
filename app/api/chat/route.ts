import { mistral } from '@ai-sdk/mistral';
import { streamText } from 'ai';

export const maxDuration = 30;

export async function POST(req: Request) {
  const { messages } = await req.json();

  const now = new Date();
  const currentDate = now.toLocaleDateString('fr-FR', { 
    weekday: 'long', 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  });

  const result = streamText({
    model: mistral('mistral-large-latest'),
    system:
      `Aujourd'hui nous sommes le ${currentDate}.\n\n` +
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
      'N\'utilisez jamais de variantes comme "Titre de l\'événement" ou "Événement" - utilisez EXACTEMENT "Titre :" pour être compatible avec le système.\n\n' +
      'When creating or suggesting rules for the calendar, ALWAYS use the following exact format:\n\n' +
      '**Règle :** [nom de la règle]\n' +
      '**Description :** [description de la règle]\n' +
      '**MaxEventsPerDay :** [nombre maximum d\'événements par jour, 0 si non spécifié]\n' +
      '**MinGapBetweenEvents :** [temps minimum entre les événements en minutes, 0 si non spécifié]\n' +
      '**MaxConsecutiveHours :** [nombre maximum d\'heures consécutives, 0 si non spécifié]\n' +
      '**MaxHoursPerWeek :** [nombre maximum d\'heures par semaine, 0 si non spécifié]\n\n' +
      'Example: \n' +
      '**Règle :** Horaires de travail standard\n' +
      '**Description :** Règles pour mes heures de travail normales\n' +
      '**MaxEventsPerDay :** 5\n' +
      '**MinGapBetweenEvents :** 15\n' +
      '**MaxConsecutiveHours :** 4\n' +
      '**MaxHoursPerWeek :** 40',
    messages,
  });

  return result.toDataStreamResponse();
}
