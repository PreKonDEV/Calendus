'use client';

import { useState, useEffect } from 'react';
import { useUser } from '@clerk/nextjs';
import {
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  isSameMonth,
  isSameDay,
  parseISO,
} from 'date-fns';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { Sidebar } from '@/components/sidebar';
import { Button } from '@/components/ui/button';
import { DayDetailDialog } from '@/components/day-detail-dialog';

// Sample events data
const events = [
  {
    id: 1,
    title: 'Team Meeting',
    start: '2025-03-07T10:00',
    end: '2025-03-07T11:30',
    color: 'bg-blue-500',
  },
  {
    id: 2,
    title: 'Lunch with Sarah',
    start: '2025-03-07T12:30',
    end: '2025-03-07T13:30',
    color: 'bg-green-500',
  },
  {
    id: 3,
    title: 'Project Review',
    start: '2025-03-07T15:00',
    end: '2025-03-07T16:00',
    color: 'bg-purple-500',
  },
  {
    id: 4,
    title: 'Doctor Appointment',
    start: '2025-03-10T09:00',
    end: '2025-03-10T10:00',
    color: 'bg-yellow-500',
  },
  {
    id: 5,
    title: 'Client Call',
    start: '2025-03-12T14:00',
    end: '2025-03-12T15:00',
    color: 'bg-red-500',
  },
  {
    id: 6,
    title: 'Team Building',
    start: '2025-03-15T13:00',
    end: '2025-03-15T17:00',
    color: 'bg-indigo-500',
  },
];

export default function CalendarPage() {
  const { user } = useUser();
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(new Date());
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [dayDetailOpen, setDayDetailOpen] = useState(false);
  


  useEffect(() => {
    if (!user) {
      return;
    }
    // Fetch user information from the API
    fetch(`/api/user`, {
      method: 'GET',
    })
    .then((res) => console.log(res));
    /*
      .then((data) => {
        if (data.error) {
          console.error('Error fetching user:', data.error);
        } else {
          console.log('User data:', data);
        }
      })
      .catch((error) => {
        console.error('Error fetching user:', error);
      })*/
  }, [user]);
  console.log(user);
  const prevMonth = () => {
    setCurrentMonth(
      (prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1),
    );
  };

  const nextMonth = () => {
    setCurrentMonth(
      (prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1),
    );
  };

  const handleDateClick = (day: Date) => {
    setSelectedDate(day);
    setDayDetailOpen(true);
  };

  // Get days for the current month view
  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(monthStart);
  const calendarStart = startOfWeek(monthStart);
  const calendarEnd = endOfWeek(monthEnd);

  const calendarDays = eachDayOfInterval({
    start: calendarStart,
    end: calendarEnd,
  });

  // Get events for a specific day
  const getEventsForDay = (day: Date) => {
    return events.filter((event) => {
      const eventDate = parseISO(event.start);
      return isSameDay(eventDate, day);
    });
  };

  return (
    <div className="flex h-screen bg-background">
      <Sidebar open={sidebarOpen} setOpen={setSidebarOpen} />

      <main className="flex-1 overflow-hidden flex flex-col h-full">
        <div className="flex flex-col h-full">
          {/* Calendar Header */}
          <header className="flex items-center justify-between border-b p-4 shrink-0">
            <div className="flex items-center gap-4">
              <button
                onClick={() => setSidebarOpen(true)}
                className="rounded-md p-2 text-muted-foreground hover:bg-accent hover:text-accent-foreground md:hidden"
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

            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Create
            </Button>
          </header>

          {/* Calendar Grid */}
          <div className="flex-1 overflow-auto">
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
                      {dayEvents.slice(0, 3).map((event) => (
                        <div
                          key={event.id}
                          className={`rounded px-2 py-1 text-xs font-medium text-white ${event.color}`}
                        >
                          {format(parseISO(event.start), 'h:mm a')}{' '}
                          {event.title}
                        </div>
                      ))}

                      {dayEvents.length > 3 && (
                        <div className="px-2 text-xs text-muted-foreground">
                          + {dayEvents.length - 3} more
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </main>

      {/* Day Detail Dialog */}
      {selectedDate && (
        <DayDetailDialog
          date={selectedDate}
          events={getEventsForDay(selectedDate)}
          open={dayDetailOpen}
          onOpenChange={setDayDetailOpen}
        />
      )}
    </div>
  );
}
