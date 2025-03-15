'use client';

import * as React from 'react';
import Datepicker, { DateValueType } from 'react-tailwindcss-datepicker';

export interface CalendarProps {
  value: DateValueType;
  setValue: (newValue: DateValueType) => void;
  className?: string;
}

/**
 * Calendar component built with react-tailwindcss-datepicker.
 *
 * This component wraps the Datepicker with custom styling using Tailwind CSS.
 */
export function CalendarDatePicker({ value, setValue }: CalendarProps) {
  return (
    <>
      <Datepicker value={value} onChange={(newValue) => setValue(newValue)} />
    </>
  );
}
