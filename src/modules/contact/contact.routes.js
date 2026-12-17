import { Router } from 'express';
import { submitContactMessage } from './contact.controller.js';
import { validateContactPayload } from './contact.validation.js';

const router = Router();

router.post('/', validateContactPayload, submitContactMessage);

export default router;
