import { PrismaClient } from '@prisma/client/edge';
import { withAccelerate } from '@prisma/extension-accelerate';
import { Calendar } from '@/lib/icsParser';
import { FrontEndEvent, BackendCalendar, BackendEvent } from '@/types/calendar-type';

export const prisma = new PrismaClient().$extends(withAccelerate());

export async function getCalendars(): Promise<BackendCalendar[]> {
  const calendars = await prisma.calendar.findMany({
}