export enum VehicleType {
  ELECTRIC = 'ELECTRIC',
  DIESEL = 'DIESEL',
  HYBRID = 'HYBRID',
}

/**
 * Raw request payload as received over HTTP, before validation.
 * Fields are `unknown` because untrusted input must be validated,
 * not assumed to already match the expected shape/type.
 */
export interface CarbonCalculationRequest {
  vehicleType: unknown;
  weightTonnes: unknown;
  distanceKm: unknown;
  efficiencyFactor: unknown;
}

/** Payload after validation, safe for the domain layer to consume. */
export interface ValidatedCarbonInput {
  vehicleType: VehicleType;
  weightTonnes: number;
  distanceKm: number;
  efficiencyFactor: number;
}

export interface CarbonCalculationBreakdown {
  distanceKm: number;
  weightTonnes: number;
  baseEmissionFactor: number;
  efficiencyFactor: number;
  vehicleType: VehicleType;
}

export interface CarbonCalculationResult {
  co2Kg: number;
  breakdown: CarbonCalculationBreakdown;
}

export type CarbonErrorCode =
  | 'INVALID_DISTANCE'
  | 'INVALID_WEIGHT'
  | 'INVALID_VEHICLE_TYPE'
  | 'INVALID_EFFICIENCY_FACTOR';
