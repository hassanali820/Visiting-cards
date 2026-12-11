import { Router } from 'express';
import { publicProfile, publicVcard } from '../controllers/public.controller.js';

export const publicRouter = Router();

publicRouter.get('/:slug/vcard', publicVcard);
publicRouter.get('/:slug', publicProfile);
