'use client';

import { useState, useEffect } from 'react';
import { format } from 'date-fns';
import { Plus } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { CalendarDatePicker } from '@/components/ui/date-picker';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Slider } from '@/components/ui/slider';
import {
  FrontEndTask,
  FrontEndEventColor,
  EventTaskType,
} from '@/types/calendus-type';

const colorOptions = [
  { value: 'bg-blue-500', label: 'Blue' },
  { value: 'bg-red-500', label: 'Red' },
  { value: 'bg-green-500', label: 'Green' },
  { value: 'bg-yellow-500', label: 'Yellow' },
  { value: 'bg-indigo-500', label: 'Indigo' },
  { value: 'bg-purple-500', label: 'Purple' },
  { value: 'bg-pink-500', label: 'Pink' },
];

const taskTypeOptions = [
  { value: 'WORK', label: 'Work' },
  { value: 'ENTERTAINMENT', label: 'Entertainment' },
  { value: 'HEALTH', label: 'Health' },
  { value: 'SCHOOL', label: 'School' },
  { value: 'OTHER', label: 'Other' },
];

interface TaskFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (task: FrontEndTask) => void;
  selectedDate?: Date;
  durationInHours?: number;
  initialTask?: FrontEndTask | null;
}

/**
 * Mostly copy pasted and cobbled from the event-form component
 *
 *
 * @param param0
 * @returns
 */
