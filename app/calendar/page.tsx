'use client';

import React, { useState, Fragment } from 'react';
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
  startOfDay,
  endOfDay,
  addDays,
  subDays,
  getHours,
} from 'date-fns';
import { Sidebar } from '@/components/sidebar';
import { Header } from '@/components/calendar-header';
import { DayDetailDialog } from '@/components/day-detail-dialog';
import { EventForm } from '@/components/event-form';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

// Sample events data
const sampleEvents = [
  {
    id: 1,
    title: 'Team Meeting',
    start: '2025-03-07T10:00',
    end: '2025-03-07T11:30',
    color: 'bg-calendar-event-1',
  },
  {
    id: 2,
    title: 'Lunch with Sarah',
    start: '2025-03-07T12:30',
    end: '2025-03-07T13:30',
    color: 'bg-calendar-event-2',
  },
  {
    id: 3,
    title: 'Project Review',
    start: '2025-03-07T15:00',
    end: '2025-03-07T16:00',
    color: 'bg-calendar-event-6',
  },
  {
    id: 4,
    title: 'Doctor Appointment',
    start: '2025-03-10T09:00',
    end: '2025-03-10T10:00',
    color: 'bg-calendar-event-3',
  },
  {
    id: 5,
    title: 'Client Call',
    start: '2025-03-12T14:00',
    end: '2025-03-12T15:00',
    color: 'bg-calendar-event-5',
  },
  {
    id: 6,
    title: 'Team Building',
    start: '2025-03-15T13:00',
    end: '2025-03-15T17:00',
    color: 'bg-calendar-event-4',
  },
];

