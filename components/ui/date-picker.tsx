'use client';

import * as React from 'react';
import { useState, useEffect } from 'react';
import { DayPicker } from 'react-day-picker';
// Import base styles for react-day-picker - this is critical!
import 'react-day-picker/dist/style.css';
import { cn } from '@/lib/utils';

export interface CalendarProps {
  value: {
    startDate: Date;
    endDate: Date;
  };
  setValue: (value: { startDate: Date; endDate: Date }) => void;
}

/**
 * Calendar component built with react-day-picker.
 *
 * This component wraps the Datepicker with custom styling using Tailwind CSS.
 */
export function CalendarDatePicker({ value, setValue }: CalendarProps) {
  const [selected, setSelected] = useState<Date | undefined>(value?.startDate);

  // Update internal state when value prop changes
  useEffect(() => {
    if (value?.startDate) {
      setSelected(value.startDate);
    }
  }, [value?.startDate]);

  // Handle date selection
  const handleSelect = (date: Date | undefined) => {
    setSelected(date);
    if (date) {
      setValue({
        startDate: date,
        endDate: value?.endDate || date,
      });
    }
  };

  return (
    <div className="date-picker-wrapper [&_*]:!border-transparent">
      <DayPicker
        showOutsideDays
        fixedWeeks
        mode="single"
        required={true}
        selected={selected}
        onSelect={handleSelect}
        defaultMonth={selected}
        className="border rounded-md bg-background p-3"
        classNames={{
          months:
            'flex flex-col sm:flex-row space-y-4 sm:space-x-4 sm:space-y-0',
          month: 'space-y-4',
          caption: 'flex justify-center pt-1 relative items-center',
          caption_label: 'text-sm font-medium',
          nav: 'space-x-1 flex items-center',
          nav_button: cn(
            'h-7 w-7 bg-transparent p-0 opacity-50 hover:opacity-100',
          ),
          nav_button_previous: 'absolute left-1',
          nav_button_next: 'absolute right-1',
          table: 'w-full border-collapse space-y-1',
          head_row: 'flex',
          head_cell:
            'text-muted-foreground rounded-md w-8 font-normal text-[0.8rem]',
          row: 'flex w-full mt-2',
          cell: cn(
            'relative p-0 text-center text-sm focus-within:relative focus-within:z-20 [&:has([aria-selected])]:bg-accent',
            'first:[&:has([aria-selected])]:rounded-l-md last:[&:has([aria-selected])]:rounded-r-md',
          ),
          day: cn(
            'h-8 w-8 p-0 font-normal aria-selected:opacity-100 hover:bg-accent hover:text-accent-foreground',
          ),
          day_selected:
            'bg-amber-500 text-white hover:bg-amber-500 hover:text-white focus:bg-amber-500 focus:text-white rounded-md !border-none',
          day_today: 'bg-transparent !border !border-amber-500 font-semibold',
          day_outside: 'text-muted-foreground opacity-50',
          day_disabled: 'text-muted-foreground opacity-50',
          day_range_middle:
            'aria-selected:bg-accent aria-selected:text-accent-foreground',
          day_hidden: 'invisible',
        }}
      />
    </div>
  );
}
