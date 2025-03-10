import { format, parseISO } from 'date-fns';
import { MapPin, Users, Trash2, Edit } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';

interface Event {
  id: number;
  title: string;
  start: string;
  end: string;
  color: string;
  location?: string;
  description?: string;
  attendees?: { name: string; avatar: string }[];
}

interface DayDetailDialogProps {
  date: Date;
  events: Event[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function DayDetailDialog({
  date,
  events,
  open,
  onOpenChange,
}: DayDetailDialogProps) {
  // Enhance events with additional details for display
  const enhancedEvents = events.map((event) => ({
    ...event,
    location: event.location || 'No location specified',
    description: event.description || 'No description available',
    attendees: event.attendees || [
      { name: 'Alex', avatar: '/placeholder.svg?height=32&width=32' },
      { name: 'Sam', avatar: '/placeholder.svg?height=32&width=32' },
    ],
  }));

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold">
            {format(date, 'EEEE, MMMM d, yyyy')}
          </DialogTitle>
        </DialogHeader>

        <ScrollArea className="max-h-[60vh] pr-4">
          {enhancedEvents.length > 0 ? (
            <div className="space-y-6 py-4">
              {enhancedEvents.map((event) => (
                <div key={event.id} className="space-y-3">
                  <div className="flex items-start justify-between">
                    <div className="space-y-1">
                      <h3 className="font-medium leading-none">
                        {event.title}
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        {format(parseISO(event.start), 'h:mm a')} -{' '}
                        {format(parseISO(event.end), 'h:mm a')}
                      </p>
                    </div>
                    <div
                      className={`h-3 w-3 rounded-full ${event.color}`}
                    ></div>
                  </div>

                  <div className="grid gap-2 text-sm">
                    <div className="flex items-center gap-2">
                      <MapPin className="h-4 w-4 text-muted-foreground" />
                      <span>{event.location}</span>
                    </div>

                    <div className="flex items-start gap-2">
                      <Users className="h-4 w-4 text-muted-foreground" />
                      <div className="flex flex-wrap gap-1">
                        {event.attendees.map((attendee, i) => (
                          <Avatar key={i} className="h-6 w-6">
                            <AvatarImage
                              src={attendee.avatar}
                              alt={attendee.name}
                            />
                            <AvatarFallback className="text-xs">
                              {attendee.name.charAt(0)}
                            </AvatarFallback>
                          </Avatar>
                        ))}
                      </div>
                    </div>

                    <p className="pt-2 text-sm text-muted-foreground">
                      {event.description}
                    </p>
                  </div>

                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" className="w-full">
                      <Edit className="mr-2 h-3 w-3" />
                      Edit
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="w-full text-destructive hover:bg-destructive/10"
                    >
                      <Trash2 className="mr-2 h-3 w-3" />
                      Delete
                    </Button>
                  </div>

                  <Separator />
                </div>
              ))}
            </div>
          ) : (
            <div className="flex h-32 flex-col items-center justify-center gap-2 py-8 text-center">
              <p className="text-muted-foreground">
                No events scheduled for this day
              </p>
              <Button variant="outline" size="sm">
                Add Event
              </Button>
            </div>
          )}
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
