import { prisma } from '@/lib/prisma';
import { RuleSet, TimeBlock } from '@/types/calendus-type';
import { FrontEndEvent, FrontEndEventColor, EventTaskType } from '@/types/calendus-type';

export async function generateTaskSchedule(taskId: string, ruleSetId: string): Promise<FrontEndEvent[]> {
    // Fetch task and ruleSet data from Prisma
    const task = await prisma.createdTask.findUnique({
        where: { id: taskId },
    });

    const ruleSet = await prisma.ruleSet.findUnique({
        where: { id: ruleSetId },
        include: {
            preferredDays: true,
            timeBlocks: true,
        },
    });

    const calendar = await prisma.createdTask.findFirst({
        where: {
            id: taskId,
        },
        select: {
            calendarPairId: true,
        },
    });
    if (!calendar) {
        throw new Error('Calendar pair not found');
    }

    if (ruleSet) {
        ruleSet.lunchBreakStart = ruleSet.lunchBreakStart ?? null;
        ruleSet.lunchBreakEnd = ruleSet.lunchBreakEnd ?? null;
    }

    if (!task || !ruleSet) {
        throw new Error('Task or RuleSet not found');
    }

    const { title, description, durationInHours } = task;
    const intervals = calculateIntervals(ruleSet, durationInHours);

    let remainingTime = durationInHours;
    const events: FrontEndEvent[] = [];

    for (const interval of intervals) {
        if (remainingTime <= 0) break;

        const intervalStart = new Date(interval.start);
        const intervalEnd = new Date(interval.end);
        const intervalDuration = (intervalEnd.getTime() - intervalStart.getTime()) / (1000 * 60); // in minutes

        if (intervalDuration <= 0) continue;

        const eventDuration = Math.min(remainingTime, intervalDuration);
        const eventStart = new Date(intervalStart.getTime() + (intervalDuration - eventDuration) * 60 * 60 * 1000);
        const eventEnd = new Date(eventStart.getTime() + eventDuration * 60 * 60 * 1000);
        console.log('Event Start:', intervalStart, 'Event End:', eventEnd);
        const result = await prisma.createdEvent.create({
            data: {
                start: eventStart,
                end: eventEnd,
                description: description,
                color: task.color as FrontEndEventColor,
                type: task.type as EventTaskType,
                summary: title, // oopsie woopsie 
                calendarPair: {
                    connect: { id: calendar.calendarPairId }, 
                },
            },
        });
        console.log('Generated Event:', result);
        remainingTime -= eventDuration;
    }
    return events;
}

// C'est ici qu'on va calculer les intervalles ou ajouter les evenements. 
function calculateIntervals(ruleSet: RuleSet, time: number): { start: Date; end: Date }[] {
    const timeBlocks :TimeBlock[] = ruleSet.timeBlocks;
    let intervals: { start: Date; end: Date }[] = [];
    while (time > 0) {
        for (const block of timeBlocks) {
            const today = new Date();
            const currentDay = today.getDay(); // 0 (Sunday) to 6 (Saturday)
            const targetDay = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'].indexOf(block.day.toLowerCase());
            const dayOffset = (targetDay - currentDay + 7) % 7; // Calculate the offset to the target day
            const targetDate = new Date(today);
            targetDate.setDate(today.getDate() + dayOffset);
            targetDate.setHours(0, 0, 0, 0); // Reset to midnight

            const startDate = new Date(targetDate);
            const [startHours, startMinutes] = block.startTime.split(':').map(Number);
            startDate.setHours(startHours, startMinutes, 0, 0);

            const endDate = new Date(targetDate);
            const [endHours, endMinutes] = block.endTime.split(':').map(Number);
            endDate.setHours(endHours, endMinutes, 0, 0);
            const start = new Date(startDate);
            const end = new Date(endDate);
            console.log('Start:', start, 'End:', end);
            const duration = (end.getTime() - start.getTime()) / (1000 * 60); // in minutes
            if (duration <= 0) continue;
            const availableTime = Math.min(duration, time);
            const intervalEnd = new Date(start.getTime() + availableTime * 60 * 1000);
            intervals.push({ start, end: intervalEnd });
            time -= availableTime;
            if (time <= 0) break;
        }
    }
    return intervals;
}