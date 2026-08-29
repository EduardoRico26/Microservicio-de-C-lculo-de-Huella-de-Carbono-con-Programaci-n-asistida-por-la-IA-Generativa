import { InvalidCarbonInputError } from './errors/InvalidCarbonInputError';
import {
  MAX_DISTANCE_KM,
  MAX_EFFICIENCY_FACTOR,
  MAX_WEIGHT_TONNES,
  MIN_EFFICIENCY_FACTOR,
} from './carbon.constants';
import { CarbonCalculationRequest, ValidatedCarbonInput, VehicleType } from '../types/carbon.types';

const SUPPORTED_VEHICLE_TYPES: ReadonlySet<string> = new Set(Object.values(VehicleType));

function isFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}

function validateDistance(distanceKm: unknown): number {
  if (!isFiniteNumber(distanceKm) || distanceKm <= 0 || distanceKm > MAX_DISTANCE_KM) {
    throw new InvalidCarbonInputError(
      'INVALID_DISTANCE',
      `distanceKm must be a finite number greater than 0 and at most ${MAX_DISTANCE_KM}.`
    );
  }
  return distanceKm;
}

function validateWeight(weightTonnes: unknown): number {
  if (!isFiniteNumber(weightTonnes) || weightTonnes <= 0 || weightTonnes > MAX_WEIGHT_TONNES) {
    throw new InvalidCarbonInputError(
      'INVALID_WEIGHT',
      `weightTonnes must be a finite number greater than 0 and at most ${MAX_WEIGHT_TONNES}.`
    );
  }
  return weightTonnes;
}

function validateVehicleType(vehicleType: unknown): VehicleType {
  if (typeof vehicleType !== 'string' || !SUPPORTED_VEHICLE_TYPES.has(vehicleType)) {
    throw new InvalidCarbonInputError(
      'INVALID_VEHICLE_TYPE',
      `vehicleType must be one of: ${Array.from(SUPPORTED_VEHICLE_TYPES).join(', ')}.`
    );
  }
  return vehicleType as VehicleType;
}

function validateEfficiencyFactor(efficiencyFactor: unknown): number {
  if (
    !isFiniteNumber(efficiencyFactor) ||
    efficiencyFactor < MIN_EFFICIENCY_FACTOR ||
    efficiencyFactor > MAX_EFFICIENCY_FACTOR
  ) {
    throw new InvalidCarbonInputError(
      'INVALID_EFFICIENCY_FACTOR',
      `efficiencyFactor must be a finite number between ${MIN_EFFICIENCY_FACTOR} and ${MAX_EFFICIENCY_FACTOR}.`
    );
  }
  return efficiencyFactor;
}

/**
 * Validates a raw carbon-calculation request, throwing InvalidCarbonInputError
 * on the first failing field. Order is fixed (vehicle, weight, distance,
 * efficiency) so error responses are deterministic across calls.
 */
export function validateCarbonInput(request: CarbonCalculationRequest): ValidatedCarbonInput {
  const vehicleType = validateVehicleType(request.vehicleType);
  const weightTonnes = validateWeight(request.weightTonnes);
  const distanceKm = validateDistance(request.distanceKm);
  const efficiencyFactor = validateEfficiencyFactor(request.efficiencyFactor);

  return { vehicleType, weightTonnes, distanceKm, efficiencyFactor };
}
