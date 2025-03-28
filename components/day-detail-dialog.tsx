'use client';

import { format } from 'date-fns';
import { MapPin, Users, Edit, Plus, CheckCircle2, Circle, Trash2 } from 'lucide-react';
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
  handleEventClick: (event: FrontEndEvent) => void;
  handleEventDelete: (event: FrontEndEvent) => void;
  handleTaskDelete: (task: FrontEndTask) => void;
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
  handleEventClick,
  handleEventDelete,
  handleTaskDelete,
}: DayDetailDialogProps) {
  const enhancedEvents = events.map((event) => ({
    ...event,
    location: event.location || 'No location specified',
    description: event.description || 'No description available',
    attendees: event.attendees || [
      { name: 'Alex', avatar: '/placeholder.svg?height=32&width=32' },
      { name: 'Sam', avatar: '/placeholder.svg?height=32&width=32' },
    ],
  }));

  const sortedTasks = [...tasks].sort((a, b) => {
    if (a.completed !== b.completed) {
      return a.completed ? 1 : -1;
    }
    return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px] max-h-[80vh] overflow-hidden flex flex-col">
        <DialogHeader className="flex-shrink-0">
          <DialogTitle className="text-xl font-bold">
            {format(date, 'EEEE, MMMM d, yyyy')}
          </DialogTitle>
        </DialogHeader>

        <Tabs defaultValue="events" className="flex flex-col flex-1 overflow-hidden">
          <TabsList className="grid flex-shrink-0 w-full grid-cols-2">
            <TabsTrigger value="events">Events ({events.length})</TabsTrigger>
            <TabsTrigger value="tasks">Tasks ({tasks.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="events" className="flex-1 data-[state=active]:flex flex-col overflow-hidden">
            <ScrollArea className="w-full h-full px-4">
              {enhancedEvents.length > 0 ? (
                <div className="py-4 pr-1 space-y-6">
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
                          <MapPin className="w-4 h-4 text-muted-foreground" />
                          <span>{event.location}</span>
                        </div>

                        <div className="flex items-start gap-2">
                          <Users className="w-4 h-4 text-muted-foreground" />
                          <div className="flex flex-wrap gap-1">
                            {event.attendees.map((attendee, i) => (
                              <Avatar key={i} className="w-6 h-6">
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
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="flex-1"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleEventClick(event);
                          }}
                        >
                          <Edit className="w-3 h-3 mr-2" />
                          Edit
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm"
                          className="flex-1 text-destructive hover:text-destructive"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleEventDelete(event);
                          }}
                        >
                          <Trash2 className="w-3 h-3 mr-2" />
                          Supprimer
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
                      <Plus className="w-4 h-4 mr-2" />
                      Add Event
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center h-32 gap-2 py-8 text-center">
                  <p className="text-muted-foreground">
                    No events scheduled for this day
                  </p>
                  <Button variant="default" size="sm" onClick={addEvent}>
                    <Plus className="w-4 h-4 mr-2" />
                    Add Event
                  </Button>
                </div>
              )}
            </ScrollArea>
          </TabsContent>

          <TabsContent value="tasks" className="flex-1 data-[state=active]:flex flex-col overflow-hidden">
            <ScrollArea className="w-full h-full px-4">
              {sortedTasks.length > 0 ? (
                <div className="py-4 pr-1 space-y-6">
                  {sortedTasks.map((task) => (
                    <div
                      key={task.id}
                      className="space-y-3"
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
                            <CheckCircle2 className="w-5 h-5 text-green-500" />
                          ) : (
                            <Circle className="w-5 h-5 text-muted-foreground" />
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
                          <p className="mt-1 text-sm text-muted-foreground">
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
                      
                      <div className="flex gap-2 mt-2">
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="flex-1"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleTaskClick(task);
                          }}
                        >
                          <Edit className="w-3 h-3 mr-2" />
                          Edit
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm"
                          className="flex-1 text-destructive hover:text-destructive"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleTaskDelete(task);
                          }}
                        >
                          <Trash2 className="w-3 h-3 mr-2" />
                          Supprimer
                        </Button>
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
                      <Plus className="w-4 h-4 mr-2" />
                      Add Task
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center h-32 gap-2 py-8 text-center">
                  <p className="text-muted-foreground">No tasks for this day</p>
                  <Button variant="default" size="sm" onClick={addTask}>
                    <Plus className="w-4 h-4 mr-2" />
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
