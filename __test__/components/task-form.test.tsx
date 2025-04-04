import React from 'react';
import { render, screen } from '@testing-library/react';
import { TaskForm } from '@/components/task-form';
import '@testing-library/jest-dom';
import {
  FrontEndTask,
  FrontEndEventColor,
  EventTaskType,
} from '@/types/calendus-type';

// mock all needed UI components
jest.mock('@/components/ui/dialog', () => ({
  Dialog: ({ children, open }: { children: React.ReactNode; open: boolean }) =>
    open ? <div data-testid="dialog">{children}</div> : null,
  DialogContent: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="dialog-content">{children}</div>
  ),
  DialogHeader: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="dialog-header">{children}</div>
  ),
  DialogTitle: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="dialog-title">{children}</div>
  ),
  DialogDescription: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="dialog-description">{children}</div>
  ),
  DialogFooter: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="dialog-footer">{children}</div>
  ),
}));

jest.mock('@/components/ui/popover', () => ({
  Popover: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="popover">{children}</div>
  ),
  PopoverTrigger: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="popover-trigger">{children}</div>
  ),
  PopoverContent: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="popover-content">{children}</div>
  ),
}));

jest.mock('@/components/ui/button', () => ({
  Button: ({ children, type, onClick, variant, className }: any) => (
    <button
      data-testid="button"
      data-variant={variant}
      className={className}
      type={type}
      onClick={onClick}
    >
      {children}
    </button>
  ),
}));

jest.mock('@/components/ui/input', () => ({
  Input: (props: any) => <input data-testid="input" {...props} />,
}));

jest.mock('@/components/ui/label', () => ({
  Label: ({
    children,
    htmlFor,
  }: {
    children: React.ReactNode;
    htmlFor?: string;
  }) => (
    <label data-testid="label" htmlFor={htmlFor}>
      {children}
    </label>
  ),
}));

jest.mock('@/components/ui/textarea', () => ({
  Textarea: (props: any) => <textarea data-testid="textarea" {...props} />,
}));

jest.mock('@/components/ui/select', () => ({
  Select: ({ children, value, onValueChange }: any) => (
    <div
      data-testid="select"
      data-value={value}
      onClick={() => onValueChange && onValueChange('test-value')}
    >
      {children}
    </div>
  ),
  SelectTrigger: ({ children }: any) => (
    <div data-testid="select-trigger">{children}</div>
  ),
  SelectValue: ({ placeholder }: any) => (
    <div data-testid="select-value">{placeholder}</div>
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

jest.mock('@/components/ui/checkbox', () => ({
  Checkbox: ({ checked, onCheckedChange, id }: any) => (
    <input
      type="checkbox"
      data-testid="checkbox"
      id={id}
      checked={checked}
      onChange={() => onCheckedChange && onCheckedChange(!checked)}
    />
  ),
}));

jest.mock('@/components/ui/date-picker', () => ({
  CalendarDatePicker: ({ value, setValue }: any) => (
    <div
      data-testid="date-picker"
      onClick={() =>
        setValue && setValue({ startDate: new Date(), endDate: new Date() })
      }
    >
      Date Picker
    </div>
  ),
}));

jest.mock('@/lib/utils', () => ({
  cn: (...classes: any[]) => classes.filter(Boolean).join(' '),
}));

describe('TaskForm Component', () => {
  const mockTask: FrontEndTask = {
    id: '123',
    title: 'Test Task',
    description: 'Task description',
    dueDate: new Date(),
    type: 'WORK' as EventTaskType,
    color: 'bg-blue-500' as FrontEndEventColor,
    completed: false,
    durationInHours: 1,
    startBeforeDeadline: 1,
  };

  beforeEach(() => {
    jest.spyOn(console, 'log').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('renders without crashing', () => {
    const { container } = render(
      <TaskForm
        initialTask={null}
        open={true}
        onOpenChange={() => {}}
        onSubmit={() => {}}
        selectedDate={new Date()}
      />,
    );

    expect(screen.getByTestId('dialog-content')).toBeInTheDocument();
    expect(screen.getByTestId('dialog-title')).toBeInTheDocument();
    expect(screen.getByText('Create New Task')).toBeInTheDocument();
  });

  it('renders with task data when editing', () => {
    render(
      <TaskForm
        initialTask={mockTask}
        open={true}
        onOpenChange={() => {}}
        onSubmit={() => {}}
        selectedDate={new Date()}
      />,
    );

    expect(screen.getByTestId('dialog-title')).toBeInTheDocument();
    expect(screen.getByText('Edit Task')).toBeInTheDocument();
    // Check for form elements
    expect(screen.getByTestId('dialog-content')).toBeInTheDocument();
  });
});
