import { Request, Response } from 'express';
import { calculateCarbonForTrip } from '../services/carbon.service';
import { InvalidCarbonInputError } from '../domain/errors/InvalidCarbonInputError';
import { CarbonCalculationRequest } from '../types/carbon.types';

function toCarbonCalculationRequest(body: unknown): CarbonCalculationRequest {
  const source = (body ?? {}) as Record<string, unknown>;
  return {
    vehicleType: source.vehicleType,
    weightTonnes: source.weightTonnes,
    distanceKm: source.distanceKm,
    efficiencyFactor: source.efficiencyFactor,
  };
}

export function calculateCarbonHandler(req: Request, res: Response): void {
  try {
    const request = toCarbonCalculationRequest(req.body);
    const result = calculateCarbonForTrip(request);
    res.status(200).json(result);
  } catch (error) {
    if (error instanceof InvalidCarbonInputError) {
      res.status(400).json({ code: error.code, message: error.message });
      return;
    }

    // Unexpected error: never leak internal details (stack traces, messages) to the client.
    // eslint-disable-next-line no-console
    console.error('Unexpected error while calculating carbon footprint:', error);
    res.status(500).json({ code: 'INTERNAL_ERROR', message: 'An unexpected error occurred.' });
  }
}
