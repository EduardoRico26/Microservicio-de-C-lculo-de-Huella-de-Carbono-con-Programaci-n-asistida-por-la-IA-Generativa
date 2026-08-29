import { validateCarbonInput } from '../../src/domain/carbon.validator';
import { InvalidCarbonInputError } from '../../src/domain/errors/InvalidCarbonInputError';
import { CarbonCalculationRequest, VehicleType } from '../../src/types/carbon.types';

function validRequest(overrides: Partial<CarbonCalculationRequest> = {}): CarbonCalculationRequest {
  return {
    vehicleType: VehicleType.DIESEL,
    weightTonnes: 10,
    distanceKm: 100,
    efficiencyFactor: 1.0,
    ...overrides,
  };
}

describe('validateCarbonInput', () => {
  it('accepts a valid request and returns a normalized ValidatedCarbonInput', () => {
    const result = validateCarbonInput(validRequest());

    expect(result).toEqual({
      vehicleType: VehicleType.DIESEL,
      weightTonnes: 10,
      distanceKm: 100,
      efficiencyFactor: 1.0,
    });
  });

  describe('distanceKm', () => {
    it.each([0, -1, -100])('rejects distanceKm = %p with INVALID_DISTANCE', (distanceKm) => {
      expect(() => validateCarbonInput(validRequest({ distanceKm }))).toThrow(InvalidCarbonInputError);
      try {
        validateCarbonInput(validRequest({ distanceKm }));
      } catch (error) {
        expect((error as InvalidCarbonInputError).code).toBe('INVALID_DISTANCE');
      }
    });

    it.each([NaN, undefined, null, '100', Infinity, {}])(
      'rejects non-numeric distanceKm = %p with INVALID_DISTANCE',
      (distanceKm) => {
        expect(() => validateCarbonInput(validRequest({ distanceKm }))).toThrowError(
          expect.objectContaining({ code: 'INVALID_DISTANCE' })
        );
      }
    );

    it('rejects distanceKm above the maximum bound with INVALID_DISTANCE', () => {
      expect(() => validateCarbonInput(validRequest({ distanceKm: 1_000_001 }))).toThrowError(
        expect.objectContaining({ code: 'INVALID_DISTANCE' })
      );
    });

    it('rejects a distanceKm/weightTonnes combination that would overflow to Infinity', () => {
      // weightTonnes is validated before distanceKm, so it is the first bound to trip.
      expect(() =>
        validateCarbonInput(validRequest({ distanceKm: 1e300, weightTonnes: 1e300 }))
      ).toThrowError(expect.objectContaining({ code: 'INVALID_WEIGHT' }));
    });
  });

  describe('weightTonnes', () => {
    it.each([0, -1, -50])('rejects weightTonnes = %p with INVALID_WEIGHT', (weightTonnes) => {
      expect(() => validateCarbonInput(validRequest({ weightTonnes }))).toThrowError(
        expect.objectContaining({ code: 'INVALID_WEIGHT' })
      );
    });

    it.each([NaN, undefined, null, '10'])(
      'rejects non-numeric weightTonnes = %p with INVALID_WEIGHT',
      (weightTonnes) => {
        expect(() => validateCarbonInput(validRequest({ weightTonnes }))).toThrowError(
          expect.objectContaining({ code: 'INVALID_WEIGHT' })
        );
      }
    );
  });

  describe('vehicleType', () => {
    it.each(['GASOLINE', 'diesel', '', 'ELECTRIC ', undefined, null, 123])(
      'rejects unsupported vehicleType = %p with INVALID_VEHICLE_TYPE',
      (vehicleType) => {
        expect(() => validateCarbonInput(validRequest({ vehicleType }))).toThrowError(
          expect.objectContaining({ code: 'INVALID_VEHICLE_TYPE' })
        );
      }
    );

    it.each([VehicleType.DIESEL, VehicleType.HYBRID, VehicleType.ELECTRIC])(
      'accepts supported vehicleType = %s',
      (vehicleType) => {
        expect(() => validateCarbonInput(validRequest({ vehicleType }))).not.toThrow();
      }
    );
  });

  describe('efficiencyFactor', () => {
    it.each([0.49, 0, -1])(
      'rejects efficiencyFactor below the minimum = %p with INVALID_EFFICIENCY_FACTOR',
      (efficiencyFactor) => {
        expect(() => validateCarbonInput(validRequest({ efficiencyFactor }))).toThrowError(
          expect.objectContaining({ code: 'INVALID_EFFICIENCY_FACTOR' })
        );
      }
    );

    it.each([1.51, 2, 100])(
      'rejects efficiencyFactor above the maximum = %p with INVALID_EFFICIENCY_FACTOR',
      (efficiencyFactor) => {
        expect(() => validateCarbonInput(validRequest({ efficiencyFactor }))).toThrowError(
          expect.objectContaining({ code: 'INVALID_EFFICIENCY_FACTOR' })
        );
      }
    );

    it.each([0.5, 1.0, 1.5])('accepts boundary efficiencyFactor = %p', (efficiencyFactor) => {
      expect(() => validateCarbonInput(validRequest({ efficiencyFactor }))).not.toThrow();
    });

    it.each([NaN, undefined, null, '1.0'])(
      'rejects non-numeric efficiencyFactor = %p with INVALID_EFFICIENCY_FACTOR',
      (efficiencyFactor) => {
        expect(() => validateCarbonInput(validRequest({ efficiencyFactor }))).toThrowError(
          expect.objectContaining({ code: 'INVALID_EFFICIENCY_FACTOR' })
        );
      }
    );
  });
});
