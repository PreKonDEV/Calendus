'use client';

import { format } from 'date-fns';
import { Edit, Trash2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Checkbox } from '@/components/ui/checkbox';
import { FrontEndTask } from '@/types/calendus-type';

interface TaskDetailDialogProps {
  task: FrontEndTask | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onEditTask: () => void;
  onDeleteTask: () => void;
  onToggleCompletion: () => void;
}

export function TaskDetailDialog({
  task,
  open,
  onOpenChange,
  onEditTask,
  onDeleteTask,
  onToggleCompletion,
}: TaskDetailDialogProps) {
  if (!task) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold flex items-center">
            <span className={`w-3 h-3 rounded-full mr-2 ${task.color}`} />
            Task Details
          </DialogTitle>
        </DialogHeader>

        <ScrollArea className="max-h-[60vh] pr-4">
          <div className="space-y-6 py-4">
            <div className="space-y-3">
              <h3
                className={`text-lg font-medium leading-none ${task.completed ? 'line-through' : ''}`}
              >
                {task.title}
              </h3>
              <div className="flex items-center">
                <span className="text-sm text-muted-foreground">
                  Due: {format(new Date(task.dueDate), 'PPP')}
                </span>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              <Checkbox
                id="task-completed"
                checked={task.completed}
                onCheckedChange={onToggleCompletion}
              />
              <label
                htmlFor="task-completed"
                className="text-sm cursor-pointer"
              >
                {task.completed ? 'Completed' : 'Mark as completed'}
              </label>
            </div>

            {task.description && (
              <div className="space-y-1">
                <h4 className="text-sm font-medium">Description</h4>
                <p
                  className={`text-sm text-muted-foreground ${task.completed ? 'line-through' : ''}`}
                >
                  {task.description}
                </p>
              </div>
            )}

            <Separator />

            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                className="w-full"
                onClick={onEditTask}
              >
                <Edit className="mr-2 h-3 w-3" />
                Edit
              </Button>
            </div>
            <div className="flex gap-2">
              <Button
                variant="destructive"
                size="sm"
                className="w-full"
                onClick={onDeleteTask}
              >
                <Trash2 className="mr-2 h-3 w-3" />
                Delete
              </Button>
            </div>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
