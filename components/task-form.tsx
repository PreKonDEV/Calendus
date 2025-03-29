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
import { FrontEndTask, FrontEndEventColor, EventTaskType } from '@/types/calendus-type';
import { id } from 'date-fns/locale';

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
  const [type, setType] = useState<EventTaskType>(
    initialTask?.type || 'OTHER',
  );

  // Update internal state when selectedDate changes
  useEffect(() => {
    if (selectedDate && !initialTask) {
      setDueDate(selectedDate);
    }
  }, [selectedDate, initialTask]);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!dueDate || !title) {
      return; // Don't submit if required fields are missing
    }
    const safeDuration = durationInHours || 0;
    const newTask: FrontEndTask = {
      id: initialTask?.id || Math.random().toString(36).substr(2, 9),
      title,
      description,
      dueDate: dueDate,
      completed,
      color,
      durationInHours: safeDuration,
      type,
    };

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
                      setDueDate(new Date(newValue.startDate));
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
