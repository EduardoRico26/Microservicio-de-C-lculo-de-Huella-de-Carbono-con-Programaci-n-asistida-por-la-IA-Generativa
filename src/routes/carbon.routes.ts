import { Router } from 'express';
import { calculateCarbonHandler } from '../controllers/carbon.controller';

export const carbonRouter = Router();

carbonRouter.post('/calculate', calculateCarbonHandler);
