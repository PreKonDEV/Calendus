'use client';

import { format, isSameMonth, isSameDay } from 'date-fns';
import { FrontEndEvent, FrontEndTask } from '@/types/calendus-type';
import { CheckCircle2 } from 'lucide-react';

interface CalendarMonthGridProps {
  calendarDays: Date[];
  currentMonth: Date;
  getEventsForDay: (day: Date) => FrontEndEvent[];
  getTasksForDay: (day: Date) => FrontEndTask[];
  handleDateClick: (day: Date) => void;
}

export function CalendarMonthGrid({
  calendarDays,
  currentMonth,
  getEventsForDay,
  getTasksForDay,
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
          const dayTasks = getTasksForDay(day);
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
                {dayEvents.slice(0, 2).map((event) => (
                  <div
                    key={event.id}
                    className={`rounded px-2 py-1 text-xs font-medium text-white ${event.color}`}
                  >
                    {format(event.start, 'h:mm a')} {event.title}
                  </div>
                ))}

                {/* Tasks PROTOTYPE */}
                {dayTasks.slice(0, 2).map((task) => (
                  <div
                    key={task.id}
                    className={`rounded px-2 py-1 text-xs font-medium flex items-center gap-1 text-white ${
                      // fix because only barred when completed is not enough
                      task.completed ? 'opacity-60' : ''
                    } ${task.color}`}
                  >
                    {task.completed ? (
                      <CheckCircle2 className="h-3 w-3" />
                    ) : (
                      <span className="h-3 w-3 border border-white rounded-full" />
                    )}
                    {task.title}
                  </div>
                ))}

                {(dayEvents.length > 2 || dayTasks.length > 2) && (
                  <div className="px-2 text-xs text-muted-foreground">
                    +{' '}
                    {dayEvents.length +
                      dayTasks.length -
                      Math.min(2, dayEvents.length) -
                      Math.min(2, dayTasks.length)}{' '}
                    more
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
