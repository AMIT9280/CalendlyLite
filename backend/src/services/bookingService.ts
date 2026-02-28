import prisma from '../utils/prisma';
import { Prisma } from '@prisma/client';
import { AppError } from '../utils/appError';
import {
  isDateTimeInPast,
  minutesToTime,
  parseDateOnly,
  timeToMinutes
} from '../utils/dateTime';
import { getLinkBySlug } from './bookingLinkService';

export async function createBooking(slug: string, date: string, startTime: string) {
  const link = await getLinkBySlug(slug);
  if (!link) {
    throw new AppError("Booking link not found.", 404);
  }

  if (isDateTimeInPast(date, startTime)) {
    throw new AppError("Cannot book a slot in the past.", 400);
  }

  const startMinutes = timeToMinutes(startTime);
  const endMinutes = startMinutes + 30;
  const endTime = minutesToTime(endMinutes);

  const day = parseDateOnly(date);

  try {
    const booking = await prisma.$transaction(async (tx) => {
      const matchingAvailability = await tx.availability.findFirst({
        where: {
          userId: link.user.id,
          date: day,
          startTime: { lte: startTime },
          endTime: { gte: endTime }
        }
      });

      if (!matchingAvailability) {
        throw new AppError("Selected slot is no longer available.", 400);
      }

      return tx.booking.create({
        data: {
          bookingLinkId: link.id,
          date: day,
          startTime,
          endTime
        }
      });
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });

    return booking;
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      throw new AppError("Selected slot is already booked.", 409);
    }
    throw error;
  }
}
