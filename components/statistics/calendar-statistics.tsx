'use client';

import { useState, useEffect, useRef } from 'react';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import { PieChart } from 'react-minimal-pie-chart';
import { Button } from '@/components/ui/button';
import {
  FrontEndEvent,
  EventTaskType,
  FrontEndTask,
} from '@/types/calendus-type';
import { Card } from '@/components/ui/card';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';

interface StatisticsData {
  eventsByType: {
    type: EventTaskType;
    count: number;
    color: string;
  }[];
  eventsByMonth: {
    month: string;
    count: number;
    color: string;
  }[];
  completionRate: {
    completed: number;
    pending: number;
  };
  timeDistribution: {
    block0to3: number; // 12am-3am
    block3to6: number; // 3am-6am
    block6to9: number; // 6am-9am
    block9to12: number; // 9am-12pm
    block12to15: number; // 12pm-3pm
    block15to18: number; // 3pm-6pm
    block18to21: number; // 6pm-9pm
    block21to24: number; // 9pm-12am
  };
  dayDistribution: {
    monday: number;
    tuesday: number;
    wednesday: number;
    thursday: number;
    friday: number;
    saturday: number;
    sunday: number;
  };
}

interface CalendarStatisticsProps {
  events: FrontEndEvent[];
  tasks: FrontEndTask[];
  generatedEvents?: FrontEndEvent[];
}

const typeColors = {
  WORK: '#3b82f6', // blue
  ENTERTAINMENT: '#ef4444', // red
  HEALTH: '#22c55e', // green
  SCHOOL: '#eab308', // yellow
  OTHER: '#8b5cf6', // purple
};

const monthColors = [
  '#ff6384',
  '#36a2eb',
  '#ffce56',
  '#4bc0c0',
  '#9966ff',
  '#ff9f40',
  '#c9cbcf',
  '#7bc043',
  '#f37736',
  '#ee4035',
  '#0392cf',
  '#d11141',
];

