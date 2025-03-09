'use client';

import { useState } from 'react';
import { format } from 'date-fns';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

interface HeaderProps {
  currentMonth: Date;
  prevMonth: () => void;
  nextMonth: () => void;
  setSidebarOpen: (open: boolean) => void;
  setCurrentMonth: (month: Date) => void;
}

export function Header({
  currentMonth,
  prevMonth,
  nextMonth,
  setSidebarOpen,
  setCurrentMonth,
}: HeaderProps) {
  return (
    <header className="flex items-center justify-between border-b p-4 shrink-0">
      <div className="flex items-center gap-4">
        <button
          onClick={() => setSidebarOpen(true)}
          className="rounded-md p-2 text-muted-foreground hover:bg-accent hover:text-accent-foreground"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="lucide lucide-menu"
          >
            <line x1="4" x2="20" y1="12" y2="12" />
            <line x1="4" x2="20" y1="6" y2="6" />
            <line x1="4" x2="20" y1="18" y2="18" />
          </svg>
          <span className="sr-only">Open menu</span>
        </button>

        <h1 className="text-xl font-bold">
          {format(currentMonth, 'MMMM yyyy')}
        </h1>

        <div className="flex items-center gap-1">
          <Button variant="outline" size="icon" onClick={prevMonth}>
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="icon" onClick={nextMonth}>
            <ChevronRight className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            className="ml-2"
            onClick={() => setCurrentMonth(new Date())}
          >
            Today
          </Button>
        </div>
      </div>

      <Button asChild>
        <Link href="/create-event">
          <Plus className="mr-2 h-4 w-4" />
          Create
        </Link>
      </Button>

    </header>
  );
} 