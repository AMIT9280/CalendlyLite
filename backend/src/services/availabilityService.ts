import prisma from '../utils/prisma';
import { AppError } from '../utils/appError';
import {
  isPastDate,
  parseDateOnly,
  rangesOverlap
} from '../utils/dateTime';
import type { AvailabilityInput } from '../validators/availabilityValidator';

export async function createAvailability(userId: number, input: AvailabilityInput) {
  if (isPastDate(input.date)) {
    throw new AppError("Cannot create availability in the past.", 400);
  }

  const sameDateAvailabilities = await prisma.availability.findMany({
    where: {
      userId,
      date: parseDateOnly(input.date)
    },
    select: { startTime: true, endTime: true }
  });

  const overlapping = sameDateAvailabilities.some((slot) =>
    rangesOverlap(input.startTime, input.endTime, slot.startTime, slot.endTime)
  );

  if (overlapping) {
    throw new AppError("Overlapping availability for this date.", 409);
  }

  return prisma.availability.create({
    data: {
      userId,
      date: parseDateOnly(input.date),
      startTime: input.startTime,
      endTime: input.endTime
    }
  });
}

export async function getFutureAvailabilitiesForUser(userId: number) {
  const today = parseDateOnly(new Date().toISOString().slice(0, 10));
  return prisma.availability.findMany({
    where: {
      userId,
      date: { gte: today }
    },
    orderBy: [{ date: "asc" }, { startTime: "asc" }]
  });
}

export async function getAvailabilitiesForUser(userId: number, take = 100) {
  return prisma.availability.findMany({
    where: { userId },
    orderBy: [{ date: "desc" }, { startTime: "desc" }],
    take
  });
}
