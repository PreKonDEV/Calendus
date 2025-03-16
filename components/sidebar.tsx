'use client';
import Link from 'next/link';
import { Calendar, PlusCircle, X, CheckSquare, Upload } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ThemeToggle } from '@/components/theme-toggle';
import { useRef, useState } from 'react';
import { RequestImportCalendarPayload } from '@/app/api/import-calendar/route';

interface SidebarProps {
  open: boolean;
  setOpen: (open: boolean) => void;
  currentView?: 'month' | 'week' | 'day' | 'tasks';
  onViewChange?: (view: 'month' | 'week' | 'day' | 'tasks') => void;
}

export function Sidebar({
  open,
  setOpen,
  currentView = 'month',
  onViewChange,
}: SidebarProps) {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const _myCalendars = [
    { id: 1, name: 'Personal', color: '#4582ec' },
    { id: 2, name: 'Work', color: '#2fb344' },
  ];

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const _otherCalendars = [
    { id: 3, name: 'Birthdays', color: '#f0ad4e' },
    { id: 4, name: 'Holidays', color: '#d9534f' },
  ];

  // Add state for file upload
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isImporting, setIsImporting] = useState(false);

  // Function to handle view changes
  const handleViewChange = (view: 'month' | 'week' | 'day' | 'tasks') => {
    if (onViewChange) {
      onViewChange(view);
    }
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
          // calendarId is optional, the API will use the default if not provided
        } as RequestImportCalendarPayload),
      });

      if (!response.ok) {
        throw new Error('Failed to import calendar');
      }

      // Reload the page to show the updated calendar
      window.location.reload();
    } catch (error) {
      console.error('Error importing calendar:', error);
    } finally {
      setIsImporting(false);
      // Reset the file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  // Function to read file as text
  const readFileAsText = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = () => reject(new Error('Failed to read file'));
      reader.readAsText(file);
    });
  };

  // Function to trigger file input
  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <>
      {/* Hidden file input for calendar import */}
      <input
        title="Import Calendar"
        type="file"
        ref={fileInputRef}
        onChange={handleFileSelect}
        accept=".ics"
        className="hidden"
      />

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
          'fixed inset-y-0 left-0 z-50 w-64 transform border-r bg-card p-4 shadow-lg transition-transform duration-200 ease-in-out md:relative md:translate-x-0 h-[calc(100vh-56px)]',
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
            <X className="h-4 w-4" />
            <span className="sr-only">Close sidebar</span>
          </Button>
        </div>

        <div className="mt-6 space-y-2">
          <Button className="w-full justify-start gap-2">
            <PlusCircle className="h-4 w-4" />
            Create
          </Button>
          <Button
            className="w-full justify-start gap-2"
            onClick={handleImportClick}
            disabled={isImporting}
          >
            <Upload className="h-4 w-4" />
            {isImporting ? 'Importing...' : 'Import Calendar'}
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
                    <Calendar className="h-4 w-4" />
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
                    <Calendar className="h-4 w-4" />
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
                    <Calendar className="h-4 w-4" />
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
                    <CheckSquare className="h-4 w-4" />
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

        <div className="absolute bottom-4 left-4 right-4">
          <div className="flex items-center gap-3 rounded-md p-2">
            <Avatar className="h-8 w-8">
              <AvatarImage
                src="/placeholder.svg?height=32&width=32"
                alt="User"
              />
              <AvatarFallback>U</AvatarFallback>
            </Avatar>
            <div className="text-sm">
              <p className="font-medium">User Name</p>
              <p className="text-xs text-muted-foreground">user@example.com</p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
