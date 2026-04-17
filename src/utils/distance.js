/**
 * Haversine distance between two lat/lng points (in km)
 */
/* ─── CORRECTION FACTOR ─────────────────────────────────────────────────────
 * Indian urban roads are typically 1.25–1.35× longer than straight-line.
 * Using 1.3 brings haversine within ~10% of actual Google Maps road distance.
 * Applied only to haversine-sourced distances (Near Me results from backend).
 * Road distances from Google Distance Matrix (recommendations) are kept exact.
 * ─────────────────────────────────────────────────────────────────────────── */
export function haversineDistance(lat1, lng1, lat2, lng2) {
    const toRad = (deg) => (deg * Math.PI) / 180;
    const R = 6371; // Earth radius in km

    const dLat = toRad(lat2 - lat1);
    const dLng = toRad(lng2 - lng1);

    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
        Math.sin(dLng / 2) * Math.sin(dLng / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
}

/**
 * Convert a raw distance value for display.
 * - If isExact (came from Google Distance Matrix): return as-is, no ~
 * - If haversine (came from backend Near Me filter): apply 1.3× road correction
 * @param {number} km - raw distance value
 * @param {boolean} isExact - true = skip correction (already a road distance)
 * @returns {number | null}
 */
export function displayDistance(km, isExact = false) {
    if (km == null) return null;
    if (isExact) return Math.round(km * 10) / 10;
    return Math.round(km * 1.3 * 10) / 10;
}

/**
 * Get user's current location via browser geolocation API
 * Falls back to IP-based geolocation if browser geolocation fails
 * Returns { lat, lng } or rejects with descriptive error
 */
export function getUserLocation() {
    return new Promise((resolve, reject) => {
        if (!navigator.geolocation) {
            // No browser geolocation support — try IP fallback directly
            getLocationByIP().then(resolve).catch(reject);
            return;
        }

        navigator.geolocation.getCurrentPosition(
            (position) => {
                resolve({
                    lat: position.coords.latitude,
                    lng: position.coords.longitude,
                });
            },
            (error) => {
                // If user denied permission, reject without fallback
                if (error.code === error.PERMISSION_DENIED) {
                    reject(new Error('Could not get your location. Please try again.'));
                } else {
                    // For other errors (unavailable, timeout), fall back to IP
                    getLocationByIP().then(resolve).catch(reject);
                }
            }
        );
    });
}

/**
 * Get approximate location via IP address (city-level accuracy)
 * Uses free ip-api.com — no API key needed
 */
async function getLocationByIP() {
    const response = await fetch('https://ipapi.co/json/');
    const data = await response.json();
    if (data.error) {
        throw new Error('Could not determine your location. Please try again.');
    }
    return { lat: data.latitude, lng: data.longitude };
}

/**
 * Update an array of items (rooms/messes) with accurate road distances using Google Maps Distance Matrix API
 */
// ── Helper: extract { lat, lng } from any coordinate shape used in the project ──
// Supports: nested location.lat/lng, nested location.lat/long,
//           top-level lat/lng, top-level latitude/longitude
function extractCoords(item) {
    let lat =
        item.location?.lat ??
        item.lat ??
        item.latitude ??
        null;
    let lng =
        item.location?.lng ??
        item.location?.long ??
        item.lng ??
        item.longitude ??
        null;

    return { 
        lat: lat ? Number(lat) : null, 
        lng: lng ? Number(lng) : null 
    };
}

export async function applyRoadDistances(items, originLat, originLng) {
    if (!originLat || !originLng || !items || items.length === 0) {
        return items;
    }

    const oLat = Number(originLat);
    const oLng = Number(originLng);

    // Fallback function: apply Haversine straight-line distance
    const applyHaversineFallback = (collection) => {
        return collection.map(item => {
            const { lat, lng } = extractCoords(item);
            if (lat && lng) {
                return {
                    ...item,
                    distance: haversineDistance(oLat, oLng, lat, lng),
                    distanceIsExact: false
                };
            }
            return item;
        });
    };

    if (!window.google || !window.google.maps || !window.google.maps.DistanceMatrixService) {
        // Map SDK not ready, fallback to Haversine instantly
        return applyHaversineFallback(items);
    }

    const destinations = items
        .map(item => extractCoords(item))
        .filter(loc => loc.lat && loc.lng)
        .slice(0, 25); // Google limits Distance Matrix to 25 destinations per request

    if (destinations.length === 0) {
        return items;
    }

    try {
        const service = new window.google.maps.DistanceMatrixService();
        const response = await service.getDistanceMatrix({
            origins: [{ lat: oLat, lng: oLng }],
            destinations: destinations,
            travelMode: window.google.maps.TravelMode.DRIVING,
        });

        if (response && response.rows && response.rows[0] && response.rows[0].elements) {
            const elements = response.rows[0].elements;
            let destIndex = 0;

            return items.map(item => {
                const { lat, lng } = extractCoords(item);
                const hasLocation = lat && lng;
                
                if (hasLocation && destIndex < elements.length) {
                    const element = elements[destIndex];
                    destIndex++;

                    if (element.status === 'OK' && element.distance) {
                        // distance.value is in meters → convert to km (1 decimal)
                        // distanceIsExact = true ⟹ skip the 1.3× road-correction factor on display
                        return {
                            ...item,
                            distance: Math.round((element.distance.value / 1000) * 10) / 10,
                            distanceIsExact: true,
                        };
                    } else {
                        // Google couldn't find a driving route for these coordinates
                        return {
                            ...item,
                            distance: haversineDistance(oLat, oLng, lat, lng),
                            distanceIsExact: false,
                        };
                    }
                }
                
                return item;
            });
        }
    } catch (error) {
        console.error('Error fetching Distance Matrix:', error);
    }

    // If API failed entirely, use fallback
    return applyHaversineFallback(items);
}
