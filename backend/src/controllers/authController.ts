import { Request, Response, NextFunction } from 'express';
import { registerUser, loginUser, getUserById } from '../services/authService';
import { registerSchema, loginSchema } from '../validators/authValidator';
import { AppError } from '../utils/appError';

const COOKIE_MAX_AGE = 7 * 24 * 60 * 60 * 1000;
const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  maxAge: COOKIE_MAX_AGE
};

export async function registerHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const user = await registerUser(registerSchema.parse(req.body));
    res.status(201).json({ user });
  } catch (err) {
    next(err);
  }
}

export async function loginHandler(req: Request, res: Response, next: NextFunction) {
  try {
    const { token, user } = await loginUser(loginSchema.parse(req.body));
    res.cookie('token', token, cookieOptions);
    res.json({ user });
  } catch (err) {
    next(err);
  }
}

export async function meHandler(req: Request, res: Response, next: NextFunction) {
  try {
    if (!req.userId) {
      throw new AppError("Not authenticated.", 401);
    }
    const user = await getUserById(req.userId);
    res.json({ user });
  } catch (err) {
    next(err);
  }
}

export function logoutHandler(req: Request, res: Response) {
  res.clearCookie("token", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax"
  });
  res.json({ message: "Logged out successfully." });
}
