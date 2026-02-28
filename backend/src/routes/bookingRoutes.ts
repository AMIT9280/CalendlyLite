import { Router } from 'express';
import { createBookingHandler } from '../controllers/bookingController';

const router = Router();

// POST /api/bookings/:slug
router.post('/:slug', createBookingHandler);

export default router;