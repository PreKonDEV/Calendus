export interface TimeBlock {
  id: string;
  day: string;
  startTime: string;
  endTime: string;
  available: boolean;
}

export interface PreferredDay {
  id: string;
  day: string;
  preferred: boolean;
}

export interface RuleSet {
  id: string;
  name: string;
  createdAt: Date;
  updatedAt: Date;
  userId: string;

  // General Constraints
  allowOverrides: boolean;
  respectHolidays: boolean;
  autoAdjustWorkload: boolean;
  prioritizeDeadlines: boolean;

  // Workload Limits
  maxEventsPerDay: number;
  minGapBetweenEvents: number;
  maxConsecutiveHours: number;
  maxHoursPerWeek: number;
  stressLevel: number;

  // Preferences
  preferredTimeOfDay: string;

  // Lunch Break Settings
  lunchBreakEnabled: boolean;
  lunchBreakStart: string | null;
  lunchBreakEnd: string | null;

  // Focus Time Settings
  focusTimeEnabled: boolean;
  focusTimeStart: string | null;
  focusTimeEnd: string | null;

  // Overlapping & Recurrence Settings
  allowOverlapping: boolean;
  overlapStrategy: string;
  maxRecurrences: string;
  limitConsecutiveRecurrences: boolean;
  maxConsecutiveRecurrences: string;

  // Relationships
  preferredDays: PreferredDay[];
  timeBlocks: TimeBlock[];
}

export interface CreateRuleSetInput {
  name: string;
  allowOverrides: boolean;
  respectHolidays: boolean;
  autoAdjustWorkload: boolean;
  prioritizeDeadlines: boolean;
  maxEventsPerDay: number;
  minGapBetweenEvents: number;
  maxConsecutiveHours: number;
  maxHoursPerWeek: number;
  stressLevel: number;
  preferredTimeOfDay: string;
  lunchBreakEnabled: boolean;
  lunchBreakStart: string | null;
  lunchBreakEnd: string | null;
  focusTimeEnabled: boolean;
  focusTimeStart: string | null;
  focusTimeEnd: string | null;
  allowOverlapping: boolean;
  overlapStrategy: string;
  maxRecurrences: string;
  limitConsecutiveRecurrences: boolean;
  maxConsecutiveRecurrences: string;
  preferredDays: { day: string; preferred: boolean }[];
  timeBlocks: {
    day: string;
    startTime: string;
    endTime: string;
    available: boolean;
  }[];
}
