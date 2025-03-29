'use client';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogTitle,
    DialogHeader,
    DialogFooter,
  } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';



interface CreateCalendarModalProps {
    isOpen: boolean;
    onClose: () => void;
    onCreate: (calendarName: string, calendarDescription: string, calendarColor: string) => Promise<void>;
    onError: (error: string) => void;
    }

export function CreateCalendarModal(props : CreateCalendarModalProps) {
    const [calendarName, setCalendarName] = useState('');
    const [calendarDescription, setCalendarDescription] = useState('');
    const handleCreate = () => {
        if (calendarName.trim() === '') {
            props.onError('Calendar name is required');
            return;
        }
        if (calendarDescription.trim() === '') {
            props.onError('Calendar description is required');
            return;
        }
        props.onCreate(calendarName, calendarDescription, '');
        props.onClose();
    };

    return (
        <Dialog open={props.isOpen} onOpenChange={props.onClose}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Create Calendar</DialogTitle>
                    <DialogDescription>
                        Create a new calendar by providing a name and description.
                    </DialogDescription>
                </DialogHeader>
                <form>
                <div className="space-y-2">
                    <Label htmlFor="calendarName">Calendar Name</Label>
                    <Input
                        id="calendarName"
                        type="text"
                        placeholder="Calendar Name"
                        value={calendarName}
                        onChange={(e) => setCalendarName(e.target.value)}
                        required
                        style={{ textAlign: 'left' }}
                    />
                    <Label htmlFor="calendarDescription">Calendar Description</Label>
                    <Textarea
                        id="calendarDescription"
                        style={{ height: '100px', textAlign: 'left' }}
                        placeholder="Calendar Description"
                        value={calendarDescription}
                        onChange={(e) => setCalendarDescription(e.target.value)}
                        required
                    />
                </div>
                </form>
                <DialogFooter>
                    <Button 
                    onClick={handleCreate}
                    type="button"
                    variant="outline">Create</Button>
                    <Button 
                    onClick={props.onClose}
                    type="button"
                    variant="outline">Cancel</Button>
                </DialogFooter>
            
            </DialogContent>
        </Dialog>
    );
}