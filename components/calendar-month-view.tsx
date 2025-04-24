'use client';

import React, { useRef, useEffect, useState } from 'react';
import {
  format,
  isSameMonth,
  isSameDay,
  startOfDay,
  isBefore,
  isAfter,
  addDays,
  differenceInDays,
} from 'date-fns';
import { FrontEndEvent, FrontEndTask } from '@/types/calendus-type';
import { CheckCircle2 } from 'lucide-react';
import { DndProvider, useDrag, useDrop } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';

const ItemTypes = {
  EVENT: 'event',
};

interface DragItem {
  type: string;
  event: FrontEndEvent;
  sourceDate: Date;
}

interface CalendarMonthGridProps {
  calendarDays: Date[];
  currentMonth: Date;
  getEventsForDay: (day: Date) => FrontEndEvent[];
  getTasksForDay: (day: Date) => FrontEndTask[];
  handleDateClick: (day: Date) => void;
  handleEventClick?: (event: FrontEndEvent) => void;
  handleEventMove?: (event: FrontEndEvent, targetDate: Date) => void;
}

// Composant pour les événements déplaçables
const DraggableEvent = ({
  event,
  day,
  handleEventClick,
}: {
  event: FrontEndEvent;
  day: Date;
  handleEventClick?: (event: FrontEndEvent) => void;
}) => {
  const [{ isDragging }, drag] = useDrag(() => ({
    type: ItemTypes.EVENT,
    item: { type: ItemTypes.EVENT, event, sourceDate: day },
    collect: (monitor) => ({
      isDragging: !!monitor.isDragging(),
    }),
    canDrag: !event.generated,
  }));

  return (
    <div
      ref={(node) => {
        drag(node);
      }}
      key={event.id}
      className={`rounded px-2 py-1 text-xs font-medium text-white ${event.color} cursor-pointer ${
        isDragging ? 'opacity-40' : ''
      }`}
      style={{ opacity: isDragging ? 0.4 : 1 }}
      onClick={(e) => {
        e.stopPropagation();
        if (handleEventClick) handleEventClick(event);
      }}
    >
      {format(event.start, 'h:mm a')} {event.title}
    </div>
  );
};

// Composant pour les cellules du calendrier qui peuvent recevoir des événements
interface DroppableCellProps {
  day: Date;
  children: React.ReactNode;
  handleDateClick: (day: Date) => void;
  handleEventMove?: (event: FrontEndEvent, targetDate: Date) => void;
  isCurrentMonth: boolean;
  isToday: boolean;
  getEventsForDay: (day: Date) => FrontEndEvent[];
}

const DroppableCell: React.FC<DroppableCellProps> = ({
  day,
  children,
  handleDateClick,
  handleEventMove,
  isCurrentMonth,
  isToday,
  getEventsForDay,
}) => {
  // Fonction pour vérifier si deux événements sont en conflit (même heure)
  const checkEventConflict = (
    event1: FrontEndEvent,
    event2: FrontEndEvent,
  ): boolean => {
    const start1 = new Date(event1.start);
    const end1 = new Date(event1.end);
    const start2 = new Date(event2.start);
    const end2 = new Date(event2.end);

    // Vérifier si les événements se chevauchent
    return (
      (start1 <= start2 && end1 > start2) ||
      (start1 < end2 && end1 >= end2) ||
      (start2 <= start1 && end2 > start1) ||
      (start2 < end1 && end2 >= end1)
    );
  };

  const [{ isOver, canDrop }, drop] = useDrop(
    () => ({
      accept: ItemTypes.EVENT,
      canDrop: (item: DragItem, monitor) => {
        // Ne pas autoriser le dépôt sur le même jour
        if (isSameDay(item.sourceDate, day)) {
          return false;
        }

        // Récupérer tous les événements à la date cible
        const dayEvents = getEventsForDay ? getEventsForDay(day) : [];

        const daysDifference = differenceInDays(day, item.sourceDate);

        // Créer un nouvel événement avec les dates mises à jour
        const potentialNewEvent = {
          ...item.event,
          start: addDays(new Date(item.event.start), daysDifference),
          end: addDays(new Date(item.event.end), daysDifference),
        };

        // Vérifier s'il y a des conflits avec les événements existants
        for (const existingEvent of dayEvents) {
          if (existingEvent.id === item.event.id) {
            continue;
          }

          // Vérifier s'il y a un conflit d'heure avec cet événement
          if (checkEventConflict(potentialNewEvent, existingEvent)) {
            console.log(
              "Conflit détecté avec l'événement:",
              existingEvent.title,
            );
            return false;
          }
        }

        return true;
      },
      drop: (item: DragItem) => {
        // Calculer le nombre de jours entre source et cible
        const daysDifference = differenceInDays(day, item.sourceDate);

        // Créer un nouvel événement avec les dates mises à jour
        const newEvent = {
          ...item.event,
          start: addDays(new Date(item.event.start), daysDifference),
          end: addDays(new Date(item.event.end), daysDifference),
        };

        if (handleEventMove) handleEventMove(newEvent, day);
      },
      collect: (monitor) => ({
        isOver: !!monitor.isOver(),
        canDrop: !!monitor.canDrop(),
      }),
    }),
    [day, handleEventMove],
  );

  return (
    <div
      ref={(node) => {
        // @ts-ignore - react-dnd ref issue
        drop(node);
      }}
      data-day-cell
      data-week-index
      data-day-index
      className={`relative flex flex-col border-b border-r 
        ${!isCurrentMonth ? 'bg-muted/30 text-muted-foreground' : ''} 
        ${isToday ? 'bg-accent/20' : ''} 
        ${isOver && !canDrop ? 'bg-red-100/30 dark:bg-red-900/20' : ''}
        ${isOver && canDrop ? 'bg-blue-100/30 dark:bg-blue-900/20' : ''}`}
      onClick={() => handleDateClick(day)}
    >
      {children}
    </div>
  );
};

export function CalendarMonthGrid({
  calendarDays,
  currentMonth,
  getEventsForDay,
  getTasksForDay,
  handleDateClick,
  handleEventClick,
  handleEventMove,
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
    <DndProvider backend={HTML5Backend}>
      <div className="flex-1 h-full p-4 overflow-hidden">
        <div className="relative grid h-full mx-auto">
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
                  const isToday = isSameDay(day, new Date());

                  return (
                    <DroppableCell
                      key={`day-${weekIndex}-${dayIndex}`}
                      day={day}
                      handleDateClick={handleDateClick}
                      handleEventMove={handleEventMove}
                      isCurrentMonth={isCurrentMonth}
                      isToday={isToday}
                      getEventsForDay={getEventsForDay}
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
                            <DraggableEvent
                              key={event.id}
                              event={event}
                              day={day}
                              handleEventClick={handleEventClick}
                            />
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
                    </DroppableCell>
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
                    const singleDayCount =
                      singleDayEventCounts.get(cellKey) || 0;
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
    </DndProvider>
  );
}
