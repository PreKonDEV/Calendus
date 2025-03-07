import { format } from 'date-fns';
import { Clock, MapPin, CalendarIcon } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';

interface DayDetailProps {
  date: Date;
}

export function DayDetail({ date }: DayDetailProps) {
  // Mock data - in a real app, you would fetch this based on the selected date
  const events = [
    {
      id: 1,
      title: 'Team Meeting',
      time: '10:00 AM - 11:30 AM',
      location: 'Conference Room B',
      attendees: [
        { name: 'Alex', avatar: '/placeholder.svg?height=32&width=32' },
        { name: 'Sam', avatar: '/placeholder.svg?height=32&width=32' },
        { name: 'Taylor', avatar: '/placeholder.svg?height=32&width=32' },
      ],
      category: 'Work',
    },
    {
      id: 2,
      title: 'Lunch with Sarah',
      time: '12:30 PM - 1:30 PM',
      location: 'Cafe Downtown',
      attendees: [
        { name: 'Sarah', avatar: '/placeholder.svg?height=32&width=32' },
      ],
      category: 'Personal',
    },
    {
      id: 3,
      title: 'Project Review',
      time: '3:00 PM - 4:00 PM',
      location: 'Virtual Meeting',
      attendees: [
        { name: 'Jamie', avatar: '/placeholder.svg?height=32&width=32' },
        { name: 'Riley', avatar: '/placeholder.svg?height=32&width=32' },
      ],
      category: 'Work',
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold">
          {format(date, 'EEEE, MMMM d, yyyy')}
        </h2>
        <p className="text-muted-foreground">
          {events.length} events scheduled
        </p>
      </div>

      <div className="space-y-4">
        {events.map((event) => (
          <Card key={event.id}>
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div>
                  <CardTitle>{event.title}</CardTitle>
                  <CardDescription className="mt-1">
                    {event.time}
                  </CardDescription>
                </div>
                <Badge
                  variant={event.category === 'Work' ? 'default' : 'secondary'}
                >
                  {event.category}
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="pb-3">
              <div className="flex items-center gap-3 text-sm text-muted-foreground">
                <div className="flex items-center gap-1">
                  <Clock className="h-4 w-4" />
                  <span>{event.time}</span>
                </div>
                <div className="flex items-center gap-1">
                  <MapPin className="h-4 w-4" />
                  <span>{event.location}</span>
                </div>
              </div>
            </CardContent>
            <Separator />
            <CardFooter className="pt-3">
              <div className="flex w-full items-center justify-between">
                <div className="flex -space-x-2">
                  {event.attendees.map((attendee, i) => (
                    <Avatar key={i} className="border-2 border-background">
                      <AvatarImage src={attendee.avatar} alt={attendee.name} />
                      <AvatarFallback>{attendee.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                  ))}
                  <div className="flex h-8 w-8 items-center justify-center rounded-full border-2 border-background bg-muted text-xs font-medium">
                    +2
                  </div>
                </div>
                <Button variant="outline" size="sm">
                  Details
                </Button>
              </div>
            </CardFooter>
          </Card>
        ))}
      </div>

      <Button variant="outline" className="w-full">
        <CalendarIcon className="mr-2 h-4 w-4" />
        Add New Event
      </Button>
    </div>
  );
}
