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
  isSameDay,
} from 'date-fns';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Sidebar } from '@/components/sidebar';
import { Button } from '@/components/ui/button';
import { DayDetailDialog } from '@/components/day-detail-dialog';
import {
  FrontEndCalendar,
  FrontEndEvent,
  FrontEndTask,
  FrontEndGeneratedEvent,
  FrontEndGeneratedTask,
} from '@/types/calendus-type';
import { useUser } from '@clerk/nextjs';
import { CalendarMonthGrid } from '@/components/calendar-month-view';
import { CalendarWeekView } from '@/components/calendar-week-view';
import { CalendarDayView } from '@/components/calendar-day-view';
import { CalendarTaskView } from '@/components/calendar-task-view';
import { CalendarGeneratedView } from '@/components/calendar-generated-view';
import useSWRMutation from 'swr/mutation';
import { RequestGetCalendarPayload } from '@/app/api/get-calendar/route';
import { EventForm } from '@/components/event-form';
import { TaskForm } from '@/components/task-form';
import { TaskDetailDialog } from '@/components/task-detail-dialog';
import { RequestAddEventPayload } from '../api/event-add/route';
import { RequestAddTaskPayload } from '../api/task-add/route';
import { RequestUpdateTaskPayload } from '../api/task-update/route';
import { RequestDeleteTaskPayload } from '../api/task-delete/route';
import { RequestUpdateEventPayload } from '../api/event-update/route';
import { RequestDeleteEventPayload } from '../api/event-delete/route';
import { RequestDeleteGeneratedTaskPayload } from '../api/generated-task-delete/route';
import { useRouter } from 'next/navigation';
import { RightSidebar } from '@/components/right-sidebar';
import { useToast } from '@/components/ui/use-toast';
import { CalendarStatistics } from '@/components/statistics/calendar-statistics';

