import { haversineDistance, displayDistance, applyRoadDistances } from './distance';

describe('distance utilities', () => {
  afterEach(() => {
    delete window.google;
  });

  test('haversineDistance returns 0 for identical coordinates', () => {
    expect(haversineDistance(21.1458, 79.0882, 21.1458, 79.0882)).toBe(0);
  });

  test('haversineDistance computes Nagpur North to South campus distance (~3.65 km)', () => {
    const km = haversineDistance(21.1458, 79.0882, 21.1130, 79.0874);
    expect(km).toBeGreaterThan(3.5);
    expect(km).toBeLessThan(3.8);
  });

  test('displayDistance handles null, exact road distance, and 1.3x fallback', () => {
    expect(displayDistance(null)).toBeNull();
    expect(displayDistance(3.64, true)).toBe(3.6);
    expect(displayDistance(10, false)).toBe(13);
  });

  test('applyRoadDistances falls back to haversine when Google Maps SDK is missing', async () => {
    const items = [{ room_id: 'd1', location: { lat: 21.1130, lng: 79.0874 } }];
    const result = await applyRoadDistances(items, 21.1458, 79.0882);

    expect(result[0].distanceIsExact).toBe(false);
    expect(result[0].distance).toBeGreaterThan(3.5);
  });

  test('applyRoadDistances uses DistanceMatrixService when Google Maps SDK is available', async () => {
    window.google = {
      maps: {
        TravelMode: { DRIVING: 'DRIVING' },
        DistanceMatrixService: class {
          getDistanceMatrix(_req) {
            return Promise.resolve({
              rows: [{ elements: [{ status: 'OK', distance: { value: 1850 } }] }],
            });
          }
        },
      },
    };

    const items = [{ room_id: 'd1', location: { lat: 21.1130, lng: 79.0874 } }];
    const result = await applyRoadDistances(items, 21.1458, 79.0882);

    expect(result[0].distanceIsExact).toBe(true);
    expect(result[0].distance).toBe(1.9);
  });
});
