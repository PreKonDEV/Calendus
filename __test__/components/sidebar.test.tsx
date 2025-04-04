import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { Sidebar } from '@/components/sidebar';
import '@testing-library/jest-dom';

// Mock fetch API
global.fetch = jest.fn(() =>
  Promise.resolve({
    ok: true,
    json: () =>
      Promise.resolve({
        ruleSets: [],
        calendars: [],
      }),
  }),
) as jest.Mock;

// mock all needed UI components
jest.mock('@/components/theme-toggle', () => ({
  ThemeToggle: () => <div data-testid="theme-toggle">Theme Toggle</div>,
}));

jest.mock('@/components/create-calendar-modal', () => ({
  CreateCalendarModal: ({ isOpen, onClose, onCreate }: any) =>
    isOpen ? (
      <div data-testid="create-calendar-modal">
        <button
          onClick={() =>
            onCreate('Test Calendar', 'Test Description', '#000000')
          }
        >
          Create
        </button>
        <button onClick={onClose}>Cancel</button>
      </div>
    ) : null,
}));

jest.mock('@/components/generate-modal', () => ({
  GenerateModal: ({ isOpen, onClose, onGenerateComplete }: any) =>
    isOpen ? (
      <div data-testid="generate-modal">
        <button onClick={() => onGenerateComplete && onGenerateComplete()}>
          Generate
        </button>
        <button onClick={onClose}>Cancel</button>
      </div>
    ) : null,
}));

jest.mock('@/components/ui/button', () => ({
  Button: ({ children, onClick, className, variant, size }: any) => (
    <button
      data-testid="button"
      onClick={onClick}
      className={className}
      data-variant={variant}
      data-size={size}
    >
      {children}
    </button>
  ),
}));

jest.mock('@/components/ui/scroll-area', () => ({
  ScrollArea: ({ children, className }: any) => (
    <div data-testid="scroll-area" className={className}>
      {children}
    </div>
  ),
}));

jest.mock('@/components/ui/select', () => ({
  Select: ({ children, value, onValueChange }: any) => (
    <div data-testid="select" data-value={value}>
      {children}
      <select
        title="Select Calendar"
        onChange={(e) => onValueChange && onValueChange(e.target.value)}
      >
        <option value="1">Calendar 1</option>
      </select>
    </div>
  ),
  SelectTrigger: ({ children, className }: any) => (
    <div data-testid="select-trigger" className={className}>
      {children}
    </div>
  ),
  SelectValue: ({ placeholder }: any) => (
    <span data-testid="select-value">{placeholder}</span>
  ),
  SelectContent: ({ children }: any) => (
    <div data-testid="select-content">{children}</div>
  ),
  SelectItem: ({ children, value }: any) => (
    <div data-testid="select-item" data-value={value}>
      {children}
    </div>
  ),
}));

jest.mock('@/components/ui/use-toast', () => ({
  toast: jest.fn(),
}));

jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: jest.fn(),
  }),
  usePathname: () => '/',
}));

jest.mock('@clerk/nextjs', () => ({
  SignedIn: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="signed-in">{children}</div>
  ),
  useClerk: () => ({
    signOut: jest.fn(),
  }),
}));

jest.mock('@/lib/utils', () => ({
  cn: (...classes: any[]) => classes.filter(Boolean).join(' '),
}));

jest.mock('lucide-react', () => ({
  Calendar: () => <div data-testid="calendar-icon" />,
  PlusCircle: () => <div data-testid="plus-circle-icon" />,
  X: () => <div data-testid="x-icon" />,
  CheckSquare: () => <div data-testid="check-square-icon" />,
  Upload: () => <div data-testid="upload-icon" />,
  User: () => <div data-testid="user-icon" />,
  LogOut: () => <div data-testid="logout-icon" />,
}));

describe('Sidebar Component', () => {
  const mockCalendars = [
    { id: '1', name: 'Calendar 1', description: 'Test calendar' },
  ];

  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(console, 'log').mockImplementation(() => {});
    jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  it('renders the sidebar component when open', () => {
    render(
      <Sidebar
        open={true}
        setOpen={() => {}}
        currentView="month"
        onViewChange={() => {}}
        onCalendarChange={() => {}}
        calendars={mockCalendars}
        currentCalendarId="1"
        onGenerateComplete={() => {}}
      />,
    );

    expect(screen.getByText('Calendar View')).toBeInTheDocument();
    expect(screen.getByTestId('theme-toggle')).toBeInTheDocument();
  });

  it('displays view selection buttons', () => {
    render(
      <Sidebar
        open={true}
        setOpen={() => {}}
        currentView="month"
        onViewChange={() => {}}
        onCalendarChange={() => {}}
        calendars={mockCalendars}
        currentCalendarId="1"
        onGenerateComplete={() => {}}
      />,
    );

    expect(screen.getByText('Month')).toBeInTheDocument();
    expect(screen.getByText('Week')).toBeInTheDocument();
    expect(screen.getByText('Day')).toBeInTheDocument();
    expect(screen.getByText('Tasks')).toBeInTheDocument();
  });

  it('calls onViewChange when a view is selected', () => {
    const mockOnViewChange = jest.fn();

    render(
      <Sidebar
        open={true}
        setOpen={() => {}}
        currentView="month"
        onViewChange={mockOnViewChange}
        onCalendarChange={() => {}}
        calendars={mockCalendars}
        currentCalendarId="1"
        onGenerateComplete={() => {}}
      />,
    );

    fireEvent.click(screen.getByText('Week'));
    expect(mockOnViewChange).toHaveBeenCalledWith('week');
  });
});
