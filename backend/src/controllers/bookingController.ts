import { Request, Response, NextFunction } from 'express';
import { createBooking } from '../services/bookingService';
import { bookingSchema } from '../validators/availabilityValidator';

export async function createBookingHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const data = bookingSchema.parse(req.body);
    const booking = await createBooking(req.params.slug, data.date, data.startTime);
    res.status(201).json({ booking });
  } catch (err) {
    next(err);
  }
}
