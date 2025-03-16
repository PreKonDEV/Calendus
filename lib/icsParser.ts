import { convertIcsCalendar } from 'ts-ics';
import type { BackendCalendar, BackendEvent } from '@/types/calendus-type';

/**
 * Calendar class to manage events
 *
 * ToDo : add support for parsing the color into the ics string and back
 *   Will need to do it by adding it to one of the field of the ics, formated as json.
 *
 * @param icsString - ICS string to parse into a calendar
 */
export function parseICS(icsString: string): BackendCalendar {
  const cal = convertIcsCalendar(undefined, icsString);
  const transformedEvents: BackendEvent[] =
    cal.events?.map((event) => ({
      id: event.uid,
      summary: event.summary,
      title: event.summary, // Adding title field for compatibility
      start: event.start.date,
      end: event.end ? event.end.date : event.start.date,
      description: event.description || undefined,
      location: event.location || undefined,
      color: 'bg-blue-500', // Default color
      attendees: [],
    })) || [];

  return {
    CalendarId: 'default',
    name: 'default',
    events: transformedEvents,
    tasks: [],
    generatedEvents: [],
    generatedTasks: [],
  };
}
