'use client';

import { format } from 'date-fns';
import { FrontEndTask } from '@/types/calendus-type';
import { Checkbox } from '@/components/ui/checkbox';

interface CalendarTaskViewProps {
  tasks: FrontEndTask[];
  handleTaskClick: (task: FrontEndTask) => void;
  handleTaskCompletionToggle: (task: FrontEndTask) => void;
}

export function CalendarTaskView({
  tasks,
  handleTaskClick,
  handleTaskCompletionToggle,
}: CalendarTaskViewProps) {
  // Group tasks by completion status
  const completedTasks = tasks.filter((task) => task.completed);
  const pendingTasks = tasks.filter((task) => !task.completed);

  // Sort tasks by due date
  const sortByDueDate = (a: FrontEndTask, b: FrontEndTask) => {
    return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
  };

  const sortedPendingTasks = pendingTasks.sort(sortByDueDate);
  const sortedCompletedTasks = completedTasks.sort(sortByDueDate).reverse();

  return (
    <div className="flex-1 flex flex-col h-full p-4 overflow-hidden">
      <div className="flex-1 overflow-auto">
        <div className="space-y-6">
          {/* Pending Tasks */}
          <h3 className="text-lg font-semibold p-6 pb-2">
            Pending Tasks ({pendingTasks.length})
          </h3>
          <div className="p-6 pt-2">
            {sortedPendingTasks.length > 0 ? (
              <div className="space-y-4">
                {sortedPendingTasks.map((task) => (
                  <div
                    key={task.id}
                    className="p-3 border rounded cursor-pointer hover:bg-accent/10 transition-colors"
                    onClick={() => handleTaskClick(task)}
                  >
                    <div className="flex items-start gap-2">
                      <div className="pt-0.5">
                        <Checkbox
                          checked={task.completed}
                          onCheckedChange={() => {
                            handleTaskCompletionToggle(task);
                          }}
                          onClick={(e) => {
                            e.stopPropagation();
                          }}
                        />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center">
                          <span
                            className={`w-2 h-2 rounded-full mr-2 ${task.color}`}
                          />
                          <div className="font-medium">{task.title}</div>
                        </div>
                        <div className="text-sm text-muted-foreground mt-1">
                          Due: {format(new Date(task.dueDate), 'MMM d, yyyy')}
                        </div>
                        {task.description && (
                          <div className="mt-2 text-sm">{task.description}</div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-4 text-muted-foreground">
                No pending tasks
              </div>
            )}
          </div>
        </div>

        {/* Completed Tasks */}
        <h3 className="text-lg font-semibold p-6 pb-2">
          Completed Tasks ({completedTasks.length})
        </h3>
        <div className="p-6 pt-2">
          {sortedCompletedTasks.length > 0 ? (
            <div className="space-y-4">
              {sortedCompletedTasks.map((task) => (
                <div
                  key={task.id}
                  className="p-3 border rounded cursor-pointer hover:bg-accent/10 transition-colors opacity-70"
                  onClick={() => handleTaskClick(task)}
                >
                  <div className="flex items-start gap-2">
                    <div className="pt-0.5">
                      <Checkbox
                        checked={task.completed}
                        onCheckedChange={() => {
                          handleTaskCompletionToggle(task);
                        }}
                        onClick={(e) => {
                          e.stopPropagation();
                        }}
                      />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center">
                        <span
                          className={`w-2 h-2 rounded-full mr-2 ${task.color}`}
                        />
                        <div className="font-medium line-through">
                          {task.title}
                        </div>
                      </div>
                      <div className="text-sm text-muted-foreground mt-1">
                        Due: {format(new Date(task.dueDate), 'MMM d, yyyy')}
                      </div>
                      {task.description && (
                        <div className="mt-2 text-sm line-through">
                          {task.description}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-4 text-muted-foreground">
              No completed tasks
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
