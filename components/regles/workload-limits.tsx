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
import { Slider } from '@/components/ui/slider';
import { Input } from '@/components/ui/input';
import { toast } from '@/hooks/use-toast';
import { useRules } from '../context/rules-context';
import { Save } from 'lucide-react';

export function WorkloadLimits() {
  const { activeRuleSet, updateWorkload } = useRules();

  // Default workload settings
  const defaultWorkload = {
    maxEventsPerDay: 0,
    minGapBetweenEvents: 0,
    maxConsecutiveHours: 0,
    maxHoursPerWeek: 0,
    stressLevel: 0,
  };

  const [localWorkload, setLocalWorkload] = useState(
    activeRuleSet?.rules.workload || defaultWorkload,
  );

  // Update local state when active rule set changes
  useEffect(() => {
    if (activeRuleSet) {
      setLocalWorkload(activeRuleSet.rules.workload);
    } else {
      setLocalWorkload(defaultWorkload);
    }
  }, [activeRuleSet]);

  const handleNumberChange = (
    key: keyof typeof localWorkload,
    value: number,
  ) => {
    setLocalWorkload((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const handleSave = () => {
    if (!activeRuleSet) return;

    updateWorkload(localWorkload);
    toast({
      title: 'Workload limits saved',
      description: 'Your workload limit settings have been updated.',
    });
  };

  const hasChanges =
    activeRuleSet &&
    JSON.stringify(localWorkload) !==
      JSON.stringify(activeRuleSet.rules.workload);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Workload Limits</CardTitle>
        <CardDescription>
          Set limits on your daily and weekly workload to prevent burnout and
          maintain productivity.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-8">
        <div className="space-y-2">
          <Label htmlFor="max-events">Maximum Events Per Day</Label>
          <div className="flex items-center gap-4">
            <Input
              id="max-events"
              type="number"
              min={1}
              max={20}
              value={localWorkload.maxEventsPerDay}
              onChange={(e) =>
                handleNumberChange(
                  'maxEventsPerDay',
                  Number.parseInt(e.target.value),
                )
              }
              className="w-20"
            />
            <Slider
              value={[localWorkload.maxEventsPerDay]}
              min={1}
              max={20}
              step={1}
              onValueChange={(value) =>
                handleNumberChange('maxEventsPerDay', value[0])
              }
              className="flex-1"
            />
          </div>
          <p className="text-sm text-muted-foreground">
            Limit the number of events that can be scheduled in a single day.
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="min-gap">Minimum Gap Between Events (minutes)</Label>
          <div className="flex items-center gap-4">
            <Input
              id="min-gap"
              type="number"
              min={0}
              max={120}
              step={5}
              value={localWorkload.minGapBetweenEvents}
              onChange={(e) =>
                handleNumberChange(
                  'minGapBetweenEvents',
                  Number.parseInt(e.target.value),
                )
              }
              className="w-20"
            />
            <Slider
              value={[localWorkload.minGapBetweenEvents]}
              min={0}
              max={120}
              step={5}
              onValueChange={(value) =>
                handleNumberChange('minGapBetweenEvents', value[0])
              }
              className="flex-1"
            />
          </div>
          <p className="text-sm text-muted-foreground">
            Set a buffer time between consecutive events.
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="max-consecutive">Maximum Consecutive Hours</Label>
          <div className="flex items-center gap-4">
            <Input
              id="max-consecutive"
              type="number"
              min={1}
              max={12}
              value={localWorkload.maxConsecutiveHours}
              onChange={(e) =>
                handleNumberChange(
                  'maxConsecutiveHours',
                  Number.parseInt(e.target.value),
                )
              }
              className="w-20"
            />
            <Slider
              value={[localWorkload.maxConsecutiveHours]}
              min={1}
              max={12}
              step={1}
              onValueChange={(value) =>
                handleNumberChange('maxConsecutiveHours', value[0])
              }
              className="flex-1"
            />
          </div>
          <p className="text-sm text-muted-foreground">
            Limit how many hours you can have events scheduled back-to-back.
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="max-hours">Maximum Hours Per Week</Label>
          <div className="flex items-center gap-4">
            <Input
              id="max-hours"
              type="number"
              min={1}
              max={80}
              value={localWorkload.maxHoursPerWeek}
              onChange={(e) =>
                handleNumberChange(
                  'maxHoursPerWeek',
                  Number.parseInt(e.target.value),
                )
              }
              className="w-20"
            />
            <Slider
              value={[localWorkload.maxHoursPerWeek]}
              min={1}
              max={80}
              step={1}
              onValueChange={(value) =>
                handleNumberChange('maxHoursPerWeek', value[0])
              }
              className="flex-1"
            />
          </div>
          <p className="text-sm text-muted-foreground">
            Set a weekly limit for total scheduled event hours.
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="stress-level">Stress Tolerance Level</Label>
          <div className="space-y-4">
            <Slider
              id="stress-level"
              value={[localWorkload.stressLevel]}
              min={0}
              max={100}
              step={10}
              onValueChange={(value) =>
                handleNumberChange('stressLevel', value[0])
              }
            />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Low Stress</span>
              <span>Medium</span>
              <span>High Stress</span>
            </div>
          </div>
          <p className="text-sm text-muted-foreground">
            Indicate your tolerance for busy schedules and tight deadlines.
          </p>
        </div>
      </CardContent>
      <CardFooter>
        <Button
          onClick={handleSave}
          disabled={!hasChanges}
          className="flex items-center gap-2"
        >
          <Save className="h-4 w-4" />
          Save Changes
        </Button>
      </CardFooter>
    </Card>
  );
}
