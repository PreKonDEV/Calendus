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
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from '@/hooks/use-toast';
import { useRules } from '../context/rules-context';
import { Save } from 'lucide-react';

export function OverlappingSettings() {
  const { activeRuleSet, updateOverlapping } = useRules();

  // Default overlapping settings
  const defaultSettings = {
    allowOverlapping: false,
    overlapStrategy: 'priority',
    maxRecurrences: 'unlimited',
    limitConsecutiveRecurrences: false,
    maxConsecutiveRecurrences: '3',
  };

  const [localSettings, setLocalSettings] = useState(
    activeRuleSet?.rules.overlapping || defaultSettings,
  );

  // Update local state when active rule set changes
  useEffect(() => {
    if (activeRuleSet) {
      setLocalSettings(activeRuleSet.rules.overlapping);
    } else {
      setLocalSettings(defaultSettings);
    }
  }, [activeRuleSet]);

  const handleToggle = (key: keyof typeof localSettings) => {
    setLocalSettings((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const handleValueChange = (
    key: keyof typeof localSettings,
    value: string,
  ) => {
    setLocalSettings((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const handleSave = () => {
    if (!activeRuleSet) return;

    updateOverlapping(localSettings);
    toast({
      title: 'Settings saved',
      description:
        'Your overlapping and recurrence settings have been updated.',
    });
  };

  const hasChanges =
    activeRuleSet &&
    JSON.stringify(localSettings) !==
      JSON.stringify(activeRuleSet.rules.overlapping);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Overlapping & Recurrence</CardTitle>
        <CardDescription>
          Configure how the system should handle overlapping events and
          recurring events.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label
              htmlFor="allow-overlapping"
              className="flex flex-col space-y-1"
            >
              <span>Allow Overlapping Events</span>
              <span className="font-normal text-sm text-muted-foreground">
                Enable scheduling events that overlap in time
              </span>
            </Label>
            <Switch
              id="allow-overlapping"
              checked={localSettings.allowOverlapping}
              onCheckedChange={() => handleToggle('allowOverlapping')}
            />
          </div>

          {localSettings.allowOverlapping && (
            <div className="mt-4 pl-4 border-l-2 border-muted space-y-4">
              <div className="space-y-2">
                <Label htmlFor="overlap-strategy">
                  Overlap Resolution Strategy
                </Label>
                <RadioGroup
                  id="overlap-strategy"
                  value={localSettings.overlapStrategy}
                  onValueChange={(value) =>
                    handleValueChange('overlapStrategy', value)
                  }
                  className="space-y-2"
                >
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="priority" id="priority" />
                    <Label htmlFor="priority">
                      Priority-based (higher priority events take precedence)
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="first-come" id="first-come" />
                    <Label htmlFor="first-come">
                      First-come, first-served (earlier scheduled events take
                      precedence)
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <RadioGroupItem value="manual" id="manual" />
                    <Label htmlFor="manual">
                      Manual resolution (prompt for decision when conflicts
                      occur)
                    </Label>
                  </div>
                </RadioGroup>
              </div>
            </div>
          )}
        </div>

        <div className="space-y-4">
          <h3 className="text-lg font-medium">Recurring Events</h3>

          <div className="space-y-2">
            <Label htmlFor="max-recurrences">
              Maximum Recurrences Per Event
            </Label>
            <Select
              value={localSettings.maxRecurrences}
              onValueChange={(value) =>
                handleValueChange('maxRecurrences', value)
              }
            >
              <SelectTrigger id="max-recurrences">
                <SelectValue placeholder="Select maximum recurrences" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="4">4 recurrences</SelectItem>
                <SelectItem value="8">8 recurrences</SelectItem>
                <SelectItem value="12">12 recurrences</SelectItem>
                <SelectItem value="unlimited">Unlimited</SelectItem>
              </SelectContent>
            </Select>
            <p className="text-sm text-muted-foreground">
              Limit how many times a recurring event can repeat.
            </p>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label
                htmlFor="limit-consecutive"
                className="flex flex-col space-y-1"
              >
                <span>Limit Consecutive Recurrences</span>
                <span className="font-normal text-sm text-muted-foreground">
                  Prevent too many recurring events from happening back-to-back
                </span>
              </Label>
              <Switch
                id="limit-consecutive"
                checked={localSettings.limitConsecutiveRecurrences}
                onCheckedChange={() =>
                  handleToggle('limitConsecutiveRecurrences')
                }
              />
            </div>

            {localSettings.limitConsecutiveRecurrences && (
              <div className="mt-4 pl-4 border-l-2 border-muted">
                <div className="space-y-2">
                  <Label htmlFor="max-consecutive">
                    Maximum Consecutive Recurrences
                  </Label>
                  <Select
                    value={localSettings.maxConsecutiveRecurrences}
                    onValueChange={(value) =>
                      handleValueChange('maxConsecutiveRecurrences', value)
                    }
                  >
                    <SelectTrigger id="max-consecutive">
                      <SelectValue placeholder="Select maximum consecutive" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="2">2 consecutive</SelectItem>
                      <SelectItem value="3">3 consecutive</SelectItem>
                      <SelectItem value="4">4 consecutive</SelectItem>
                      <SelectItem value="5">5 consecutive</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            )}
          </div>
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