export default function CalendarPage() {
  // Convert static events array to a state variable
  const [events, setEvents] = useState(sampleEvents);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date | null>(new Date());
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [dayDetailOpen, setDayDetailOpen] = useState(false);
  const [eventFormOpen, setEventFormOpen] = useState(false);
  const [currentView, setCurrentView] = useState<'month' | 'week' | 'day' | 'tasks'>('month');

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
    setEventFormOpen(true);
  };

  const handleShowDayDetails = (day: Date) => {
    setSelectedDate(day);
    setDayDetailOpen(true);
  };

  const handleViewChange = (view: 'month' | 'week' | 'day' | 'tasks') => {
    setCurrentView(view);
  };

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(monthStart);
  const calendarStart = startOfWeek(monthStart);
  const calendarEnd = endOfWeek(monthEnd);

  const calendarDays = eachDayOfInterval({
    start: calendarStart,
    end: calendarEnd,
  });

  const weekStart = startOfWeek(selectedDate || new Date());
  const weekEnd = endOfWeek(weekStart);
  const weekDays = eachDayOfInterval({
    start: weekStart,
    end: weekEnd,
  });

  const getEventsForDay = (day: Date) => {
    return events.filter((event) => {
      const eventDate = parseISO(event.start);
      return isSameDay(eventDate, day);
    });
  };

  const prevDay = () => {
    if (selectedDate) {
      setSelectedDate(subDays(selectedDate, 1));
    }
  };
  
  const nextDay = () => {
    if (selectedDate) {
      setSelectedDate(addDays(selectedDate, 1));
    }
  };
  
  const goToToday = () => {
    setSelectedDate(new Date());
  };

  const handleAddEvent = (newEvent: any) => {
    setEvents((prevEvents) => [...prevEvents, newEvent]);
  };

  const renderCalendarView = () => {
    switch (currentView) {
      case 'month':
        return (
          <div
            className="grid h-full"
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(7, 1fr)',
              gridTemplateRows: 'auto repeat(6, 1fr)',
              minHeight: '100%',
            }}
          >
            {/* Entete des jours */}
            {['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'].map((day) => (
              <div
                key={day}
                className="p-2 text-sm font-medium text-center border-b border-r"
              >
                {day}
              </div>
            ))}

            {/* Cells du calendrier */}
            {calendarDays.map((day) => {
              const dayEvents = getEventsForDay(day);
              
              return (
                <div
                  key={day.toString()}
                  className={`border-b border-r p-2 ${
                    isSameMonth(day, currentMonth) ? 'bg-background' : 'bg-muted/50'
                  } ${isSameDay(day, new Date()) ? 'bg-calendar-current-day' : ''} relative hover:bg-calendar-day-hover transition-colors duration-300 cursor-pointer`}
                  onClick={() => handleDateClick(day)}
                >
                  <span className={`absolute top-0 text-3xl font-bold select-none right-2  ${isSameDay(day, new Date()) ? 'text-calendar-current-day-number' : 'text-calendar-day-number' }`}>
                    {format(day, 'd')}
                  </span>

                  
                  <div className="relative z-10 mt-16 space-y-1">
                    {dayEvents.slice(0, 2).map((event) => (
                      <div
                        key={event.id}
                        className={`truncate rounded-sm px-1.5 py-0.5 text-xs font-medium text-white ${event.color}`}
                      >
                        {event.title}
                      </div>
                    ))}
                    {dayEvents.length > 2 && (
                      <div className="text-xs text-muted-foreground">
                        + {dayEvents.length - 2} more
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        );
      
      case 'week':
        return (
          <div className="flex flex-col h-full">
            <div className="grid grid-cols-8 border-b">
              {/* Entete de la colonne des heures */}
              <div className="p-2 text-sm font-medium text-center border-r">
                Heures
              </div>
              
              {/* Entete des jours */}
              {weekDays.map((day) => (
                <div 
                  key={format(day, 'yyyy-MM-dd')}
                  className="p-2 text-center border-r"
                >
                  <div className="text-sm font-medium">
                    {format(day, 'EEE')}
                  </div>
                  <div className={`flex h-7 w-7 mx-auto items-center justify-center rounded-full text-sm ${
                    isSameDay(day, new Date())
                      ? 'bg-primary font-medium text-primary-foreground'
                      : ''
                  }`}>
                    {format(day, 'd')}
                  </div>
                </div>
              ))}
            </div>
            
            {/* Slots de temps */}
            <div className="flex-1 overflow-y-auto">
              <div className="grid grid-cols-8">
                {/* Générer les slots de temps */}
                {Array.from({ length: 24 }).map((_, hour) => (
                  <Fragment key={hour}>
                    {/* Colonnes des heures */}
                    <div className="p-2 pr-2 text-xs text-right border-b border-r">
                      {hour === 0 ? '12 AM' : hour < 12 ? `${hour} AM` : hour === 12 ? '12 PM' : `${hour - 12} PM`}
                    </div>
                    
                    {/* Colonnes des jours */}
                    {weekDays.map((day) => {
                      const currentHourEvents = events.filter((event) => {
                        const eventStart = parseISO(event.start);
                        return isSameDay(eventStart, day) && getHours(eventStart) === hour;
                      });
                      
                      return (
                        <div 
                          key={format(day, 'yyyy-MM-dd-') + hour}
                          className="border-r border-b p-1 min-h-[60px]"
                        >
                          {currentHourEvents.map((event) => (
                            <div
                              key={event.id}
                              className={`rounded px-2 py-1 text-xs font-medium text-white ${event.color}`}
                            >
                              {format(parseISO(event.start), 'h:mm a')} {event.title}
                            </div>
                          ))}
                        </div>
                      );
                    })}
                  </Fragment>
                ))}
              </div>
            </div>
          </div>
        );
      
      case 'day':
        return (
          <div className="flex flex-col h-full">
            <div className="flex items-center justify-between p-4 border-b">
              <div className="flex items-center gap-2">
                <Button variant="outline" size="icon" onClick={prevDay}>
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                <Button variant="outline" size="icon" onClick={nextDay}>
                  <ChevronRight className="w-4 h-4" />
                </Button>
                <Button variant="outline" onClick={goToToday}>
                  Today
                </Button>
              </div>
              
              <div className="text-center">
                <div className="text-xl font-medium">
                  {format(selectedDate || new Date(), 'EEEE')}
                </div>
                <div className="text-sm text-muted-foreground">
                  {format(selectedDate || new Date(), 'MMMM d, yyyy')}
                </div>
              </div>
              
              <div className="w-[100px]">
                {/* Div vide pour l'espacement du contenu de la flexbox */}
              </div>
            </div>
            
            <div className="flex-1 overflow-y-auto">
              <div className="grid grid-cols-1">
                {Array.from({ length: 24 }).map((_, hour) => {
                  const hourEvents = events.filter((event) => {
                    const eventStart = parseISO(event.start);
                    return isSameDay(eventStart, selectedDate || new Date()) && 
                           getHours(eventStart) === hour;
                  });
                  
                  return (
                    <div key={hour} className="p-2 border-b">
                      <div className="mb-1 text-xs text-muted-foreground">
                        {hour === 0 ? '12 AM' : hour < 12 ? `${hour} AM` : hour === 12 ? '12 PM' : `${hour - 12} PM`}
                      </div>
                      
                      {hourEvents.map((event) => (
                        <div
                          key={event.id}
                          className={`rounded-md p-2 mb-1 text-sm font-medium text-white ${event.color}`}
                        >
                          <div className="flex items-center justify-between">
                            <span>{event.title}</span>
                            <span className="text-xs">
                              {format(parseISO(event.start), 'h:mm a')} - 
                              {format(parseISO(event.end), 'h:mm a')}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        );
      
      case 'tasks':
        // Vue des tâches
        return (
          <div className="h-full p-6 overflow-y-auto">
            <h1 className="mb-6 text-2xl font-bold">Tâches</h1>
            <div className="space-y-4">
              {events.map((event) => (
                <div 
                  key={event.id}
                  className="flex items-center gap-3 p-4 transition-colors border rounded-lg hover:bg-accent/50"
                >
                  <div className="flex-shrink-0">
                    <input type="checkbox" className="w-5 h-5 border-2 rounded-md" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-medium">{event.title}</h3>
                    <p className="text-sm text-muted-foreground">
                      Due: {format(parseISO(event.start), 'MMMM d, yyyy')}
                    </p>
                  </div>
                  <div className={`h-3 w-3 rounded-full ${event.color}`}></div>
                </div>
              ))}
            </div>
          </div>
        );
        
      default:
        return null;
    }
  };

  return (
    <div className="flex h-[calc(100vh-56px)] bg-background">
      <Sidebar 
        open={sidebarOpen} 
        setOpen={setSidebarOpen} 
        currentView={currentView}
        onViewChange={handleViewChange}
      />

      <main className="flex flex-col flex-1 h-full p-24 pt-8 overflow-hidden">
        <div className="flex flex-col h-full overflow-hidden border rounded-lg shadow-sm">
          {/* Entete du calendrier */}
          <Header 
            currentMonth={currentMonth}
            prevMonth={prevMonth}
            nextMonth={nextMonth}
            setCurrentMonth={setCurrentMonth}
            setSidebarOpen={setSidebarOpen}
          />

          {/* Afficher la vue du calendrier appropriée */}
          {renderCalendarView()}
        </div>
      </main>

      {/* Dialogue des détails du jour */}
      {selectedDate && (
        <DayDetailDialog
          date={selectedDate}
          events={getEventsForDay(selectedDate)}
          open={dayDetailOpen}
          onOpenChange={setDayDetailOpen}
        />
      )}

      {/* Dialogue du formulaire d'événement */}
      {selectedDate && (
        <EventForm
          selectedDate={selectedDate}
          open={eventFormOpen}
          onOpenChange={setEventFormOpen}
          onSubmit={handleAddEvent}
        />
      )}
    </div>
  );
}
