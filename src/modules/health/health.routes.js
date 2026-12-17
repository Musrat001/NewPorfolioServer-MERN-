import { Router } from 'express';
import { getHealth } from './health.controller.js';
import { validateHealthQuery } from './health.validation.js';

const router = Router();

router.get('/', validateHealthQuery, getHealth);

export default router;
