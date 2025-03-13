'use client';

import ClipLoader from 'react-spinners/ClipLoader';
import { useEffect, useState } from 'react';
import {
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
} from 'date-fns';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Sidebar } from '@/components/sidebar';
import { Button } from '@/components/ui/button';
import { DayDetailDialog } from '@/components/day-detail-dialog';
import { FrontEndEvent, PrismaUser, PrismaCalendar } from '@/types/calendar-type';
import { useUser } from '@clerk/nextjs';
import { CalendarMonthGrid } from '@/components/calendar-month-view';
import { CalendarWeekView } from '@/components/calendar-week-view';
import { CalendarDayView } from '@/components/calendar-day-view';
import { EventForm } from '@/components/event-form';
// Sample events data
// const events: FrontEndEvent[] = [
//   {
//     id: 1,
//     title: 'Team Meeting',
//     start: new Date('2025-03-07T10:30'),
//     end: new Date('2025-03-07T11:30'),
//     color: 'bg-blue-500',
//     description: 'Discuss project progress and next steps',
//   },
//   {
//     id: 2,
//     title: 'Lunch with Sarah',
//     start: new Date('2025-03-07T12:30'),
//     end: new Date('2025-03-07T13:30'),
//     color: 'bg-green-500',
//     description: '', // can be empty string ""
//   },
//   {
//     id: 3,
//     title: 'Project Review',
//     start: new Date('2025-03-07T15:00'),
//     end: new Date('2025-03-07T16:00'),
//     color: 'bg-purple-500',
//     description: 'Discuss project progress and next steps',
//   },
//   {
//     id: 4,
//     title: 'Doctor Appointment',
//     start: new Date('2025-03-10T09:00'),
//     end: new Date('2025-03-10T10:00'),
//     color: 'bg-yellow-500',
//     description: 'Annual checkup',
//   },
//   {
//     id: 5,
//     title: 'Client Call',
//     start: new Date('2025-03-12T14:00'),
//     end: new Date('2025-03-12T15:00'),
//     color: 'bg-red-500',
//     description: '',
//   },
//   {
//     id: 6,
//     title: 'Team Building',
//     start: new Date('2025-03-15T13:00'),
//     end: new Date('2025-03-15T17:00'),
//     color: 'bg-indigo-500',
//     description: 'Team building activities',
//   },
//   {
//     id: 7,
//     title: 'Dinner with Family',
//     start: new Date('2025-04-20T18:00'),
//     end: new Date('2025-04-20T19:00'),
//     color: 'bg-yellow-500',
//     description: '',
//   },
//   {
//     id: 8,
//     title: 'Gym',
//     start: new Date('2025-04-25T08:00'),
//     end: new Date('2025-04-25T09:00'),
//     color: 'bg-green-500',
//     description: '',
//   },
//   {
//     id: 9,
//     title: 'Movie Night',
//     start: new Date('2025-04-30T20:00'),
//     end: new Date('2025-04-30T22:00'),
//     color: 'bg-blue-500',
//     description: '',
//   },
// ];

