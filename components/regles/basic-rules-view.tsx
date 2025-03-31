'use client';

import { useState, useEffect, useRef } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AvailabilitySettings } from './availability-settings';
import { WorkloadLimits } from './workload-limits';
import { Button } from '@/components/ui/button';
import { Save } from 'lucide-react';
import { Slider } from '@/components/ui/slider';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { useRules } from '@/context/rules-context';
import { Clock, Calendar, Gauge } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import { RuleSet } from '@/types/rules';
import { Input } from '../ui/input';

// Add proper type definition for your schedule object
type TimeBlock = {
  id: string;
  startTime: string;
  endTime: string;
};

type DaySchedule = {
  available: boolean;
  timeBlocks: TimeBlock[];
};

// Use this type with index signature
type WeekSchedule = {
  [day: string]: DaySchedule;
};

interface BasicRulesViewProps {
  ruleSet: any;
  onSave?: (data: any) => void;
  readOnly?: boolean;
  initialFormData?: any;
}

export function BasicRulesView({
  ruleSet,
  onSave,
  readOnly = false,
  initialFormData,
}: BasicRulesViewProps) {
  const { activeRuleSet, updateWorkload, updateAvailability } = useRules();

  const defaultAvailability = {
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
  };

  const defaultWorkload = {
    maxEventsPerDay: 0,
    minGapBetweenEvents: 0,
    maxConsecutiveHours: 0,
    maxHoursPerWeek: 0,
  };

  // Local state for all settings
  const [availability, setAvailability] = useState<WeekSchedule>(
    activeRuleSet?.rules.availability || defaultAvailability,
  );

  const [workload, setWorkload] = useState(
    activeRuleSet?.rules.workload || defaultWorkload,
  );

  // Use the name from ruleSet (which now comes from the modal)
  const [name, setName] = useState(ruleSet?.name || '');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // refs to track initialization
  const initialDataSent = useRef(false);
  const prevRuleSetId = useRef<string | null>(null);

  // console.log("BasicRulesView - Received props:", { ruleSet, readOnly, initialFormDataExists: !!initialFormData });

  // Initialize from received initialFormData if available
  useEffect(() => {
    if (initialFormData) {
      console.log('BasicRulesView - Initializing from initialFormData');

      // Workload
      setWorkload({
        maxEventsPerDay: initialFormData.maxEventsPerDay || 0,
        minGapBetweenEvents: initialFormData.minGapBetweenEvents || 0,
        maxConsecutiveHours: initialFormData.maxConsecutiveHours || 0,
        maxHoursPerWeek: initialFormData.maxHoursPerWeek || 0,
      });

      // Initialize time blocks/availability
      const availabilityMap: Record<string, any> = {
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
      };

      const dayMap: Record<string, string> = {
        monday: 'Monday',
        tuesday: 'Tuesday',
        wednesday: 'Wednesday',
        thursday: 'Thursday',
        friday: 'Friday',
        saturday: 'Saturday',
        sunday: 'Sunday',
      };

      if (
        initialFormData.timeBlocks &&
        Array.isArray(initialFormData.timeBlocks)
      ) {
        // Group timeBlocks by day
        const timeBlocksByDay: Record<string, any[]> = {};

        initialFormData.timeBlocks.forEach((block: any) => {
          const day = dayMap[block.day.toLowerCase()] || block.day;
          if (!timeBlocksByDay[day]) {
            timeBlocksByDay[day] = [];
          }
          timeBlocksByDay[day].push({
            id: block.id || crypto.randomUUID(),
            startTime: block.startTime,
            endTime: block.endTime,
          });
        });

        // Update availability with the time blocks
        Object.entries(timeBlocksByDay).forEach(([day, blocks]) => {
          if (blocks.length > 0 && availabilityMap[day]) {
            availabilityMap[day] = {
              available: true,
              timeBlocks: blocks,
            };
          }
        });
      }

      setAvailability(availabilityMap);

      // Mark initialization as complete
      initialDataSent.current = true;
    }
  }, [initialFormData]);

  // Update local state when active rule set changes
  useEffect(() => {
    if (activeRuleSet) {
      setAvailability(activeRuleSet.rules.availability);
      setWorkload(activeRuleSet.rules.workload);
    } else {
      setAvailability(defaultAvailability);
      setWorkload(defaultWorkload);
    }
  }, [activeRuleSet]);

  // Update component state when ruleSet prop changes (for editing mode)
  useEffect(() => {
    console.log('BasicRulesView - ruleSet changed:', ruleSet?.id);

    // Reset the ref when ruleSet ID changes
    if (
      !ruleSet ||
      (initialDataSent.current && ruleSet.id !== prevRuleSetId.current)
    ) {
      initialDataSent.current = false;
    }

    // Update prevRuleSetId
    prevRuleSetId.current = ruleSet?.id || null;

    if (ruleSet) {
      console.log(
        'BasicRulesView - Initializing form with ruleSet data:',
        ruleSet,
      );

      // When editing an existing ruleset, update all fields
      setName(ruleSet.name || '');

      // Also update the workload, preferences, etc. from the ruleSet
      const updatedWorkload = {
        maxEventsPerDay: ruleSet.maxEventsPerDay || 0,
        minGapBetweenEvents: ruleSet.minGapBetweenEvents || 0,
        maxConsecutiveHours: ruleSet.maxConsecutiveHours || 0,
        maxHoursPerWeek: ruleSet.maxHoursPerWeek || 0,
      };
      console.log('Setting workload to:', updatedWorkload);
      setWorkload(updatedWorkload);

      // Initialize time blocks/availability
      const availabilityMap: Record<string, any> = {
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
      };

      const dayMap: Record<string, string> = {
        monday: 'Monday',
        tuesday: 'Tuesday',
        wednesday: 'Wednesday',
        thursday: 'Thursday',
        friday: 'Friday',
        saturday: 'Saturday',
        sunday: 'Sunday',
      };

      if (ruleSet.timeBlocks && Array.isArray(ruleSet.timeBlocks)) {
        console.log('Processing timeBlocks:', ruleSet.timeBlocks);
        // Group timeBlocks by day
        const timeBlocksByDay: Record<string, any[]> = {};

        ruleSet.timeBlocks.forEach((block: any) => {
          const dayLower = block.day.toLowerCase();
          const day = dayMap[dayLower] || block.day;
          if (!timeBlocksByDay[day]) {
            timeBlocksByDay[day] = [];
          }
          timeBlocksByDay[day].push({
            id: block.id || crypto.randomUUID(),
            startTime: block.startTime,
            endTime: block.endTime,
          });
        });

        // Update availability with the time blocks
        Object.entries(timeBlocksByDay).forEach(([day, blocks]) => {
          if (blocks.length > 0 && availabilityMap[day]) {
            availabilityMap[day] = {
              available: true,
              timeBlocks: blocks,
            };
          }
        });
      }

      console.log('Setting availability to:', availabilityMap);
      setAvailability(availabilityMap);

      // After initializing all state, submit form data to parent
      setTimeout(() => {
        if (!initialDataSent.current && onSave) {
          console.log('BasicRulesView - Sending initial data to parent');
          submitFormData();
          initialDataSent.current = true;
        }
      }, 0);
    }
  }, [ruleSet?.id]);

  // Handle workload changes
  const handleWorkloadChange = (key: keyof typeof workload, value: number) => {
    setWorkload((prev) => {
      const updated = {
        ...prev,
        [key]: value,
      };

      // Trigger form submission after state update
      setTimeout(() => submitFormData(), 0);

      return updated;
    });
  };

  // Handle availability toggle and submit data to parent
  const handleAvailabilityToggle = (day: string) => {
    // Create updated state first
    const updated = {
      ...availability,
      [day]: {
        ...availability[day],
        available: !availability[day].available,
      },
    };

    // Update state
    setAvailability(updated);

    // Submit form data directly without setTimeout
    // This ensures the form data is submitted with the latest state
    const formData = {
      // Workload Limits
      maxEventsPerDay: workload.maxEventsPerDay,
      minGapBetweenEvents: workload.minGapBetweenEvents,
      maxConsecutiveHours: workload.maxConsecutiveHours,
      maxHoursPerWeek: workload.maxHoursPerWeek,

      // Convert time blocks to the format expected by the API
      // Using the updated availability state directly
      timeBlocks: Object.entries(updated)
        .filter(([_, dayData]) => dayData.available)
        .flatMap(([d, dayData]) =>
          dayData.timeBlocks.map((block) => ({
            day: d.toLowerCase(),
            startTime: block.startTime,
            endTime: block.endTime,
            available: true,
          })),
        ),
    };

    if (onSave) {
      onSave(formData);
    }
  };

  // Update start time and submit data to parent
  const updateStartTime = (newTime: string) => {
    setAvailability((prev) => {
      const updated = { ...prev };

      // Apply the new start time to all available days
      Object.keys(updated).forEach((day) => {
        if (updated[day].available) {
          if (updated[day]?.timeBlocks.length > 0) {
            updated[day].timeBlocks[0].startTime = newTime;
          } else {
            // If no time blocks exist, create one
            updated[day].timeBlocks = [
              { id: '1', startTime: newTime, endTime: '17:00' },
            ];
          }
        }
      });

      // Trigger form submission after state update
      setTimeout(() => submitFormData(), 0);

      return updated;
    });
  };

  // Update end time and submit data to parent
  const updateEndTime = (newTime: string) => {
    setAvailability((prev) => {
      const updated = { ...prev };

      // Apply the new end time to all available days
      Object.keys(updated).forEach((day) => {
        if (updated[day].available) {
          if (updated[day]?.timeBlocks.length > 0) {
            updated[day].timeBlocks[0].endTime = newTime;
          } else {
            // If no time blocks exist, create one
            updated[day].timeBlocks = [
              { id: '1', startTime: '09:00', endTime: newTime },
            ];
          }
        }
      });

      // Trigger form submission after state update
      setTimeout(() => submitFormData(), 0);

      return updated;
    });
  };

  // Save all changes
  const handleSaveAll = () => {
    if (!activeRuleSet) return;

    updateAvailability(availability);
    updateWorkload(workload);
  };

  // Check if any changes have been made
  const hasChanges =
    activeRuleSet &&
    (JSON.stringify(availability) !==
      JSON.stringify(activeRuleSet.rules.availability) ||
      JSON.stringify(workload) !==
        JSON.stringify(activeRuleSet.rules.workload));

  // Traduire les jours de la semaine
  const dayTranslations = {
    Monday: 'Lundi',
    Tuesday: 'Mardi',
    Wednesday: 'Mercredi',
    Thursday: 'Jeudi',
    Friday: 'Vendredi',
    Saturday: 'Samedi',
    Sunday: 'Dimanche',
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      console.log('BasicRulesView - Form submitted');
      submitFormData();
    } catch (error) {
      console.error('Error submitting form:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Disable all interactive elements when in read-only mode
  const getFieldProps = () => {
    return {
      disabled: readOnly,
    };
  };

  // Function to collect and submit all form data to parent
  const submitFormData = () => {
    // Collect all form data
    const formData = {
      // Workload Limits
      maxEventsPerDay: workload.maxEventsPerDay,
      minGapBetweenEvents: workload.minGapBetweenEvents,
      maxConsecutiveHours: workload.maxConsecutiveHours,
      maxHoursPerWeek: workload.maxHoursPerWeek,

      // Convert time blocks to the format expected by the API
      timeBlocks: Object.entries(availability)
        .filter(([_, dayData]) => dayData.available)
        .flatMap(([day, dayData]) =>
          dayData.timeBlocks.map((block) => ({
            day: day.toLowerCase(),
            startTime: block.startTime,
            endTime: block.endTime,
            available: true,
          })),
        ),
    };

    console.log('BasicRulesView - Submitting form data to parent:', {
      maxEventsPerDay: formData.maxEventsPerDay,
      minGapBetweenEvents: formData.minGapBetweenEvents,
      timeBlocksCount: formData.timeBlocks.length,
      availableDays: Object.entries(availability)
        .filter(([_, dayData]) => dayData.available)
        .map(([day]) => day),
    });

    if (onSave) {
      onSave(formData);
    }
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Règles de Planification</CardTitle>
        <CardDescription>
          Configurez vos préférences de planification en un seul endroit
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-10">
        <form onSubmit={handleSubmit} style={{ margin: 0, padding: 0 }}>
          <div className="grid grid-rows-1 gap-8">
            {/* Left Column */}
            <div className="space-y-8">
              {/* Workload Section */}
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <Gauge className="w-5 h-5 text-primary" />
                  <h3 className="text-lg font-medium">
                    Limites de Charge de Travail
                  </h3>
                </div>
                <Separator />

                <div className="space-y-6">
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <Label htmlFor="max-events">
                        Événements Maximum par Jour
                      </Label>
                      <span className="text-sm font-medium">
                        {workload.maxEventsPerDay}
                      </span>
                    </div>
                    <Slider
                      id="max-events"
                      value={[workload.maxEventsPerDay]}
                      min={1}
                      max={10}
                      step={1}
                      onValueChange={(value) =>
                        handleWorkloadChange('maxEventsPerDay', value[0])
                      }
                      {...getFieldProps()}
                    />
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <Label htmlFor="min-gap">
                        Intervalle Minimum Entre Événements (minutes)
                      </Label>
                      <span className="text-sm font-medium">
                        {workload.minGapBetweenEvents} min
                      </span>
                    </div>
                    <Slider
                      id="min-gap"
                      value={[workload.minGapBetweenEvents]}
                      min={0}
                      max={60}
                      step={5}
                      onValueChange={(value) =>
                        handleWorkloadChange('minGapBetweenEvents', value[0])
                      }
                      {...getFieldProps()}
                    />
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <Label htmlFor="max-consecutive">
                        Heures Maximum par Événement
                      </Label>
                      <span className="text-sm font-medium">
                        {workload.maxConsecutiveHours} h
                      </span>
                    </div>
                    <Slider
                      id="max-consecutive"
                      value={[workload.maxConsecutiveHours]}
                      min={1}
                      max={12}
                      step={1}
                      onValueChange={(value) =>
                        handleWorkloadChange('maxConsecutiveHours', value[0])
                      }
                      {...getFieldProps()}
                    />
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <Label htmlFor="max-hours">
                        Heures Maximum par Semaine
                      </Label>
                      <span className="text-sm font-medium">
                        {workload.maxHoursPerWeek} h
                      </span>
                    </div>
                    <Slider
                      id="max-hours"
                      value={[workload.maxHoursPerWeek]}
                      min={1}
                      max={80}
                      step={1}
                      onValueChange={(value) =>
                        handleWorkloadChange('maxHoursPerWeek', value[0])
                      }
                      {...getFieldProps()}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column */}
            <div className="space-y-8">
              {/* Availability Section */}
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-primary" />
                  <h3 className="text-lg font-medium">
                    Disponibilité Hebdomadaire
                  </h3>
                </div>
                <Separator />

                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                  {Object.entries(availability).map(([day, { available }]) => (
                    <div
                      key={day}
                      className="flex items-center justify-between space-x-2"
                    >
                      <Label htmlFor={`available-${day}`}>
                        {dayTranslations[day as keyof typeof dayTranslations] ||
                          day}
                      </Label>
                      <Switch
                        id={`available-${day}`}
                        checked={available}
                        onCheckedChange={() => handleAvailabilityToggle(day)}
                        {...getFieldProps()}
                      />
                    </div>
                  ))}
                </div>

                {/* Une seule plage horaire pour tous les jours sélectionnés */}
                {Object.values(availability).some(
                  (dayData) => dayData.available,
                ) && (
                  <div className="p-4 mt-4 border rounded-md">
                    <p className="mb-3 font-medium">
                      Horaires pour tous les jours sélectionnés
                    </p>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="global-start">Début</Label>
                        <Input
                          id="global-start"
                          type="time"
                          value={
                            // Prendre l'heure de début du premier jour disponible comme référence
                            Object.values(availability).find(
                              (dayData) => dayData.available,
                            )?.timeBlocks[0]?.startTime || '09:00'
                          }
                          onChange={(e) => updateStartTime(e.target.value)}
                          {...getFieldProps()}
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="global-end">Fin</Label>
                        <Input
                          id="global-end"
                          type="time"
                          value={
                            // Prendre l'heure de fin du premier jour disponible comme référence
                            Object.values(availability).find(
                              (dayData) => dayData.available,
                            )?.timeBlocks[0]?.endTime || '17:00'
                          }
                          onChange={(e) => updateEndTime(e.target.value)}
                          {...getFieldProps()}
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
