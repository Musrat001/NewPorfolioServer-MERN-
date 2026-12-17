import { Router } from 'express';
import { requireCsrfToken } from '../../shared/middleware/csrf.middleware.js';
import { authRateLimiter } from '../../shared/middleware/rateLimiter.js';
import { getMe, issueCsrfToken, login, logout, register } from './auth.controller.js';
import { requireAuth } from './auth.middleware.js';
import { validateLoginPayload, validateRegisterPayload } from './auth.validation.js';

const router = Router();

router.get('/csrf', issueCsrfToken);
router.post('/register', authRateLimiter, requireCsrfToken, validateRegisterPayload, register);
router.post('/login', authRateLimiter, requireCsrfToken, validateLoginPayload, login);
router.post('/logout', requireCsrfToken, requireAuth, logout);
router.get('/me', requireAuth, getMe);

export default router;
