import { z } from 'zod';
import { isValidTimeString, timeToMinutes } from '../utils/dateTime';

export const availabilitySchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be YYYY-MM-DD."),
  startTime: z.string().refine(isValidTimeString, "startTime must be HH:mm."),
  endTime: z.string().refine(isValidTimeString, "endTime must be HH:mm.")
}).superRefine((value, ctx) => {
  if (timeToMinutes(value.endTime) <= timeToMinutes(value.startTime)) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "End time must be after start time.",
      path: ["endTime"]
    });
  }
});

export const bookingSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be YYYY-MM-DD."),
  startTime: z.string().refine(isValidTimeString, "startTime must be HH:mm.")
});

export const dateQuerySchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be YYYY-MM-DD.")
});

export type AvailabilityInput = z.infer<typeof availabilitySchema>;
export type BookingInput = z.infer<typeof bookingSchema>;
