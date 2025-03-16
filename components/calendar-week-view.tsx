'use client';

import { FrontEndEvent } from '@/types/calendus-type';
import { isSameDay, startOfWeek, addDays } from 'date-fns';
import { format } from 'date-fns';

interface CalendarWeekViewProps {
  // calendarDays prop not used in week view.
  calendarDays: Date[];
  currentWeek: Date;
  getEventsForDay: (day: Date) => FrontEndEvent[];
  handleDateClick: (day: Date) => void;
}

export function CalendarWeekView({
  currentWeek,
  getEventsForDay,
  handleDateClick,
}: CalendarWeekViewProps) {
  // Same logic as the month view, just addapted to the week,
  // Tried to keep the styling identical as much as possible.
  const weekStart = startOfWeek(currentWeek, { weekStartsOn: 0 });
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

  return (
    <div className="flex-1 h-full overflow-hidden">
      <div
        className="grid h-full"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(7, 1fr)',
          gridTemplateRows: 'auto 1fr',
          minHeight: '100%',
        }}
      >
        {weekDays.map((day) => (
          <div
            key={day.toISOString()}
            className="border-b border-r p-2 text-center text-sm font-medium"
          >
            <div>{format(day, 'EEE')}</div>
            <div>{format(day, 'd')}</div>
          </div>
        ))}

        {/* Events cells, same look as months view */}
        {weekDays.map((day) => {
          const dayEvents = getEventsForDay(day);
          return (
            <div
              key={day.toISOString()}
              className={`relative border-b border-r ${
                isSameDay(day, new Date()) ? 'bg-accent/20' : ''
              }`}
              onClick={() => handleDateClick(day)}
            >
              <div className="flex-1 overflow-y-auto p-1 space-y-1">
                {dayEvents.map((event) => (
                  <div
                    key={event.id}
                    className={`rounded px-2 py-1 text-xs font-medium text-white ${event.color}`}
                  >
                    {event.title}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