export default function CalendarPage() {
  const [events, setEvents] = useState([] as FrontEndEvent[]);
  const [tasks, setTasks] = useState([] as FrontEndTask[]);
  const [generatedEvents, setGeneratedEvents] = useState(
    [] as FrontEndGeneratedEvent[],
  );
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [currentWeek, setCurrentWeek] = useState(new Date());
  const [currentDay, setCurrentDay] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [dayDetailOpen, setDayDetailOpen] = useState(false);
  const [currentView, setCurrentView] = useState<
    'month' | 'week' | 'day' | 'tasks' | 'generated' | 'statistics'
  >('month');
  const [eventFormOpen, setEventFormOpen] = useState(false);
  const [taskFormOpen, setTaskFormOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<FrontEndTask | null>(null);
  const [selectedEvent, setSelectedEvent] = useState<FrontEndEvent | null>(
    null,
  );
  const [taskDetailOpen, setTaskDetailOpen] = useState(false);
  const { isSignedIn } = useUser();
  const router = useRouter();
  const { user, isLoaded } = useUser();
  const [loading, setLoading] = useState(true);
  const [currentCalendarId, setCurrentCalendarId] = useState<
    string | undefined
  >(undefined);
  const [userCalendars, setUserCalendars] = useState<
    { id: string; name: string; description: string | null }[]
  >([]);
  const { toast } = useToast();

  /*
   * Section for API calls
   */
  const { trigger: triggerUserUpsert } = useSWRMutation<
    { success: boolean } | { error: string },
    Error,
    string
  >('/api/user-upsert', (url: string) =>
    fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
    }).then((res) => res.json()),
  );

  const { trigger: triggerCalendarGet } = useSWRMutation<
    FrontEndCalendar,
    Error,
    string,
    RequestGetCalendarPayload
  >(
    `/api/get-calendar`,
    (url: string, { arg }: { arg: RequestGetCalendarPayload }) =>
      fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(arg),
      }).then((res) => res.json()),
  );

  const { trigger: triggerEventAdd } = useSWRMutation<
    FrontEndCalendar,
    Error,
    string,
    RequestAddEventPayload
  >(
    '/api/event-add',
    (
      url: string,
      { arg }: { arg: RequestAddEventPayload },
    ): Promise<FrontEndCalendar> =>
      fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(arg),
      }).then((res) => res.json()),
  );

  const { trigger: triggerTaskAdd } = useSWRMutation<
    FrontEndCalendar,
    Error,
    string,
    RequestAddTaskPayload
  >(
    '/api/task-add',
    (
      url: string,
      { arg }: { arg: RequestAddTaskPayload },
    ): Promise<FrontEndCalendar> =>
      fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(arg),
      }).then((res) => res.json()),
  );

  const { trigger: triggerTaskUpdate } = useSWRMutation<
    FrontEndCalendar,
    Error,
    string,
    RequestUpdateTaskPayload
  >(
    '/api/task-update',
    (
      url: string,
      { arg }: { arg: RequestUpdateTaskPayload },
    ): Promise<FrontEndCalendar> =>
      fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(arg),
      }).then((res) => res.json()),
  );

  const { trigger: triggerTaskDelete } = useSWRMutation<
    FrontEndCalendar,
    Error,
    string,
    RequestDeleteTaskPayload
  >(
    '/api/task-delete',
    (
      url: string,
      { arg }: { arg: RequestDeleteTaskPayload },
    ): Promise<FrontEndCalendar> =>
      fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(arg),
      }).then((res) => res.json()),
  );

  const { trigger: triggerEventUpdate } = useSWRMutation<
    FrontEndCalendar,
    Error,
    string,
    RequestUpdateEventPayload
  >(
    '/api/event-update',
    (
      url: string,
      { arg }: { arg: RequestUpdateEventPayload },
    ): Promise<FrontEndCalendar> =>
      fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(arg),
      }).then((res) => res.json()),
  );

  const { trigger: triggerEventDelete } = useSWRMutation<
    FrontEndCalendar,
    Error,
    string,
    RequestDeleteEventPayload
  >(
    '/api/event-delete',
    (
      url: string,
      { arg }: { arg: RequestDeleteEventPayload },
    ): Promise<FrontEndCalendar> =>
      fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(arg),
      }).then((res) => res.json()),
  );

  const { trigger: triggerGeneratedTaskDelete } = useSWRMutation<
    FrontEndCalendar,
    Error,
    string,
    RequestDeleteGeneratedTaskPayload
  >(
    '/api/generated-task-delete',
    (
      url: string,
      { arg }: { arg: RequestDeleteGeneratedTaskPayload },
    ): Promise<FrontEndCalendar> =>
      fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(arg),
      }).then((res) => res.json()),
  );

  const { trigger: triggerGenerateCalendar } = useSWRMutation<
    FrontEndCalendar,
    Error,
    string,
    RequestGetCalendarPayload
  >(
    '/api/generate-calendar',
    (url: string, { arg }: { arg: RequestGetCalendarPayload }) =>
      fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(arg),
      }).then((res) => res.json()),
  );
  /*
   * End of section for API calls
   */

  useEffect(() => {
    if (!isSignedIn) {
      router.push('/');
    }
  }, [isSignedIn, router]);

  // Fetch user calendars
  const fetchUserCalendars = async () => {
    try {
      const response = await fetch('/api/user-calendars');
      if (!response.ok) {
        throw new Error('Failed to fetch user calendars');
      }
      const data = await response.json();
      console.log('User calendars:', data.calendars);
      setUserCalendars(data.calendars || []);
    } catch (error) {
      console.error('Error fetching user calendars:', error);
      toast({
        title: 'Error',
        description: 'Failed to load calendars',
        variant: 'destructive',
      });
    }
  };

  // Update refreshCalendarData to add toast notifications
  const refreshCalendarData = async (specificCalendarId?: string) => {
    try {
      setLoading(true);
      const calendarData = await triggerCalendarGet({
        calendarId: specificCalendarId,
      });
      console.log('Calendar data refreshed:', calendarData);
      setEvents(calendarData.events || []);
      setTasks(calendarData.tasks || []);
      setGeneratedEvents(calendarData.generatedEvents || []);
      console.log(
        'Generated events:',
        calendarData.generatedEvents?.length || 0,
      );

      // Store the current calendar ID
      setCurrentCalendarId(calendarData.CalendarId);

      // Only show toast when explicitly switching calendars
      if (
        specificCalendarId &&
        specificCalendarId !== calendarData.CalendarId
      ) {
        toast({
          title: 'Calendar Changed',
          description: `Switched to ${calendarData.name || 'calendar'}`,
        });
      }
    } catch (error) {
      console.error('Error refreshing calendar data:', error);
      setEvents([]);
      setTasks([]);
      setGeneratedEvents([]);
      toast({
        title: 'Error',
        description: 'Failed to load calendar data',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  // // Add effect to check for active calendar changes
  // useEffect(() => {
  //   const checkActiveCalendar = async () => {
  //     if (isLoaded && user) {
  //       try {
  //         // This API call will use the current active calendar
  //         await refreshCalendarData();
  //       } catch (error) {
  //         console.error('Error checking active calendar:', error);
  //       }
  //     }
  //   };

  //   // Initial check
  //   checkActiveCalendar();

  //   // Set up polling to check for active calendar changes
  //   const intervalId = setInterval(checkActiveCalendar, 60000); // Check every 10 seconds

  //   return () => clearInterval(intervalId);
  // }, [isLoaded, user]);

  // Replace the fetch calendar function with the new refresh function
  useEffect(() => {
    const fetchCalendar = async () => {
      if (isLoaded && user) {
        console.log('User loaded:', user.id);
        setCurrentMonth(new Date());
        setSelectedDate(new Date());
        try {
          const data = await triggerUserUpsert();
          console.log('User upserted successfully:', data);
          await refreshCalendarData();
        } catch (error) {
          console.error('Error upserting user or loading calendar:', error);
          setEvents([]);
          setTasks([]);
        } finally {
          setLoading(false);
        }
      }
    };
    fetchCalendar();
  }, [isLoaded, user, triggerUserUpsert]);

  // Handle calendar change
  const handleCalendarChange = (calendarId: string) => {
    console.log('Switching to calendar:', calendarId);
    setCurrentCalendarId(calendarId);

    // Find the calendar name for the toast
    const calendar = userCalendars.find((cal) => cal.id === calendarId);
    toast({
      title: 'Switching Calendar',
      description: `Loading ${calendar?.name || 'calendar'}`,
    });
  };

  // Add notifications to event submission
  const handleEventFormSubmit = async (event: FrontEndEvent) => {
    setLoading(true);

    try {
      if (selectedEvent) {
        const response = await triggerEventUpdate({
          FrontEndEvent: event,
          calendarId: currentCalendarId,
        });
        console.log('Event updated successfully:', response);
        setEvents(response.events);
        setSelectedEvent(null);
        toast({
          title: 'Event Updated',
          description: `Successfully updated "${event.title}"`,
        });
      } else {
        const response = await triggerEventAdd({
          FrontEndEvent: event,
          calendarId: currentCalendarId,
        });
        console.log('Calendar data updated successfully:', response);
        setEvents(response.events);
        toast({
          title: 'Event Created',
          description: `Successfully created "${event.title}"`,
        });
      }
    } catch (error) {
      console.error('Error saving event:', error);
      toast({
        title: 'Error',
        description: 'Failed to save event',
        variant: 'destructive',
      });
    }

    setLoading(false);
    setEventFormOpen(false);
    setDayDetailOpen(false);
  };

  // Add notifications to task submission
  const handleTaskFormSubmit = async (task: FrontEndTask) => {
    setLoading(true);

    try {
      // Ensure startBeforeDeadline is a number
      const newTask = {
        ...task,
        startBeforeDeadline: Number(task.startBeforeDeadline || 0),
      };

      console.log('Creating task with data:', newTask);
      console.log(
        'StartBeforeDeadline value:',
        newTask.startBeforeDeadline,
        'type:',
        typeof newTask.startBeforeDeadline,
      );

      const response = await triggerTaskAdd({
        FrontEndTask: newTask,
        calendarId: currentCalendarId,
      });
      console.log('Calendar data updated with new task:', response);
      setTasks(response.tasks);
      toast({
        title: 'Task Created',
        description: `Successfully created "${task.title}"`,
      });
    } catch (error) {
      console.error('Error creating task:', error);
      toast({
        title: 'Error',
        description: 'Failed to create task',
        variant: 'destructive',
      });
    }

    setLoading(false);
    setTaskFormOpen(false);
    setDayDetailOpen(false);
  };

  const handleTaskUpdate = async (task: FrontEndTask) => {
    setLoading(true);

    // Ensure dueDate is properly formatted and startBeforeDeadline is a number
    const updatedTask = {
      ...task,
      dueDate: new Date(task.dueDate),
      startBeforeDeadline: Number(task.startBeforeDeadline || 0),
    };

    console.log('Updating task with data:', updatedTask);
    console.log(
      'StartBeforeDeadline value:',
      updatedTask.startBeforeDeadline,
      'type:',
      typeof updatedTask.startBeforeDeadline,
    );

    const response = await triggerTaskUpdate({
      FrontEndTask: updatedTask,
      calendarId: currentCalendarId,
    });
    console.log('Task updated successfully:', response);
    setTasks(response.tasks);
    setLoading(false);
    setTaskDetailOpen(false);
  };

  const handleTaskDelete = async (taskToDelete?: FrontEndTask) => {
    const taskId = taskToDelete?.id || selectedTask?.id;
    if (!taskId) return;

    setLoading(true);
    const response = await triggerTaskDelete({
      taskId: taskId,
      calendarId: currentCalendarId,
    });
    console.log('Task deleted successfully:', response);
    setTasks(response.tasks);
    setLoading(false);

    setTaskDetailOpen(false);
    if (dayDetailOpen && !taskToDelete) {
      setDayDetailOpen(false);
    }
    setSelectedTask(null);
  };

  const openEventForm = () => {
    setEventFormOpen(true);
  };

  const handleTaskClick = (task: FrontEndTask) => {
    setSelectedTask(task);
    setTaskDetailOpen(true);
    setDayDetailOpen(false);
  };

  const handleTaskCompletionToggle = async (task: FrontEndTask) => {
    const updatedTask = {
      ...task,
      completed: !task.completed,
    };
    await handleTaskUpdate(updatedTask);
  };

  const openTaskForm = () => {
    setTaskFormOpen(true);
  };

  const openTaskEditForm = () => {
    if (selectedTask) {
      console.log('Opening task edit form with task:', selectedTask);
      console.log(
        'Task startBeforeDeadline value:',
        selectedTask.startBeforeDeadline,
        'type:',
        typeof selectedTask.startBeforeDeadline,
      );
      setTaskFormOpen(true);
      setTaskDetailOpen(false);
    }
  };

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

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(monthStart);
  const calendarStart = startOfWeek(monthStart);
  const calendarEnd = endOfWeek(monthEnd);

  const calendarDays = eachDayOfInterval({
    start: calendarStart,
    end: calendarEnd,
  });

  const getEventsForDay = (day: Date): FrontEndEvent[] => {
    const regularEvents =
      !events || !Array.isArray(events)
        ? []
        : events.filter((event) => {
            const eventStart = new Date(event.start);
            const eventEnd = new Date(event.end);

            return (
              isSameDay(eventStart, day) ||
              isSameDay(eventEnd, day) ||
              (day > eventStart && day < eventEnd)
            );
          });

    const generated =
      !generatedEvents || !Array.isArray(generatedEvents)
        ? []
        : generatedEvents.filter((event) => {
            const eventStart = new Date(event.start);
            const eventEnd = new Date(event.end);

            return (
              isSameDay(eventStart, day) ||
              isSameDay(eventEnd, day) ||
              (day > eventStart && day < eventEnd)
            );
          });

    // Convert generated events to regular FrontEndEvent format
    const convertedGeneratedEvents = generated.map(
      (event) =>
        ({
          id: event.id,
          title: event.title,
          start: event.start,
          end: event.end,
          description: event.description || '',
          location: event.location || '',
          attendees: event.attendees || [],
          color: event.color || 'bg-blue-500',
          type: event.type || 'OTHER',
          generated: true, // Set the generated flag to true
        }) as FrontEndEvent,
    );

    return [...regularEvents, ...convertedGeneratedEvents];
  };

  const getGeneratedEventsForDay = (day: Date): FrontEndGeneratedEvent[] => {
    if (!generatedEvents || !Array.isArray(generatedEvents)) {
      return [];
    }

    return generatedEvents.filter((event) => {
      const eventStart = new Date(event.start);
      const eventEnd = new Date(event.end);
      event.generated = true; // Ensure the generated flag is set to block click events

      return (
        isSameDay(eventStart, day) ||
        isSameDay(eventEnd, day) ||
        (day > eventStart && day < eventEnd)
      );
    });
  };

  const getTasksForDay = (day: Date): FrontEndTask[] => {
    if (!tasks || !Array.isArray(tasks)) {
      return [];
    }

    return tasks.filter((task) => {
      const taskDate = new Date(task.dueDate);
      return isSameDay(taskDate, day);
    });
  };

  useEffect(() => {
    if (dayDetailOpen || taskDetailOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }

      if (currentView === 'month' || currentView === 'generated') {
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

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [currentView, dayDetailOpen, taskDetailOpen]);

  // Ajout de la fonction pour gérer le déplacement d'un événement
  const handleEventMove = async (
    movedEvent: FrontEndEvent,
    targetDate: Date,
  ) => {
    setLoading(true);
    try {
      // Appeler l'API pour mettre à jour l'événement
      const response = await triggerEventUpdate({
        FrontEndEvent: movedEvent,
        calendarId: currentCalendarId,
      });
      console.log('Event moved successfully:', response);
      setEvents(response.events);
      toast({
        title: 'Event Moved',
        description: `"${movedEvent.title}" moved to ${format(targetDate, 'MMM d, yyyy')}`,
      });
    } catch (error) {
      console.error('Error moving event:', error);
      toast({
        title: 'Error',
        description: 'Failed to move event',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleEventClick = (event: FrontEndEvent) => {
    // Check if this is a generated event using the generated flag directly
    if (!event.generated) {
      // Pour regular events, open the edit form
      setSelectedEvent(event);
      setEventFormOpen(true);
      setDayDetailOpen(false);
    } else {
      // Pour generated events, just show info without opening the edit form
      setDayDetailOpen(true);
      setSelectedDate(new Date(event.start));
    }
  };

  const handleEventDelete = async (eventToDelete?: FrontEndEvent) => {
    const eventId = eventToDelete?.id || selectedEvent?.id;
    if (!eventId) return;

    setLoading(true);
    const response = await triggerEventDelete({
      eventId: eventId,
      calendarId: currentCalendarId,
    });
    console.log('Event deleted successfully:', response);
    setEvents(response.events);
    setLoading(false);

    setEventFormOpen(false);
    if (dayDetailOpen && eventToDelete) {
      setDayDetailOpen(false);
    }
    setSelectedEvent(null);
  };

  const handleGeneratedTaskDelete = async (
    taskToDelete?: FrontEndGeneratedTask,
  ) => {
    const taskId = taskToDelete?.id;
    if (!taskId) return;

    setLoading(true);
    const response = await triggerGeneratedTaskDelete({
      taskId: taskId,
      calendarId: currentCalendarId,
    });
    console.log('Generated task deleted successfully:', response);
    setGeneratedEvents(response.generatedEvents);
    setLoading(false);

    setTaskDetailOpen(false);
    if (dayDetailOpen) {
      setDayDetailOpen(false);
    }
    setSelectedTask(null);
  };

  const handleGenerateCalendar = async () => {
    setLoading(true);
    try {
      const response = await triggerGenerateCalendar({
        calendarId: currentCalendarId,
      });
      console.log('Calendar generated successfully:', response);

      // Update all calendar data from the response
      setEvents(response.events || []);
      setTasks(response.tasks || []);
      setGeneratedEvents(response.generatedEvents || []);

      toast({
        title: 'Calendar Generated',
        description: 'Your calendar has been successfully generated',
      });
    } catch (error) {
      console.error('Error generating calendar:', error);
      toast({
        title: 'Error',
        description: 'Failed to generate calendar',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
      // Refresh the entire calendar data to ensure everything is in sync
      await refreshCalendarData(currentCalendarId);
    }
  };

  // Update the useEffect for data loading
  useEffect(() => {
    if (isLoaded && user) {
      // Fetch user calendars and initial calendar data
      fetchUserCalendars();
      refreshCalendarData();

      // Set up polling interval
      const intervalId = setInterval(() => {
        refreshCalendarData(currentCalendarId);
      }, 3600000); // Poll every hour

      return () => clearInterval(intervalId);
    }
  }, [isLoaded, user]);

  // Add this effect to update data when calendar changes
  useEffect(() => {
    if (currentCalendarId) {
      refreshCalendarData(currentCalendarId);
    }
  }, [currentCalendarId]);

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
    <div className="flex w-full h-screen">
      <Sidebar
        open={sidebarOpen}
        setOpen={setSidebarOpen}
        currentView={currentView}
        onViewChange={setCurrentView}
        onCalendarChange={handleCalendarChange}
        calendars={userCalendars}
        currentCalendarId={currentCalendarId}
        onGenerateComplete={() => refreshCalendarData(currentCalendarId)}
      />

      <RightSidebar 
        tasks={tasks}
        onEventCreated={() => refreshCalendarData(currentCalendarId)}
      >
        <main className="flex flex-col flex-1 h-screen overflow-hidden">
          <div className="flex flex-col h-full">
            {/* Calendar Header */}
            <header className="flex items-center justify-between w-full p-4 border-b shrink-0">
              <div className="flex items-center w-full gap-4">
                <button
                  onClick={() => setSidebarOpen(true)}
                  className="p-2 rounded-md text-muted-foreground hover:bg-accent hover:text-accent-foreground md:hidden"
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
                  <div className="flex items-center justify-between w-full">
                    <h1 className="text-xl font-bold">
                      {format(currentMonth, 'MMMM yyyy')}
                    </h1>
                    <div className="flex items-center gap-1 mr-4">
                      <Button variant="default" size="icon" onClick={prevMonth}>
                        <ChevronLeft className="w-4 h-4" />
                      </Button>
                      <Button variant="default" size="icon" onClick={nextMonth}>
                        <ChevronRight className="w-4 h-4" />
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
                  <div className="flex items-center justify-between w-full">
                    <h1 className="text-xl font-bold">
                      {`${format(startOfWeek(currentWeek), 'MMM dd')} - ${format(endOfWeek(currentWeek), 'MMM dd, yyyy')}`}
                    </h1>
                    <div className="flex items-center gap-1 mr-4">
                      <Button variant="default" size="icon" onClick={prevWeek}>
                        <ChevronLeft className="w-4 h-4" />
                      </Button>
                      <Button variant="default" size="icon" onClick={nextWeek}>
                        <ChevronRight className="w-4 h-4" />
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
                  <div className="flex items-center justify-between w-full">
                    <h1 className="text-xl font-bold">
                      {`${format(currentDay, 'MMM dd, yyyy')} - ${format(currentDay, 'EEEE')}`}
                    </h1>
                    <div className="flex items-center gap-1 mr-4">
                      <Button variant="default" size="icon" onClick={prevDay}>
                        <ChevronLeft className="w-4 h-4" />
                      </Button>
                      <Button variant="default" size="icon" onClick={nextDay}>
                        <ChevronRight className="w-4 h-4" />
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
                {currentView === 'tasks' && (
                  <div className="flex items-center justify-between w-full">
                    <h1 className="text-xl font-bold">Tasks</h1>
                    <div className="flex items-center gap-1 mr-4">
                      <Button variant="default" onClick={openTaskForm}>
                        Add Task
                      </Button>
                    </div>
                  </div>
                )}
                {currentView === 'generated' && (
                  <div className="flex items-center justify-between w-full">
                    <h1 className="text-xl font-bold">
                      Generated Events - {format(currentMonth, 'MMMM yyyy')}
                    </h1>
                    <div className="flex items-center gap-1 mr-4">
                      <Button variant="default" size="icon" onClick={prevMonth}>
                        <ChevronLeft className="w-4 h-4" />
                      </Button>
                      <Button variant="default" size="icon" onClick={nextMonth}>
                        <ChevronRight className="w-4 h-4" />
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
                {currentView === 'statistics' && (
                  <div className="flex items-center justify-between w-full">
                    <h1 className="text-xl font-bold">Calendar Statistics</h1>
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
                  getTasksForDay={getTasksForDay}
                  handleDateClick={handleDateClick}
                  handleEventClick={handleEventClick}
                  handleEventMove={handleEventMove}
                />
              )}
              {currentView === 'week' && (
                <CalendarWeekView
                  calendarDays={calendarDays}
                  currentWeek={currentWeek}
                  getEventsForDay={getEventsForDay}
                  getTasksForDay={getTasksForDay}
                  handleDateClick={handleDateClick}
                  handleEventClick={handleEventClick}
                  handleTaskClick={handleTaskClick}
                  handleEventMove={handleEventMove}
                />
              )}
              {currentView === 'day' && (
                <CalendarDayView
                  selectedDate={currentDay}
                  getEventsForDay={getEventsForDay}
                  getTasksForDay={getTasksForDay}
                  handleDateClick={handleDateClick}
                  handleTaskClick={handleTaskClick}
                />
              )}
              {currentView === 'tasks' && (
                <CalendarTaskView
                  tasks={tasks}
                  handleTaskClick={handleTaskClick}
                  handleTaskCompletionToggle={handleTaskCompletionToggle}
                />
              )}
              {currentView === 'generated' && (
                <CalendarGeneratedView
                  calendarDays={calendarDays}
                  currentMonth={currentMonth}
                  getGeneratedEventsForDay={getGeneratedEventsForDay}
                  handleDateClick={handleDateClick}
                  handleEventClick={handleEventClick}
                />
              )}
              {currentView === 'statistics' && (
                <div className="h-full overflow-y-auto p-2">
                  <CalendarStatistics
                    events={events}
                    tasks={tasks}
                    generatedEvents={generatedEvents}
                  />
                </div>
              )}
            </div>
          </div>
        </main>
      </RightSidebar>

      <EventForm
        open={eventFormOpen}
        onOpenChange={(open) => {
          setEventFormOpen(open);
          if (!open) {
            setSelectedEvent(null);
          }
        }}
        selectedDate={selectedDate}
        onSubmit={handleEventFormSubmit}
        onDelete={handleEventDelete}
        initialEvent={selectedEvent}
      />
      <TaskForm
        open={taskFormOpen}
        onOpenChange={(open) => {
          setTaskFormOpen(open);
          if (!open) {
            setSelectedTask(null);
          }
        }}
        onSubmit={selectedTask ? handleTaskUpdate : handleTaskFormSubmit}
        initialTask={selectedTask}
      />
      <TaskDetailDialog
        task={selectedTask}
        open={taskDetailOpen}
        onOpenChange={setTaskDetailOpen}
        onEditTask={openTaskEditForm}
        onDeleteTask={handleTaskDelete}
        onToggleCompletion={() => {
          if (selectedTask) {
            handleTaskCompletionToggle(selectedTask);
          }
        }}
      />
      {/* Day Detail Dialog */}
      {selectedDate && (
        <DayDetailDialog
          date={selectedDate}
          events={getEventsForDay(selectedDate)}
          tasks={getTasksForDay(selectedDate)}
          open={dayDetailOpen}
          onOpenChange={setDayDetailOpen}
          addEvent={openEventForm}
          addTask={openTaskForm}
          handleTaskClick={handleTaskClick}
          handleTaskCompletionToggle={handleTaskCompletionToggle}
          handleEventClick={handleEventClick}
          handleEventDelete={handleEventDelete}
          handleTaskDelete={handleTaskDelete}
        />
      )}
    </div>
  );
}
