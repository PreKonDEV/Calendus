'use client';

import { FrontEndEvent } from '@/types/calendus-type';
import { format } from 'date-fns';

interface CalendarDayViewProps {
  selectedDate: Date;
  getEventsForDay: (day: Date) => FrontEndEvent[];
  handleDateClick: (day: Date) => void;
}

export function CalendarDayView({
  selectedDate,
  getEventsForDay,
  handleDateClick,
}: CalendarDayViewProps) {
  const dayEvents = getEventsForDay(selectedDate);
  return (
    <div className="flex-1 flex flex-col h-full p-4 overflow-hidden">
      <div className="mb-4">
        <h2 className="text-2xl font-bold">
          {format(selectedDate, 'EEEE, MMMM d, yyyy')}
        </h2>
      </div>
      <div className="flex-1">
        {dayEvents.length === 0 ? (
          <div className="text-muted-foreground">No events for this day.</div>
        ) : (
          <div className="space-y-4">
            {dayEvents.map((event) => (
              <div
                key={event.id}
                className="p-4 border rounded cursor-pointer hover:bg-accent/10"
                onClick={() => handleDateClick(selectedDate)}
              >
                <div className="flex items-center">
                  <span
                    className={`w-2 h-2 rounded-full mr-2 ${event.color}`}
                  />
                  <div className="font-medium">{event.title}</div>
                </div>
                <div className="text-sm text-muted-foreground">
                  {format(event.start, 'h:mm a')} -{' '}
                  {format(event.end, 'h:mm a')}
                </div>
                {event.description && (
                  <div className="mt-2 text-sm">{event.description}</div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
