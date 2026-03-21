import { get, post, put, del } from '@aws-amplify/api';
import { fetchAuthSession } from '@aws-amplify/core';

const API_NAME = process.env.REACT_APP_API_NAME;

// ===== 1. AUTH TOKEN HELPER =====
// Ha function authentication token aanun deto.
async function getAuthToken() {
    try {
        const { tokens } = await fetchAuthSession();
        // Check kara ki idToken ahe ka
        if (!tokens?.idToken) {
            // Token na milalyas null return kara - no error/warning
            return null;
        }
        return tokens.idToken.toString();
    } catch (error) {
        // Session fetch error zalyas pan null return kara
        return null;
    }
}

// ===== 2. UNIVERSAL API REQUEST HANDLER =====
// Ha ek central function ahe jo sarva GET, POST, PUT requests handle karel.
// To error handling, response parsing, ani authentication swatahch manage karel.
async function apiRequest(method, path, body = null, requireAuth = true) {
    try {
        const authToken = await getAuthToken();

        // Jar authentication required asel ani token nasel tar error
        if (requireAuth && !authToken) {
            throw new Error("User is not authenticated. Please log in.");
        }

        const options = {
            headers: {
                'Content-Type': 'application/json' // Hamesha JSON pathva
            },
        };

        // Jar auth token asel tar Authorization header add kara
        if (authToken) {
            options.headers.Authorization = authToken;
        }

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
            throw new Error(data.message || `Server error: ${response.statusCode}`);
        }

        if (data.body) {
            return JSON.parse(data.body);
        }
        // SUCCESS: Backend kadun alela data return kara
        return data;

    } catch (error) {
        // Frontend var `toast` madhe dakhvnya sathi ha error throw kara.
        // `error.message` madhe apan banavlela custom error asel.
        throw new Error(error.message || 'A network error occurred. Please check your connection.');
    }
}

// ===== PUBLIC GET REQUESTS (no auth required) =====
export const getRooms = (filters) => {
    // Construct query parameters object
    const queryParams = new URLSearchParams();

    // Add all filters to query params
    if (filters.searchQuery) queryParams.append('search', filters.searchQuery);
    if (filters.minPrice) queryParams.append('minPrice', filters.minPrice);
    if (filters.maxPrice) queryParams.append('maxPrice', filters.maxPrice);
    if (filters.gender && filters.gender !== 'any') queryParams.append('gender', filters.gender);
    if (filters.roomType && filters.roomType !== 'all') queryParams.append('roomType', filters.roomType);
    if (filters.bathroom && filters.bathroom !== 'any') queryParams.append('bathroom', filters.bathroom);
    if (filters.sortBy) queryParams.append('sortBy', filters.sortBy);

    // Add location-based search parameters
    if (filters.userLat) queryParams.append('userLat', filters.userLat);
    if (filters.userLng) queryParams.append('userLng', filters.userLng);
    if (filters.maxDistance) queryParams.append('maxDistance', filters.maxDistance);

    // Add kitchen filter
    if (filters.kitchen) queryParams.append('kitchen', 'true');

    const path = `/rooms?${queryParams.toString()}`;

    // Public request - requireAuth: false
    return apiRequest(get, path, null, false);
};


export const getMess = (filters) => {
    const activeFilters = {};

    if (filters.searchQuery) activeFilters.searchQuery = filters.searchQuery;
    if (filters.minPrice) activeFilters.minPrice = filters.minPrice;
    if (filters.maxPrice) activeFilters.maxPrice = filters.maxPrice;
    if (filters.messType && filters.messType !== 'all') activeFilters.messType = filters.messType;
    if (filters.sortBy) activeFilters.sortBy = filters.sortBy;

    const queryParams = new URLSearchParams(activeFilters);
    const path = `/mess?${queryParams.toString()}`;

    return apiRequest(get, path, null, false); // Public request - requireAuth: false
};

export const getItemById = (itemType, itemId) => {
    const basePath = itemType === 'mess' ? 'mess' : `${itemType}s`;
    const path = `/${basePath}/${itemId}`;
    return apiRequest(get, path, null, false);
};

