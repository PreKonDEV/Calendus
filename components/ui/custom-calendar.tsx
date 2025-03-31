'use client';

import * as React from 'react';
import { useState, useEffect } from 'react';
import {
  format,
  addMonths,
  subMonths,
  getMonth,
  getYear,
  getDaysInMonth,
  startOfMonth,
  getDay,
} from 'date-fns';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

export interface CustomCalendarProps {
  mode?: 'single';
  selected?: Date;
  onSelect?: (date: Date | undefined) => void;
  initialFocus?: boolean;
  className?: string;
}

export function CustomCalendar({
  mode = 'single',
  selected,
  onSelect,
  initialFocus,
  className,
}: CustomCalendarProps) {
  const [currentMonth, setCurrentMonth] = useState<Date>(
    selected || new Date(),
  );

  useEffect(() => {
    if (selected) {
      setCurrentMonth(selected);
    }
  }, [selected]);

  const goToPreviousMonth = () => {
    setCurrentMonth(subMonths(currentMonth, 1));
  };

  const goToNextMonth = () => {
    setCurrentMonth(addMonths(currentMonth, 1));
  };

  const handleDateSelect = (date: Date) => {
    if (onSelect) {
      onSelect(date);
    }
  };

  // Generate calendar grid
  const renderCalendarDays = () => {
    const month = getMonth(currentMonth);
    const year = getYear(currentMonth);
    const firstDayOfMonth = startOfMonth(currentMonth);
    const startingDayOfWeek = getDay(firstDayOfMonth); // 0 = Sunday, 1 = Monday, etc.
    const daysInMonth = getDaysInMonth(currentMonth);

    const days = [];
    const dayNames = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

    // Add day names header
    days.push(
      <div key="header" className="grid grid-cols-7 mb-2">
        {dayNames.map((name) => (
          <div
            key={name}
            className="text-center text-xs font-medium text-muted-foreground"
          >
            {name}
          </div>
        ))}
      </div>,
    );

    // Create a grid with empty cells for days before the start of the month
    const calendarGrid = [];
    let dayCounter = 1;

    // Create weeks
    for (let week = 0; week < 6; week++) {
      const weekDays = [];

      // Create days in a week
      for (let weekday = 0; weekday < 7; weekday++) {
        if (
          (week === 0 && weekday < startingDayOfWeek) ||
          dayCounter > daysInMonth
        ) {
          // Empty cell
          weekDays.push(
            <div key={`empty-${week}-${weekday}`} className="h-9 w-9"></div>,
          );
        } else {
          // Valid day
          const date = new Date(year, month, dayCounter);
          const isSelected =
            selected &&
            format(selected, 'yyyy-MM-dd') === format(date, 'yyyy-MM-dd');
          const isToday =
            format(new Date(), 'yyyy-MM-dd') === format(date, 'yyyy-MM-dd');

          weekDays.push(
            <Button
              key={`day-${dayCounter}`}
              variant={isSelected ? 'default' : isToday ? 'outline' : 'ghost'}
              className={cn(
                'h-9 w-9 p-0 font-normal',
                isSelected &&
                  'bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground',
                isToday && !isSelected && 'border border-primary',
              )}
              onClick={() => handleDateSelect(date)}
            >
              {dayCounter}
            </Button>,
          );

          dayCounter++;
        }
      }

      // Add week row to grid
      calendarGrid.push(
        <div key={`week-${week}`} className="grid grid-cols-7 gap-1">
          {weekDays}
        </div>,
      );

      // Stop if we've used all days
      if (dayCounter > daysInMonth) {
        break;
      }
    }

    return (
      <div className="space-y-1">
        {days}
        {calendarGrid}
      </div>
    );
  };

  return (
    <div className={cn('p-3', className)}>
      <div className="flex justify-center pt-1 relative items-center mb-4">
        <Button
          variant="outline"
          size="icon"
          className="absolute left-1 h-7 w-7 bg-transparent p-0 opacity-50 hover:opacity-100"
          onClick={goToPreviousMonth}
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <div className="text-sm font-medium">
          {format(currentMonth, 'MMMM yyyy')}
        </div>
        <Button
          variant="outline"
          size="icon"
          className="absolute right-1 h-7 w-7 bg-transparent p-0 opacity-50 hover:opacity-100"
          onClick={goToNextMonth}
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
      {renderCalendarDays()}
    </div>
  );
}

CustomCalendar.displayName = 'CustomCalendar';
