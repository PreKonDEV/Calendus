import React from 'react';
import { render } from '@testing-library/react';
import { EventForm } from '@/components/event-form';
import '@testing-library/jest-dom';
import { FrontEndEvent } from '@/types/calendus-type';

// mock all needed UI components
jest.mock('@/components/ui/dialog', () => ({
  Dialog: ({ children }: { children: React.ReactNode }) => (
    <div>{children}</div>
  ),
  DialogContent: ({ children }: { children: React.ReactNode }) => (
    <div>{children}</div>
  ),
  DialogHeader: ({ children }: { children: React.ReactNode }) => (
    <div>{children}</div>
  ),
  DialogTitle: ({ children }: { children: React.ReactNode }) => (
    <div data-testid="dialog-title">{children}</div>
  ),
  DialogFooter: ({ children }: { children: React.ReactNode }) => (
    <div>{children}</div>
  ),
  DialogDescription: ({ children }: { children: React.ReactNode }) => (
    <div>{children}</div>
  ),
}));

jest.mock('@/components/ui/date-picker', () => ({
  CalendarDatePicker: ({ value, setValue }: any) => (
    <div data-testid="date-picker">Date Picker Mock</div>
  ),
}));

jest.mock('@/components/ui/popover', () => ({
  Popover: ({ children }: { children: React.ReactNode }) => (
    <div>{children}</div>
  ),
  PopoverContent: ({ children }: { children: React.ReactNode }) => (
    <div>{children}</div>
  ),
  PopoverTrigger: ({ children }: { children: React.ReactNode }) => (
    <div>{children}</div>
  ),
}));

jest.mock('@/components/ui/select', () => ({
  Select: ({ children, value, onValueChange }: any) => <div>{children}</div>,
  SelectContent: ({ children }: { children: React.ReactNode }) => (
    <div>{children}</div>
  ),
  SelectItem: ({ children, value }: any) => <div>{children}</div>,
  SelectTrigger: ({ children }: { children: React.ReactNode }) => (
    <div>{children}</div>
  ),
  SelectValue: ({ placeholder }: any) => <div>{placeholder}</div>,
}));

jest.mock('@/components/ui/button', () => ({
  Button: ({ children, onClick, type }: any) => (
    <button onClick={onClick} type={type || 'button'}>
      {children}
    </button>
  ),
}));

jest.mock('@/components/ui/input', () => ({
  Input: (props: any) => <input {...props} />,
}));

jest.mock('@/components/ui/label', () => ({
  Label: ({ children, htmlFor }: any) => (
    <label htmlFor={htmlFor}>{children}</label>
  ),
}));

jest.mock('@/components/ui/textarea', () => ({
  Textarea: (props: any) => <textarea {...props} />,
}));

jest.mock('lucide-react', () => ({
  Plus: () => <div>Plus Icon</div>,
}));

describe('EventForm Component', () => {
  const mockEvent: FrontEndEvent = {
    id: '123',
    title: 'Test Event',
    description: 'Event description',
    start: new Date(),
    end: new Date(Date.now() + 3600000), // 1 hour later
    color: 'bg-blue-500',
    type: 'WORK',
  };

  it('renders without crashing', () => {
    const { container } = render(
      <EventForm
        initialEvent={null}
        open={true}
        onOpenChange={() => {}}
        onSubmit={() => {}}
        selectedDate={new Date()}
      />,
    );

    expect(container.querySelector('form')).toBeInTheDocument();
  });

  it('renders with event data when editing', () => {
    const { getByTestId } = render(
      <EventForm
        initialEvent={mockEvent}
        open={true}
        onOpenChange={() => {}}
        onSubmit={() => {}}
        selectedDate={new Date()}
      />,
    );

    expect(getByTestId('dialog-title')).toBeInTheDocument();
  });
});
