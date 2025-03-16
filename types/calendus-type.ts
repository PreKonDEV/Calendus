import { IcsCalendar, IcsEvent } from 'ts-ics';
import { User, CalendarPair, GlobalCalendar, Prisma } from '@prisma/client';

// Interface for front-end event
export interface FrontEndEvent {
  id: string;
  title: string;
  start: Date;
  end: Date;
  color?: FrontEndEventColor;
  description?: string;
  location?: string;
  attendees?: FrontEndAttendee[];
}

export type FrontEndEventColor =
  | 'bg-blue-500'
  | 'bg-red-500'
  | 'bg-green-500'
  | 'bg-yellow-500'
  | 'bg-indigo-500'
  | 'bg-purple-500'
  | 'bg-pink-500';

export type FrontEndAttendee = {
  name: string;
  avatar: string;
};

export interface FrontEndCalendar {
  name: string;
  events: FrontEndEvent[];
}

// backend type:
export type BackendEvent = IcsEvent;
export type BackendCalendar = Omit<IcsCalendar, 'events'> & {
  events: IcsEvent[];
};

export type BackendUser = User;
export type BackendCalendarPair = CalendarPair;
export type BackendGlobalCalendar = GlobalCalendar;

export interface SimplifiedClerkUser {
  id: string;
  emailAddresses: { emailAddress: string }[];
  fullName?: string;
}
