import {
  BackendEvent,
  BackendCalendar,
  FrontEndEvent,
  FrontEndEventColor,
  FrontEndCalendar,
} from '@/types/calendus-type';

/**
 * Maps a BackendEvent (IcsEvent) to a FrontEndEvent
 */
export function mapBackendEventToFrontend(event: BackendEvent): FrontEndEvent {
  // Determine color based on event properties
  const color = determineEventColor(event);
  return {
    id: event.uid,
    title: event.summary || 'Untitled Event',
    start: event.start.date,
    end: event.end?.date || event.start.date,
    color,
    description: event.description,
    location: event.location,
    // Map attendees if available
    attendees:
      event.attendees?.map((att) => ({
        name: att.name || 'Unknown',
        avatar: `placeholder/${att.email || 'unknown'}`,
      })) || [],
  };
}

/**
 * Maps an array of BackendEvents to FrontEndEvents
 */
export function mapBackendEventsToFrontend(
  events: BackendEvent[],
): FrontEndEvent[] {
  return events.map(mapBackendEventToFrontend);
}

/**
 * Maps a BackendCalendar to its frontend representation with mapped events
 */
export function mapBackendCalendarToFrontend(
  calendar: BackendCalendar,
): FrontEndCalendar {
  return {
    name: calendar.name || 'My Calendar',
    events: mapBackendEventsToFrontend(calendar.events || []),
  };
}

/**
 * Determines a suitable color for an event based on its properties
 */
function determineEventColor(event: BackendEvent): FrontEndEventColor {
  // Simple algorithm to assign colors based on event properties
  // This can be customized based on your specific needs

  // Check for specific keywords in summary or description
  const text =
    `${event.summary || ''} ${event.description || ''}`.toLowerCase();

  if (text.includes('urgent') || text.includes('important'))
    return 'bg-red-500';
  if (text.includes('meeting') || text.includes('conference'))
    return 'bg-blue-500';
  if (text.includes('vacation') || text.includes('holiday'))
    return 'bg-green-500';
  if (text.includes('reminder') || text.includes('todo'))
    return 'bg-yellow-500';
  if (text.includes('birthday') || text.includes('celebration'))
    return 'bg-purple-500';
  if (text.includes('deadline')) return 'bg-pink-500';

  // Default color based on day of week to ensure some variety
  // For import since they wont have any colors...
  const dayOfWeek = event.start.date.getDay();
  const colors: FrontEndEventColor[] = [
    'bg-blue-500',
    'bg-indigo-500',
    'bg-purple-500',
    'bg-pink-500',
    'bg-red-500',
    'bg-yellow-500',
    'bg-green-500',
  ];

  return colors[dayOfWeek % colors.length];
}
