import { User, CalendarPair, GlobalCalendar } from '@prisma/client';

export type EventTaskType =
  | 'WORK'
  | 'ENTERTAINMENT'
  | 'HEALTH'
  | 'SCHOOL'
  | 'OTHER';

// Interface for front-end event
export interface FrontEndEvent {
  id: string;
  title: string;
  start: Date;
  end: Date;
  color: FrontEndEventColor;
  description: string;
  location?: string;
  attendees?: FrontEndAttendee[];
  type: EventTaskType;
  generated?: boolean; // Flag to identify generated events
}

export type FrontEndTask = {
  id: string;
  title: string;
  description: string;
  dueDate: Date;
  completed: boolean;
  color: FrontEndEventColor;
  durationInHours: number | null;
  type: EventTaskType;
  startBeforeDeadline: number; // Number of weeks before deadline to start the task
};

export type FrontEndGeneratedEvent = FrontEndEvent;
export type FrontEndGeneratedTask = FrontEndTask;

export type FrontEndTaskColor = FrontEndEventColor;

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
  CalendarId: string;
  name: string;
  events: FrontEndEvent[];
  tasks: FrontEndTask[];
  generatedEvents: FrontEndGeneratedEvent[];
  generatedTasks: FrontEndGeneratedTask[];
}

// backend type:
export type BackendEvent = {
  id: string;
  title: string;
  summary: string;
  start: Date;
  end: Date;
  description?: string;
  location?: string;
  attendees?: BackEndAttendee[]; // Changed from { email: string }[] to BackEndAttendee[]
  color: BackendEventColor;
  type: EventTaskType;
};

export type BackEndAttendee = FrontEndAttendee;

export type BackendEventColor = FrontEndEventColor;

export type BackendTask = {
  id: string;
  title: string;
  description: string;
  color: BackendEventColor;
  dueDate: Date;
  completed: boolean;
  durationInHours: number | null;
  type: EventTaskType;
  startBeforeDeadline: number; // Number of weeks before deadline to start the task
};

export type BackendCalendar = {
  CalendarId: string;
  name: string;
  events: BackendEvent[];
  tasks: BackendTask[];
  generatedEvents: BackendGeneratedEvent[];
  generatedTasks: BackendGeneratedTask[];
};

export type BackendGeneratedEvent = BackendEvent;
export type BackendGeneratedTask = BackendTask;

export type BackendUser = User;
export type BackendCalendarPair = CalendarPair;
export type BackendGlobalCalendar = GlobalCalendar;

export interface SimplifiedClerkUser {
  id: string;
  emailAddresses: { emailAddress: string }[];
  fullName?: string;
}

export type TimeBlock = {
  id: string;
  day: string;
  startTime: string;
  endTime: string;
  available: boolean;
  ruleSetId: string;
};

export type RuleSet = {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  userId: string;

  // Workload Limits
  maxEventsPerDay: number;
  minGapBetweenEvents: number;
  maxConsecutiveHours: number;
  maxHoursPerWeek: number;

  // Relationships
  timeBlocks: TimeBlock[];
};
