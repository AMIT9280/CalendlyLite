import { Request, Response, NextFunction } from 'express';
import { createAvailability, getAvailabilitiesForUser } from '../services/availabilityService';
import { availabilitySchema } from '../validators/availabilityValidator';
import { AppError } from '../utils/appError';

export async function createAvailabilityHandler(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.userId) {
      throw new AppError("Not authenticated.", 401);
    }
    const availability = await createAvailability(req.userId, availabilitySchema.parse(req.body));
    res.status(201).json({ availability });
  } catch (err) {
    next(err);
  }
}

export async function listAvailabilitiesHandler(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.userId) {
      throw new AppError("Not authenticated.", 401);
    }
    const availabilities = await getAvailabilitiesForUser(req.userId);
    res.json({ availabilities });
  } catch (err) {
    next(err);
  }
}
