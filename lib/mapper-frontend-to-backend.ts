import {
  FrontEndEvent,
  FrontEndTask,
  FrontEndCalendar,
  BackendEvent,
  BackendTask,
  BackendCalendar,
  FrontEndEventColor,
} from '@/types/calendus-type';

/**
 * Maps a FrontEndEvent to a BackendEvent
 */
export function mapFrontendEventToBackend(event: FrontEndEvent): BackendEvent {
  const backendEvent: BackendEvent = {
    id: event.id,
    summary: event.title,
    start: new Date(event.start),
    end: new Date(event.end),
    description: event.description,
    location: event.location,
    color: event.color,
    title: event.title,
    attendees: event.attendees,
    type: event.type || 'OTHER',
  };

  return backendEvent;
}

/**
 * Maps a FrontEndTask to a BackendTask
 */
export function mapFrontendTaskToBackend(task: FrontEndTask): BackendTask {
  const backendTask: BackendTask = {
    id: task.id,
    title: task.title,
    description: task.description,
    dueDate: new Date(task.dueDate),
    completed: task.completed,
    color: task.color,
    durationInHours: task.durationInHours || 0,
    type: task.type || 'OTHER',
    startBeforeDeadline: Number(task.startBeforeDeadline || 0),
  };
  return backendTask;
}

/**
 * Maps an array of FrontEndEvents to BackendEvents
 */
export function mapFrontendEventsToBackend(
  events: FrontEndEvent[],
): BackendEvent[] {
  return events.map(mapFrontendEventToBackend);
}

/**
 * Maps an array of FrontEndTasks to BackendTasks
 */
export function mapFrontendTasksToBackend(
  tasks: FrontEndTask[],
): BackendTask[] {
  return tasks.map(mapFrontendTaskToBackend);
}

/**
 * Maps a FrontEndCalendar to a BackendCalendar
 */
export function mapFrontendCalendarToBackend(
  calendar: FrontEndCalendar,
): BackendCalendar {
  return {
    CalendarId: calendar.CalendarId,
    name: calendar.name,
    events: mapFrontendEventsToBackend(calendar.events),
    tasks: mapFrontendTasksToBackend(calendar.tasks || []),
    generatedEvents: [],
    generatedTasks: [],
  };
}

/**
 * Maps a BackendEvent (IcsEvent) to a FrontEndEvent
 */
export function mapBackendEventToFrontend(event: BackendEvent): FrontEndEvent {
  // Determine color based on event properties
  const color = determineEventColor(event);
  return {
    id: event.id,
    title: event.summary || 'Untitled Event',
    start: event.start,
    end: event.end,
    color: event.color || color || 'bg-blue-500', // Default to blue if no color is provided
    description: event.description || '',
    location: event.location,
    // Map attendees if available
    attendees:
      event.attendees?.map((att) => ({
        name: att.name,
        avatar: att.avatar,
      })) || [],
    type: event.type || 'OTHER',
  };
}

/**
 * Maps an array of BackendEvents to FrontEndEvents
 */
export function mapBackendEventsToFrontend(
  events: BackendEvent[],
): FrontEndEvent[] {
  return events.map(mapBackendEventToFrontend);
}

export function mapBackendTaskToFrontend(task: BackendTask): FrontEndTask {
  return {
    id: task.id,
    title: task.title,
    description: task.description,
    color: task.color,
    dueDate: task.dueDate,
    completed: task.completed,
    durationInHours: task.durationInHours || 0,
    type: task.type || 'OTHER',
    startBeforeDeadline: task.startBeforeDeadline || 0,
  };
}

export function mapBackendTasksToFrontend(
  tasks: BackendTask[],
): FrontEndTask[] {
  return tasks.map(mapBackendTaskToFrontend);
}

export function mapBackendGeneratedEventToFrontend(
  event: BackendEvent,
): FrontEndEvent {
  return mapBackendEventToFrontend(event);
}

export function mapBackendGeneratedTaskToFrontend(
  task: BackendTask,
): FrontEndTask {
  return {
    id: task.id,
    title: task.title,
    description: task.description,
    color: task.color,
    dueDate: task.dueDate,
    completed: task.completed,
    durationInHours: task.durationInHours || 0,
    type: task.type || 'OTHER',
    startBeforeDeadline: task.startBeforeDeadline || 0,
  };
}
/**
 * Maps a BackendCalendar to its frontend representation with mapped events
 */
export function mapBackendCalendarToFrontend(
  calendar: BackendCalendar,
): FrontEndCalendar {
  return {
    CalendarId: calendar.CalendarId,
    name: calendar.name || 'My Calendar',
    events: mapBackendEventsToFrontend(calendar.events || []),
    tasks: (calendar.tasks || []).map(mapBackendTaskToFrontend),
    generatedEvents: (calendar.generatedEvents || []).map(
      mapBackendGeneratedEventToFrontend,
    ),
    generatedTasks: (calendar.generatedTasks || []).map(
      mapBackendGeneratedTaskToFrontend,
    ),
  };
}

/**
 * Determines a suitable color for an event based on its properties
 */
function determineEventColor(event: BackendEvent): FrontEndEventColor {
  // Simple algorithm to assign colors based on event properties
  // This can be customized based on your specific needs

  // Check for specific keywords in summary or description
  const text =
    `${event.summary || ''} ${event.description || ''}`.toLowerCase();

  if (text.includes('urgent') || text.includes('important'))
    return 'bg-red-500';
  if (text.includes('meeting') || text.includes('conference'))
    return 'bg-blue-500';
  if (text.includes('vacation') || text.includes('holiday'))
    return 'bg-green-500';
  if (text.includes('reminder') || text.includes('todo'))
    return 'bg-yellow-500';
  if (text.includes('birthday') || text.includes('celebration'))
    return 'bg-purple-500';
  if (text.includes('deadline')) return 'bg-pink-500';

  // Default color based on day of week to ensure some variety
  // For import since they wont have any colors...
  const dayOfWeek = event.start.getDay();
  const colors: FrontEndEventColor[] = [
    'bg-blue-500',
    'bg-indigo-500',
    'bg-purple-500',
    'bg-pink-500',
    'bg-red-500',
    'bg-yellow-500',
    'bg-green-500',
  ];

  return colors[dayOfWeek % colors.length];
}
