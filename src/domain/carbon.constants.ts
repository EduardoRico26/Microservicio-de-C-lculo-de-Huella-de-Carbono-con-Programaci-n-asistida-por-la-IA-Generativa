import { VehicleType } from '../types/carbon.types';

/**
 * Base emission factors, in kg CO2 per tonne-km, by vehicle type.
 * Sourced from the business requirements provided by EcoLogistics;
 * see DESIGN.md. Not yet cross-checked against an official emissions
 * registry (GHG Protocol / DEFRA) — see REFLEXION_CRITICA.md.
 */
export const BASE_EMISSION_FACTORS: Readonly<Record<VehicleType, number>> = {
  [VehicleType.DIESEL]: 0.162,
  [VehicleType.HYBRID]: 0.09,
  [VehicleType.ELECTRIC]: 0.045,
};

export const MIN_EFFICIENCY_FACTOR = 0.5;
export const MAX_EFFICIENCY_FACTOR = 1.5;
export const STANDARD_EFFICIENCY_FACTOR = 1.0;

export const CO2_RESULT_DECIMAL_PLACES = 4;
