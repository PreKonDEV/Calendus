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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from '@/hooks/use-toast';
import { useRules } from '../context/rules-context';
import { Checkbox } from '@/components/ui/checkbox';
import { Save } from 'lucide-react';

export function PersonalPreferences() {
  const { activeRuleSet, updatePreferences } = useRules();

  // Default preferences
  const defaultPreferences = {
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
  };

  const [localPreferences, setLocalPreferences] = useState(
    activeRuleSet?.rules.preferences || defaultPreferences,
  );

  // Update local state when active rule set changes
  useEffect(() => {
    if (activeRuleSet) {
      setLocalPreferences(activeRuleSet.rules.preferences);
    } else {
      setLocalPreferences(defaultPreferences);
    }
  }, [activeRuleSet]);

  const handlePreferredDayChange = (
    day: keyof typeof localPreferences.preferredDays,
  ) => {
    setLocalPreferences((prev) => ({
      ...prev,
      preferredDays: {
        ...prev.preferredDays,
        [day]: !prev.preferredDays[day],
      },
    }));
  };

  const handleTimeOfDayChange = (value: string) => {
    setLocalPreferences((prev) => ({
      ...prev,
      preferredTimeOfDay: value,
    }));
  };

  const handleToggle = (key: 'lunchBreak' | 'focusTime', field: 'enabled') => {
    setLocalPreferences((prev) => ({
      ...prev,
      [key]: {
        ...prev[key],
        [field]: !prev[key][field],
      },
    }));
  };

  const handleTimeChange = (
    key: 'lunchBreak' | 'focusTime',
    field: 'startTime' | 'endTime',
    value: string,
  ) => {
    setLocalPreferences((prev) => ({
      ...prev,
      [key]: {
        ...prev[key],
        [field]: value,
      },
    }));
  };

  const handleSave = () => {
    if (!activeRuleSet) return;

    updatePreferences(localPreferences);
    toast({
      title: 'Preferences saved',
      description: 'Your personal preferences have been updated.',
    });
  };

  const hasChanges =
    activeRuleSet &&
    JSON.stringify(localPreferences) !==
      JSON.stringify(activeRuleSet.rules.preferences);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Personal Preferences</CardTitle>
        <CardDescription>
          Set your personal preferences for how events should be scheduled.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-4">
          <h3 className="text-lg font-medium">Preferred Days</h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {Object.entries(localPreferences.preferredDays).map(
              ([day, checked]) => (
                <div key={day} className="flex items-center space-x-2">
                  <Checkbox
                    id={`day-${day}`}
                    checked={checked}
                    onCheckedChange={() =>
                      handlePreferredDayChange(
                        day as keyof typeof localPreferences.preferredDays,
                      )
                    }
                  />
                  <Label htmlFor={`day-${day}`} className="capitalize">
                    {day}
                  </Label>
                </div>
              ),
            )}
          </div>
          <p className="text-sm text-muted-foreground">
            Select your preferred days for scheduling events.
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="preferred-time">Preferred Time of Day</Label>
          <Select
            value={localPreferences.preferredTimeOfDay}
            onValueChange={handleTimeOfDayChange}
          >
            <SelectTrigger id="preferred-time">
              <SelectValue placeholder="Select preferred time" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="morning">Morning (8am - 12pm)</SelectItem>
              <SelectItem value="afternoon">Afternoon (12pm - 5pm)</SelectItem>
              <SelectItem value="evening">Evening (5pm - 9pm)</SelectItem>
              <SelectItem value="no-preference">No Preference</SelectItem>
            </SelectContent>
          </Select>
          <p className="text-sm text-muted-foreground">
            Choose your preferred time of day for meetings and events.
          </p>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="lunch-break" className="flex flex-col space-y-1">
              <span>Daily Lunch Break</span>
              <span className="font-normal text-sm text-muted-foreground">
                Reserve time for lunch each day
              </span>
            </Label>
            <Switch
              id="lunch-break"
              checked={localPreferences.lunchBreak.enabled}
              onCheckedChange={() => handleToggle('lunchBreak', 'enabled')}
            />
          </div>

          {localPreferences.lunchBreak.enabled && (
            <div className="grid grid-cols-2 gap-4 mt-4 pl-4 border-l-2 border-muted">
              <div className="space-y-2">
                <Label htmlFor="lunch-start">Start Time</Label>
                <input
                  id="lunch-start"
                  type="time"
                  value={localPreferences.lunchBreak.startTime}
                  onChange={(e) =>
                    handleTimeChange('lunchBreak', 'startTime', e.target.value)
                  }
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="lunch-end">End Time</Label>
                <input
                  id="lunch-end"
                  type="time"
                  value={localPreferences.lunchBreak.endTime}
                  onChange={(e) =>
                    handleTimeChange('lunchBreak', 'endTime', e.target.value)
                  }
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                />
              </div>
            </div>
          )}
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label htmlFor="focus-time" className="flex flex-col space-y-1">
              <span>Daily Focus Time</span>
              <span className="font-normal text-sm text-muted-foreground">
                Reserve uninterrupted time for focused work
              </span>
            </Label>
            <Switch
              id="focus-time"
              checked={localPreferences.focusTime.enabled}
              onCheckedChange={() => handleToggle('focusTime', 'enabled')}
            />
          </div>

          {localPreferences.focusTime.enabled && (
            <div className="grid grid-cols-2 gap-4 mt-4 pl-4 border-l-2 border-muted">
              <div className="space-y-2">
                <Label htmlFor="focus-start">Start Time</Label>
                <input
                  id="focus-start"
                  type="time"
                  value={localPreferences.focusTime.startTime}
                  onChange={(e) =>
                    handleTimeChange('focusTime', 'startTime', e.target.value)
                  }
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="focus-end">End Time</Label>
                <input
                  id="focus-end"
                  type="time"
                  value={localPreferences.focusTime.endTime}
                  onChange={(e) =>
                    handleTimeChange('focusTime', 'endTime', e.target.value)
                  }
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                />
              </div>
            </div>
          )}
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
