'use client';

import { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { toast } from '@/components/ui/use-toast';
import { PlusCircle, Trash2, Save } from 'lucide-react';
import { useRules } from '@/context/rules-context';

const DAYS_OF_WEEK = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday',
];

export function AvailabilitySettings() {
  const { activeRuleSet, updateAvailability } = useRules();

  // Initialize with default empty availability if activeRuleSet is null
  const defaultAvailability = DAYS_OF_WEEK.reduce(
    (acc, day) => {
      acc[day] = {
        available: false,
        timeBlocks: [{ id: '1', startTime: '09:00', endTime: '17:00' }],
      };
      return acc;
    },
    {} as Record<
      string,
      {
        available: boolean;
        timeBlocks: Array<{ id: string; startTime: string; endTime: string }>;
      }
    >,
  );

  const [localAvailability, setLocalAvailability] = useState(
    activeRuleSet?.rules.availability || defaultAvailability,
  );

  // Update local state when active rule set changes
  useEffect(() => {
    if (activeRuleSet) {
      setLocalAvailability(activeRuleSet.rules.availability);
    } else {
      setLocalAvailability(defaultAvailability);
    }
  }, [activeRuleSet]);

  const handleToggleDay = (day: string) => {
    setLocalAvailability((prev) => ({
      ...prev,
      [day]: {
        ...prev[day],
        available: !prev[day].available,
      },
    }));
  };

  const handleTimeChange = (
    day: string,
    blockId: string,
    field: 'startTime' | 'endTime',
    value: string,
  ) => {
    setLocalAvailability((prev) => ({
      ...prev,
      [day]: {
        ...prev[day],
        timeBlocks: prev[day].timeBlocks.map((block) =>
          block.id === blockId ? { ...block, [field]: value } : block,
        ),
      },
    }));
  };

  const addTimeBlock = (day: string) => {
    setLocalAvailability((prev) => ({
      ...prev,
      [day]: {
        ...prev[day],
        timeBlocks: [
          ...prev[day].timeBlocks,
          { id: crypto.randomUUID(), startTime: '09:00', endTime: '17:00' },
        ],
      },
    }));
  };

  const removeTimeBlock = (day: string, blockId: string) => {
    setLocalAvailability((prev) => ({
      ...prev,
      [day]: {
        ...prev[day],
        timeBlocks: prev[day].timeBlocks.filter(
          (block) => block.id !== blockId,
        ),
      },
    }));
  };

  const handleSave = () => {
    if (!activeRuleSet) return;

    updateAvailability(localAvailability);
    toast({
      title: 'Availability saved',
      description: 'Your availability settings have been updated.',
    });
  };

  const hasChanges =
    activeRuleSet &&
    JSON.stringify(localAvailability) !==
      JSON.stringify(activeRuleSet.rules.availability);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Weekly Availability</CardTitle>
        <CardDescription>
          Set your regular weekly availability for scheduling events.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {DAYS_OF_WEEK.map((day) => (
            <div key={day} className="pb-4 border-b last:border-0">
              <div className="flex items-center justify-between mb-2">
                <Label
                  htmlFor={`available-${day}`}
                  className="text-base font-medium"
                >
                  {day}
                </Label>
                <Switch
                  id={`available-${day}`}
                  checked={localAvailability[day].available}
                  onCheckedChange={() => handleToggleDay(day)}
                />
              </div>

              {localAvailability[day].available && (
                <div className="pl-4 mt-4 space-y-4 border-l-2 border-muted">
                  {localAvailability[day].timeBlocks.map((block, index) => (
                    <div
                      key={block.id}
                      className="grid grid-cols-[1fr_1fr_auto] gap-4 items-center"
                    >
                      <div className="space-y-2">
                        <Label htmlFor={`start-${day}-${block.id}`}>
                          Start Time
                        </Label>
                        <input
                          id={`start-${day}-${block.id}`}
                          type="time"
                          value={block.startTime}
                          onChange={(e) =>
                            handleTimeChange(
                              day,
                              block.id,
                              'startTime',
                              e.target.value,
                            )
                          }
                          className="flex w-full h-10 px-3 py-2 text-sm border rounded-md border-input bg-background ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor={`end-${day}-${block.id}`}>
                          End Time
                        </Label>
                        <input
                          id={`end-${day}-${block.id}`}
                          type="time"
                          value={block.endTime}
                          onChange={(e) =>
                            handleTimeChange(
                              day,
                              block.id,
                              'endTime',
                              e.target.value,
                            )
                          }
                          className="flex w-full h-10 px-3 py-2 text-sm border rounded-md border-input bg-background ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                        />
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => removeTimeBlock(day, block.id)}
                        disabled={localAvailability[day].timeBlocks.length <= 1}
                        className="mt-6"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  ))}

                  <Button
                    variant="outline"
                    size="sm"
                    className="mt-2"
                    onClick={() => addTimeBlock(day)}
                  >
                    <PlusCircle className="w-4 h-4 mr-2" />
                    Add Time Block
                  </Button>
                </div>
              )}
            </div>
          ))}
        </div>
      </CardContent>
      <CardFooter>
        <Button
          onClick={handleSave}
          disabled={!hasChanges}
          className="flex items-center gap-2"
        >
          <Save className="w-4 h-4" />
          Save Changes
        </Button>
      </CardFooter>
    </Card>
  );
}
