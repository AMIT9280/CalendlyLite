import { Request, Response, NextFunction } from 'express';
import {
  generateLink,
  getLatestLinkForUser,
  getPublicLinkDetails,
  getSlotsForDate
} from '../services/bookingLinkService';
import { dateQuerySchema } from '../validators/availabilityValidator';
import { AppError } from '../utils/appError';

export async function generateLinkHandler(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.userId) {
      throw new AppError("Not authenticated.", 401);
    }
    const link = await generateLink(req.userId);
    res.status(201).json({ link });
  } catch (err) {
    next(err);
  }
}

export async function getLinkHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const details = await getPublicLinkDetails(req.params.slug);
    res.json(details);
  } catch (err) {
    next(err);
  }
}

export async function getSlotsHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const { date } = dateQuerySchema.parse(req.query);
    const payload = await getSlotsForDate(req.params.slug, date);
    res.json(payload);
  } catch (err) {
    next(err);
  }
}

export async function getMyLatestLinkHandler(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.userId) {
      throw new AppError("Not authenticated.", 401);
    }
    const link = await getLatestLinkForUser(req.userId);
    res.json({ link });
  } catch (err) {
    next(err);
  }
}
