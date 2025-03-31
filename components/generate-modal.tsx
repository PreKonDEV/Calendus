'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogHeader,
  DialogFooter,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { format } from 'date-fns';
import { CalendarIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToast } from '@/components/ui/use-toast';
import { CustomCalendar } from '@/components/ui/custom-calendar';

interface GenerateModalProps {
  isOpen: boolean;
  onClose: () => void;
  calendars: { id: string; name: string }[];
  ruleSets: any[]; // Accept any type of ruleSets, as the format might include timeBlocks
  currentCalendarId?: string;
  onGenerateComplete?: () => void; // Add callback for when generation is complete
}

/**
 * GenerateModal component
 * This component is used to generate a task schedule based on the selected ruleset.
 * It includes a form with fields for due date, task color, task type, description, duration, and completion status.
 * It also includes a button to submit the form and generate the task schedule.
 *
 *  @param {function} onOpenChange - Function to change the open state of the modal.
 *  @param {function} onSubmit - Function to handle the submission of the form.
 *  @param {Array} tasks - Array of tasks to be displayed in the modal.
 *  @param {Array} ruleSets - Array of rulesets to be displayed in the modal.
 *  @param {function} onGenerateComplete - Callback function to be called after successful generation.
 *
 */
export function GenerateModal({
  isOpen,
  onClose,
  calendars,
  ruleSets,
  currentCalendarId,
  onGenerateComplete,
}: GenerateModalProps) {
  const { toast } = useToast();
  const [calendarId, setCalendarId] = useState<string>(currentCalendarId || '');
  const [ruleSetId, setRuleSetId] = useState<string>('');
  const [startDate, setStartDate] = useState<Date>(new Date());
  const [endDate, setEndDate] = useState<Date>(() => {
    const date = new Date();
    date.setDate(date.getDate() + 30); // Default to 30 days from now
    return date;
  });
  const [isGenerating, setIsGenerating] = useState(false);

  // Update calendarId if currentCalendarId changes
  useEffect(() => {
    if (currentCalendarId) {
      setCalendarId(currentCalendarId);
    }
  }, [currentCalendarId]);

  const handleGenerate = async () => {
    if (!calendarId) {
      toast({
        title: 'Calendar selection required',
        description: 'Please select a calendar to generate events for.',
        variant: 'destructive',
      });
      return;
    }

    if (!ruleSetId) {
      toast({
        title: 'Rule set selection required',
        description: 'Please select a rule set to use for generation.',
        variant: 'destructive',
      });
      return;
    }

    if (!startDate || !endDate) {
      toast({
        title: 'Date selection required',
        description: 'Please select both start and end dates.',
        variant: 'destructive',
      });
      return;
    }

    if (endDate < startDate) {
      toast({
        title: 'Invalid date range',
        description: 'End date must be after start date.',
        variant: 'destructive',
      });
      return;
    }

    setIsGenerating(true);

    try {
      const payload = {
        calendarId,
        ruleSetId,
        startDate: startDate.toISOString(),
        endDate: endDate.toISOString(),
      };

      console.log('Generation payload:', payload);
      console.log('Calendars available:', calendars);
      console.log('Selected calendar ID:', calendarId);
      console.log('RuleSets available:', ruleSets);
      console.log('Selected ruleSet ID:', ruleSetId);

      const response = await fetch('/api/generate-calendar', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const responseData = await response.json();
      console.log('API response status:', response.status);
      console.log('API response data:', responseData);

      if (!response.ok) {
        throw new Error(
          responseData.error || 'Failed to generate calendar events',
        );
      }

      // Check if there were any unallocated hours
      if (responseData.hasUnallocatedHours) {
        // Show a warning toast
        toast({
          title: 'Generation completed with warnings',
          description: `Generated ${responseData.eventsCreated} events, but some tasks couldn't be fully scheduled. Consider loosening your ruleset parameters.`,
          variant: 'destructive',
        });
      } else {
        // Show success toast
        toast({
          title: 'Generation successful',
          description: `Successfully generated ${responseData.eventsCreated || 0} events based on your tasks.`,
        });
      }

      // Call the onGenerateComplete callback if provided
      if (onGenerateComplete) {
        onGenerateComplete();
      }

      onClose();
    } catch (error) {
      console.error('Error generating calendar:', error);
      toast({
        title: 'Generation failed',
        description:
          error instanceof Error ? error.message : 'An unknown error occurred',
        variant: 'destructive',
      });
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Generate Calendar Events</DialogTitle>
          <DialogDescription>
            Generate events based on your tasks using a rule set to optimize
            your schedule.
          </DialogDescription>
        </DialogHeader>
        <div className="py-2 space-y-4">
          <div className="space-y-2">
            <Label htmlFor="calendar">Calendar</Label>
            <Select value={calendarId} onValueChange={setCalendarId}>
              <SelectTrigger>
                <SelectValue placeholder="Select calendar" />
              </SelectTrigger>
              <SelectContent>
                {calendars && calendars.length > 0 ? (
                  calendars.map((calendar) => (
                    <SelectItem key={calendar.id} value={calendar.id}>
                      {calendar.name}
                    </SelectItem>
                  ))
                ) : (
                  <SelectItem value="no-calendar" disabled>
                    No calendars available. Create one first.
                  </SelectItem>
                )}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="ruleset">Rule Set</Label>
            <Select value={ruleSetId} onValueChange={setRuleSetId}>
              <SelectTrigger>
                <SelectValue placeholder="Select rule set" />
              </SelectTrigger>
              <SelectContent>
                {ruleSets && ruleSets.length > 0 ? (
                  ruleSets.map((ruleSet) => (
                    <SelectItem key={ruleSet.id} value={ruleSet.id}>
                      {ruleSet.name}
                    </SelectItem>
                  ))
                ) : (
                  <SelectItem value="no-rules" disabled>
                    No rule sets available. Create some in the right sidebar.
                  </SelectItem>
                )}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="startDate">Start Date</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      'w-full justify-start text-left font-normal',
                      !startDate && 'text-muted-foreground',
                    )}
                  >
                    <CalendarIcon className="w-4 h-4 mr-2" />
                    {startDate ? (
                      format(startDate, 'PPP')
                    ) : (
                      <span>Pick a date</span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <CustomCalendar
                    mode="single"
                    selected={startDate}
                    onSelect={(date) => date && setStartDate(date)}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>

            <div className="space-y-2">
              <Label htmlFor="endDate">End Date</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      'w-full justify-start text-left font-normal',
                      !endDate && 'text-muted-foreground',
                    )}
                  >
                    <CalendarIcon className="w-4 h-4 mr-2" />
                    {endDate ? (
                      format(endDate, 'PPP')
                    ) : (
                      <span>Pick a date</span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <CustomCalendar
                    mode="single"
                    selected={endDate}
                    onSelect={(date) => date && setEndDate(date)}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button onClick={onClose} variant="outline">
            Cancel
          </Button>
          <Button onClick={handleGenerate} disabled={isGenerating}>
            {isGenerating ? 'Generating...' : 'Generate'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
