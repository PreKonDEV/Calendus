'use client';

import { format, isSameMonth, isSameDay } from 'date-fns';
import { FrontEndEvent } from '@/types/calendus-type';

interface CalendarMonthGridProps {
  calendarDays: Date[];
  currentMonth: Date;
  getEventsForDay: (day: Date) => FrontEndEvent[];
  handleDateClick: (day: Date) => void;
}

export function CalendarMonthGrid({
  calendarDays,
  currentMonth,
  getEventsForDay,
  handleDateClick,
}: CalendarMonthGridProps) {
  return (
    // just move the mont view here...
    <div className="flex-1 h-full overflow-hidden">
      <div
        className="grid h-full"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(7, 1fr)',
          gridTemplateRows: 'auto repeat(6, 1fr)',
          minHeight: '100%',
        }}
      >
        {/* Day headers */}
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
          <div
            key={day}
            className="border-b border-r p-2 text-center text-sm font-medium"
          >
            {day}
          </div>
        ))}

        {/* Calendar cells */}
        {calendarDays.map((day, dayIdx) => {
          const dayEvents = getEventsForDay(day);
          const isCurrentMonth = isSameMonth(day, currentMonth);

          return (
            <div
              key={dayIdx}
              className={`relative flex flex-col border-b border-r ${
                !isCurrentMonth ? 'bg-muted/30 text-muted-foreground' : ''
              } ${isSameDay(day, new Date()) ? 'bg-accent/20' : ''}`}
              onClick={() => handleDateClick(day)}
            >
              <div className="sticky top-0 z-10 bg-inherit p-1">
                <div
                  className={`flex h-7 w-7 items-center justify-center rounded-full text-sm ${
                    isSameDay(day, new Date())
                      ? 'bg-primary font-medium text-primary-foreground'
                      : ''
                  }`}
                >
                  {format(day, 'd')}
                </div>
              </div>

              {/* Events */}
              <div className="flex-1 overflow-y-auto p-1 space-y-1">
                {dayEvents.slice(0, 3).map((event) => (
                  <div
                    key={event.id}
                    className={`rounded px-2 py-1 text-xs font-medium text-white ${event.color}`}
                  >
                    {format(event.start, 'h:mm a')} {event.title}
                  </div>
                ))}

                {dayEvents.length > 3 && (
                  <div className="px-2 text-xs text-muted-foreground">
                    + {dayEvents.length - 3} more
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