// ===== PROTECTED REQUESTS (auth required) =====
export const createRoom = (roomData) => {
    return apiRequest(post, '/rooms', roomData, true);
};

export const createMess = (messData) => {
    return apiRequest(post, '/mess', messData, true); // requireAuth: true
};

export const getUploadUrl = (fileType, itemType) => {
    const body = { fileType, itemType };
    return apiRequest(post, '/uploads', body, true); // requireAuth: true
};

export const createBooking = (bookingData) => {
    return apiRequest(post, '/bookings', bookingData, true); // requireAuth: true
};

export const getBookingsForOwner = () => {
    return apiRequest(get, '/bookings/owner', null, true); // requireAuth: true
};

export const getBookingsForStudent = () => {
    return apiRequest(get, '/bookings/student', null, true); // requireAuth: true
};

export const updateBookingStatus = (bookingId, newStatus, reason = '') => {
    const path = `/bookings/${bookingId}`;
    const body = { newStatus, reason };
    return apiRequest(put, path, body, true); // requireAuth: true
};

export const confirmPayment = (bookingId, paymentMethod = 'card') => {
    // Use existing updateBookingStatus endpoint with action parameter
    return updateBookingStatus(bookingId, 'confirmed', 'payment_completed');
};

export const getPendingListings = () => {
    return apiRequest(get, '/admin/listings', null, true); // requireAuth: true
};

export const updateListingStatus = (listingId, newStatus, itemType) => {
    const body = { listingId, newStatus, itemType };
    return apiRequest(put, '/admin/listings', body, true); // requireAuth: true
};

export const getAllUsers = () => apiRequest(get, '/admin/users', null, true); // requireAuth: true

export const updateUserStatus = (username, action) => {
    const path = `/admin/users/${username}`;
    const body = { action };
    return apiRequest(put, path, body, true); // requireAuth: true
};

export const getAdminStats = () => {
    return apiRequest(get, '/admin/stats', null, true); // requireAuth: true
};

export const getAdminBookings = () => {
    return apiRequest(get, '/admin/bookings', null, true); // requireAuth: true
};

export const updateAdminBookingStatus = (bookingId, action) => {
    const path = `/admin/bookings/${bookingId}`;
    const body = { action };
    return apiRequest(put, path, body, true); // requireAuth: true
};

export const getUserGrowth = () => {
    return apiRequest(get, '/admin/user-growth', null, true); // requireAuth: true
};

export const getListingsBreakdown = () => {
    return apiRequest(get, '/admin/listings-breakdown', null, true); // requireAuth: true
};

export const getProfile = () => {
    return apiRequest(get, '/profiles/me', null, true);
};

export const saveProfile = (profileData) => {
    return apiRequest(post, '/profiles', profileData, true);
};

export const updateProfile = (profileData) => {
    return apiRequest(post, '/profiles', profileData, true);
}

export const getRoomsForOwner = () => {
    // API Gateway path barobar check kara (/owner/listings)
    // Query param 'type=room' pathva mhanje fakt rooms yetil
    return apiRequest(get, '/owner/listings?type=room', null, true);
};

export const getMessForOwner = () => {
    return apiRequest(get, '/owner/listings?type=mess', null, true);
};

export const getOwnerListings = async () => {
    const [rooms, mess] = await Promise.all([
        getRoomsForOwner(),
        getMessForOwner()
    ]);
    return { rooms, mess };
};

export const deleteRoom = (roomId) => {
    return apiRequest(del, `/rooms/${roomId}`, null, true);
};

export const editRoom = (roomData) => {
    return apiRequest(put, `/rooms/edit`, roomData, true);
};

export const updateRoomStatus = (roomId, status) => {
    return apiRequest(put, `/owner/listings/status`, { listingId: roomId, newStatus: status, itemType: 'room' }, true);
};

export const updateMessStatus = (messId, status) => {
    return apiRequest(put, `/owner/listings/status`, { listingId: messId, newStatus: status, itemType: 'mess' }, true);
};

export const editMess = (messData) => {
    return apiRequest(put, `/mess/edit`, messData, true);
};

export const deleteMess = (messId) => {
    return apiRequest(del, `/mess/${messId}`, null, true);
};