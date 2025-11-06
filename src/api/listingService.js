import { get, post, put } from 'aws-amplify/api';
import { fetchAuthSession } from 'aws-amplify/auth';

const API_NAME = 'StudentAccommodationAPI';

// ===== 1. AUTH TOKEN HELPER =====
// Ha function authentication token aanun deto.
async function getAuthToken() {
    try {
        const { tokens } = await fetchAuthSession();
        // Check kara ki idToken ahe ka
        if (!tokens?.idToken) {
            console.warn('Authentication ID token is missing.');
            return null;
        }
        return tokens.idToken.toString();
    } catch (error) {
        console.error('Error fetching auth session:', error);
        return null; // Token na milalyas null return kara
    }
}

// ===== 2. UNIVERSAL API REQUEST HANDLER =====
// Ha ek central function ahe jo sarva GET, POST, PUT requests handle karel.
// To error handling, response parsing, ani authentication swatahch manage karel.
async function apiRequest(method, path, body = null) {
    try {
        const authToken = await getAuthToken();
        if (!authToken) {
            // Jar user logged-in nasel tar request na pathavta error dya.
            throw new Error("User is not authenticated. Please log in.");
        }

        const options = {
            headers: { 
                Authorization: authToken,
                'Content-Type': 'application/json' // Hamesha JSON pathva
            },
        };

        if (body) {
            options.body = body; // 'body' fakt POST/PUT sathi asel
        }

        // AWS Amplify cha API call
        const restOperation = method({
            apiName: API_NAME,
            path: path,
            options: options
        });

        // Response chi vat bagha
        const response = await restOperation.response;
        
        // Response la JSON madhe convert kara
        const data = await response.body.json();

        // Jar backend kadun 4xx kiva 5xx error ala asel tar
        if (response.statusCode >= 400) {
            // Backend chya error message la priority dya
            throw new Error(data.message || 'An unexpected error occurred from the server.');
        }

        if (data.body) {
            return JSON.parse(data.body);
        }
        // SUCCESS: Backend kadun alela data return kara
        return data;

    } catch (error) {
        console.error(`API Error on path [${path}]:`, error);
        
        // Frontend var `toast` madhe dakhvnya sathi ha error throw kara.
        // `error.message` madhe apan banavlela custom error asel.
        throw new Error(error.message || 'A network error occurred. Please check your connection.');
    }
}

export const getRooms = (filters) => {
    // Ek helper object banva jyatch fakt active filters astil
    const activeFilters = {};

    // Pratyek filter check kara ani jar to set asel tarach object madhe add kara
    if (filters.searchQuery) activeFilters.search = filters.searchQuery;
    if (filters.minPrice) activeFilters.minPrice = filters.minPrice;
    if (filters.maxPrice) activeFilters.maxPrice = filters.maxPrice;
    if (filters.gender && filters.gender !== 'any') activeFilters.gender = filters.gender;
    if (filters.bathroom && filters.bathroom !== 'any') activeFilters.bathroom = filters.bathroom;
    if (filters.sortBy) activeFilters.sortBy = filters.sortBy;
    
    // Checkbox groups (arrays) sathi
    if (filters.roomType && filters.roomType.length > 0) {
        activeFilters.roomType = filters.roomType.join(','); // e.g., "single,double"
    }
    
    // Single checkbox sathi
    if (filters.kitchen) activeFilters.kitchen = 'true';

    // Helper object la URL query string madhe convert kara
    const queryParams = new URLSearchParams(activeFilters);

    // Final path banva
    const path = `/rooms?${queryParams.toString()}`;
    
    console.log("Requesting rooms with path:", path); // Debugging sathi
    
    return apiRequest(get, path);
};
export const getMess = () => {
    return apiRequest(get, '/mess');
};

export const createRoom = (roomData) => {
    return apiRequest(post, '/rooms', roomData);
};

export const createMess = (messData) => {
    return apiRequest(post, '/mess', messData);
};

export const getItemById = (itemType, itemId) => {
    const path = `/${itemType}s/${itemId}`; 
    return apiRequest(get, path);
};

export const getUploadUrl = (fileType, itemType) => {
    const body = { fileType, itemType };
    return apiRequest(post, '/uploads', body);
};

export const createBooking = (bookingData) => {
    return apiRequest(post, '/bookings', bookingData);
};

export const getBookingsForOwner = () => {
    return apiRequest(get, '/bookings/owner');
};

export const getBookingsForStudent = () => {
    return apiRequest(get, '/bookings/student');
};

export const updateBookingStatus = (bookingId, newStatus) => {
    const path = `/bookings/${bookingId}`;
    const body = { newStatus };
    return apiRequest(put, path, body);
};

export const getPendingListings = () => {
    return apiRequest(get, '/admin/listings');
};

export const updateListingStatus = (listingId, newStatus, itemType) => {
    const body = { listingId, newStatus, itemType };
    return apiRequest(put, '/admin/listings', body);
};

export const getAllUsers = () => apiRequest(get, '/admin/users');

export const updateUserStatus = (username, action) => {
    const path = `/admin/users/${username}`;
    const body = { action };
    return apiRequest(put, path, body);
};

export const getAdminStats = () => apiRequest(get, '/admin/stats');

export const getUserGrowth = () => {
    return apiRequest(get, '/admin/user-growth');
};

export const getListingsBreakdown = () => {
    return apiRequest(get, '/admin/listings-breakdown');
};