// Interface for front-end event
export interface FrontEndEvent {
  id?: number; // we do not want to assign an id from client, it will be assigned by the server, but we pass this object to the server when creating events, hence no id.
  calendarId: string; // to know which calendar this event belongs to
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

// Backend typing:
// as of Monday Mars 11th 2025 created from latest commit of new Prisma schema
export interface PrismaUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  clerkId: string;
  profilePictureURL?: string;
  phone?: string;
  createdAt: Date;
  lastUpdatedAt: Date;
  lastLoginAt?: Date;
  calendars: PrismaCalendar[];
  calendarSubscriptions: PrismaCalendarSubscription[];
  eventSubscriptions: PrismaEventSubscription[];
  events: PrismaEvent[];
}

export interface PrismaCalendar {
  id: string;
  title: string;
  description: string;
  createdAt: Date;
  lastUpdatedAt: Date;
  createdByUser: string;
  createdBy: PrismaUser;
  events: PrismaEvent[];
  calendarSubscriptions: PrismaCalendarSubscription[];
}

export interface PrismaEvent {
  id: string;
  title: string;
  calendarId: string;
  description: string;
  start: Date;
  end: Date;
  type: number;
  createdAt: Date;
  lastUpdatedAt: Date;
  createdByUser: string;
  createdBy: PrismaUser;
  calendar: PrismaCalendar;
  eventSubscriptions: PrismaEventSubscription[];
  // .ics attributes
  location?: string;
  url?: string;
  organizer?: string;
  status?: string;
  transparency?: string;
  recurrenceRule?: string;
  recurrenceId?: string;
  exDate?: string;
  alarmTrigger?: string;
  alarmAction?: string;
  attendees?: string;
  categories?: string;
  uid: string;
  sequence: number;
  timeZone?: string;
  createdUtc: Date;
  lastModifiedUtc: Date;
}

export interface PrismaCalendarSubscription {
  calendarId: string;
  userId: string;
  createdAt: Date;
  lastUpdatedAt: Date;
  calendar: PrismaCalendar;
  user: PrismaUser;
}

export interface PrismaEventSubscription {
  eventId: string;
  userId: string;
  createdAt: Date;
  lastUpdatedAt: Date;
  event: PrismaEvent;
  user: PrismaUser;
}