export default function CalendarPage() {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [currentWeek, setCurrentWeek] = useState(new Date());
  const [currentDay, setCurrentDay] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(new Date());
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [dayDetailOpen, setDayDetailOpen] = useState(false);
  const [eventFormOpen, setEventFormOpen] = useState(false);
  const { user, isLoaded } = useUser();
  const [loading, setLoading] = useState(true);
  const [currentView, setCurrentView] = useState<
    'month' | 'week' | 'day' | 'tasks'
  >('month');
  const [currentCalendarId, setCurrentCalendarId] = useState<string>('');
  const [calendars, setCalendars] = useState<PrismaCalendar[]>([]);
  const [events, setEvents] = useState<FrontEndEvent[]>([]);
  const [prismaUser, setPrismaUser] = useState<PrismaUser>();
  useEffect(() => {
    if (prismaUser) {
      console.log('Prisma User:', prismaUser);
    }
  }, [prismaUser]);
  const getPrismaUser = () => {
      const response = fetch('/api/user').then((response) => {
        if (response.ok) {
          response.json().then((data) => {
            setPrismaUser(data);
            return data.user;
          });
        } else {
          console.error('Failed to fetch user:', response.statusText);
          return null;
        }
      }
      );
      return response;
    };


  const fetchCalendars = async () => {
    const response = await fetch('/api/calendar')
    if (response.ok) {
      const data = await response.json();
      console.log('Fetched calendars:', data);
      setCalendars(data.calendars);
    } else {
      console.error('Failed to fetch calendars:', response.statusText);
    }
  }

  const getCalendarEventsBetweenDates = async (calendarId: string, startDate: Date, endDate: Date) => {
    if (!startDate || !endDate || !calendarId) {
      return [];
    }
      const response = await fetch(
        `/api/calendar/${calendarId}/${startDate.toISOString().split('T')[0]}/${endDate.toISOString().split('T')[0]}`, {
          method: 'GET',
        });
    if (response.ok) {
      const data = await response.json();
      console.log('GetCalendarEventsBetweenDates Result :', data);
      return data.events;
    }
  };


  const fetchEvents = (calendarId:string) => {
    let startDate, endDate;
    if (currentView === 'month') {
    startDate = startOfMonth(currentMonth);
    endDate = endOfMonth(currentMonth);
    } else if (currentView === 'week') {
    startDate = startOfWeek(currentWeek);
    endDate = endOfWeek(currentWeek);
    } else if (currentView === 'day') {
    startDate = currentDay;
    endDate = currentDay;
    }


    getCalendarEventsBetweenDates(calendarId, startDate!, endDate!).then((response) => {
      const transformedEvents = response.map((event: FrontEndEvent) => ({
        id: event.id,
        title: event.title,
        start: new Date(event.start),
        end: new Date(event.end),
        color: event.color,
        description: event.description,
      }));
      setEvents(transformedEvents);
      return transformedEvents;
    });
    return [];
  };


  // useEffect(() =>{
  //   if (isLoaded) {
  //     if (user) {
  //       getPrismaUser().then((data) => {
  //         setPrismaUser(data);
  //         if (prismaUser){
  //           console.log('User is signed in:', prismaUser.firstName);
  //           fetchCalendars().then((data) => { setCalendars(data); });
  //           if (calendars.length > 0) {
  //             setCurrentCalendarId(calendars[0].id);
  //           }
  //           if (currentCalendarId){
  //             fetchEvents(currentCalendarId);
  //           }
  //         }
  //       });
  //       } else {
  //         console.log('User is not signed in');
  //       }
  //       setLoading(false);
  //     }
  // }, [isLoaded, user, fetchCalendars, getPrismaUser, prismaUser, calendars]);

  useEffect(() => {
    if (!isLoaded) return; 
  
    async function loadData() {
      setLoading(true);
      const userResponse = await getPrismaUser(); 
      if (userResponse) {
        setPrismaUser(userResponse);
      }
  
      const response = await fetch('/api/calendar');
      if (response.ok) {
        const data = await response.json();
        setCalendars(data.calendars);
        if (data.calendars?.length > 0) {
          setCurrentCalendarId(data.calendars[0].id);
        }
      }
      setLoading(false);
    }
  
    loadData();
  }, [isLoaded]);
  

  useEffect(() => {
    if (!currentCalendarId) return;
    fetchEvents(currentCalendarId);
  }
  , [currentCalendarId, currentView, currentMonth, currentWeek, currentDay]);

  useEffect(() => {
    console.log('Events:', events);
  }
  , [events]);

  // month selection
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

  // week selection
  const prevWeek = () => {
    setCurrentWeek(
      (prev) =>
        new Date(prev.getFullYear(), prev.getMonth(), prev.getDate() - 7),
    );
  };

  const nextWeek = () => {
    setCurrentWeek(
      (prev) =>
        new Date(prev.getFullYear(), prev.getMonth(), prev.getDate() + 7),
    );
  };

  // day selection
  const prevDay = () => {
    setCurrentDay(
      (prev) =>
        new Date(prev.getFullYear(), prev.getMonth(), prev.getDate() - 1),
    );
  };

  const nextDay = () => {
    setCurrentDay(
      (prev) =>
        new Date(prev.getFullYear(), prev.getMonth(), prev.getDate() + 1),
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
  const getEventsForDay = (day: Date): FrontEndEvent[] => {
    if (events) {
      const e = events.filter(
        (event) =>
          (event.start.toDateString() === day.toDateString()),
      );
      return e;
    } else {
      return [];
    }
  };
  const handleEventFormSubmit = async (event: FrontEndEvent) => {
    const response = await fetch('/api/event', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(event),
    });
    if (response.ok && currentCalendarId) {
      fetchEvents(currentCalendarId);
    }
    setEventFormOpen(false);
  };
  

  useEffect(() => {
    // Don't add event listeners if keyboard navigation is disabled
    // or if the day detail dialog is open
    // Add condition for any other overlay that should disable keyboard navigation
    if (dayDetailOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }

      if (currentView === 'month') {
        if (e.key === 'ArrowLeft') {
          prevMonth();
        } else if (e.key === 'ArrowRight') {
          nextMonth();
        }
      } else if (currentView === 'week') {
        if (e.key === 'ArrowLeft') {
          prevWeek();
        } else if (e.key === 'ArrowRight') {
          nextWeek();
        }
      } else if (currentView === 'day') {
        if (e.key === 'ArrowLeft') {
          prevDay();
        } else if (e.key === 'ArrowRight') {
          nextDay();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    // Clean up
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [currentView, dayDetailOpen]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-background">
        <ClipLoader color="#4A90E2" loading={loading} size={150} />
        <p className="mt-4 text-lg text-muted-foreground">
          Loading, please wait...
        </p>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-background">
      <Sidebar
        open={sidebarOpen}
        currentView={currentView}
        calendars={calendars}
        onCalendarChange={setCurrentCalendarId}
        onViewChange={setCurrentView}
        setOpen={setSidebarOpen}
      />

      <main className="flex-1 overflow-hidden flex flex-col h-full">
        <div className="flex flex-col h-full">
          {/* Calendar Header */}
          <header className="flex w-full items-center justify-between border-b p-4 shrink-0">
            <div className="flex items-center gap-4 w-full">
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
              {currentView === 'month' && (
                <div className="flex w-full items-center justify-between">
                  <h1 className="text-xl font-bold">
                    {format(currentMonth, 'MMMM yyyy')}
                  </h1>
                  <div className="flex items-center gap-1 mr-4">
                    <Button variant="default" size="icon" onClick={prevMonth}>
                      <ChevronLeft className="h-4 w-4" />
                    </Button>
                    <Button variant="default" size="icon" onClick={nextMonth}>
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="default"
                      className="ml-2"
                      onClick={() => setCurrentMonth(new Date())}
                    >
                      Today
                    </Button>
                  </div>
                </div>
              )}
              {currentView === 'week' && (
                <div className="flex w-full items-center justify-between">
                  <h1 className="text-xl font-bold">
                    {`${format(startOfWeek(currentWeek), 'MMM dd')} - ${format(endOfWeek(currentWeek), 'MMM dd, yyyy')}`}
                  </h1>
                  <div className="flex items-center gap-1 mr-4">
                    <Button variant="default" size="icon" onClick={prevWeek}>
                      <ChevronLeft className="h-4 w-4" />
                    </Button>
                    <Button variant="default" size="icon" onClick={nextWeek}>
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="default"
                      className="ml-2"
                      onClick={() => setCurrentWeek(new Date())}
                    >
                      Today
                    </Button>
                  </div>
                </div>
              )}
              {currentView === 'day' && (
                <div className="flex w-full items-center justify-between">
                  <h1 className="text-xl font-bold">
                    {`${format(currentDay, 'MMM dd, yyyy')} - ${format(currentDay, 'EEEE')}`}
                  </h1>
                  <div className="flex items-center gap-1 mr-4">
                    <Button variant="default" size="icon" onClick={prevDay}>
                      <ChevronLeft className="h-4 w-4" />
                    </Button>
                    <Button variant="default" size="icon" onClick={nextDay}>
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="default"
                      className="ml-2"
                      onClick={() => setCurrentDay(new Date())}
                    >
                      Today
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </header>
          {/* Wrap calendar view in flex-1 container */}
          <div className="flex-1 overflow-hidden">
            {currentView === 'month' && (
              <CalendarMonthGrid
                calendarDays={calendarDays}
                currentMonth={currentMonth}
                getEventsForDay={getEventsForDay}
                handleDateClick={handleDateClick}
              />
            )}
            {currentView === 'week' && (
              <CalendarWeekView
                calendarDays={calendarDays}
                currentWeek={currentWeek}
                getEventsForDay={getEventsForDay}
                handleDateClick={handleDateClick}
              />
            )}
            {currentView === 'day' && (
              <CalendarDayView
                selectedDate={currentDay}
                getEventsForDay={getEventsForDay}
                handleDateClick={handleDateClick}
              />
            )}
          </div>
        </div>
      </main>
      
      {/* Event Form Dialog */}
      <EventForm
        selectedDate={selectedDate}
        open={eventFormOpen}
        onOpenChange={setEventFormOpen}
        onSubmit={handleEventFormSubmit}
        currentCalendarId={currentCalendarId!}
      />


      {/* Day Detail Dialog */}
      {selectedDate && (
        <DayDetailDialog
          date={selectedDate}
          events={getEventsForDay(selectedDate)}
          open={dayDetailOpen}
          onOpenChange={setDayDetailOpen}
          addEvent={() => setEventFormOpen(true)}
        />
      )}
    </div>
  );
}
