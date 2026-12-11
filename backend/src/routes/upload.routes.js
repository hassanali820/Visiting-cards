import { Router } from 'express';
import { photo } from '../controllers/upload.controller.js';

export const uploadRouter = Router();

uploadRouter.get('/:filename', photo);
