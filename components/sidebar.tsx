'use client';
import Link from 'next/link';
import {
  Calendar,
  PlusCircle,
  X,
  CheckSquare,
  Upload,
  User,
  LogOut,
  BarChart,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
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
import { GenerateModal } from '@/components/generate-modal';
import { toast } from '@/components/ui/use-toast';

interface SidebarProps {
  open: boolean;
  setOpen: (open: boolean) => void;
  currentView?: 'month' | 'week' | 'day' | 'tasks' | 'generated' | 'statistics';
  onViewChange?: (
    view: 'month' | 'week' | 'day' | 'tasks' | 'generated' | 'statistics',
  ) => void;
  onCalendarChange?: (calendarId: string) => void;
  calendars?: { id: string; name: string; description: string | null }[];
  currentCalendarId?: string;
  onGenerateComplete?: () => void;
}

export function Sidebar({
  open,
  setOpen,
  currentView = 'month',
  onViewChange,
  onCalendarChange,
  calendars = [],
  currentCalendarId,
  onGenerateComplete,
}: SidebarProps) {
  const [isCreateCalendarOpen, setIsCreateCalendarOpen] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { signOut } = useClerk();
  const [isGenerateModalOpen, setIsGenerateModalOpen] = useState(false);
  const [ruleSets, setRuleSets] = useState([]);
  const [fetchedCalendars, setFetchedCalendars] = useState<
    { id: string; name: string }[]
  >([]);
  const [fetchedCalendarId, setFetchedCalendarId] = useState<string>('');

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

  const handleViewChange = (
    view: 'month' | 'week' | 'day' | 'tasks' | 'generated' | 'statistics',
  ) => {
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

  const handleGenerateClick = async () => {
    console.log('Opening generate modal with rule sets:', ruleSets);
    try {
      const calendarData = await fetchCalendars();
      setFetchedCalendars(calendarData);

      const calendarId = await fetchCurrentCalendarId();
      setFetchedCalendarId(calendarId);

      setIsGenerateModalOpen(true);
    } catch (error) {
      console.error('Error fetching calendar data:', error);
      toast({
        title: 'Error',
        description: 'Failed to load calendar data',
        variant: 'destructive',
      });
    }
  };

  const fetchCalendars = async () => {
    try {
      console.log('Fetching calendars...');
      const response = await fetch('/api/user-calendars');
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error('Calendar API error:', response.status, errorData);
        throw new Error(`Failed to fetch calendars: ${response.status}`);
      }
      const data = await response.json();
      console.log('Raw calendars data:', data);

      // The API returns { calendars: [...] } where each calendar might have a different structure
      // Map to the format needed by the GenerateModal
      const formattedCalendars = (data.calendars || []).map(
        (calendar: any) => ({
          id: calendar.id,
          name: calendar.name || 'Unnamed Calendar',
        }),
      );

      console.log('Formatted calendars for modal:', formattedCalendars);
      return formattedCalendars;
    } catch (error) {
      console.error('Error in fetchCalendars:', error);
      throw error;
    }
  };

  const fetchCurrentCalendarId = async () => {
    try {
      // First try to get calendars
      const calendars = await fetchCalendars();
      if (calendars && calendars.length > 0) {
        // Return the ID of the first calendar or the currently selected one
        return currentCalendarId || calendars[0]?.id || '';
      }
      return '';
    } catch (error) {
      console.error('Error in fetchCurrentCalendarId:', error);
      throw error;
    }
  };

  const fetchRuleSets = async () => {
    try {
      console.log('Fetching rule sets...');
      const response = await fetch('/api/rules/list');
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error('Error response:', response.status, errorData);
        throw new Error(`Failed to fetch rule sets: ${response.status}`);
      }
      const data = await response.json();
      console.log('Rule sets fetched:', data);
      setRuleSets(data);
    } catch (error) {
      console.error('Error fetching rule sets:', error);
    }
  };

  useEffect(() => {
    if (isGenerateModalOpen) {
      fetchRuleSets();
    }
  }, [isGenerateModalOpen]);

  // Add a new useEffect to fetch rule sets when the component mounts
  useEffect(() => {
    fetchRuleSets();
  }, []);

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
            onClick={handleGenerateClick}
          >
            <PlusCircle className="w-4 h-4" />
            <span>Generate</span>
          </Button>
          <Button
            className="justify-start w-full gap-2"
            onClick={handleImportClick}
            disabled={isImporting}
          >
            <Upload className="w-4 h-4" />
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
                <li>
                  <button
                    onClick={() => handleViewChange('generated')}
                    className={cn(
                      'flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm hover:bg-accent hover:text-accent-foreground',
                      currentView === 'generated'
                        ? 'bg-accent text-accent-foreground font-medium'
                        : 'text-muted-foreground',
                    )}
                  >
                    <Calendar className="w-4 h-4" />
                    Generated
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => handleViewChange('statistics')}
                    className={cn(
                      'flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm hover:bg-accent hover:text-accent-foreground',
                      currentView === 'statistics'
                        ? 'bg-accent text-accent-foreground font-medium'
                        : 'text-muted-foreground',
                    )}
                  >
                    <BarChart className="w-4 h-4" />
                    Statistics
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
          <div className="w-full mb-4">
            <Button
              onClick={() => (window.location.href = '/profil')}
              className="flex items-center justify-between w-full gap-2 font-semibold"
            >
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

      {isGenerateModalOpen && (
        <GenerateModal
          isOpen={isGenerateModalOpen}
          onClose={() => setIsGenerateModalOpen(false)}
          calendars={fetchedCalendars}
          ruleSets={ruleSets}
          currentCalendarId={fetchedCalendarId}
          onGenerateComplete={onGenerateComplete}
        />
      )}
    </>
  );
}
