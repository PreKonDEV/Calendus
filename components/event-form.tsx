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
import {
  FrontEndEvent,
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

const eventTypeOptions = [
  { value: 'WORK', label: 'Work' },
  { value: 'ENTERTAINMENT', label: 'Entertainment' },
  { value: 'HEALTH', label: 'Health' },
  { value: 'SCHOOL', label: 'School' },
  { value: 'OTHER', label: 'Other' },
];

interface EventFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (event: FrontEndEvent) => void;
  onDelete?: () => void;
  selectedDate?: Date;
  initialEvent?: FrontEndEvent | null;
}

export function EventForm({
  open,
  onOpenChange,
  onSubmit,
  onDelete,
  selectedDate,
  initialEvent,
}: EventFormProps) {
  const [title, setTitle] = useState(initialEvent?.title || '');
  const [startDate, setStartDate] = useState<Date>(
    initialEvent?.start
      ? new Date(initialEvent.start)
      : selectedDate || new Date(),
  );
  const [endDate, setEndDate] = useState<Date>(
    initialEvent?.end ? new Date(initialEvent.end) : selectedDate || new Date(),
  );
  const [startTime, setStartTime] = useState(
    initialEvent ? format(new Date(initialEvent.start), 'HH:mm') : '09:00',
  );
  const [endTime, setEndTime] = useState(
    initialEvent ? format(new Date(initialEvent.end), 'HH:mm') : '10:00',
  );
  const [color, setColor] = useState<FrontEndEventColor>(
    initialEvent?.color || 'bg-blue-500',
  );
  const [location, setLocation] = useState(initialEvent?.location || '');
  const [description, setDescription] = useState(
    initialEvent?.description || '',
  );
  const [type, setType] = useState<EventTaskType>(
    initialEvent?.type || 'OTHER',
  );

  useEffect(() => {
    if (initialEvent) {
      setTitle(initialEvent.title);
      setStartDate(new Date(initialEvent.start));
      setEndDate(new Date(initialEvent.end));
      setStartTime(format(new Date(initialEvent.start), 'HH:mm'));
      setEndTime(format(new Date(initialEvent.end), 'HH:mm'));
      setColor(initialEvent.color);
      setLocation(initialEvent.location || '');
      setDescription(initialEvent.description || '');
      setType(initialEvent.type || 'OTHER');
    }
  }, [initialEvent]);

  useEffect(() => {
    if (selectedDate && !initialEvent) {
      setStartDate(selectedDate);
      setEndDate(selectedDate);
    }
  }, [selectedDate, initialEvent]);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!startDate || !endDate || !title) {
      return; // Ne pas soumettre si les champs requis sont manquants
    }

    // Créer une chaîne de date et heure ISO (YYYY-MM-DDTHH:MM)
    const startDateTime = `${format(startDate, 'yyyy-MM-dd')}T${startTime}`;
    const endDateTime = `${format(endDate, 'yyyy-MM-dd')}T${endTime}`;

    const newEvent: FrontEndEvent = {
      id: initialEvent?.id || Math.random().toString(36).substr(2, 9),
      title,
      description,
      location,
      start: new Date(startDateTime),
      end: new Date(endDateTime),
      color,
      attendees: initialEvent?.attendees || [],
      type,
    };
    onSubmit(newEvent);
    resetForm();
    onOpenChange(false);
  };

  // Réinitialiser les champs du formulaire
  const resetForm = () => {
    if (!initialEvent) {
      setTitle('');
      setStartDate(selectedDate || new Date());
      setEndDate(selectedDate || new Date());
      setStartTime('09:00');
      setEndTime('10:00');
      setColor('bg-blue-500');
      setLocation('');
      setDescription('');
      setType('OTHER');
    }
  };

  // Générer les options de temps (intervalles de 15 minutes)
  const timeOptions = [];
  for (let i = 0; i < 24; i++) {
    for (let j = 0; j < 60; j += 15) {
      const hour = i.toString().padStart(2, '0');
      const minute = j.toString().padStart(2, '0');
      timeOptions.push(`${hour}:${minute}`);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[550px]">
        <DialogHeader>
          <DialogTitle>
            {initialEvent ? 'Edit Event' : 'Create New Event'}
          </DialogTitle>
          <DialogDescription>
            {initialEvent
              ? 'Modify your event details'
              : 'Add details for your new calendar event'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="py-4 space-y-4">
          <div className="space-y-2">
            <Label htmlFor="title">Event Title</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Add title"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="start-date">Start Date</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      'w-full justify-start text-left font-normal',
                      !startDate && 'text-muted-foreground',
                    )}
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    {startDate ? (
                      format(startDate, 'PPP')
                    ) : (
                      <span>Pick a date</span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <CalendarDatePicker
                    value={{
                      startDate: endDate || new Date(),
                      endDate: endDate || new Date(),
                    }}
                    setValue={(newValue) => {
                      if (newValue?.startDate) {
                        setStartDate(new Date(newValue.startDate));
                      }
                    }}
                  />
                </PopoverContent>
              </Popover>
            </div>

            <div className="space-y-2">
              <Label htmlFor="start-time">Start Time</Label>
              <Select value={startTime} onValueChange={setStartTime}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select a time" />
                </SelectTrigger>
                <SelectContent className="max-h-[300px]">
                  {timeOptions.map((time) => (
                    <SelectItem key={time} value={time}>
                      {time}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="end-date">End Date</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      'w-full justify-start text-left font-normal',
                      !endDate && 'text-muted-foreground',
                    )}
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    {endDate ? (
                      format(endDate, 'PPP')
                    ) : (
                      <span>Pick a date</span>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <CalendarDatePicker
                    value={{
                      startDate: endDate || new Date(),
                      endDate: endDate || new Date(),
                    }}
                    setValue={(newValue) => {
                      if (newValue?.startDate) {
                        setEndDate(new Date(newValue.startDate));
                      }
                    }}
                  />
                </PopoverContent>
              </Popover>
            </div>

            <div className="space-y-2">
              <Label htmlFor="end-time">End Time</Label>
              <Select value={endTime} onValueChange={setEndTime}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select a time" />
                </SelectTrigger>
                <SelectContent className="max-h-[300px]">
                  {timeOptions.map((time) => (
                    <SelectItem key={time} value={time}>
                      {time}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="color">Event Color</Label>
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
            <Label htmlFor="type">Event Type</Label>
            <Select
              value={type}
              onValueChange={(value) => setType(value as EventTaskType)}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select a type" />
              </SelectTrigger>
              <SelectContent>
                {eventTypeOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="location">Location (Optional)</Label>
            <Input
              id="location"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Add location"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description (Optional)</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add description"
              rows={3}
            />
          </div>

          <DialogFooter className="flex justify-between">
            <div className="flex gap-2">
              {initialEvent && onDelete && (
                <Button
                  type="button"
                  variant="destructive"
                  onClick={(e) => {
                    e.preventDefault();
                    onDelete();
                  }}
                >
                  Supprimer
                </Button>
              )}
            </div>
            <div className="flex gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
              >
                Annuler
              </Button>
              <Button type="submit">
                {initialEvent ? 'Enregistrer' : 'Créer'}
              </Button>
            </div>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
