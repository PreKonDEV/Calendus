'use client';

import { useRules } from '../context/rules-context';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { PlusCircle, ChevronRight, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { useState } from 'react';

interface RulesSummaryProps {
  onEditRule: (section: string, key?: string) => void;
}

export function RulesSummary({ onEditRule }: RulesSummaryProps) {
  const { activeRuleSet } = useRules();

  const [expandedSections, setExpandedSections] = useState<
    Record<string, boolean>
  >({
    general: true,
    availability: true,
    workload: true,
    preferences: true,
    overlapping: true,
  });

  const toggleSection = (section: string) => {
    setExpandedSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  const rules = activeRuleSet?.rules;

  if (!rules) {
    return null;
  }

  // Format time for display
  const formatTime = (time: string) => {
    const [hours, minutes] = time.split(':');
    const hour = Number.parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const hour12 = hour % 12 || 12;
    return `${hour12}:${minutes} ${ampm}`;
  };

  // Get available days
  const availableDays = Object.entries(rules.availability)
    .filter(([_, value]) => value.available)
    .map(([day]) => day);

  // Get work hours (using Monday as example)
  const workHours =
    rules.availability.Monday.timeBlocks.length > 0
      ? `${formatTime(rules.availability.Monday.timeBlocks[0].startTime)} - ${formatTime(rules.availability.Monday.timeBlocks[0].endTime)}`
      : 'Not set';

  // Get preferred days
  const preferredDays = Object.entries(rules.preferences.preferredDays)
    .filter(([_, value]) => value)
    .map(([day]) => day.charAt(0).toUpperCase() + day.slice(1));

  // Check if any rules are set in each section
  const hasGeneralRules = Object.values(rules.generalConstraints).some(
    (value) => value,
  );
  const hasAvailabilityRules = availableDays.length > 0;
  const hasWorkloadRules = Object.values(rules.workload).some(
    (value) => value !== 0,
  );
  const hasPreferenceRules =
    preferredDays.length > 0 ||
    rules.preferences.preferredTimeOfDay !== 'no-preference' ||
    rules.preferences.lunchBreak.enabled ||
    rules.preferences.focusTime.enabled;
  const hasOverlappingRules =
    rules.overlapping.allowOverlapping ||
    rules.overlapping.maxRecurrences !== 'unlimited' ||
    rules.overlapping.limitConsecutiveRecurrences;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Rules Summary</CardTitle>
        <CardDescription>
          Overview of your current scheduling rules and preferences. Click on
          any rule to edit it.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          <Collapsible
            open={expandedSections.general}
            onOpenChange={() => toggleSection('general')}
          >
            <div className="flex items-center justify-between mb-2">
              <CollapsibleTrigger asChild>
                <div className="flex items-center gap-1 cursor-pointer hover:text-primary">
                  {expandedSections.general ? (
                    <ChevronDown className="h-4 w-4" />
                  ) : (
                    <ChevronRight className="h-4 w-4" />
                  )}
                  <h3 className="font-medium">General</h3>
                </div>
              </CollapsibleTrigger>
              {!hasGeneralRules && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-7 text-xs"
                  onClick={() => onEditRule('general')}
                >
                  <PlusCircle className="h-3 w-3 mr-1" />
                  Add
                </Button>
              )}
            </div>
            <CollapsibleContent>
              {hasGeneralRules ? (
                <div className="flex flex-wrap gap-2">
                  {rules.generalConstraints.allowOverrides && (
                    <Badge
                      variant="outline"
                      className="cursor-pointer hover:bg-accent"
                      onClick={() => onEditRule('general', 'allowOverrides')}
                    >
                      Allow Priority Overrides
                    </Badge>
                  )}
                  {rules.generalConstraints.respectHolidays && (
                    <Badge
                      variant="outline"
                      className="cursor-pointer hover:bg-accent"
                      onClick={() => onEditRule('general', 'respectHolidays')}
                    >
                      Respect Holidays
                    </Badge>
                  )}
                  {rules.generalConstraints.autoAdjustWorkload && (
                    <Badge
                      variant="outline"
                      className="cursor-pointer hover:bg-accent"
                      onClick={() =>
                        onEditRule('general', 'autoAdjustWorkload')
                      }
                    >
                      Auto-adjust Workload
                    </Badge>
                  )}
                  {rules.generalConstraints.prioritizeDeadlines && (
                    <Badge
                      variant="outline"
                      className="cursor-pointer hover:bg-accent"
                      onClick={() =>
                        onEditRule('general', 'prioritizeDeadlines')
                      }
                    >
                      Prioritize Deadlines
                    </Badge>
                  )}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground italic">
                  No general constraints set
                </p>
              )}
            </CollapsibleContent>
          </Collapsible>

          <Collapsible
            open={expandedSections.availability}
            onOpenChange={() => toggleSection('availability')}
          >
            <div className="flex items-center justify-between mb-2">
              <CollapsibleTrigger asChild>
                <div className="flex items-center gap-1 cursor-pointer hover:text-primary">
                  {expandedSections.availability ? (
                    <ChevronDown className="h-4 w-4" />
                  ) : (
                    <ChevronRight className="h-4 w-4" />
                  )}
                  <h3 className="font-medium">Availability</h3>
                </div>
              </CollapsibleTrigger>
              {!hasAvailabilityRules && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-7 text-xs"
                  onClick={() => onEditRule('availability')}
                >
                  <PlusCircle className="h-3 w-3 mr-1" />
                  Add
                </Button>
              )}
            </div>
            <CollapsibleContent>
              {hasAvailabilityRules ? (
                <div className="flex flex-wrap gap-2">
                  <Badge
                    variant="outline"
                    className="cursor-pointer hover:bg-accent"
                    onClick={() => onEditRule('availability')}
                  >
                    Available: {availableDays.join(', ')}
                  </Badge>
                  <Badge
                    variant="outline"
                    className="cursor-pointer hover:bg-accent"
                    onClick={() => onEditRule('availability')}
                  >
                    Hours: {workHours}
                  </Badge>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground italic">
                  No availability set
                </p>
              )}
            </CollapsibleContent>
          </Collapsible>

          <Collapsible
            open={expandedSections.workload}
            onOpenChange={() => toggleSection('workload')}
          >
            <div className="flex items-center justify-between mb-2">
              <CollapsibleTrigger asChild>
                <div className="flex items-center gap-1 cursor-pointer hover:text-primary">
                  {expandedSections.workload ? (
                    <ChevronDown className="h-4 w-4" />
                  ) : (
                    <ChevronRight className="h-4 w-4" />
                  )}
                  <h3 className="font-medium">Workload</h3>
                </div>
              </CollapsibleTrigger>
              {!hasWorkloadRules && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-7 text-xs"
                  onClick={() => onEditRule('workload')}
                >
                  <PlusCircle className="h-3 w-3 mr-1" />
                  Add
                </Button>
              )}
            </div>
            <CollapsibleContent>
              {hasWorkloadRules ? (
                <div className="flex flex-wrap gap-2">
                  <Badge
                    variant="outline"
                    className="cursor-pointer hover:bg-accent"
                    onClick={() => onEditRule('workload', 'maxEventsPerDay')}
                  >
                    Max {rules.workload.maxEventsPerDay} events/day
                  </Badge>
                  <Badge
                    variant="outline"
                    className="cursor-pointer hover:bg-accent"
                    onClick={() =>
                      onEditRule('workload', 'minGapBetweenEvents')
                    }
                  >
                    {rules.workload.minGapBetweenEvents} min gaps
                  </Badge>
                  <Badge
                    variant="outline"
                    className="cursor-pointer hover:bg-accent"
                    onClick={() =>
                      onEditRule('workload', 'maxConsecutiveHours')
                    }
                  >
                    Max {rules.workload.maxConsecutiveHours} consecutive hours
                  </Badge>
                  <Badge
                    variant="outline"
                    className="cursor-pointer hover:bg-accent"
                    onClick={() => onEditRule('workload', 'maxHoursPerWeek')}
                  >
                    Max {rules.workload.maxHoursPerWeek} hours/week
                  </Badge>
                  <Badge
                    variant="outline"
                    className="cursor-pointer hover:bg-accent"
                    onClick={() => onEditRule('workload', 'stressLevel')}
                  >
                    Stress: {rules.workload.stressLevel}%
                  </Badge>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground italic">
                  No workload limits set
                </p>
              )}
            </CollapsibleContent>
          </Collapsible>

          <Collapsible
            open={expandedSections.preferences}
            onOpenChange={() => toggleSection('preferences')}
          >
            <div className="flex items-center justify-between mb-2">
              <CollapsibleTrigger asChild>
                <div className="flex items-center gap-1 cursor-pointer hover:text-primary">
                  {expandedSections.preferences ? (
                    <ChevronDown className="h-4 w-4" />
                  ) : (
                    <ChevronRight className="h-4 w-4" />
                  )}
                  <h3 className="font-medium">Preferences</h3>
                </div>
              </CollapsibleTrigger>
              {!hasPreferenceRules && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-7 text-xs"
                  onClick={() => onEditRule('preferences')}
                >
                  <PlusCircle className="h-3 w-3 mr-1" />
                  Add
                </Button>
              )}
            </div>
            <CollapsibleContent>
              {hasPreferenceRules ? (
                <div className="flex flex-wrap gap-2">
                  {preferredDays.length > 0 && (
                    <Badge
                      variant="outline"
                      className="cursor-pointer hover:bg-accent"
                      onClick={() => onEditRule('preferences', 'preferredDays')}
                    >
                      Prefer: {preferredDays.join(', ')}
                    </Badge>
                  )}
                  {rules.preferences.preferredTimeOfDay !== 'no-preference' && (
                    <Badge
                      variant="outline"
                      className="cursor-pointer hover:bg-accent"
                      onClick={() =>
                        onEditRule('preferences', 'preferredTimeOfDay')
                      }
                    >
                      Time:{' '}
                      {rules.preferences.preferredTimeOfDay
                        .charAt(0)
                        .toUpperCase() +
                        rules.preferences.preferredTimeOfDay.slice(1)}
                    </Badge>
                  )}
                  {rules.preferences.lunchBreak.enabled && (
                    <Badge
                      variant="outline"
                      className="cursor-pointer hover:bg-accent"
                      onClick={() => onEditRule('preferences', 'lunchBreak')}
                    >
                      Lunch:{' '}
                      {formatTime(rules.preferences.lunchBreak.startTime)} -{' '}
                      {formatTime(rules.preferences.lunchBreak.endTime)}
                    </Badge>
                  )}
                  {rules.preferences.focusTime.enabled && (
                    <Badge
                      variant="outline"
                      className="cursor-pointer hover:bg-accent"
                      onClick={() => onEditRule('preferences', 'focusTime')}
                    >
                      Focus: {formatTime(rules.preferences.focusTime.startTime)}{' '}
                      - {formatTime(rules.preferences.focusTime.endTime)}
                    </Badge>
                  )}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground italic">
                  No preferences set
                </p>
              )}
            </CollapsibleContent>
          </Collapsible>

          <Collapsible
            open={expandedSections.overlapping}
            onOpenChange={() => toggleSection('overlapping')}
          >
            <div className="flex items-center justify-between mb-2">
              <CollapsibleTrigger asChild>
                <div className="flex items-center gap-1 cursor-pointer hover:text-primary">
                  {expandedSections.overlapping ? (
                    <ChevronDown className="h-4 w-4" />
                  ) : (
                    <ChevronRight className="h-4 w-4" />
                  )}
                  <h3 className="font-medium">Overlapping & Recurrence</h3>
                </div>
              </CollapsibleTrigger>
              {!hasOverlappingRules && (
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-7 text-xs"
                  onClick={() => onEditRule('overlapping')}
                >
                  <PlusCircle className="h-3 w-3 mr-1" />
                  Add
                </Button>
              )}
            </div>
            <CollapsibleContent>
              {hasOverlappingRules ? (
                <div className="flex flex-wrap gap-2">
                  <Badge
                    variant="outline"
                    className="cursor-pointer hover:bg-accent"
                    onClick={() =>
                      onEditRule('overlapping', 'allowOverlapping')
                    }
                  >
                    {rules.overlapping.allowOverlapping
                      ? 'Allow Overlapping'
                      : 'No Overlapping'}
                  </Badge>
                  {rules.overlapping.maxRecurrences !== 'unlimited' && (
                    <Badge
                      variant="outline"
                      className="cursor-pointer hover:bg-accent"
                      onClick={() =>
                        onEditRule('overlapping', 'maxRecurrences')
                      }
                    >
                      Max {rules.overlapping.maxRecurrences} recurrences
                    </Badge>
                  )}
                  {rules.overlapping.limitConsecutiveRecurrences && (
                    <Badge
                      variant="outline"
                      className="cursor-pointer hover:bg-accent"
                      onClick={() =>
                        onEditRule('overlapping', 'limitConsecutiveRecurrences')
                      }
                    >
                      Max {rules.overlapping.maxConsecutiveRecurrences}{' '}
                      consecutive
                    </Badge>
                  )}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground italic">
                  No overlapping rules set
                </p>
              )}
            </CollapsibleContent>
          </Collapsible>
        </div>
      </CardContent>
    </Card>
  );
}
