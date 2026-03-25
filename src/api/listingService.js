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

        // For GET requests, proceed even without token (API might accept public requests)
        // For POST/PUT/DELETE, require auth to prevent data corruption
        if (requireAuth && !authToken && method !== get) {
            throw new Error("User is not authenticated. Please log in.");
        }

        const options = {
            headers: {
                'Content-Type': 'application/json'
            },
        };

        // If auth token is available, always include it
        if (authToken) {
            options.headers.Authorization = authToken;
        }

        if (body) {
            options.body = body;
        }

        const restOperation = method({
            apiName: API_NAME,
            path: path,
            options: options
        });

        const response = await restOperation.response;
        const data = await response.body.json();

        if (response.statusCode >= 400) {
            throw new Error(data.message || `Server error: ${response.statusCode}`);
        }

        if (data.body) {
            return JSON.parse(data.body);
        }
        return data;

    } catch (error) {
        throw new Error(error.message || 'A network error occurred. Please check your connection.');
    }
}

// ===== PUBLIC GET REQUESTS (no auth required) =====
export const getRooms = () => {
    return apiRequest(get, '/rooms', null, false);
};

export const getMess = () => {
    return apiRequest(get, '/mess', null, false);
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