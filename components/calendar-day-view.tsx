'use client';

import { FrontEndEvent, FrontEndTask } from '@/types/calendus-type';
import { format } from 'date-fns';
import { CheckCircle2, Circle } from 'lucide-react';

interface CalendarDayViewProps {
  selectedDate: Date;
  getEventsForDay: (day: Date) => FrontEndEvent[];
  getTasksForDay: (day: Date) => FrontEndTask[];
  handleDateClick: (day: Date) => void;
  handleTaskClick?: (task: FrontEndTask) => void;
}

// Add a formatHour function to display times in a consistent format
const formatHour = (date: Date): string => {
  const hours = date.getHours();
  const minutes = date.getMinutes().toString().padStart(2, '0');

  if (hours === 0) return `12:${minutes} AM`;
  if (hours === 12) return `12:${minutes} PM`;

  return hours < 12 ? `${hours}:${minutes} AM` : `${hours - 12}:${minutes} PM`;
};

export function CalendarDayView({
  selectedDate,
  getEventsForDay,
  getTasksForDay,
  handleDateClick,
  handleTaskClick,
}: CalendarDayViewProps) {
  const dayEvents = getEventsForDay(selectedDate);
  const dayTasks = getTasksForDay(selectedDate);

  return (
    <div className="flex-1 flex flex-col h-full p-4 overflow-hidden">
      <div className="mb-4">
        <h2 className="text-2xl font-bold">
          {format(selectedDate, 'EEEE, MMMM d, yyyy')}
        </h2>
      </div>

      <div className="flex-1 overflow-y-auto">
        {/* Events Section */}
        <div className="mb-6">
          <h3 className="text-lg font-medium mb-3">Events</h3>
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
                    {formatHour(new Date(event.start))} -{' '}
                    {formatHour(new Date(event.end))}
                  </div>
                  {event.description && (
                    <div className="mt-2 text-sm">{event.description}</div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Tasks Section PROTOTYPE */}
        <div>
          <h3 className="text-lg font-medium mb-3">Tasks</h3>
          {dayTasks.length === 0 ? (
            <div className="text-muted-foreground">No tasks for this day.</div>
          ) : (
            <div className="space-y-4">
              {dayTasks.map((task) => (
                <div
                  key={task.id}
                  className="p-4 border rounded cursor-pointer hover:bg-accent/10"
                  onClick={() =>
                    handleTaskClick
                      ? handleTaskClick(task)
                      : handleDateClick(selectedDate)
                  }
                >
                  <div className="flex items-center">
                    <span
                      className={`w-2 h-2 rounded-full mr-2 ${task.color}`}
                    />
                    <div
                      className={`font-medium ${task.completed ? 'line-through' : ''}`}
                    >
                      {task.title}
                    </div>
                    {task.completed ? (
                      <CheckCircle2 className="h-4 w-4 ml-2 text-green-500" />
                    ) : (
                      <Circle className="h-4 w-4 ml-2 text-muted-foreground" />
                    )}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    Due: {format(new Date(task.dueDate), 'MMM d, yyyy')}
                  </div>
                  {task.description && (
                    <div
                      className={`mt-2 text-sm ${task.completed ? 'line-through' : ''}`}
                    >
                      {task.description}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
