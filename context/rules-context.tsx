'use client';

import {
  createContext,
  useContext,
  useState,
  useEffect,
  type ReactNode,
} from 'react';

// Define the structure of our rules
export interface RuleSet {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  rules: Rules;
}

export interface Rules {
  generalConstraints: {
    allowOverrides: boolean;
    respectHolidays: boolean;
    autoAdjustWorkload: boolean;
    prioritizeDeadlines: boolean;
  };
  availability: {
    [day: string]: {
      available: boolean;
      timeBlocks: Array<{
        id: string;
        startTime: string;
        endTime: string;
      }>;
    };
  };
  workload: {
    maxEventsPerDay: number;
    minGapBetweenEvents: number;
    maxConsecutiveHours: number;
    maxHoursPerWeek: number;
    stressLevel: number;
  };
  preferences: {
    preferredDays: Record<string, boolean>;
    preferredTimeOfDay: string;
    lunchBreak: {
      enabled: boolean;
      startTime: string;
      endTime: string;
    };
    focusTime: {
      enabled: boolean;
      startTime: string;
      endTime: string;
    };
  };
  overlapping: {
    allowOverlapping: boolean;
    overlapStrategy: string;
    maxRecurrences: string;
    limitConsecutiveRecurrences: boolean;
    maxConsecutiveRecurrences: string;
  };
}

// Default rules data
const defaultRules: Rules = {
  generalConstraints: {
    allowOverrides: false,
    respectHolidays: false,
    autoAdjustWorkload: false,
    prioritizeDeadlines: false,
  },
  availability: {
    Monday: {
      available: false,
      timeBlocks: [{ id: '1', startTime: '09:00', endTime: '17:00' }],
    },
    Tuesday: {
      available: false,
      timeBlocks: [{ id: '1', startTime: '09:00', endTime: '17:00' }],
    },
    Wednesday: {
      available: false,
      timeBlocks: [{ id: '1', startTime: '09:00', endTime: '17:00' }],
    },
    Thursday: {
      available: false,
      timeBlocks: [{ id: '1', startTime: '09:00', endTime: '17:00' }],
    },
    Friday: {
      available: false,
      timeBlocks: [{ id: '1', startTime: '09:00', endTime: '17:00' }],
    },
    Saturday: {
      available: false,
      timeBlocks: [{ id: '1', startTime: '09:00', endTime: '17:00' }],
    },
    Sunday: {
      available: false,
      timeBlocks: [{ id: '1', startTime: '09:00', endTime: '17:00' }],
    },
  },
  workload: {
    maxEventsPerDay: 0,
    minGapBetweenEvents: 0,
    maxConsecutiveHours: 0,
    maxHoursPerWeek: 0,
    stressLevel: 0,
  },
  preferences: {
    preferredDays: {
      monday: false,
      tuesday: false,
      wednesday: false,
      thursday: false,
      friday: false,
      saturday: false,
      sunday: false,
    },
    preferredTimeOfDay: 'no-preference',
    lunchBreak: {
      enabled: false,
      startTime: '12:00',
      endTime: '13:00',
    },
    focusTime: {
      enabled: false,
      startTime: '09:00',
      endTime: '11:00',
    },
  },
  overlapping: {
    allowOverlapping: false,
    overlapStrategy: 'priority',
    maxRecurrences: 'unlimited',
    limitConsecutiveRecurrences: false,
    maxConsecutiveRecurrences: '3',
  },
};

// Create the context
interface RulesContextType {
  activeRuleSet: RuleSet | null;
  ruleSets: RuleSet[];
  createNewRuleSet: (name: string) => void;
  updateRuleSetName: (id: string, name: string) => void;
  deleteRuleSet: (id: string) => void;
  setActiveRuleSet: (id: string | null) => void;
  updateGeneralConstraints: (data: Rules['generalConstraints']) => void;
  updateAvailability: (data: Rules['availability']) => void;
  updateWorkload: (data: Rules['workload']) => void;
  updatePreferences: (data: Rules['preferences']) => void;
  updateOverlapping: (data: Rules['overlapping']) => void;
  saveActiveRuleSet: () => void;
  resetActiveRuleSet: () => void;
  hasUnsavedChanges: boolean;
}

const RulesContext = createContext<RulesContextType | undefined>(undefined);

