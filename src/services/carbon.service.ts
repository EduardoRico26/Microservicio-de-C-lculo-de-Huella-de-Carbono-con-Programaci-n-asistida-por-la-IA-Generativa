import { validateCarbonInput } from '../domain/carbon.validator';
import { calculateCarbonFootprint } from '../domain/carbon.calculator';
import { CarbonCalculationRequest, CarbonCalculationResult } from '../types/carbon.types';

/**
 * Orchestrates validation and calculation for a carbon-footprint request.
 * Throws InvalidCarbonInputError when the input fails validation.
 */
export function calculateCarbonForTrip(
  request: CarbonCalculationRequest
): CarbonCalculationResult {
  const validatedInput = validateCarbonInput(request);
  return calculateCarbonFootprint(validatedInput);
}
