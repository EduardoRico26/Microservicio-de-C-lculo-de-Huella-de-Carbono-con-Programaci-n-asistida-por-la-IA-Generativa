import { BASE_EMISSION_FACTORS, CO2_RESULT_DECIMAL_PLACES } from './carbon.constants';
import { CarbonCalculationResult, ValidatedCarbonInput } from '../types/carbon.types';

const CO2_ROUNDING_FACTOR = 10 ** CO2_RESULT_DECIMAL_PLACES;

function round(value: number, factor: number): number {
  return Math.round(value * factor) / factor;
}

/**
 * Pure calculation of CO2 (kg) emitted by a cargo trip.
 * CO2(kg) = distanceKm * weightTonnes * baseEmissionFactor(vehicleType) * efficiencyFactor
 */
export function calculateCarbonFootprint(input: ValidatedCarbonInput): CarbonCalculationResult {
  const { vehicleType, weightTonnes, distanceKm, efficiencyFactor } = input;
  const baseEmissionFactor = BASE_EMISSION_FACTORS[vehicleType];

  const co2Kg = round(
    distanceKm * weightTonnes * baseEmissionFactor * efficiencyFactor,
    CO2_ROUNDING_FACTOR
  );

  return {
    co2Kg,
    breakdown: {
      distanceKm,
      weightTonnes,
      baseEmissionFactor,
      efficiencyFactor,
      vehicleType,
    },
  };
}
