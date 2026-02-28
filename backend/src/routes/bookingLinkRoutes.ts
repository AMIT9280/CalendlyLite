import { Router } from 'express';
import {
  generateLinkHandler,
  getLinkHandler,
  getMyLatestLinkHandler,
  getSlotsHandler
} from '../controllers/bookingLinkController';
import { authenticateToken } from '../middlewares/auth';

const router = Router();

router.post('/', authenticateToken, generateLinkHandler);
router.get('/me', authenticateToken, getMyLatestLinkHandler);
router.get('/:slug', getLinkHandler);
router.get('/:slug/slots', getSlotsHandler);

export default router;
