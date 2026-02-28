import prisma from '../utils/prisma';
import { v4 as uuidv4 } from 'uuid';
import { AppError } from '../utils/appError';
import {
  create30MinuteSlots,
  isDateTimeInPast,
  isPastDate,
  parseDateOnly,
  toDateString
} from '../utils/dateTime';

export async function generateLink(userId: number) {
  const slug = uuidv4();
  const link = await prisma.bookingLink.create({
    data: { userId, slug }
  });

  const frontendOrigin = process.env.FRONTEND_ORIGIN || "http://localhost:5173";
  return {
    ...link,
    publicUrl: `${frontendOrigin}/book/${slug}`
  };
}

export async function getLinkBySlug(slug: string) {
  return prisma.bookingLink.findUnique({
    where: { slug },
    select: {
      id: true,
      slug: true,
      user: {
        select: {
          id: true,
          name: true
        }
      }
    }
  });
}

export async function getPublicLinkDetails(slug: string) {
  const link = await getLinkBySlug(slug);
  if (!link) {
    throw new AppError("Booking link not found.", 404);
  }

  const now = new Date();
  const todayStr = now.toISOString().slice(0, 10);
  const availabilities = await prisma.availability.findMany({
    where: {
      userId: link.user.id,
      date: { gte: parseDateOnly(todayStr) }
    },
    select: { date: true },
    orderBy: { date: "asc" }
  });

  const uniqueDates = [...new Set(availabilities.map((row) => toDateString(row.date)))];
  const futureDates = uniqueDates.filter((date) => !isPastDate(date));

  return {
    slug: link.slug,
    hostName: link.user.name,
    availableDates: futureDates
  };
}

export async function getSlotsForDate(slug: string, date: string) {
  const link = await getLinkBySlug(slug);
  if (!link) {
    throw new AppError("Booking link not found.", 404);
  }

  if (isPastDate(date)) {
    return { date, slots: [] };
  }

  const [availabilities, bookings] = await Promise.all([
    prisma.availability.findMany({
      where: {
        userId: link.user.id,
        date: parseDateOnly(date)
      },
      select: { startTime: true, endTime: true },
      orderBy: { startTime: "asc" }
    }),
    prisma.booking.findMany({
      where: {
        bookingLinkId: link.id,
        date: parseDateOnly(date)
      },
      select: { startTime: true }
    })
  ]);

  const allSlots = availabilities.flatMap((item) =>
    create30MinuteSlots(item.startTime, item.endTime)
  );

  const bookedSet = new Set(bookings.map((booking) => booking.startTime));
  const uniqueSlots = [...new Set(allSlots)];
  const availableSlots = uniqueSlots.filter(
    (slot) => !bookedSet.has(slot) && !isDateTimeInPast(date, slot)
  );

  return { date, slots: availableSlots };
}

export async function getLatestLinkForUser(userId: number) {
  const link = await prisma.bookingLink.findFirst({
    where: { userId },
    orderBy: { createdAt: "desc" }
  });

  if (!link) {
    return null;
  }

  const frontendOrigin = process.env.FRONTEND_ORIGIN || "http://localhost:5173";
  return {
    ...link,
    publicUrl: `${frontendOrigin}/book/${link.slug}`
  };
}
