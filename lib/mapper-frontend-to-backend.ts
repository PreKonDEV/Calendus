import {
  FrontEndEvent,
  FrontEndCalendar,
  BackendEvent,
  BackendCalendar,
} from '@/types/calendus-type';
import { IcsEvent, IcsDateObject } from 'ts-ics';

/**
 * Maps a FrontEndEvent to a BackendEvent (IcsEvent)
 */
export function mapFrontendEventToBackend(event: FrontEndEvent): BackendEvent {
  const backendEvent: IcsEvent = {
    uid: event.id,
    summary: event.title,
    start: DateToIcsDateObject(new Date(event.start)),
    end: DateToIcsDateObject(new Date(event.end)),
    stamp: DateToIcsDateObject(new Date()),
    description: event.description,
    location: event.location,
  };

  return backendEvent;
}

function DateToIcsDateObject(date: Date): IcsDateObject {
  return {
    date: date,
  };
}

/**
 * Maps an array of FrontEndEvents to BackendEvents
 */
export function mapFrontendEventsToBackend(
  events: FrontEndEvent[],
): BackendEvent[] {
  return events.map(mapFrontendEventToBackend);
}

/**
 * Maps a FrontEndCalendar to a BackendCalendar
 */
export function mapFrontendCalendarToBackend(
  calendar: FrontEndCalendar,
): BackendCalendar {
  return {
    name: calendar.name,
    prodId: `CALENDUS-${calendar.name}`,
    version: '2.0',
    events: mapFrontendEventsToBackend(calendar.events),
  };
}