export function TaskForm({
  open,
  onOpenChange,
  onSubmit,
  selectedDate,
  initialTask,
}: TaskFormProps) {
  console.log('TaskForm initialTask:', initialTask);
  if (initialTask) {
    console.log(
      'startBeforeDeadline:',
      initialTask.startBeforeDeadline,
      'type:',
      typeof initialTask.startBeforeDeadline,
    );
  }

  const [title, setTitle] = useState(initialTask?.title || '');
  const [dueDate, setDueDate] = useState<Date>(
    initialTask?.dueDate ? new Date(initialTask?.dueDate) : new Date(),
  );
  const [color, setColor] = useState<FrontEndEventColor>(
    initialTask?.color || 'bg-blue-500',
  );
  const [description, setDescription] = useState(
    initialTask?.description || '',
  );
  const [completed, setCompleted] = useState(initialTask?.completed || false);
  const [durationInHours, setDurationInHours] = useState<number>(
    initialTask?.durationInHours ?? 0,
  );
  const [type, setType] = useState<EventTaskType>(initialTask?.type || 'OTHER');
  const [startBeforeDeadline, setStartBeforeDeadline] = useState<number>(
    initialTask?.startBeforeDeadline || 0,
  );

  // Update internal state when selectedDate changes
  useEffect(() => {
    if (selectedDate && !initialTask) {
      setDueDate(selectedDate);
    }
  }, [selectedDate, initialTask]);

  // Update form fields when initialTask changes
  useEffect(() => {
    if (initialTask) {
      console.log('Updating form fields with initialTask:', initialTask);
      console.log(
        'startBeforeDeadline to set:',
        initialTask.startBeforeDeadline,
      );
      setTitle(initialTask.title || '');
      setDueDate(
        initialTask.dueDate ? new Date(initialTask.dueDate) : new Date(),
      );
      setColor(initialTask.color || 'bg-blue-500');
      setDescription(initialTask.description || '');
      setCompleted(initialTask.completed || false);
      setDurationInHours(initialTask.durationInHours ?? 0);
      setType(initialTask.type || 'OTHER');

      // Force the startBeforeDeadline to update with a slight delay
      // This ensures the DOM has time to render before we update the slider
      const newValue = Number(initialTask.startBeforeDeadline || 0);
      console.log(`Setting startBeforeDeadline to ${newValue}`);
      setTimeout(() => {
        setStartBeforeDeadline(newValue);
      }, 50);
    }
  }, [initialTask]);

  // Create a reset effect specifically for the slider
  // This runs when the form is opened
  useEffect(() => {
    if (open && initialTask) {
      const value = Number(initialTask.startBeforeDeadline || 0);
      console.log(`Form opened, resetting slider to: ${value}`);
      setStartBeforeDeadline(value);
    }
  }, [open, initialTask]);

  // Log state changes
  useEffect(() => {
    console.log('startBeforeDeadline state changed to:', startBeforeDeadline);
  }, [startBeforeDeadline]);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!dueDate || !title) {
      return; // Don't submit if required fields are missing
    }
    const safeDuration = durationInHours || 0;

    // Ensure dueDate is properly formatted
    const formattedDueDate = new Date(dueDate);

    const newTask: FrontEndTask = {
      id: initialTask?.id || Math.random().toString(36).substr(2, 9),
      title,
      description,
      dueDate: formattedDueDate,
      completed,
      color,
      durationInHours: safeDuration,
      type,
      startBeforeDeadline,
    };

    console.log('Submitting task with data:', newTask);
    console.log('startBeforeDeadline in submission:', startBeforeDeadline);
    onSubmit(newTask);
    resetForm();
    onOpenChange(false);
  };

  // Reset form fields
  const resetForm = () => {
    if (!initialTask) {
      setTitle('');
      setDueDate(dueDate);
      setColor('bg-blue-500');
      setDescription('');
      setCompleted(false);
      setDurationInHours(0);
      setStartBeforeDeadline(0);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[550px]">
        <DialogHeader>
          <DialogTitle>
            {initialTask ? 'Edit Task' : 'Create New Task'}
          </DialogTitle>
          <DialogDescription>
            {initialTask
              ? 'Update your task details'
              : 'Add details for your new task'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="py-4 space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Task Title</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Add title"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="due-date">Due Date</Label>
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  className={cn(
                    'w-full justify-start text-left font-normal',
                    !dueDate && 'text-muted-foreground',
                  )}
                >
                  <Plus className="w-4 h-4 mr-2" />
                  {dueDate ? format(dueDate, 'PPP') : <span>Pick a date</span>}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <CalendarDatePicker
                  value={{
                    startDate: dueDate || new Date(),
                    endDate: dueDate || new Date(),
                  }}
                  setValue={(newValue) => {
                    if (newValue?.startDate) {
                      const newDate = new Date(newValue.startDate);
                      console.log('Setting new due date:', newDate);
                      setDueDate(newDate);
                    }
                  }}
                />
              </PopoverContent>
            </Popover>
          </div>

          <div className="space-y-2">
            <Label htmlFor="color">Task Color</Label>
            <Select
              value={color}
              onValueChange={(value) => setColor(value as FrontEndEventColor)}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select a color" />
              </SelectTrigger>
              <SelectContent>
                {colorOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    <div className="flex items-center">
                      <div
                        className={`h-4 w-4 rounded-full ${option.value} mr-2`}
                      ></div>
                      {option.label}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="type">Task Type</Label>
            <Select
              value={type}
              onValueChange={(value) => setType(value as EventTaskType)}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select a type" />
              </SelectTrigger>
              <SelectContent>
                {taskTypeOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add description"
              rows={3}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="startBeforeDeadline">
              Start Before Deadline: {startBeforeDeadline}{' '}
              {startBeforeDeadline === 1 ? 'week' : 'weeks'}
            </Label>

            {/* Custom slider implementation */}
            <div className="py-4">
              <div className="flex justify-between mb-2">
                {[0, 1, 2, 3, 4].map((value) => (
                  <button
                    key={value}
                    type="button"
                    onClick={() => setStartBeforeDeadline(value)}
                    className={`h-6 w-6 rounded-full text-xs flex items-center justify-center transition-colors
                      ${value <= startBeforeDeadline ? 'bg-primary text-primary-foreground' : 'bg-muted'}
                    `}
                  >
                    {value}
                  </button>
                ))}
              </div>
              <div className="relative h-2 bg-muted rounded-full overflow-hidden">
                <div
                  className="absolute inset-y-0 left-0 bg-primary transition-all"
                  style={{ width: `${(startBeforeDeadline / 4) * 100}%` }}
                ></div>
              </div>
            </div>

            <div className="flex justify-between text-xs text-muted-foreground mt-1">
              <span>At deadline (0)</span>
              <span>1 week</span>
              <span>2 weeks</span>
              <span>3 weeks</span>
              <span>4 weeks</span>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="durationInHours">Duration (hours)</Label>
            <Input
              type="number"
              id="durationInHours"
              value={durationInHours}
              onChange={(e) => setDurationInHours(Number(e.target.value))}
            />
          </div>

          <div className="flex items-center space-x-2">
            <Checkbox
              id="completed"
              checked={completed}
              onCheckedChange={(checked) => setCompleted(checked === true)}
            />
            <Label htmlFor="completed">Mark as completed</Label>
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit">
              {initialTask ? 'Save Changes' : 'Create Task'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
