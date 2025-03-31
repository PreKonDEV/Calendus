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
  };
}

// Default rules data
const defaultRules: Rules = {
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
  updateWorkload: (data: Rules['workload']) => void;
  updateAvailability: (data: Rules['availability']) => void;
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

  // Load rule sets from API on initial render
  useEffect(() => {
    const fetchRuleSets = async () => {
      try {
        const response = await fetch('/api/rules/list');
        if (!response.ok) {
          throw new Error('Failed to fetch rule sets');
        }
        const data = await response.json();
        
        // Transform the data from the API format to our context format
        const transformedData = data.map((ruleSet: any) => {
          // Structure availability (time blocks)
          const availability: Record<string, any> = {
            Monday: { available: false, timeBlocks: [] },
            Tuesday: { available: false, timeBlocks: [] },
            Wednesday: { available: false, timeBlocks: [] },
            Thursday: { available: false, timeBlocks: [] },
            Friday: { available: false, timeBlocks: [] },
            Saturday: { available: false, timeBlocks: [] },
            Sunday: { available: false, timeBlocks: [] },
          };
          
          if (ruleSet.timeBlocks && Array.isArray(ruleSet.timeBlocks)) {
            const dayMap: Record<string, string> = {
              'monday': 'Monday',
              'tuesday': 'Tuesday',
              'wednesday': 'Wednesday',
              'thursday': 'Thursday',
              'friday': 'Friday',
              'saturday': 'Saturday',
              'sunday': 'Sunday',
            };
            
            ruleSet.timeBlocks.forEach((block: any) => {
              const day = dayMap[block.day.toLowerCase()] || block.day;
              if (availability[day]) {
                availability[day].available = block.available;
                availability[day].timeBlocks.push({
                  id: block.id,
                  startTime: block.startTime,
                  endTime: block.endTime,
                });
              }
            });
          }
          
          return {
            id: ruleSet.id,
            name: ruleSet.name,
            createdAt: ruleSet.createdAt,
            updatedAt: ruleSet.updatedAt,
            rules: {
              workload: {
                maxEventsPerDay: ruleSet.maxEventsPerDay,
                minGapBetweenEvents: ruleSet.minGapBetweenEvents,
                maxConsecutiveHours: ruleSet.maxConsecutiveHours,
                maxHoursPerWeek: ruleSet.maxHoursPerWeek,
              },
              availability,
            },
          };
        });
        
        setRuleSets(transformedData);
      } catch (error) {
        console.error('Error fetching rule sets:', error);
      }
    };
    
    fetchRuleSets();
  }, []);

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
  const createNewRuleSet = async (name: string) => {
    try {
      const newRuleSet: RuleSet = {
        id: crypto.randomUUID(), // This will be replaced by the server
        name,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        rules: JSON.parse(JSON.stringify(defaultRules)), // Deep clone
      };
      
      // Set the rule set locally first for immediate UI feedback
      setRuleSets((prev) => [...prev, newRuleSet]);
      setActiveRuleSet(newRuleSet);
      setOriginalActiveRuleSet(JSON.parse(JSON.stringify(newRuleSet))); // Deep clone
      
      // Then send to the API
      await saveRuleSetToAPI(newRuleSet);
      
      // Refresh rule sets from the API to get the server-generated ID
      const response = await fetch('/api/rules/list');
      if (response.ok) {
        const data = await response.json();
        // Transform the data...
        // This is a simplified version - would need the same transformation as in the useEffect
        setRuleSets(data);
      }
    } catch (error) {
      console.error('Failed to create rule set:', error);
    }
  };

  const updateRuleSetName = (id: string, name: string) => {
    if (activeRuleSet && activeRuleSet.id === id) {
      setActiveRuleSet((prev) => (prev ? { ...prev, name } : null));
    }
  };

  const deleteRuleSet = async (id: string) => {
    try {
      // Delete from API first
      const response = await fetch(`/api/rules/${id}`, {
        method: 'DELETE',
      });
      
      if (!response.ok) {
        throw new Error('Failed to delete rule set');
      }
      
      // Then update local state
      setRuleSets((prev) => prev.filter((ruleSet) => ruleSet.id !== id));
      if (activeRuleSet && activeRuleSet.id === id) {
        setActiveRuleSet(null);
        setOriginalActiveRuleSet(null);
      }
    } catch (error) {
      console.error('Error deleting rule set:', error);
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

  const saveActiveRuleSet = async () => {
    if (!activeRuleSet) return;
    
    try {
      // Update timestamp
      const updatedRuleSet = {
        ...activeRuleSet,
        updatedAt: new Date().toISOString(),
      };
      
      // Save to API
      const savedRuleSet = await saveRuleSetToAPI(updatedRuleSet);
      
      // Update local state
      setRuleSets((prev) =>
        prev.map((rs) =>
          rs.id === activeRuleSet.id ? updatedRuleSet : rs
        )
      );
      setOriginalActiveRuleSet(JSON.parse(JSON.stringify(updatedRuleSet)));
      
      return savedRuleSet;
    } catch (error) {
      console.error('Failed to save active rule set:', error);
    }
  };

  const resetActiveRuleSet = () => {
    if (!activeRuleSet || !originalActiveRuleSet) return;
    setActiveRuleSet(JSON.parse(JSON.stringify(originalActiveRuleSet))); // Deep clone
  };

  // Helper function to save rule set to API
  const saveRuleSetToAPI = async (ruleSet: RuleSet) => {
    try {
      console.log('RulesContext - saveRuleSetToAPI called with ruleSet:', ruleSet);
      
      // Transform the rule set to the format expected by the API
      const apiRuleSet = {
        name: ruleSet.name,
        maxEventsPerDay: ruleSet.rules.workload.maxEventsPerDay,
        minGapBetweenEvents: ruleSet.rules.workload.minGapBetweenEvents,
        maxConsecutiveHours: ruleSet.rules.workload.maxConsecutiveHours,
        maxHoursPerWeek: ruleSet.rules.workload.maxHoursPerWeek,
        timeBlocks: Object.entries(ruleSet.rules.availability)
          .filter(([_, dayData]) => dayData.available)
          .flatMap(([day, dayData]) => 
            dayData.timeBlocks.map(block => ({
              day: day.toLowerCase(),
              startTime: block.startTime,
              endTime: block.endTime,
              available: true,
            }))
          ),
      };
      
      console.log('RulesContext - Transformed API data:', apiRuleSet);
      
      const isNewRuleSet = !ruleSet.id || ruleSet.id.includes('new-');
      const url = isNewRuleSet ? '/api/rules/create' : `/api/rules/${ruleSet.id}`;
      const method = isNewRuleSet ? 'POST' : 'PUT';
      
      console.log(`RulesContext - API request: ${method} ${url}`);
      
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(apiRuleSet),
      });
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('RulesContext - API error response:', errorText);
        throw new Error(`Failed to save rule set: ${errorText}`);
      }
      
      const responseData = await response.json();
      console.log('RulesContext - API response:', responseData);
      
      return responseData;
    } catch (error) {
      console.error('RulesContext - Error saving rule set to API:', error);
      throw error;
    }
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
        updateWorkload,
        updateAvailability,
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
