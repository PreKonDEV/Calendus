'use client';

import { format } from 'date-fns';
import { MapPin, Users, Edit, Plus, CheckCircle2, Circle } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';
import { FrontEndEvent, FrontEndTask } from '@/types/calendus-type';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';

interface DayDetailDialogProps {
  date: Date;
  events: FrontEndEvent[];
  tasks: FrontEndTask[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  addEvent: () => void;
  addTask: () => void;
  handleTaskClick: (task: FrontEndTask) => void;
  handleTaskCompletionToggle: (task: FrontEndTask) => void;
}

export function DayDetailDialog({
  date,
  events,
  tasks,
  open,
  onOpenChange,
  addEvent,
  addTask,
  handleTaskClick,
  handleTaskCompletionToggle,
}: DayDetailDialogProps) {
  // Enhance events with additional details for display
  const enhancedEvents = events.map((event) => ({
    ...event,
    location: event.location || 'No location specified',
    description: event.description || 'No description available',
    attendees: event.attendees || [
      { name: 'Alex', avatar: '/placeholder.svg?height=32&width=32' },
      { name: 'Sam', avatar: '/placeholder.svg?height=32&width=32' },
    ],
  }));

  // Sort tasks by due date and completion
  const sortedTasks = [...tasks].sort((a, b) => {
    // Completed tasks go after incomplete tasks
    if (a.completed !== b.completed) {
      return a.completed ? 1 : -1;
    }
    // Then sort by due date
    return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold">
            {format(date, 'EEEE, MMMM d, yyyy')}
          </DialogTitle>
        </DialogHeader>

        <Tabs defaultValue="events">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="events">Events ({events.length})</TabsTrigger>
            <TabsTrigger value="tasks">Tasks ({tasks.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="events">
            <ScrollArea className="max-h-[60vh] pr-4">
              {enhancedEvents.length > 0 ? (
                <div className="space-y-6 py-4">
                  {enhancedEvents.map((event) => (
                    <div key={event.id} className="space-y-5">
                      <div className="flex items-start justify-between">
                        <div className="space-y-1">
                          <h3 className="font-medium leading-none">
                            {event.title}
                          </h3>
                          <p className="text-sm text-muted-foreground">
                            {format(event.start, 'h:mm a')} -{' '}
                            {format(event.end, 'h:mm a')}
                          </p>
                        </div>
                        <div
                          className={`h-3 w-3 rounded-full ${event.color}`}
                        ></div>
                      </div>

                      <div className="grid gap-2 text-sm">
                        <div className="flex items-center gap-2">
                          <MapPin className="h-4 w-4 text-muted-foreground" />
                          <span>{event.location}</span>
                        </div>

                        <div className="flex items-start gap-2">
                          <Users className="h-4 w-4 text-muted-foreground" />
                          <div className="flex flex-wrap gap-1">
                            {event.attendees.map((attendee, i) => (
                              <Avatar key={i} className="h-6 w-6">
                                <AvatarImage
                                  src={attendee.avatar}
                                  alt={attendee.name}
                                />
                                <AvatarFallback className="text-xs">
                                  {attendee.name.charAt(0)}
                                </AvatarFallback>
                              </Avatar>
                            ))}
                          </div>
                        </div>

                        <p className="pt-2 text-sm text-muted-foreground">
                          {event.description}
                        </p>
                      </div>

                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" className="w-full">
                          <Edit className="mr-2 h-3 w-3" />
                          Edit
                        </Button>
                      </div>

                      <Separator />
                    </div>
                  ))}

                  <div className="flex justify-center">
                    <Button
                      variant="default"
                      size="sm"
                      onClick={addEvent}
                      className="w-full"
                    >
                      <Plus className="mr-2 h-4 w-4" />
                      Add Event
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="flex h-32 flex-col items-center justify-center gap-2 py-8 text-center">
                  <p className="text-muted-foreground">
                    No events scheduled for this day
                  </p>
                  <Button variant="default" size="sm" onClick={addEvent}>
                    <Plus className="mr-2 h-4 w-4" />
                    Add Event
                  </Button>
                </div>
              )}
            </ScrollArea>
          </TabsContent>

          <TabsContent value="tasks">
            <ScrollArea className="max-h-[60vh] pr-4">
              {sortedTasks.length > 0 ? (
                <div className="space-y-6 py-4">
                  {sortedTasks.map((task) => (
                    <div
                      key={task.id}
                      className="space-y-3 cursor-pointer"
                      onClick={() => handleTaskClick(task)}
                    >
                      <div className="flex items-start">
                        <div
                          className="mt-1 mr-2 cursor-pointer"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleTaskCompletionToggle(task);
                          }}
                        >
                          {task.completed ? (
                            <CheckCircle2 className="h-5 w-5 text-green-500" />
                          ) : (
                            <Circle className="h-5 w-5 text-muted-foreground" />
                          )}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <h3
                              className={`font-medium leading-none ${task.completed ? 'line-through text-muted-foreground' : ''}`}
                            >
                              {task.title}
                            </h3>
                            <div
                              className={`h-3 w-3 rounded-full ${task.color}`}
                            ></div>
                          </div>
                          <p className="text-sm text-muted-foreground mt-1">
                            Due: {format(new Date(task.dueDate), 'MMM d, yyyy')}
                          </p>
                          {task.description && (
                            <p
                              className={`pt-2 text-sm ${task.completed ? 'line-through text-muted-foreground' : 'text-muted-foreground'}`}
                            >
                              {task.description}
                            </p>
                          )}
                        </div>
                      </div>
                      <Separator />
                    </div>
                  ))}

                  <div className="flex justify-center">
                    <Button
                      variant="default"
                      size="sm"
                      onClick={addTask}
                      className="w-full"
                    >
                      <Plus className="mr-2 h-4 w-4" />
                      Add Task
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="flex h-32 flex-col items-center justify-center gap-2 py-8 text-center">
                  <p className="text-muted-foreground">No tasks for this day</p>
                  <Button variant="default" size="sm" onClick={addTask}>
                    <Plus className="mr-2 h-4 w-4" />
                    Add Task
                  </Button>
                </div>
              )}
            </ScrollArea>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
