import '@testing-library/jest-dom';
import React from 'react';
import { render, screen } from '@testing-library/react';
import { CalendarDayView } from '../../components/calendar-day-view';
import { FrontEndEvent } from '@/types/calendus-type';

// Mock any necessary providers or contexts

describe('CalendarDayView Component', () => {
  it('renders without crashing', () => {
    render(
      <CalendarDayView
        selectedDate={new Date()}
        getEventsForDay={() => []}
        getTasksForDay={() => []}
        handleDateClick={() => {}}
        handleTaskClick={() => {}}
      />,
    );
  });

  it('displays events for the current day', () => {
    // Arrange - setup mock date and events
    const mockDate = new Date('2023-04-15');
    const mockEvents: FrontEndEvent[] = [
      {
        id: '1',
        title: 'Test Event',
        start: mockDate,
        end: mockDate,
        color: 'bg-blue-500',
        description: 'Sample event',
        type: 'WORK',
      },
    ];

    // Act
    render(
      <CalendarDayView
        selectedDate={mockDate}
        getEventsForDay={() => mockEvents}
        getTasksForDay={() => []}
        handleDateClick={() => {}}
        handleTaskClick={() => {}}
      />,
    );

    // Assert
    expect(screen.getByText('Test Event')).toBeInTheDocument();
  });
});
