'use client';

import React, { useRef, useEffect, useState } from 'react';
import {
  format,
  isSameMonth,
  isSameDay,
  startOfDay,
  isBefore,
  isAfter,
} from 'date-fns';
import { FrontEndEvent, FrontEndTask } from '@/types/calendus-type';
import { CheckCircle2 } from 'lucide-react';

interface CalendarMonthGridProps {
  calendarDays: Date[];
  currentMonth: Date;
  getEventsForDay: (day: Date) => FrontEndEvent[];
  getTasksForDay: (day: Date) => FrontEndTask[];
  handleDateClick: (day: Date) => void;
  handleEventClick?: (event: FrontEndEvent) => void;
}

export function CalendarMonthGrid({
  calendarDays,
  currentMonth,
  getEventsForDay,
  getTasksForDay,
  handleDateClick,
  handleEventClick,
}: CalendarMonthGridProps) {
  const gridRef = useRef<HTMLDivElement>(null);
  const [cellDimensions, setCellDimensions] = useState({
    height: 0,
    width: 0,
    headerHeight: 0,
  });

  const EVENT_HEIGHT = 24;
  const EVENT_MARGIN = 4;
  const DATE_CIRCLE_HEIGHT = 28;
  const DATE_PADDING = 8;

  useEffect(() => {
    if (gridRef.current) {
      const gridElement = gridRef.current;
      const cells = gridElement.querySelectorAll('[data-day-cell]');
      const headers = gridElement.querySelectorAll('[data-day-header]');

      if (cells.length > 0 && headers.length > 0) {
        const cellHeight = cells[0].getBoundingClientRect().height;
        const cellWidth = cells[0].getBoundingClientRect().width;
        const headerHeight = headers[0].getBoundingClientRect().height;

        setCellDimensions({
          height: cellHeight,
          width: cellWidth,
          headerHeight: headerHeight,
        });
      }
    }
  }, [calendarDays]);

  const isMultiDayEvent = (event: FrontEndEvent) => {
    const start = startOfDay(new Date(event.start));
    const end = startOfDay(new Date(event.end));
    return !isSameDay(start, end);
  };

  const getEventPositionInWeek = (event: FrontEndEvent, weekDays: Date[]) => {
    const eventStart = new Date(event.start);
    const eventEnd = new Date(event.end);

    let startPos = -1;
    let endPos = 7;

    for (let i = 0; i < weekDays.length; i++) {
      const day = weekDays[i];

      if (
        (isSameDay(day, eventStart) || isAfter(day, eventStart)) &&
        startPos === -1
      ) {
        startPos = i;
      }

      if (isSameDay(day, eventEnd)) {
        endPos = i;
        break;
      }
    }

    if (startPos === -1 && isBefore(eventStart, weekDays[0])) {
      startPos = 0;
    }

    if (endPos === 7 && isAfter(eventEnd, weekDays[6])) {
      endPos = 6;
    }

    return { startPos, endPos };
  };

  const weeks = [];
  for (let i = 0; i < calendarDays.length; i += 7) {
    weeks.push(calendarDays.slice(i, i + 7));
  }

  const singleDayEventCounts = new Map<string, number>();

  weeks.forEach((week, weekIndex) => {
    week.forEach((day, dayIndex) => {
      const dayEvents = getEventsForDay(day) || [];
      const singleDayEvents = dayEvents
        .filter((event) => !isMultiDayEvent(event))
        .slice(0, 2);
      singleDayEventCounts.set(
        `${weekIndex}-${dayIndex}`,
        singleDayEvents.length,
      );
    });
  });

  const processedEvents = new Map<string, number>();

  return (
    <div className="flex-1 h-full p-4 overflow-hidden">
      <div className="relative grid h-full max-w-5xl mx-auto">
        <div
          ref={gridRef}
          className="grid h-full border rounded shadow-sm"
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(7, 1fr)',
            gridTemplateRows: 'auto repeat(6, minmax(75px, 1fr))',
            minHeight: '100%',
          }}
        >
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
            <div
              key={day}
              data-day-header
              className="p-1 text-sm font-medium text-center border-b border-r bg-muted/20"
            >
              {day}
            </div>
          ))}

          {weeks.map((week, weekIndex) => (
            <React.Fragment key={`week-${weekIndex}`}>
              {week.map((day, dayIndex) => {
                const dayEvents = getEventsForDay(day);
                const dayTasks = getTasksForDay(day);
                const isCurrentMonth = isSameMonth(day, currentMonth);

                return (
                  <div
                    key={`day-${weekIndex}-${dayIndex}`}
                    data-day-cell
                    data-week-index={weekIndex}
                    data-day-index={dayIndex}
                    className={`relative flex flex-col border-b border-r ${
                      !isCurrentMonth ? 'bg-muted/30 text-muted-foreground' : ''
                    } ${isSameDay(day, new Date()) ? 'bg-accent/20' : ''}`}
                    onClick={() => handleDateClick(day)}
                  >
                    <div className="sticky top-0 z-10 p-1 bg-inherit">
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

                    {/* Only show single-day events and tasks inside the day cell */}
                    <div className="flex-1 p-1 space-y-1 overflow-y-auto">
                      {(dayEvents || [])
                        .filter((event) => !isMultiDayEvent(event))
                        .slice(0, 2)
                        .map((event) => (
                          <div
                            key={event.id}
                            className={`rounded px-2 py-1 text-xs font-medium text-white ${event.color} cursor-pointer`}
                            onClick={(e) => {
                              e.stopPropagation();
                              if (handleEventClick) handleEventClick(event);
                              else handleDateClick(day);
                            }}
                          >
                            {format(event.start, 'h:mm a')} {event.title}
                          </div>
                        ))}

                      {dayTasks.slice(0, 2).map((task) => (
                        <div
                          key={task.id}
                          className={`rounded px-2 py-1 text-xs font-medium flex items-center gap-1 text-white ${
                            task.completed ? 'opacity-60' : ''
                          } ${task.color}`}
                        >
                          {task.completed ? (
                            <CheckCircle2 className="w-3 h-3" />
                          ) : (
                            <span className="w-3 h-3 border border-white rounded-full" />
                          )}
                          {task.title}
                        </div>
                      ))}

                      {(() => {
                        const multiDayEventsCount = (dayEvents || []).filter(
                          (event) => isMultiDayEvent(event),
                        ).length;
                        const singleDayEventsCount =
                          dayEvents.length - multiDayEventsCount;
                        const totalHidden =
                          (singleDayEventsCount > 2
                            ? singleDayEventsCount - 2
                            : 0) +
                          (dayTasks.length > 2 ? dayTasks.length - 2 : 0) +
                          multiDayEventsCount;

                        return totalHidden > 0 ? (
                          <div className="px-2 text-xs text-muted-foreground">
                            + {totalHidden} more
                          </div>
                        ) : null;
                      })()}
                    </div>
                  </div>
                );
              })}
            </React.Fragment>
          ))}
        </div>

        <div className="absolute inset-0 pointer-events-none">
          {cellDimensions.height > 0 &&
            weeks.map((week, weekIndex) => {
              const weekMultiDayEvents: {
                event: FrontEndEvent;
                position: number;
              }[] = [];

              week.forEach((day, dayIndex) => {
                const dayEvents = getEventsForDay(day);
                const multiDayEvents = (dayEvents || []).filter(
                  isMultiDayEvent,
                );

                multiDayEvents.forEach((event) => {
                  const { startPos } = getEventPositionInWeek(event, week);

                  if (startPos === dayIndex) {
                    const position = processedEvents.has(event.id)
                      ? processedEvents.get(event.id)!
                      : weekMultiDayEvents.length;

                    if (!processedEvents.has(event.id)) {
                      processedEvents.set(event.id, position);
                    }

                    weekMultiDayEvents.push({ event, position });
                  }
                });
              });

              return weekMultiDayEvents.map(({ event, position }) => {
                const { startPos, endPos } = getEventPositionInWeek(
                  event,
                  week,
                );
                const span = endPos - startPos + 1;

                if (position >= 3) return null;

                const dayHeaderOffset = cellDimensions.headerHeight;
                const weekOffset = weekIndex * cellDimensions.height;

                const dateHeaderOffset = 40;

                let maxSingleDayEvents = 0;
                for (let i = startPos; i <= endPos; i++) {
                  const cellKey = `${weekIndex}-${i}`;
                  const singleDayCount = singleDayEventCounts.get(cellKey) || 0;
                  maxSingleDayEvents = Math.max(
                    maxSingleDayEvents,
                    singleDayCount,
                  );
                }

                const singleEventHeight = 22;
                const eventMargin = 3;
                const borderWidth = 1;

                const singleDayEventsOffset =
                  maxSingleDayEvents * (singleEventHeight + eventMargin);

                const eventOffset =
                  position * (singleEventHeight + eventMargin);

                const topPosition =
                  weekOffset +
                  dayHeaderOffset +
                  dateHeaderOffset +
                  singleDayEventsOffset +
                  eventOffset;

                const cellWidth = cellDimensions.width;
                const leftPosition = startPos * cellWidth + borderWidth;

                const totalWidth =
                  span * cellWidth - eventMargin * 2 - borderWidth * 2;

                return (
                  <div
                    key={`multi-event-${event.id}-${weekIndex}`}
                    className={`absolute rounded px-1 py-0.5 text-xs font-medium text-white truncate pointer-events-auto cursor-pointer ${event.color}`}
                    style={{
                      top: `${topPosition}px`,
                      left: `${leftPosition + eventMargin}px`,
                      width: `${totalWidth}px`,
                      height: `${singleEventHeight}px`,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                      zIndex: 15,
                    }}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (handleEventClick) handleEventClick(event);
                      else handleDateClick(week[startPos]);
                    }}
                    title={`${event.title} (${format(event.start, 'MMM d, h:mm a')} - ${format(event.end, 'MMM d, h:mm a')})`}
                  >
                    {format(event.start, 'h:mm a')} {event.title}
                  </div>
                );
              });
            })}
        </div>
      </div>
    </div>
  );
}
