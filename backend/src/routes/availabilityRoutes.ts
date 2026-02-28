import { Router } from 'express';
import {
  createAvailabilityHandler,
  listAvailabilitiesHandler
} from '../controllers/availabilityController';
import { authenticateToken } from '../middlewares/auth';

const router = Router();
router.post('/', authenticateToken, createAvailabilityHandler);
router.get('/', authenticateToken, listAvailabilitiesHandler);

export default router;