export function RulesProvider({ children }: { children: ReactNode }) {
  const [ruleSets, setRuleSets] = useState<RuleSet[]>([]);
  const [activeRuleSet, setActiveRuleSet] = useState<RuleSet | null>(null);
  const [originalActiveRuleSet, setOriginalActiveRuleSet] =
    useState<RuleSet | null>(null);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  // Load rule sets from localStorage on initial render
  useEffect(() => {
    const savedRuleSets = localStorage.getItem('calendus-rule-sets');
    if (savedRuleSets) {
      try {
        const parsedRuleSets = JSON.parse(savedRuleSets);
        setRuleSets(parsedRuleSets);
      } catch (error) {
        console.error('Failed to parse saved rule sets:', error);
      }
    }
  }, []);

  // Save rule sets to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem('calendus-rule-sets', JSON.stringify(ruleSets));
  }, [ruleSets]);

  // Check for unsaved changes
  useEffect(() => {
    if (activeRuleSet && originalActiveRuleSet) {
      const hasChanges =
        JSON.stringify(activeRuleSet.rules) !==
          JSON.stringify(originalActiveRuleSet.rules) ||
        activeRuleSet.name !== originalActiveRuleSet.name;
      setHasUnsavedChanges(hasChanges);
    } else {
      setHasUnsavedChanges(false);
    }
  }, [activeRuleSet, originalActiveRuleSet]);

  // CRUD operations for rule sets
  const createNewRuleSet = (name: string) => {
    const newRuleSet: RuleSet = {
      id: crypto.randomUUID(),
      name,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      rules: JSON.parse(JSON.stringify(defaultRules)), // Deep clone
    };

    setRuleSets((prev) => [...prev, newRuleSet]);
    setActiveRuleSet(newRuleSet);
    setOriginalActiveRuleSet(JSON.parse(JSON.stringify(newRuleSet))); // Deep clone
  };

  const updateRuleSetName = (id: string, name: string) => {
    if (activeRuleSet && activeRuleSet.id === id) {
      setActiveRuleSet((prev) => (prev ? { ...prev, name } : null));
    }
  };

  const deleteRuleSet = (id: string) => {
    setRuleSets((prev) => prev.filter((ruleSet) => ruleSet.id !== id));
    if (activeRuleSet && activeRuleSet.id === id) {
      setActiveRuleSet(null);
      setOriginalActiveRuleSet(null);
    }
  };

  const setActiveRuleSetById = (id: string | null) => {
    if (!id) {
      setActiveRuleSet(null);
      setOriginalActiveRuleSet(null);
      return;
    }

    const ruleSet = ruleSets.find((rs) => rs.id === id);
    if (ruleSet) {
      setActiveRuleSet(JSON.parse(JSON.stringify(ruleSet))); // Deep clone
      setOriginalActiveRuleSet(JSON.parse(JSON.stringify(ruleSet))); // Deep clone
    }
  };

  // CRUD operations for rules within active rule set
  const updateGeneralConstraints = (data: Rules['generalConstraints']) => {
    if (!activeRuleSet) return;

    setActiveRuleSet((prev) => {
      if (!prev) return null;
      return {
        ...prev,
        rules: {
          ...prev.rules,
          generalConstraints: data,
        },
      };
    });
  };

  const updateAvailability = (data: Rules['availability']) => {
    if (!activeRuleSet) return;

    setActiveRuleSet((prev) => {
      if (!prev) return null;
      return {
        ...prev,
        rules: {
          ...prev.rules,
          availability: data,
        },
      };
    });
  };

  const updateWorkload = (data: Rules['workload']) => {
    if (!activeRuleSet) return;

    setActiveRuleSet((prev) => {
      if (!prev) return null;
      return {
        ...prev,
        rules: {
          ...prev.rules,
          workload: data,
        },
      };
    });
  };

  const updatePreferences = (data: Rules['preferences']) => {
    if (!activeRuleSet) return;

    setActiveRuleSet((prev) => {
      if (!prev) return null;
      return {
        ...prev,
        rules: {
          ...prev.rules,
          preferences: data,
        },
      };
    });
  };

  const updateOverlapping = (data: Rules['overlapping']) => {
    if (!activeRuleSet) return;

    setActiveRuleSet((prev) => {
      if (!prev) return null;
      return {
        ...prev,
        rules: {
          ...prev.rules,
          overlapping: data,
        },
      };
    });
  };

  const saveActiveRuleSet = () => {
    if (!activeRuleSet) return;

    const updatedRuleSet = {
      ...activeRuleSet,
      updatedAt: new Date().toISOString(),
    };

    setRuleSets((prev) =>
      prev.map((rs) => (rs.id === updatedRuleSet.id ? updatedRuleSet : rs)),
    );

    setActiveRuleSet(updatedRuleSet);
    setOriginalActiveRuleSet(JSON.parse(JSON.stringify(updatedRuleSet))); // Deep clone
  };

  const resetActiveRuleSet = () => {
    if (!activeRuleSet || !originalActiveRuleSet) return;
    setActiveRuleSet(JSON.parse(JSON.stringify(originalActiveRuleSet))); // Deep clone
  };

  return (
    <RulesContext.Provider
      value={{
        activeRuleSet,
        ruleSets,
        createNewRuleSet,
        updateRuleSetName,
        deleteRuleSet,
        setActiveRuleSet: setActiveRuleSetById,
        updateGeneralConstraints,
        updateAvailability,
        updateWorkload,
        updatePreferences,
        updateOverlapping,
        saveActiveRuleSet,
        resetActiveRuleSet,
        hasUnsavedChanges,
      }}
    >
      {children}
    </RulesContext.Provider>
  );
}

export function useRules() {
  const context = useContext(RulesContext);
  if (context === undefined) {
    throw new Error('useRules must be used within a RulesProvider');
  }
  return context;
}
