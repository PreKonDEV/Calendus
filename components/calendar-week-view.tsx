'use client';

import type { FrontEndEvent, FrontEndTask } from '@/types/calendus-type';
import { startOfWeek, addDays, format, isToday } from 'date-fns';
import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import type { JSX } from 'react/jsx-runtime';

interface CalendarWeekViewProps {
  calendarDays: Date[];
  currentWeek: Date;
  getEventsForDay: (day: Date) => FrontEndEvent[];
  getTasksForDay: (day: Date) => FrontEndTask[];
  handleDateClick: (day: Date) => void;
  handleEventClick?: (event: FrontEndEvent) => void;
  handleTaskClick?: (task: FrontEndTask) => void;
}

export function CalendarWeekView({
  currentWeek,
  getEventsForDay,
  getTasksForDay,
  handleDateClick,
  handleEventClick,
  handleTaskClick,
}: CalendarWeekViewProps) {
  const WEEK_START_DAY = 0;
  const WEEK_LENGTH = 7;
  const HOURS_IN_DAY = 24;
  const MINUTES_IN_HOUR = 60;
  const PERCENT_FULL = 100;
  const UPDATE_INTERVAL_MS = 60000; // 1 minute in milliseconds
  const RIGHT_PADDING_PX = 20;
  const MIN_EVENT_HEIGHT_HOURS = 0.5;
  const HOUR_HEIGHT_PX = 60;
  const TIME_COLUMN_WIDTH = 70;
  const DAY_CIRCLE_SIZE = 7;
  const HEADER_HEIGHT_PX = 65;

  const weekStart = startOfWeek(currentWeek, { weekStartsOn: WEEK_START_DAY });
  const weekDays = Array.from({ length: WEEK_LENGTH }, (_, i) =>
    addDays(weekStart, i),
  );
  const hours = Array.from({ length: HOURS_IN_DAY }, (_, i) => i);

  const containerRef = useRef<HTMLDivElement>(null);
  const [currentTimeIndicatorTop, setCurrentTimeIndicatorTop] =
    useState<number>(0);

  useEffect(() => {
    const updateCurrentTime = () => {
      const now = new Date();

      if (containerRef.current) {
        const currentHour = now.getHours() + now.getMinutes() / MINUTES_IN_HOUR;
        const top = currentHour * HOUR_HEIGHT_PX;
        setCurrentTimeIndicatorTop(top);
      }
    };

    updateCurrentTime();
    const interval = setInterval(updateCurrentTime, UPDATE_INTERVAL_MS);

    return () => clearInterval(interval);
  }, []);

  const formatTime = (dateValue: string | Date): string => {
    try {
      const date =
        typeof dateValue === 'string' ? new Date(dateValue) : dateValue;
      if (isNaN(date.getTime())) return '--:--';

      const hours = date.getHours().toString().padStart(2, '0');
      const minutes = date.getMinutes().toString().padStart(2, '0');
      return `${hours}:${minutes}`;
    } catch (e) {
      return '--:--';
    }
  };

  const formatHour = (hour: number): string => {
    if (hour === 0) return '12 AM';
    if (hour === 12) return '12 PM';
    return hour < 12 ? `${hour} AM` : `${hour - 12} PM`;
  };

  const isSameDay = (date1: Date, date2: Date): boolean => {
    return (
      date1.getFullYear() === date2.getFullYear() &&
      date1.getMonth() === date2.getMonth() &&
      date1.getDate() === date2.getDate()
    );
  };

  const isBefore = (date1: Date, date2: Date): boolean => {
    return date1.getTime() < date2.getTime();
  };

  const isAfter = (date1: Date, date2: Date): boolean => {
    return date1.getTime() > date2.getTime();
  };

  const isMultiDayEvent = (event: FrontEndEvent): boolean => {
    const start = new Date(event.start);
    const end = new Date(event.end);

    start.setHours(0, 0, 0, 0);
    end.setHours(0, 0, 0, 0);

    return !isSameDay(start, end);
  };

  const renderEventsForDay = (day: Date, dayIndex: number): JSX.Element[] => {
    const eventElements: JSX.Element[] = [];

    interface EventData {
      event: FrontEndEvent;
      startHour: number;
      endHour: number;
      duration: number;
      isMultiDay: boolean;
    }

    const allDayEvents: EventData[] = [];

    // First collect all events for this day
    try {
      // Add single-day events
      const singleDayEvents = getEventsForDay(day).filter(
        (event) => !isMultiDayEvent(event),
      );

      singleDayEvents.forEach((event) => {
        try {
          const startDate = new Date(event.start);
          const endDate = new Date(event.end);

          if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
            return;
          }

          if (!isSameDay(startDate, day)) {
            return;
          }

          const startHour =
            startDate.getHours() + startDate.getMinutes() / MINUTES_IN_HOUR;
          const endHour =
            endDate.getHours() + endDate.getMinutes() / MINUTES_IN_HOUR;
          const duration = Math.max(
            endHour - startHour,
            MIN_EVENT_HEIGHT_HOURS,
          );

          allDayEvents.push({
            event,
            startHour,
            endHour,
            duration,
            isMultiDay: false,
          });
        } catch (error) {
          console.error('Error processing event:', error);
        }
      });

      // Add multi-day events
      const multiDayEvents = getEventsForDay(day).filter((event) =>
        isMultiDayEvent(event),
      );

      multiDayEvents.forEach((event) => {
        try {
          const startDate = new Date(event.start);
          const endDate = new Date(event.end);

          if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
            return;
          }

          let startHour = 0;
          let endHour = HOURS_IN_DAY;
          let duration = HOURS_IN_DAY;

          if (isSameDay(startDate, day)) {
            startHour =
              startDate.getHours() + startDate.getMinutes() / MINUTES_IN_HOUR;
            duration = HOURS_IN_DAY - startHour;
          } else if (isSameDay(endDate, day)) {
            endHour =
              endDate.getHours() + endDate.getMinutes() / MINUTES_IN_HOUR;
            duration = endHour;
          }

          allDayEvents.push({
            event,
            startHour,
            endHour,
            duration,
            isMultiDay: true,
          });
        } catch (error) {
          console.error('Error processing multi-day event:', error);
        }
      });

      // Sort and group events
      const sortedEvents = [...allDayEvents].sort(
        (a, b) => a.startHour - b.startHour,
      );
      const groups: EventData[][] = [];

      // Group events that don't overlap
      for (const eventData of sortedEvents) {
        let added = false;

        for (const group of groups) {
          const lastEvent = group[group.length - 1];
          if (eventData.startHour >= lastEvent.endHour) {
            group.push(eventData);
            added = true;
            break;
          }
        }

        if (!added) {
          groups.push([eventData]);
        }
      }

      // Render each event group
      groups.forEach((group) => {
        group.forEach((eventData, index) => {
          try {
            if (!containerRef.current) return;

            const event = eventData.event;
            const { startHour, endHour, duration, isMultiDay } = eventData;
            const color = event.color || 'bg-blue-500';
            const zIndex = 30 - index;

            if (isMultiDay) {
              const startDate = new Date(event.start);
              const endDate = new Date(event.end);
              let displayText = event.title;
              let top: number, height: number;

              if (isSameDay(startDate, day)) {
                top = startHour * HOUR_HEIGHT_PX;
                height = duration * HOUR_HEIGHT_PX;
                displayText = `${formatTime(startDate)} - ${event.title}`;
              } else if (isSameDay(endDate, day)) {
                top = 0;
                height = endHour * HOUR_HEIGHT_PX;
                displayText = `${event.title} - ${formatTime(endDate)}`;
              } else {
                top = 0;
                height = HOUR_HEIGHT_PX * HOURS_IN_DAY;
                displayText = event.title;
              }

              eventElements.push(
                <div
                  key={event.id}
                  className={cn(
                    'absolute p-1 rounded-md overflow-hidden border border-white/20 cursor-pointer',
                    color,
                  )}
                  style={{
                    top: `${top}px`,
                    height: `${height}px`,
                    left: 0,
                    width: `calc(100% - ${RIGHT_PADDING_PX}px)`,
                    zIndex: zIndex,
                  }}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (handleEventClick) handleEventClick(event);
                  }}
                >
                  <div className="text-xs text-white truncate">
                    {displayText}
                  </div>
                </div>,
              );
            } else {
              // Single-day event
              const top = startHour * HOUR_HEIGHT_PX;
              const height = duration * HOUR_HEIGHT_PX;

              eventElements.push(
                <div
                  key={event.id}
                  className={cn(
                    'absolute p-1 rounded-md overflow-hidden border border-white/20 cursor-pointer',
                    color,
                  )}
                  style={{
                    top: `${top}px`,
                    height: `${height}px`,
                    left: 0,
                    width: `calc(100% - ${RIGHT_PADDING_PX}px)`,
                    zIndex: zIndex,
                  }}
                  onClick={(e) => {
                    e.stopPropagation();
                    if (handleEventClick) handleEventClick(event);
                  }}
                >
                  <div className="text-xs text-white truncate">
                    {formatTime(event.start)} - {event.title}
                  </div>
                </div>,
              );
            }
          } catch (error) {
            console.error('Error rendering event:', error);
          }
        });
      });
    } catch (error) {
      console.error('Error rendering events for day:', error);
    }

    return eventElements;
  };

  return (
    <div className="flex-1 h-[calc(100vh-145px)] overflow-scroll mt-4">
      <div className="relative h-full mx-auto shadow-sm max-w-7xl bg-card">
        {/* Header with days of the week */}
        <div className="sticky top-0 z-30 flex border border-b bg-card">
          <div
            className={`w-${TIME_COLUMN_WIDTH} border-r min-w-${TIME_COLUMN_WIDTH}`}
          />
          {weekDays.map((day, index) => {
            let dayName = '';
            let dayNumber = '';

            try {
              dayName = format(day, 'EEE');
              dayNumber = format(day, 'd');
            } catch (e) {
              dayName = '---';
              dayNumber = '--';
            }

            let isCurrentDay = false;
            try {
              isCurrentDay = isToday(day);
            } catch (e) {
              isCurrentDay = false;
            }

            return (
              <div
                key={index}
                className={cn(
                  'flex-1 p-2 text-center border-r cursor-pointer hover:bg-accent/10 transition-colors',
                  isCurrentDay && 'bg-accent/20',
                )}
                onClick={() => handleDateClick(day)}
              >
                <div className="text-sm font-medium">{dayName}</div>
                <div
                  className={cn(
                    `inline-flex items-center justify-center w-${DAY_CIRCLE_SIZE} h-${DAY_CIRCLE_SIZE} text-sm rounded-full`,
                    isCurrentDay && 'bg-primary text-primary-foreground',
                  )}
                >
                  {dayNumber}
                </div>
              </div>
            );
          })}
        </div>

        {/* Main grid with hours and events */}
        <div
          className={`relative flex h-[calc(100%-${HEADER_HEIGHT_PX}px)] overflow-y-auto border`}
        >
          {/* Time labels column */}
          <div
            className={`sticky left-0 z-20 bg-card border-r border-border`}
            style={{
              width: `${TIME_COLUMN_WIDTH}px`,
              minWidth: `${TIME_COLUMN_WIDTH}px`,
            }}
          >
            {hours.map((hour) => (
              <div
                key={hour}
                className="flex items-center justify-end border-b"
                style={{ height: `${HOUR_HEIGHT_PX}px` }}
              >
                <div className="px-3 text-xs font-medium text-muted-foreground">
                  {formatHour(hour)}
                </div>
              </div>
            ))}
          </div>

          {/* Days columns with events */}
          <div ref={containerRef} className="relative flex flex-1 min-w-0">
            {weekDays.map((day, dayIndex) => {
              let isCurrentDay = false;
              try {
                isCurrentDay = isToday(day);
              } catch (e) {
                isCurrentDay = false;
              }

              return (
                <div
                  key={dayIndex}
                  className={cn(
                    'relative flex-1 min-w-0 border-r',
                    isCurrentDay && 'bg-accent/10',
                  )}
                >
                  {/* Hour grid lines */}
                  {hours.map((hour) => (
                    <div
                      key={hour}
                      className="border-b border-muted-foreground/20"
                      style={{ height: `${HOUR_HEIGHT_PX}px` }}
                    />
                  ))}

                  {/* Current time indicator */}
                  {isCurrentDay && (
                    <div
                      className="absolute left-0 right-0 z-40 flex items-center pointer-events-none"
                      style={{ top: `${currentTimeIndicatorTop}px` }}
                    >
                      <div className="w-2 h-2 rounded-full bg-primary ml-[-4px]" />
                      <div className="flex-1 h-[2px] bg-primary" />
                    </div>
                  )}

                  {/* Tasks for this day */}
                  <div className="absolute top-0 right-0 z-10 p-1 space-y-1 max-w-[90%]">
                    {(() => {
                      try {
                        return getTasksForDay(day).map((task) => (
                          <div
                            key={task.id}
                            className={cn(
                              'rounded px-1.5 py-0.5 text-xs font-medium text-white truncate cursor-pointer',
                              task.color,
                              task.completed && 'opacity-50',
                            )}
                            onClick={(e) => {
                              e.stopPropagation();
                              if (handleTaskClick) handleTaskClick(task);
                            }}
                          >
                            {task.title}
                          </div>
                        ));
                      } catch (error) {
                        console.error('Error rendering tasks:', error);
                        return null;
                      }
                    })()}
                  </div>

                  {/* Events for this day */}
                  {renderEventsForDay(day, dayIndex)}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
