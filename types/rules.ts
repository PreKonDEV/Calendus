export type TimeBlock = {
  id: string;
  day: string;
  startTime: string;
  endTime: string;
  available: boolean;
};

export type RuleSet = {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  
  // Workload Limits
  maxEventsPerDay: number;
  minGapBetweenEvents: number;
  maxConsecutiveHours: number;
  maxHoursPerWeek: number;
  
  // Time Blocks
  timeBlocks: TimeBlock[];
};

export type CreateRuleSetInput = {
  name: string;
  
  // Workload Limits
  maxEventsPerDay?: number;
  minGapBetweenEvents?: number;
  maxConsecutiveHours?: number;
  maxHoursPerWeek?: number;
  
  // Time Blocks
  timeBlocks?: { 
    day: string;
    startTime: string;
    endTime: string;
    available: boolean;
  }[];
};
