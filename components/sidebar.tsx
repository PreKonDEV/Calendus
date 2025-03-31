'use client';
import Link from 'next/link';
import { Calendar, PlusCircle, X, CheckSquare, Upload, User, LogOut, Settings } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ThemeToggle } from '@/components/theme-toggle';
import { useRef, useState, useEffect } from 'react';
import { RequestImportCalendarPayload } from '@/app/api/import-calendar/route';
import { CreateCalendarModal } from '@/components/create-calendar-modal';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { SignedIn, useClerk } from '@clerk/nextjs';

interface SidebarProps {
  open: boolean;
  setOpen: (open: boolean) => void;
  currentView?: 'month' | 'week' | 'day' | 'tasks';
  onViewChange?: (view: 'month' | 'week' | 'day' | 'tasks') => void;
  onCalendarChange?: (calendarId: string) => void;
  calendars?: { id: string; name: string; description: string | null }[];
  currentCalendarId?: string;
}

export function Sidebar({
  open,
  setOpen,
  currentView = 'month',
  onViewChange,
  onCalendarChange,
  calendars = [],
  currentCalendarId,
}: SidebarProps) {
  const [isCreateCalendarOpen, setIsCreateCalendarOpen] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { signOut } = useClerk();

  const handleCreateCalendar = async (
    calendarName: string,
    calendarDescription: string,
    calendarColor: string,
  ) => {
    fetch('/api/create_calendar', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        calendarName,
        calendarDescription,
        calendarColor,
      }),
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error('Failed to create calendar');
        }
        return response.json();
      })
      .then((data) => {
        console.log('Calendar created:', data);
        onCalendarChange?.(data.calendarId); // Call the onCalendarChange callback with the new calendar ID
      });
  };

  const handleViewChange = (view: 'month' | 'week' | 'day' | 'tasks') => {
    if (onViewChange) {
      onViewChange(view);
    }
  };

  // Function to handle calendar creation
  const handleCreateCalendarClick = () => {
    setIsCreateCalendarOpen(true);
  };

  // Function to handle file selection and import
  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setIsImporting(true);
      const fileContent = await readFileAsText(file);

      const response = await fetch('/api/import-calendar', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          icsString: fileContent,
        } as RequestImportCalendarPayload),
      });

      if (!response.ok) {
        throw new Error('Failed to import calendar');
      }

      window.location.reload();
    } catch (error) {
      console.error('Error importing calendar:', error);
    } finally {
      setIsImporting(false);

      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const readFileAsText = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsText(file);
    });
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleCalendarChange = async (calendarId: string) => {
    if (onCalendarChange) {
      // Call the API to update active calendar
      try {
        const response = await fetch('/api/calendar-switch', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ calendarId }),
        });

        if (!response.ok) {
          throw new Error('Failed to switch calendar');
        }

        onCalendarChange(calendarId);
      } catch (error) {
        console.error('Error switching calendar:', error);
      }
    }
  };

  return (
    <>
      <input
        title="Import Calendar"
        type="file"
        ref={fileInputRef}
        onChange={handleFileSelect}
        accept=".ics"
        className="hidden"
      />

      {/* Render the CreateCalendarModal */}
      {isCreateCalendarOpen && (
        <CreateCalendarModal
          isOpen={isCreateCalendarOpen}
          onClose={() => setIsCreateCalendarOpen(false)}
          onCreate={handleCreateCalendar}
          onError={(error) => console.error('Error creating calendar:', error)}
        />
      )}

      {/* Bouton de fermeture sur mobile*/}
      {open && (
        <div
          className="fixed inset-0 z-40 bg-background/80 backdrop-blur-sm md:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      {/* Barre latérale */}
      <div
        className={cn(
          'fixed inset-y-0 left-0 z-50 w-64 transform border-r bg-card p-4 shadow-lg transition-transform duration-200 ease-in-out md:relative md:translate-x-0 h-screen',
          open ? 'translate-x-0' : '-translate-x-full',
        )}
      >
        
        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 font-semibold">
            <span>Calendar View</span>
          </Link>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setOpen(false)}
            className="md:hidden"
          >
            <X className="w-4 h-4" />
            <span className="sr-only">Close sidebar</span>
          </Button>
        </div>

        {/* Calendar selector */}
        {calendars.length > 0 && (
          <div className="mt-4">
            <Select
              value={currentCalendarId}
              onValueChange={handleCalendarChange}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Select a calendar" />
              </SelectTrigger>
              <SelectContent>
                {calendars.map((calendar) => (
                  <SelectItem key={calendar.id} value={calendar.id}>
                    {calendar.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}

        <div className="mt-6 space-y-2">
          <Button
            className="justify-start w-full gap-2"
            onClick={handleCreateCalendarClick}
          >
            <PlusCircle className="w-4 h-4" />
            <span>Créer un calendrier</span>
          </Button>
          <Button
            className="justify-start w-full gap-2"
            onClick={handleImportClick}
            disabled={isImporting}
          >
            <Upload className="w-4 h-4" />
            {isImporting ? 'Importing...' : 'Import Calendar'}
          </Button>
          
          {/* Add profile button */}
          <Button
            className="justify-start w-full gap-2"
            variant="ghost"
            onClick={() => window.location.href = '/profil'}
          >
            <User className="w-4 h-4" />
            Profile
          </Button>
        </div>

        <ScrollArea className="h-auto py-4">
          <div className="space-y-6">
            <div>
              <ul className="space-y-1">
                <li>
                  <button
                    onClick={() => handleViewChange('month')}
                    className={cn(
                      'flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm hover:bg-accent hover:text-accent-foreground',
                      currentView === 'month'
                        ? 'bg-accent text-accent-foreground font-medium'
                        : 'text-muted-foreground',
                    )}
                  >
                    <Calendar className="w-4 h-4" />
                    Month
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => handleViewChange('week')}
                    className={cn(
                      'flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm hover:bg-accent hover:text-accent-foreground',
                      currentView === 'week'
                        ? 'bg-accent text-accent-foreground font-medium'
                        : 'text-muted-foreground',
                    )}
                  >
                    <Calendar className="w-4 h-4" />
                    Week
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => handleViewChange('day')}
                    className={cn(
                      'flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm hover:bg-accent hover:text-accent-foreground',
                      currentView === 'day'
                        ? 'bg-accent text-accent-foreground font-medium'
                        : 'text-muted-foreground',
                    )}
                  >
                    <Calendar className="w-4 h-4" />
                    Day
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => handleViewChange('tasks')}
                    className={cn(
                      'flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm hover:bg-accent hover:text-accent-foreground',
                      currentView === 'tasks'
                        ? 'bg-accent text-accent-foreground font-medium'
                        : 'text-muted-foreground',
                    )}
                  >
                    <CheckSquare className="w-4 h-4" />
                    Tasks
                  </button>
                </li>
              </ul>
            </div>
          </div>
        </ScrollArea>

        <div className="px-4 py-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Theme</span>
            <ThemeToggle />
          </div>
        </div>

        {/* Replace User Name with Logout Button */}
        <div className="absolute bottom-4 left-4 right-4">
        <div className='w-full mb-4'>
          <Button onClick={() => window.location.href = '/profil'} className="flex items-center justify-between w-full gap-2 font-semibold">
            
            <span>Aller vers le profil</span>
            <User className="w-4 h-4" />
          </Button>
          
        </div>
          <SignedIn>
            <Button 
              variant="destructive" 
              className="justify-start w-full gap-2 p-2"
              onClick={() => signOut()}
            >
              <LogOut className="w-4 h-4" />
              <span>Se déconnecter</span>
            </Button>
          </SignedIn>
        </div>
      </div>
    </>
  );
}