export function CalendarStatistics({
  events = [],
  tasks = [],
  generatedEvents = [],
}: CalendarStatisticsProps) {
  const [statistics, setStatistics] = useState<StatisticsData | null>(null);
  const [isExporting, setIsExporting] = useState<boolean>(false);

  const eventsByTypeRef = useRef<HTMLDivElement>(null);
  const eventsByMonthRef = useRef<HTMLDivElement>(null);
  const completionRateRef = useRef<HTMLDivElement>(null);
  const timeDistributionRef = useRef<HTMLDivElement>(null);
  const dayDistributionRef = useRef<HTMLDivElement>(null);

  const exportChartAsPNG = async (
    ref: React.RefObject<HTMLDivElement>,
    filename: string,
  ) => {
    if (!ref.current) return;

    try {
      const exportButton = ref.current.querySelector('button');

      if (exportButton) {
        exportButton.style.display = 'none';
      }

      const canvas = await html2canvas(ref.current, {
        backgroundColor: null,
        scale: 2,
      });

      if (exportButton) {
        exportButton.style.display = '';
      }

      const dataUrl = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.href = dataUrl;
      link.download = `${filename}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error('Error exporting chart:', error);
    }
  };

  const exportAllStatsToPDF = async () => {
    if (!statistics) return;

    setIsExporting(true);

    try {
      const pdf = new jsPDF('p', 'mm', 'a4');
      const margin = 10;
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      let currentY = margin;

      pdf.setFontSize(18);
      pdf.text('Calendus - Statistics Report', pageWidth / 2, currentY, {
        align: 'center',
      });
      currentY += 10;

      pdf.setFontSize(10);
      const today = new Date().toLocaleDateString();
      pdf.text(`Exported on ${today}`, pageWidth / 2, currentY, {
        align: 'center',
      });
      currentY += 15;

      const charts = [
        { ref: eventsByTypeRef, title: 'Events by Type' },
        { ref: eventsByMonthRef, title: 'Events by Month' },
        { ref: completionRateRef, title: 'Completion Rate' },
        { ref: timeDistributionRef, title: 'Time Distribution' },
        { ref: dayDistributionRef, title: 'Day of Week Distribution' },
      ];

      for (let i = 0; i < charts.length; i++) {
        const chart = charts[i];
        if (!chart.ref.current) continue;

        const exportButton = chart.ref.current.querySelector('button');
        if (exportButton) {
          exportButton.style.display = 'none';
        }

        const canvas = await html2canvas(chart.ref.current, {
          backgroundColor: null,
          scale: 2,
        });

        if (exportButton) {
          exportButton.style.display = '';
        }

        const imgWidth = pageWidth - margin * 2;
        const imgHeight = (canvas.height * imgWidth) / canvas.width;

        if (currentY + imgHeight + 5 > pageHeight - margin) {
          pdf.addPage();
          currentY = margin;
        }

        pdf.setFontSize(12);
        pdf.text(chart.title, margin, currentY);
        currentY += 5;

        const imgData = canvas.toDataURL('image/png');
        pdf.addImage(imgData, 'PNG', margin, currentY, imgWidth, imgHeight);

        currentY += imgHeight + 10;
      }

      pdf.save('calendus-statistics-report.pdf');
    } catch (error) {
      console.error("Erreur lors de l'exportation du PDF:", error);
    } finally {
      setIsExporting(false);
    }
  };

  useEffect(() => {
    if (events.length > 0 || tasks.length > 0 || generatedEvents.length > 0) {
      calculateStatistics(events, tasks, generatedEvents);
    }
  }, [events, tasks, generatedEvents]);

  const calculateStatistics = (
    events: FrontEndEvent[],
    tasks: FrontEndTask[],
    generatedEvents: FrontEndEvent[],
  ) => {
    // Count events by type
    const typeCount: Record<EventTaskType, number> = {
      WORK: 0,
      ENTERTAINMENT: 0,
      HEALTH: 0,
      SCHOOL: 0,
      OTHER: 0,
    };

    // Count events by month
    const monthCount: Record<string, number> = {};

    let completed = 0;
    let pending = 0;

    // Time distribution (8 blocks of 3 hours each)
    let block0to3 = 0;
    let block3to6 = 0;
    let block6to9 = 0;
    let block9to12 = 0;
    let block12to15 = 0;
    let block15to18 = 0;
    let block18to21 = 0;
    let block21to24 = 0;

    // Day distribution (by day of week)
    let monday = 0;
    let tuesday = 0;
    let wednesday = 0;
    let thursday = 0;
    let friday = 0;
    let saturday = 0;
    let sunday = 0;

    events.forEach((event) => {
      const startDate =
        event.start instanceof Date ? event.start : new Date(event.start);
      typeCount[event.type]++;

      const month = startDate.toLocaleString('default', { month: 'short' });
      monthCount[month] = (monthCount[month] || 0) + 1;

      const hour = startDate.getHours();
      if (hour >= 0 && hour < 3) {
        block0to3++;
      } else if (hour >= 3 && hour < 6) {
        block3to6++;
      } else if (hour >= 6 && hour < 9) {
        block6to9++;
      } else if (hour >= 9 && hour < 12) {
        block9to12++;
      } else if (hour >= 12 && hour < 15) {
        block12to15++;
      } else if (hour >= 15 && hour < 18) {
        block15to18++;
      } else if (hour >= 18 && hour < 21) {
        block18to21++;
      } else {
        block21to24++;
      }

      const dayOfWeek = startDate.getDay();
      switch (dayOfWeek) {
        case 0:
          sunday++;
          break;
        case 1:
          monday++;
          break;
        case 2:
          tuesday++;
          break;
        case 3:
          wednesday++;
          break;
        case 4:
          thursday++;
          break;
        case 5:
          friday++;
          break;
        case 6:
          saturday++;
          break;
      }
    });

    // Process generated events for time distribution and day distribution
    generatedEvents.forEach((event) => {
      // Ensure start date is a Date object
      const startDate =
        event.start instanceof Date ? event.start : new Date(event.start);

      // Time distribution
      const hour = startDate.getHours();
      if (hour >= 0 && hour < 3) {
        block0to3++;
      } else if (hour >= 3 && hour < 6) {
        block3to6++;
      } else if (hour >= 6 && hour < 9) {
        block6to9++;
      } else if (hour >= 9 && hour < 12) {
        block9to12++;
      } else if (hour >= 12 && hour < 15) {
        block12to15++;
      } else if (hour >= 15 && hour < 18) {
        block15to18++;
      } else if (hour >= 18 && hour < 21) {
        block18to21++;
      } else {
        block21to24++;
      }

      const dayOfWeek = startDate.getDay();
      switch (dayOfWeek) {
        case 0:
          sunday++;
          break;
        case 1:
          monday++;
          break;
        case 2:
          tuesday++;
          break;
        case 3:
          wednesday++;
          break;
        case 4:
          thursday++;
          break;
        case 5:
          friday++;
          break;
        case 6:
          saturday++;
          break;
      }
    });

    tasks.forEach((task) => {
      if (task.completed) {
        completed++;
      } else {
        pending++;
      }
    });

    const eventsByType = Object.entries(typeCount)
      .filter(([_, count]) => count > 0)
      .map(([type, count]) => ({
        type: type as EventTaskType,
        count,
        color: typeColors[type as EventTaskType],
      }));

    const eventsByMonth = Object.entries(monthCount).map(
      ([month, count], index) => ({
        month,
        count,
        color: monthColors[index % monthColors.length],
      }),
    );

    setStatistics({
      eventsByType,
      eventsByMonth,
      completionRate: { completed, pending },
      timeDistribution: {
        block0to3,
        block3to6,
        block6to9,
        block9to12,
        block12to15,
        block15to18,
        block18to21,
        block21to24,
      },
      dayDistribution: {
        monday,
        tuesday,
        wednesday,
        thursday,
        friday,
        saturday,
        sunday,
      },
    });
  };

  if (!statistics) {
    return (
      <div className="flex justify-center items-center h-full">
        Loading statistics...
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4">
      <div className="md:col-span-2 flex justify-end mb-4">
        <Button
          onClick={exportAllStatsToPDF}
          disabled={isExporting}
          className="mr-2"
        >
          {isExporting ? 'Exporting...' : 'Export to PDF'}
        </Button>
      </div>

      <Card className="p-4" ref={eventsByTypeRef}>
        <div className="flex justify-between items-center mb-2">
          <h3 className="text-lg font-medium">Events by Type</h3>
          <Button
            size="sm"
            variant="outline"
            onClick={() => exportChartAsPNG(eventsByTypeRef, 'events-by-type')}
          >
            Export PNG
          </Button>
        </div>
        <TooltipProvider>
          <PieChart
            data={statistics.eventsByType.map((item) => ({
              title: item.type,
              value: item.count,
              color: item.color,
            }))}
            label={({ dataEntry }) =>
              Math.round(dataEntry.percentage) > 5
                ? `${Math.round(dataEntry.percentage)}%`
                : ''
            }
            labelStyle={{ fontSize: '5px', fill: 'white' }}
            radius={50}
            labelPosition={70}
            startAngle={-90}
          />
          <div className="flex flex-wrap justify-center mt-2">
            {statistics.eventsByType.map((item) => (
              <Tooltip key={item.type}>
                <TooltipTrigger asChild>
                  <div className="flex items-center mr-3 mb-1">
                    <div
                      className="w-3 h-3 mr-1"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="text-xs">{item.type}</span>
                  </div>
                </TooltipTrigger>
                <TooltipContent>
                  <p>{item.count} events</p>
                </TooltipContent>
              </Tooltip>
            ))}
          </div>
        </TooltipProvider>
      </Card>

      {/* Events by Month */}
      <Card className="p-4" ref={eventsByMonthRef}>
        <div className="flex justify-between items-center mb-2">
          <h3 className="text-lg font-medium">Events by Month</h3>
          <Button
            size="sm"
            variant="outline"
            onClick={() =>
              exportChartAsPNG(eventsByMonthRef, 'events-by-month')
            }
          >
            Export PNG
          </Button>
        </div>
        <TooltipProvider>
          <PieChart
            data={statistics.eventsByMonth.map((item) => ({
              title: item.month,
              value: item.count,
              color: item.color,
            }))}
            label={({ dataEntry }) =>
              Math.round(dataEntry.percentage) > 5
                ? `${Math.round(dataEntry.percentage)}%`
                : ''
            }
            labelStyle={{ fontSize: '5px', fill: 'white' }}
            radius={50}
            labelPosition={70}
            startAngle={0}
          />
          <div className="flex flex-wrap justify-center mt-2">
            {statistics.eventsByMonth.map((item) => (
              <Tooltip key={item.month}>
                <TooltipTrigger asChild>
                  <div className="flex items-center mr-3 mb-1">
                    <div
                      className="w-3 h-3 mr-1"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="text-xs">{item.month}</span>
                  </div>
                </TooltipTrigger>
                <TooltipContent>
                  <p>{item.count} events</p>
                </TooltipContent>
              </Tooltip>
            ))}
          </div>
        </TooltipProvider>
      </Card>

      {/* Completion Rate */}
      <Card className="p-4" ref={completionRateRef}>
        <div className="flex justify-between items-center mb-2">
          <h3 className="text-lg font-medium">Completion Rate</h3>
          <Button
            size="sm"
            variant="outline"
            onClick={() =>
              exportChartAsPNG(completionRateRef, 'completion-rate')
            }
          >
            Export PNG
          </Button>
        </div>
        <TooltipProvider>
          <PieChart
            data={[
              {
                title: 'Completed',
                value: statistics.completionRate.completed,
                color: '#22c55e',
              },
              {
                title: 'Pending',
                value: statistics.completionRate.pending,
                color: '#f59e0b',
              },
            ]}
            label={({ dataEntry }) =>
              Math.round(dataEntry.percentage) > 5
                ? `${Math.round(dataEntry.percentage)}%`
                : ''
            }
            labelStyle={{ fontSize: '5px', fill: 'white' }}
            radius={50}
            labelPosition={70}
            startAngle={-90}
          />
          <div className="flex justify-center mt-2">
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="flex items-center mr-3">
                  <div className="w-3 h-3 mr-1 bg-green-500" />
                  <span className="text-xs">Completed</span>
                </div>
              </TooltipTrigger>
              <TooltipContent>
                <p>{statistics.completionRate.completed} tasks</p>
              </TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="flex items-center">
                  <div className="w-3 h-3 mr-1 bg-amber-500" />
                  <span className="text-xs">Pending</span>
                </div>
              </TooltipTrigger>
              <TooltipContent>
                <p>{statistics.completionRate.pending} tasks</p>
              </TooltipContent>
            </Tooltip>
          </div>
        </TooltipProvider>
      </Card>

      {/* Time Distribution */}
      <Card className="p-4" ref={timeDistributionRef}>
        <div className="flex justify-between items-center mb-2">
          <h3 className="text-lg font-medium">Time Distribution</h3>
          <Button
            size="sm"
            variant="outline"
            onClick={() =>
              exportChartAsPNG(timeDistributionRef, 'time-distribution')
            }
          >
            Export PNG
          </Button>
        </div>
        <TooltipProvider>
          <PieChart
            data={[
              {
                title: '0-3',
                value: statistics.timeDistribution.block0to3,
                color: '#1e3a8a',
              }, // Dark blue
              {
                title: '3-6',
                value: statistics.timeDistribution.block3to6,
                color: '#3b82f6',
              }, // Blue
              {
                title: '6-9',
                value: statistics.timeDistribution.block6to9,
                color: '#93c5fd',
              }, // Light blue
              {
                title: '9-12',
                value: statistics.timeDistribution.block9to12,
                color: '#fbbf24',
              }, // Yellow
              {
                title: '12-15',
                value: statistics.timeDistribution.block12to15,
                color: '#f59e0b',
              }, // Amber
              {
                title: '15-18',
                value: statistics.timeDistribution.block15to18,
                color: '#ef4444',
              }, // Red
              {
                title: '18-21',
                value: statistics.timeDistribution.block18to21,
                color: '#6d28d9',
              }, // Purple
              {
                title: '21-24',
                value: statistics.timeDistribution.block21to24,
                color: '#4c1d95',
              }, // Dark purple
            ]}
            label={({ dataEntry }) =>
              Math.round(dataEntry.percentage) > 5
                ? `${Math.round(dataEntry.percentage)}%`
                : ''
            }
            labelStyle={{ fontSize: '5px', fill: 'white' }}
            radius={50}
            labelPosition={70}
            startAngle={-90}
          />
          <div className="flex flex-wrap justify-center mt-2">
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="flex items-center mr-3 mb-1">
                  <div
                    className="w-3 h-3 mr-1"
                    style={{ backgroundColor: '#1e3a8a' }}
                  />
                  <span className="text-xs">12-3 AM</span>
                </div>
              </TooltipTrigger>
              <TooltipContent>
                <p>{statistics.timeDistribution.block0to3} events (12AM-3AM)</p>
              </TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="flex items-center mr-3 mb-1">
                  <div
                    className="w-3 h-3 mr-1"
                    style={{ backgroundColor: '#3b82f6' }}
                  />
                  <span className="text-xs">3-6 AM</span>
                </div>
              </TooltipTrigger>
              <TooltipContent>
                <p>{statistics.timeDistribution.block3to6} events (3AM-6AM)</p>
              </TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="flex items-center mr-3 mb-1">
                  <div
                    className="w-3 h-3 mr-1"
                    style={{ backgroundColor: '#93c5fd' }}
                  />
                  <span className="text-xs">6-9 AM</span>
                </div>
              </TooltipTrigger>
              <TooltipContent>
                <p>{statistics.timeDistribution.block6to9} events (6AM-9AM)</p>
              </TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="flex items-center mr-3 mb-1">
                  <div
                    className="w-3 h-3 mr-1"
                    style={{ backgroundColor: '#fbbf24' }}
                  />
                  <span className="text-xs">9-12 AM</span>
                </div>
              </TooltipTrigger>
              <TooltipContent>
                <p>
                  {statistics.timeDistribution.block9to12} events (9AM-12PM)
                </p>
              </TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="flex items-center mr-3 mb-1">
                  <div
                    className="w-3 h-3 mr-1"
                    style={{ backgroundColor: '#f59e0b' }}
                  />
                  <span className="text-xs">12-3 PM</span>
                </div>
              </TooltipTrigger>
              <TooltipContent>
                <p>
                  {statistics.timeDistribution.block12to15} events (12PM-3PM)
                </p>
              </TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="flex items-center mr-3 mb-1">
                  <div
                    className="w-3 h-3 mr-1"
                    style={{ backgroundColor: '#ef4444' }}
                  />
                  <span className="text-xs">3-6 PM</span>
                </div>
              </TooltipTrigger>
              <TooltipContent>
                <p>
                  {statistics.timeDistribution.block15to18} events (3PM-6PM)
                </p>
              </TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="flex items-center mr-3 mb-1">
                  <div
                    className="w-3 h-3 mr-1"
                    style={{ backgroundColor: '#6d28d9' }}
                  />
                  <span className="text-xs">6-9 PM</span>
                </div>
              </TooltipTrigger>
              <TooltipContent>
                <p>
                  {statistics.timeDistribution.block18to21} events (6PM-9PM)
                </p>
              </TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="flex items-center mr-3 mb-1">
                  <div
                    className="w-3 h-3 mr-1"
                    style={{ backgroundColor: '#4c1d95' }}
                  />
                  <span className="text-xs">9-12 PM</span>
                </div>
              </TooltipTrigger>
              <TooltipContent>
                <p>
                  {statistics.timeDistribution.block21to24} events (9PM-12AM)
                </p>
              </TooltipContent>
            </Tooltip>
          </div>
        </TooltipProvider>
      </Card>

      {/* Day of Week Distribution */}
      <Card className="p-4" ref={dayDistributionRef}>
        <div className="flex justify-between items-center mb-2">
          <h3 className="text-lg font-medium">Day of Week Distribution</h3>
          <Button
            size="sm"
            variant="outline"
            onClick={() =>
              exportChartAsPNG(dayDistributionRef, 'day-distribution')
            }
          >
            Export PNG
          </Button>
        </div>
        <TooltipProvider>
          <PieChart
            data={[
              {
                title: 'Monday',
                value: statistics.dayDistribution.monday,
                color: '#0ea5e9',
              },
              {
                title: 'Tuesday',
                value: statistics.dayDistribution.tuesday,
                color: '#10b981',
              },
              {
                title: 'Wednesday',
                value: statistics.dayDistribution.wednesday,
                color: '#f59e0b',
              },
              {
                title: 'Thursday',
                value: statistics.dayDistribution.thursday,
                color: '#8b5cf6',
              },
              {
                title: 'Friday',
                value: statistics.dayDistribution.friday,
                color: '#ec4899',
              },
              {
                title: 'Saturday',
                value: statistics.dayDistribution.saturday,
                color: '#ef4444',
              },
              {
                title: 'Sunday',
                value: statistics.dayDistribution.sunday,
                color: '#84cc16',
              },
            ]}
            label={({ dataEntry }) =>
              Math.round(dataEntry.percentage) > 5
                ? `${Math.round(dataEntry.percentage)}%`
                : ''
            }
            labelStyle={{ fontSize: '5px', fill: 'white' }}
            radius={50}
            labelPosition={70}
            startAngle={-90}
          />
          <div className="flex flex-wrap justify-center mt-2">
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="flex items-center mr-3 mb-1">
                  <div
                    className="w-3 h-3 mr-1"
                    style={{ backgroundColor: '#0ea5e9' }}
                  />
                  <span className="text-xs">Mon</span>
                </div>
              </TooltipTrigger>
              <TooltipContent>
                <p>{statistics.dayDistribution.monday} events</p>
              </TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="flex items-center mr-3 mb-1">
                  <div
                    className="w-3 h-3 mr-1"
                    style={{ backgroundColor: '#10b981' }}
                  />
                  <span className="text-xs">Tue</span>
                </div>
              </TooltipTrigger>
              <TooltipContent>
                <p>{statistics.dayDistribution.tuesday} events</p>
              </TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="flex items-center mr-3 mb-1">
                  <div
                    className="w-3 h-3 mr-1"
                    style={{ backgroundColor: '#f59e0b' }}
                  />
                  <span className="text-xs">Wed</span>
                </div>
              </TooltipTrigger>
              <TooltipContent>
                <p>{statistics.dayDistribution.wednesday} events</p>
              </TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="flex items-center mr-3 mb-1">
                  <div
                    className="w-3 h-3 mr-1"
                    style={{ backgroundColor: '#8b5cf6' }}
                  />
                  <span className="text-xs">Thu</span>
                </div>
              </TooltipTrigger>
              <TooltipContent>
                <p>{statistics.dayDistribution.thursday} events</p>
              </TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="flex items-center mr-3 mb-1">
                  <div
                    className="w-3 h-3 mr-1"
                    style={{ backgroundColor: '#ec4899' }}
                  />
                  <span className="text-xs">Fri</span>
                </div>
              </TooltipTrigger>
              <TooltipContent>
                <p>{statistics.dayDistribution.friday} events</p>
              </TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="flex items-center mr-3 mb-1">
                  <div
                    className="w-3 h-3 mr-1"
                    style={{ backgroundColor: '#ef4444' }}
                  />
                  <span className="text-xs">Sat</span>
                </div>
              </TooltipTrigger>
              <TooltipContent>
                <p>{statistics.dayDistribution.saturday} events</p>
              </TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <div className="flex items-center mr-3 mb-1">
                  <div
                    className="w-3 h-3 mr-1"
                    style={{ backgroundColor: '#84cc16' }}
                  />
                  <span className="text-xs">Sun</span>
                </div>
              </TooltipTrigger>
              <TooltipContent>
                <p>{statistics.dayDistribution.sunday} events</p>
              </TooltipContent>
            </Tooltip>
          </div>
        </TooltipProvider>
      </Card>
    </div>
  );
}
