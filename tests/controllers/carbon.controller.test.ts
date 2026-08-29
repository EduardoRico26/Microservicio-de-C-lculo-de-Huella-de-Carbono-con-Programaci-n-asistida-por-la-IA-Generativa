import request from 'supertest';
import { createApp } from '../../src/app';
import { VehicleType } from '../../src/types/carbon.types';

const app = createApp();

function validPayload(overrides: Record<string, unknown> = {}) {
  return {
    vehicleType: VehicleType.DIESEL,
    weightTonnes: 10,
    distanceKm: 100,
    efficiencyFactor: 1.0,
    ...overrides,
  };
}

describe('POST /api/carbon/calculate', () => {
  it.each([VehicleType.DIESEL, VehicleType.HYBRID, VehicleType.ELECTRIC])(
    'returns 200 with co2Kg and breakdown for vehicleType = %s',
    async (vehicleType) => {
      const response = await request(app)
        .post('/api/carbon/calculate')
        .send(validPayload({ vehicleType }));

      expect(response.status).toBe(200);
      expect(response.body).toHaveProperty('co2Kg');
      expect(typeof response.body.co2Kg).toBe('number');
      expect(response.body.breakdown).toMatchObject({ vehicleType });
    }
  );

  it('returns 400 with { code, message } for distanceKm = 0', async () => {
    const response = await request(app)
      .post('/api/carbon/calculate')
      .send(validPayload({ distanceKm: 0 }));

    expect(response.status).toBe(400);
    expect(response.body).toEqual({ code: 'INVALID_DISTANCE', message: expect.any(String) });
  });

  it('returns 400 for negative distanceKm', async () => {
    const response = await request(app)
      .post('/api/carbon/calculate')
      .send(validPayload({ distanceKm: -10 }));

    expect(response.status).toBe(400);
    expect(response.body.code).toBe('INVALID_DISTANCE');
  });

  it('returns 400 for weightTonnes = 0', async () => {
    const response = await request(app)
      .post('/api/carbon/calculate')
      .send(validPayload({ weightTonnes: 0 }));

    expect(response.status).toBe(400);
    expect(response.body.code).toBe('INVALID_WEIGHT');
  });

  it('returns 400 for negative weightTonnes', async () => {
    const response = await request(app)
      .post('/api/carbon/calculate')
      .send(validPayload({ weightTonnes: -5 }));

    expect(response.status).toBe(400);
    expect(response.body.code).toBe('INVALID_WEIGHT');
  });

  it('returns 400 for an unsupported vehicleType', async () => {
    const response = await request(app)
      .post('/api/carbon/calculate')
      .send(validPayload({ vehicleType: 'GASOLINE' }));

    expect(response.status).toBe(400);
    expect(response.body.code).toBe('INVALID_VEHICLE_TYPE');
  });

  it('returns 400 for efficiencyFactor below the minimum', async () => {
    const response = await request(app)
      .post('/api/carbon/calculate')
      .send(validPayload({ efficiencyFactor: 0.1 }));

    expect(response.status).toBe(400);
    expect(response.body.code).toBe('INVALID_EFFICIENCY_FACTOR');
  });

  it('returns 400 for efficiencyFactor above the maximum', async () => {
    const response = await request(app)
      .post('/api/carbon/calculate')
      .send(validPayload({ efficiencyFactor: 2.0 }));

    expect(response.status).toBe(400);
    expect(response.body.code).toBe('INVALID_EFFICIENCY_FACTOR');
  });

  it('returns 400 for undefined required fields', async () => {
    const response = await request(app).post('/api/carbon/calculate').send({});

    expect(response.status).toBe(400);
    expect(response.body).toHaveProperty('code');
  });

  it('returns 400 for non-numeric string inputs', async () => {
    const response = await request(app)
      .post('/api/carbon/calculate')
      .send(validPayload({ distanceKm: 'one hundred' }));

    expect(response.status).toBe(400);
    expect(response.body.code).toBe('INVALID_DISTANCE');
  });

  it('never leaks a stack trace in an error response', async () => {
    const response = await request(app)
      .post('/api/carbon/calculate')
      .send(validPayload({ distanceKm: -1 }));

    expect(response.body).not.toHaveProperty('stack');
    expect(JSON.stringify(response.body)).not.toMatch(/at Object|at Module/);
  });

  it('rejects malformed JSON bodies with a controlled 400', async () => {
    const response = await request(app)
      .post('/api/carbon/calculate')
      .set('Content-Type', 'application/json')
      .send('{ invalid json');

    expect(response.status).toBe(400);
    expect(response.body).toHaveProperty('code');
  });

  it('rejects payloads larger than the configured JSON body limit', async () => {
    const oversizedPayload = validPayload({ notes: 'x'.repeat(20 * 1024) });

    const response = await request(app).post('/api/carbon/calculate').send(oversizedPayload);

    expect(response.status).toBe(413);
  });

  it('rejects a distanceKm/weightTonnes combination that would overflow to Infinity, never returning null', async () => {
    const response = await request(app)
      .post('/api/carbon/calculate')
      .send(validPayload({ distanceKm: 1e300, weightTonnes: 1e300 }));

    expect(response.status).toBe(400);
    expect(response.body.co2Kg).toBeUndefined();
  });

  it('sets baseline security headers (helmet) and hides X-Powered-By', async () => {
    const response = await request(app).post('/api/carbon/calculate').send(validPayload());

    expect(response.headers['x-powered-by']).toBeUndefined();
    expect(response.headers['x-content-type-options']).toBe('nosniff');
  });

  it('exposes rate-limit headers on the API surface', async () => {
    const response = await request(app).post('/api/carbon/calculate').send(validPayload());

    expect(response.headers['ratelimit-limit']).toBeDefined();
  });
});
