'use client';

import { useState } from 'react';
import { useRules } from '../context/rules-context';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { toast } from '@/hooks/use-toast';
import {
  ChevronDown,
  ChevronRight,
  Plus,
  Calendar,
  Gauge,
  Heart,
  Layers,
  Clock,
  Edit,
} from 'lucide-react';
import { format } from 'date-fns';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';

export function RulesListing() {
  const { ruleSets, createNewRuleSet, setActiveRuleSet } = useRules();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newRuleSetName, setNewRuleSetName] = useState('');
  const [expandedSections, setExpandedSections] = useState<
    Record<string, Record<string, boolean>>
  >({});

  const handleCreateNew = () => {
    if (!newRuleSetName.trim()) {
      toast({
        title: 'Name required',
        description: 'Please enter a name for your rule set.',
        variant: 'destructive',
      });
      return;
    }

    createNewRuleSet(newRuleSetName);
    setNewRuleSetName('');
    setIsDialogOpen(false);

    toast({
      title: 'Rule set created',
      description: `"${newRuleSetName}" has been created.`,
    });
  };

  const toggleSection = (ruleSetId: string, section: string) => {
    setExpandedSections((prev) => {
      const ruleSetSections = prev[ruleSetId] || {};
      return {
        ...prev,
        [ruleSetId]: {
          ...ruleSetSections,
          [section]: !ruleSetSections[section],
        },
      };
    });
  };

  // Format time for display
  const formatTime = (time: string) => {
    const [hours, minutes] = time.split(':');
    const hour = Number.parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const hour12 = hour % 12 || 12;
    return `${hour12}:${minutes} ${ampm}`;
  };

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Your Rule Sets</h2>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="flex items-center gap-2">
              <Plus className="h-4 w-4" />
              Create New Rule Set
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create New Rule Set</DialogTitle>
              <DialogDescription>
                Enter a name for your new rule set.
              </DialogDescription>
            </DialogHeader>
            <Input
              value={newRuleSetName}
              onChange={(e) => setNewRuleSetName(e.target.value)}
              placeholder="Rule Set Name"
              className="mt-4"
            />
            <DialogFooter className="mt-4">
              <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleCreateNew}>Create</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid gap-4">
        {ruleSets.map((ruleSet) => {
          const rules = ruleSet.rules;

          // Check if any rules are set in each section
          const hasGeneralRules = Object.values(rules.generalConstraints).some(
            (value) => value,
          );
          const hasAvailabilityRules = Object.entries(rules.availability).some(
            ([_, value]) => value.available,
          );
          const hasWorkloadRules = Object.values(rules.workload).some(
            (value) => value !== 0,
          );

          const hasPreferenceRules =
            Object.values(rules.preferences.preferredDays).some(
              (value) => value,
            ) ||
            rules.preferences.preferredTimeOfDay !== 'no-preference' ||
            rules.preferences.lunchBreak.enabled ||
            rules.preferences.focusTime.enabled;

          const hasOverlappingRules =
            rules.overlapping.allowOverlapping ||
            rules.overlapping.maxRecurrences !== 'unlimited' ||
            rules.overlapping.limitConsecutiveRecurrences;

          // Get available days
          const availableDays = Object.entries(rules.availability)
            .filter(([_, value]) => value.available)
            .map(([day]) => day);

          // Get preferred days
          const preferredDays = Object.entries(rules.preferences.preferredDays)
            .filter(([_, value]) => value)
            .map(([day]) => day.charAt(0).toUpperCase() + day.slice(1));

          return (
            <Card key={ruleSet.id} className="overflow-hidden">
              <CardHeader className="bg-muted/50">
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle>{ruleSet.name}</CardTitle>
                    <CardDescription>
                      Created{' '}
                      {format(new Date(ruleSet.createdAt), 'MMMM d, yyyy')}
                      {ruleSet.updatedAt !== ruleSet.createdAt &&
                        ` • Updated ${format(new Date(ruleSet.updatedAt), 'MMMM d, yyyy')}`}
                    </CardDescription>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex items-center gap-1"
                    onClick={() => setActiveRuleSet(ruleSet.id)}
                  >
                    <Edit className="h-3.5 w-3.5" />
                    Edit
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="pt-6 space-y-4">
                {hasGeneralRules && (
                  <Collapsible
                    open={expandedSections[ruleSet.id]?.general}
                    onOpenChange={() => toggleSection(ruleSet.id, 'general')}
                  >
                    <CollapsibleTrigger asChild>
                      <div className="flex items-center gap-2 cursor-pointer hover:text-primary">
                        {expandedSections[ruleSet.id]?.general ? (
                          <ChevronDown className="h-4 w-4" />
                        ) : (
                          <ChevronRight className="h-4 w-4" />
                        )}
                        <div className="flex items-center gap-2">
                          <Layers className="h-4 w-4 text-primary" />
                          <span className="font-medium">General Settings</span>
                        </div>
                      </div>
                    </CollapsibleTrigger>
                    <CollapsibleContent className="pl-6 mt-2 space-y-2">
                      <div className="flex flex-wrap gap-2">
                        {rules.generalConstraints.allowOverrides && (
                          <Badge
                            variant="outline"
                            className="cursor-pointer hover:bg-accent"
                            onClick={() => {
                              setActiveRuleSet(ruleSet.id);
                              // Allow time for the rule set to be set active
                              setTimeout(
                                () =>
                                  document
                                    .getElementById('general-tab')
                                    ?.click(),
                                100,
                              );
                            }}
                          >
                            Allow Priority Overrides
                          </Badge>
                        )}
                        {rules.generalConstraints.respectHolidays && (
                          <Badge
                            variant="outline"
                            className="cursor-pointer hover:bg-accent"
                            onClick={() => {
                              setActiveRuleSet(ruleSet.id);
                              setTimeout(
                                () =>
                                  document
                                    .getElementById('general-tab')
                                    ?.click(),
                                100,
                              );
                            }}
                          >
                            Respect Holidays
                          </Badge>
                        )}
                        {rules.generalConstraints.autoAdjustWorkload && (
                          <Badge
                            variant="outline"
                            className="cursor-pointer hover:bg-accent"
                            onClick={() => {
                              setActiveRuleSet(ruleSet.id);
                              setTimeout(
                                () =>
                                  document
                                    .getElementById('general-tab')
                                    ?.click(),
                                100,
                              );
                            }}
                          >
                            Auto-adjust Workload
                          </Badge>
                        )}
                        {rules.generalConstraints.prioritizeDeadlines && (
                          <Badge
                            variant="outline"
                            className="cursor-pointer hover:bg-accent"
                            onClick={() => {
                              setActiveRuleSet(ruleSet.id);
                              setTimeout(
                                () =>
                                  document
                                    .getElementById('general-tab')
                                    ?.click(),
                                100,
                              );
                            }}
                          >
                            Prioritize Deadlines
                          </Badge>
                        )}
                      </div>
                    </CollapsibleContent>
                  </Collapsible>
                )}

                {/* Similar updates for other sections */}
                {hasAvailabilityRules && (
                  <Collapsible
                    open={expandedSections[ruleSet.id]?.availability}
                    onOpenChange={() =>
                      toggleSection(ruleSet.id, 'availability')
                    }
                  >
                    <CollapsibleTrigger asChild>
                      <div className="flex items-center gap-2 cursor-pointer hover:text-primary">
                        {expandedSections[ruleSet.id]?.availability ? (
                          <ChevronDown className="h-4 w-4" />
                        ) : (
                          <ChevronRight className="h-4 w-4" />
                        )}
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4 text-primary" />
                          <span className="font-medium">Availability</span>
                        </div>
                      </div>
                    </CollapsibleTrigger>
                    <CollapsibleContent className="pl-6 mt-2 space-y-2">
                      <div className="flex flex-wrap gap-2">
                        {availableDays.length > 0 && (
                          <Badge
                            variant="outline"
                            className="cursor-pointer hover:bg-accent"
                            onClick={() => {
                              setActiveRuleSet(ruleSet.id);
                              setTimeout(
                                () =>
                                  document
                                    .getElementById('availability-tab')
                                    ?.click(),
                                100,
                              );
                            }}
                          >
                            Available: {availableDays.join(', ')}
                          </Badge>
                        )}
                        {availableDays.length > 0 &&
                          rules.availability[availableDays[0]].timeBlocks
                            .length > 0 && (
                            <Badge
                              variant="outline"
                              className="cursor-pointer hover:bg-accent"
                              onClick={() => {
                                setActiveRuleSet(ruleSet.id);
                                setTimeout(
                                  () =>
                                    document
                                      .getElementById('availability-tab')
                                      ?.click(),
                                  100,
                                );
                              }}
                            >
                              Hours:{' '}
                              {formatTime(
                                rules.availability[availableDays[0]]
                                  .timeBlocks[0].startTime,
                              )}{' '}
                              -{' '}
                              {formatTime(
                                rules.availability[availableDays[0]]
                                  .timeBlocks[0].endTime,
                              )}
                            </Badge>
                          )}
                      </div>
                    </CollapsibleContent>
                  </Collapsible>
                )}

                {/* Continue with other sections... */}
                {hasWorkloadRules && (
                  <Collapsible
                    open={expandedSections[ruleSet.id]?.workload}
                    onOpenChange={() => toggleSection(ruleSet.id, 'workload')}
                  >
                    <CollapsibleTrigger asChild>
                      <div className="flex items-center gap-2 cursor-pointer hover:text-primary">
                        {expandedSections[ruleSet.id]?.workload ? (
                          <ChevronDown className="h-4 w-4" />
                        ) : (
                          <ChevronRight className="h-4 w-4" />
                        )}
                        <div className="flex items-center gap-2">
                          <Gauge className="h-4 w-4 text-primary" />
                          <span className="font-medium">Workload Limits</span>
                        </div>
                      </div>
                    </CollapsibleTrigger>
                    <CollapsibleContent className="pl-6 mt-2 space-y-2">
                      <div className="flex flex-wrap gap-2">
                        {rules.workload.maxEventsPerDay > 0 && (
                          <Badge
                            variant="outline"
                            className="cursor-pointer hover:bg-accent"
                            onClick={() => {
                              setActiveRuleSet(ruleSet.id);
                              setTimeout(
                                () =>
                                  document
                                    .getElementById('workload-tab')
                                    ?.click(),
                                100,
                              );
                            }}
                          >
                            Max {rules.workload.maxEventsPerDay} events/day
                          </Badge>
                        )}
                        {/* Other workload badges... */}
                      </div>
                    </CollapsibleContent>
                  </Collapsible>
                )}

                {hasPreferenceRules && (
                  <Collapsible
                    open={expandedSections[ruleSet.id]?.preferences}
                    onOpenChange={() =>
                      toggleSection(ruleSet.id, 'preferences')
                    }
                  >
                    <CollapsibleTrigger asChild>
                      <div className="flex items-center gap-2 cursor-pointer hover:text-primary">
                        {expandedSections[ruleSet.id]?.preferences ? (
                          <ChevronDown className="h-4 w-4" />
                        ) : (
                          <ChevronRight className="h-4 w-4" />
                        )}
                        <div className="flex items-center gap-2">
                          <Heart className="h-4 w-4 text-primary" />
                          <span className="font-medium">Preferences</span>
                        </div>
                      </div>
                    </CollapsibleTrigger>
                    <CollapsibleContent className="pl-6 mt-2 space-y-2">
                      <div className="flex flex-wrap gap-2">
                        {/* Preference badges... */}
                      </div>
                    </CollapsibleContent>
                  </Collapsible>
                )}

                {hasOverlappingRules && (
                  <Collapsible
                    open={expandedSections[ruleSet.id]?.overlapping}
                    onOpenChange={() =>
                      toggleSection(ruleSet.id, 'overlapping')
                    }
                  >
                    <CollapsibleTrigger asChild>
                      <div className="flex items-center gap-2 cursor-pointer hover:text-primary">
                        {expandedSections[ruleSet.id]?.overlapping ? (
                          <ChevronDown className="h-4 w-4" />
                        ) : (
                          <ChevronRight className="h-4 w-4" />
                        )}
                        <div className="flex items-center gap-2">
                          <Clock className="h-4 w-4 text-primary" />
                          <span className="font-medium">
                            Overlapping & Recurrence
                          </span>
                        </div>
                      </div>
                    </CollapsibleTrigger>
                    <CollapsibleContent className="pl-6 mt-2 space-y-2">
                      <div className="flex flex-wrap gap-2">
                        {/* Overlapping badges... */}
                      </div>
                    </CollapsibleContent>
                  </Collapsible>
                )}

                {!hasGeneralRules &&
                  !hasAvailabilityRules &&
                  !hasWorkloadRules &&
                  !hasPreferenceRules &&
                  !hasOverlappingRules && (
                    <p className="text-sm text-muted-foreground italic">
                      No rules configured yet
                    </p>
                  )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {ruleSets.length === 0 && (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <div className="max-w-md space-y-4">
            <h3 className="text-xl font-semibold">No Rule Sets Created Yet</h3>
            <p className="text-muted-foreground">
              Create your first rule set to define how events should be
              automatically scheduled in your calendar.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
