import * as tsics from 'ts-ics';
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
export class Calendar {
  private calendar: BackendCalendar;

  constructor(icsString?: string) {
    // if we have a string we parse it, if not we create a new calendar
    if (icsString) {
      this.calendar = {
        ...convertIcsCalendar(undefined, icsString),
        events: convertIcsCalendar(undefined, icsString).events || [],
      };
    } else {
      this.calendar = Calendar.generateDefaultCalendar();
    }
  }

  private static generateDefaultCalendar(): BackendCalendar {
    const calendar: BackendCalendar = {
      version: '2.0',
      prodId: 'calendar',
      events: [],
    };
    return calendar;
  }

  public getCalendar(): BackendCalendar {
    return this.calendar;
  }

  public addEvent(event: BackendEvent): this {
    this.calendar.events.push(event);
    return this;
  }

  public getEvents(): BackendEvent[] {
    return this.calendar.events;
  }

  public removeEvent(eventId: string): this {
    this.calendar.events = this.calendar.events.filter(
      (event) => event.uid !== eventId,
    );
    return this;
  }

  public clearEvents(): void {
    this.calendar.events = [];
  }

  public getEventCount(): number {
    return this.calendar.events.length;
  }

  public toIcsString(): string {
    return tsics.generateIcsCalendar(this.calendar);
  }
}
