'use client';

import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Select, SelectTrigger, SelectItem, SelectValue, SelectContent } from '@/components/ui/select';
import { FrontEndTask } from '@/types/calendus-type';
import { useState } from 'react';

interface GenerateModalProps {
  onOpenChange: (open: boolean) => void;
  onSubmit: () => void;
  tasks : FrontEndTask[];
  ruleSets: { id: string; name: string }[];
}

/**
    * GenerateModal component
    * This component is used to generate a task schedule based on the selected ruleset.
    * It includes a form with fields for due date, task color, task type, description, duration, and completion status.
    * It also includes a button to submit the form and generate the task schedule.
    *   
    *  @param {function} onOpenChange - Function to change the open state of the modal.
    *  @param {function} onSubmit - Function to handle the submission of the form.
    *  @param {Array} tasks - Array of tasks to be displayed in the modal.
    *  @param {Array} ruleSets - Array of rulesets to be displayed in the modal.
    * 
 */
export function GenerateModal(props: GenerateModalProps) {
    const { onOpenChange, onSubmit, tasks, ruleSets} = props;
    const [selectedTask, setSelectedTask] = useState<FrontEndTask | null>(null);
    const [selectedRuleSet, setSelectedRuleSet] = useState<string | null>(null);
    console.log(tasks);
    console.log(ruleSets);
    console.log(tasks.map((task) => task.title));
    console.log(ruleSets.map((ruleSet) => ruleSet.name));
    return (
        <Dialog open={true} onOpenChange={onOpenChange}>
        <DialogContent className="sm:max-w-[550px]">
            <DialogHeader>
            <DialogTitle>
                Generate Task Schedule
            </DialogTitle>
            <DialogDescription>
                Generate a Schedule for your task based on the selected ruleset.
            </DialogDescription>
            </DialogHeader>

            <form onSubmit={onSubmit} className="py-4 space-y-4">
                <Label>Select Task </Label>
                <Select>
                <SelectTrigger>
                    {tasks.map((task) => (
                        <SelectValue key={task.id} >
                            {task.title}
                        </SelectValue>
                    ))}
                </SelectTrigger>
                <SelectContent>
                    {tasks.map((task) => (
                        <SelectItem key={task.id} value={task.id}>
                            {task.title}
                        </SelectItem>
                    ))}
                </SelectContent>
                </Select>
                <Label> Select Rulsets to apply </Label>
                <Select>
                <SelectTrigger>
                    {props.ruleSets.map((ruleSet) => (
                        <SelectValue key={ruleSet.id}>
                            {ruleSet.name}
                        </SelectValue>
                    ))}
                </SelectTrigger>
                <SelectContent>
                    {props.ruleSets.map((ruleSet) => (
                        <SelectItem key={ruleSet.id} value={ruleSet.id}>
                            {ruleSet.name}
                        </SelectItem>
                    ))}
                </SelectContent>
                </Select>
            </form>     
            <DialogFooter>
                <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                >
                Cancel
                </Button>
                <Button type="submit">
                    Submit
                </Button>
            </DialogFooter>
            
        </DialogContent>
        </Dialog>
    );
}

