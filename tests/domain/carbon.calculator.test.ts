import { calculateCarbonFootprint } from '../../src/domain/carbon.calculator';
import { BASE_EMISSION_FACTORS } from '../../src/domain/carbon.constants';
import { VehicleType } from '../../src/types/carbon.types';

describe('calculateCarbonFootprint', () => {
  it.each([
    [VehicleType.DIESEL, 100, 10, 1.0],
    [VehicleType.HYBRID, 100, 10, 1.0],
    [VehicleType.ELECTRIC, 100, 10, 1.0],
  ])('calculates co2Kg for %s using distance * weight * baseFactor * efficiency', (
    vehicleType,
    distanceKm,
    weightTonnes,
    efficiencyFactor
  ) => {
    const result = calculateCarbonFootprint({
      vehicleType,
      distanceKm,
      weightTonnes,
      efficiencyFactor,
    });

    const expectedCo2Kg = distanceKm * weightTonnes * BASE_EMISSION_FACTORS[vehicleType] * efficiencyFactor;

    expect(result.co2Kg).toBeCloseTo(expectedCo2Kg, 4);
    expect(result.breakdown).toEqual({
      distanceKm,
      weightTonnes,
      baseEmissionFactor: BASE_EMISSION_FACTORS[vehicleType],
      efficiencyFactor,
      vehicleType,
    });
  });

  it('applies the efficiency factor proportionally', () => {
    const base = calculateCarbonFootprint({
      vehicleType: VehicleType.DIESEL,
      distanceKm: 50,
      weightTonnes: 2,
      efficiencyFactor: 1.0,
    });

    const improved = calculateCarbonFootprint({
      vehicleType: VehicleType.DIESEL,
      distanceKm: 50,
      weightTonnes: 2,
      efficiencyFactor: 0.5,
    });

    expect(improved.co2Kg).toBeCloseTo(base.co2Kg / 2, 4);
  });
});
