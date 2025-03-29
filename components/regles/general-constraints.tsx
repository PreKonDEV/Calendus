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
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { toast } from '@/hooks/use-toast';
import { useRules } from '../context/rules-context';
import { Save } from 'lucide-react';

export function GeneralConstraints() {
  const { activeRuleSet, updateGeneralConstraints } = useRules();
  const [localRules, setLocalRules] = useState(
    activeRuleSet?.rules.generalConstraints || {
      allowOverrides: false,
      respectHolidays: true,
      autoAdjustWorkload: false,
      prioritizeDeadlines: true,
    },
  );

  // Update local state when active rule set changes
  useEffect(() => {
    if (activeRuleSet) {
      setLocalRules(activeRuleSet.rules.generalConstraints);
    }
  }, [activeRuleSet]);

  const handleToggle = (key: keyof typeof localRules) => {
    setLocalRules((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const handleSave = () => {
    updateGeneralConstraints(localRules);
    toast({
      title: 'Settings saved',
      description: 'Your general constraints have been updated.',
    });
  };

  const hasChanges =
    activeRuleSet &&
    JSON.stringify(localRules) !==
      JSON.stringify(activeRuleSet.rules.generalConstraints);

  return (
    <Card>
      <CardHeader>
        <CardTitle>General Constraints</CardTitle>
        <CardDescription>
          Set overarching behaviors for how events are scheduled in your
          calendar.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex items-center justify-between space-x-2">
          <Label htmlFor="allow-overrides" className="flex flex-col space-y-1">
            <span>Allow High Priority Overrides</span>
            <span className="font-normal text-sm text-muted-foreground">
              High priority events can override existing rules if necessary
            </span>
          </Label>
          <Switch
            id="allow-overrides"
            checked={localRules.allowOverrides}
            onCheckedChange={() => handleToggle('allowOverrides')}
          />
        </div>

        <div className="flex items-center justify-between space-x-2">
          <Label htmlFor="respect-holidays" className="flex flex-col space-y-1">
            <span>Respect Holidays</span>
            <span className="font-normal text-sm text-muted-foreground">
              Don't schedule events on public holidays
            </span>
          </Label>
          <Switch
            id="respect-holidays"
            checked={localRules.respectHolidays}
            onCheckedChange={() => handleToggle('respectHolidays')}
          />
        </div>

        <div className="flex items-center justify-between space-x-2">
          <Label htmlFor="auto-adjust" className="flex flex-col space-y-1">
            <span>Auto-adjust Workload</span>
            <span className="font-normal text-sm text-muted-foreground">
              Automatically balance workload across available days
            </span>
          </Label>
          <Switch
            id="auto-adjust"
            checked={localRules.autoAdjustWorkload}
            onCheckedChange={() => handleToggle('autoAdjustWorkload')}
          />
        </div>

        <div className="flex items-center justify-between space-x-2">
          <Label
            htmlFor="prioritize-deadlines"
            className="flex flex-col space-y-1"
          >
            <span>Prioritize Deadlines</span>
            <span className="font-normal text-sm text-muted-foreground">
              Events with deadlines take precedence over regular events
            </span>
          </Label>
          <Switch
            id="prioritize-deadlines"
            checked={localRules.prioritizeDeadlines}
            onCheckedChange={() => handleToggle('prioritizeDeadlines')}
          />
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
