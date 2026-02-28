import { Router } from 'express';
import {
  registerHandler,
  loginHandler,
  meHandler,
  logoutHandler
} from '../controllers/authController';
import { authenticateToken } from '../middlewares/auth';

const router = Router();

router.post('/register', registerHandler);
router.post('/login', loginHandler);
router.post('/logout', logoutHandler);
router.get('/me', authenticateToken, meHandler);

export default router;
