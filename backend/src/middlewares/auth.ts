import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { AppError } from '../utils/appError';

declare global {
  namespace Express {
    interface Request {
      userId?: number;
    }
  }
}

export function authenticateToken(req: Request, res: Response, next: NextFunction) {
  const bearer = req.headers.authorization;
  const bearerToken = bearer?.startsWith("Bearer ") ? bearer.slice(7) : undefined;
  const token = req.cookies?.token || bearerToken;

  if (!token) {
    return next(new AppError("Access denied. Missing token.", 401));
  }

  try {
    const secret = process.env.JWT_SECRET;
    if (!secret) {
      throw new AppError("JWT_SECRET is not configured.", 500);
    }
    const payload = jwt.verify(token, secret) as jwt.JwtPayload;
    const userId = Number(payload.userId);
    if (!Number.isInteger(userId) || userId <= 0) {
      throw new AppError("Invalid authentication token.", 401);
    }
    req.userId = userId;
    next();
  } catch (err) {
    next(new AppError("Invalid token.", 401));
  }
}
