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
} from '@/types/calendus-type';
import { useUser } from '@clerk/nextjs';
import { CalendarMonthGrid } from '@/components/calendar-month-view';
import { CalendarWeekView } from '@/components/calendar-week-view';
import { CalendarDayView } from '@/components/calendar-day-view';
import { CalendarTaskView } from '@/components/calendar-task-view';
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
import { useRouter } from 'next/navigation';

export default function CalendarPage() {
  const [events, setEvents] = useState([] as FrontEndEvent[]);
  const [tasks, setTasks] = useState([] as FrontEndTask[]);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [currentWeek, setCurrentWeek] = useState(new Date());
  const [currentDay, setCurrentDay] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [dayDetailOpen, setDayDetailOpen] = useState(false);
  const [currentView, setCurrentView] = useState<
    'month' | 'week' | 'day' | 'tasks'
  >('month');
  const [eventFormOpen, setEventFormOpen] = useState(false);
  const [taskFormOpen, setTaskFormOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<FrontEndTask | null>(null);
  const [selectedEvent, setSelectedEvent] = useState<FrontEndEvent | null>(null);
  const [taskDetailOpen, setTaskDetailOpen] = useState(false);
  const { isSignedIn } = useUser();
  const router = useRouter();
  const { user, isLoaded } = useUser();
  const [loading, setLoading] = useState(true);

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
  /*
   * End of section for API calls
   */

  useEffect(() => {
    if (!isSignedIn) {
      router.push('/landing');
    }
  }, [isSignedIn, router]);

  useEffect(() => {
    const fetchCalendar = async () => {
      if (isLoaded) {
        if (user) {
          console.log('User loaded:', user.id);
          // Update state for calendar/page layout
          setCurrentMonth(new Date());
          setSelectedDate(new Date());
          try {
            const data = await triggerUserUpsert();
            console.log('User upserted successfully:', data);
            const calendarData = await triggerCalendarGet({});
            console.log('Calendar data loaded successfully:', calendarData);
            setEvents(calendarData.events);
            setTasks(calendarData.tasks); // Add this line to load tasks
          } catch (error) {
            console.error('Error upserting user or loading calendar:', error);
            setEvents([]);
            setTasks([]);
          } finally {
            setLoading(false);
          }
        }
      }
    };

    fetchCalendar();
  }, [isLoaded, user, triggerUserUpsert, triggerCalendarGet]);

  const handleEventFormSubmit = async (event: FrontEndEvent) => {
    setLoading(true);
    // If we have a selected event, it's an update, otherwise it's a new event
    if (selectedEvent) {
      const response = await triggerEventUpdate({
        FrontEndEvent: event,
      });
      console.log('Event updated successfully:', response);
      setEvents(response.events);
      setSelectedEvent(null);
    } else {
      const response = await triggerEventAdd({
        FrontEndEvent: event,
      });
      console.log('Calendar data updated successfully:', response);
      setEvents(response.events);
    }
    setLoading(false);
    setEventFormOpen(false);
    setDayDetailOpen(false);
  };

  const handleTaskFormSubmit = async (task: FrontEndTask) => {
    setLoading(true);
    const response = await triggerTaskAdd({
      FrontEndTask: task,
    });
    console.log('Calendar data updated with new task:', response);
    setTasks(response.tasks);
    setLoading(false);
    setTaskFormOpen(false);
    setDayDetailOpen(false);
  };

  const handleTaskUpdate = async (task: FrontEndTask) => {
    setLoading(true);
    const response = await triggerTaskUpdate({
      FrontEndTask: task,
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
    });
    console.log('Task deleted successfully:', response);
    setTasks(response.tasks);
    setLoading(false);
    
    // Close dialogs and clean up state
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

  // Task version of the event form open function
  const openTaskForm = () => {
    setTaskFormOpen(true);
  };

  // TODO: right now just opens the form for new tasks,
  // I'll add the logic for editing tasks later
  const openTaskEditForm = () => {
    if (selectedTask) {
      setTaskFormOpen(true);
      setTaskDetailOpen(false);
    }
  };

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
    return events.filter((event) => {
      const eventStart = new Date(event.start);
      const eventEnd = new Date(event.end);
      
      // Check if day is the same as event start, or
      // if day is the same as event end, or
      // if day is between event start and end
      return (
        isSameDay(eventStart, day) || 
        isSameDay(eventEnd, day) || 
        (day > eventStart && day < eventEnd)
      );
    });
  };

  // Get tasks for a specific day
  const getTasksForDay = (day: Date): FrontEndTask[] => {
    return tasks.filter((task) => {
      return isSameDay(new Date(task.dueDate), day);
    });
  };

  useEffect(() => {
    // Don't add event listeners if keyboard navigation is disabled
    // or if the day detail dialog is open
    // Add condition for any other overlay that should disable keyboard navigation
    if (dayDetailOpen || taskDetailOpen) return;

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
  }, [currentView, dayDetailOpen, taskDetailOpen]);

  const handleEventClick = (event: FrontEndEvent) => {
    setSelectedEvent(event);
    setEventFormOpen(true);
    setDayDetailOpen(false);
  };

  const handleEventDelete = async (eventToDelete?: FrontEndEvent) => {
    const eventId = eventToDelete?.id || selectedEvent?.id;
    if (!eventId) return;

    setLoading(true);
    const response = await triggerEventDelete({
      eventId: eventId,
    });
    console.log('Event deleted successfully:', response);
    setEvents(response.events);
    setLoading(false);
    
    // Close dialogs and clean up state
    setEventFormOpen(false);
    if (dayDetailOpen && eventToDelete) {
      setDayDetailOpen(false);
    }
    setSelectedEvent(null);
  };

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
        onViewChange={setCurrentView}
        setOpen={setSidebarOpen}
      />

      <main className="flex flex-col flex-1 h-full overflow-hidden">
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
          </div>
        </div>
      </main>

      <EventForm
        selectedDate={selectedDate}
        open={eventFormOpen}
        onOpenChange={(open) => {
          setEventFormOpen(open);
          if (!open) {
            setSelectedEvent(null);
          }
        }}
        onSubmit={handleEventFormSubmit}
        onDelete={handleEventDelete}
        initialEvent={selectedEvent}
      />

      <TaskForm
        selectedDate={selectedDate}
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
