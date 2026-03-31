/**
 * Haversine distance between two lat/lng points (in km)
 */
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
            () => {
                // Browser geolocation failed — fall back to IP-based location
                getLocationByIP().then(resolve).catch(reject);
            }
        );
    });
}

/**
 * Get approximate location via IP address (city-level accuracy)
 * Uses free ip-api.com — no API key needed
 */
async function getLocationByIP() {
    const response = await fetch('https://ip-api.com/json/?fields=lat,lon,status,message');
    const data = await response.json();
    if (data.status === 'fail') {
        throw new Error('Could not determine your location. Please try again.');
    }
    return { lat: data.lat, lng: data.lon };
}
