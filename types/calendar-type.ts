import { IcsCalendar, IcsEvent } from 'ts-ics';

// Interface for front-end event
export interface FrontEndEvent {
  id: number;
  title: string;
  start: Date;
  end: Date;
  color?: FrontEndEventColor;
  description?: string;
  location?: string;
  attendees?: FrontEndAttendee[];
}

type FrontEndEventColor =
  | 'bg-blue-500'
  | 'bg-red-500'
  | 'bg-green-500'
  | 'bg-yellow-500'
  | 'bg-indigo-500'
  | 'bg-purple-500'
  | 'bg-pink-500';

type FrontEndAttendee = {
  name: string;
  avatar: string;
};


// backend type:
export type BackendEvent = IcsEvent;
export type BackendCalendar = Omit<IcsCalendar, 'events'> & {
  events: IcsEvent[];
};
