import { fetchAuthSession } from '@aws-amplify/core';

const API_ENDPOINT = process.env.REACT_APP_API_ENDPOINT;

// ===== 1. GET JWT TOKEN =====
async function getJwtToken() {
    try {
        const session = await fetchAuthSession();
        const token = session?.tokens?.idToken?.toString();
        if (!token || typeof token !== 'string' || !token.startsWith('eyJ')) {
            return null;
        }
        return token;
    } catch (error) {
        return null;
    }
}

// ===== 2. UNIVERSAL API REQUEST HANDLER =====
// Uses native fetch for authenticated requests (avoids Amplify SigV4 conflict)
// Uses Amplify REST API for public requests
const MAX_RETRIES = 3;
const RETRY_DELAY = 1000;

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

async function apiRequest(httpMethod, path, body = null, requireAuth = true, retryCount = 0) {
    const url = `${API_ENDPOINT}${path}`;

    if (requireAuth) {
        // Authenticated request — use native fetch with JWT token
        const token = await getJwtToken();
        if (!token) {
            throw new Error("User is not authenticated. Please log in.");
        }

        const options = {
            method: httpMethod,
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`,
            },
        };

        if (body) {
            options.body = JSON.stringify(body);
        }

        try {
            const response = await fetch(url, options);
            if (response.status === 204) {
                return null;
            }
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || `Server error: ${response.status}`);
            }

            if (data.body && typeof data.body === 'string') {
                return JSON.parse(data.body);
            }
            return data;
        } catch (error) {
            if (retryCount < MAX_RETRIES && (error.message?.includes('network') || error.message?.includes('fetch') || error.message?.includes('Failed to fetch'))) {
                await sleep(RETRY_DELAY * Math.pow(2, retryCount));
                return apiRequest(httpMethod, path, body, requireAuth, retryCount + 1);
            }
            throw error;
        }
    } else {
        // Public request — use native fetch (no auth)
        const options = {
            method: httpMethod,
            headers: {
                'Content-Type': 'application/json',
            },
        };

        if (body) {
            options.body = JSON.stringify(body);
        }

        try {
            const response = await fetch(url, options);
            if (response.status === 204) {
                return null;
            }
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || `Server error: ${response.status}`);
            }

            if (data.body && typeof data.body === 'string') {
                return JSON.parse(data.body);
            }
            return data;
        } catch (error) {
            if (retryCount < MAX_RETRIES && (error.message?.includes('network') || error.message?.includes('fetch') || error.message?.includes('Failed to fetch'))) {
                await sleep(RETRY_DELAY * Math.pow(2, retryCount));
                return apiRequest(httpMethod, path, body, requireAuth, retryCount + 1);
            }
            throw error;
        }
    }
}

// ===== PUBLIC GET REQUESTS (no auth required) =====
export const getRooms = (filters = {}) => {
    const params = new URLSearchParams();
    const skipDefaults = { roomType: 'all', gender: 'any', messType: 'all', sortBy: 'newest_first' };
    Object.entries(filters).forEach(([key, value]) => {
        if (value !== null && value !== undefined && value !== '' && value !== skipDefaults[key]) {
            params.append(key, value);
        }
    });
    const queryString = params.toString();
    const path = queryString ? `/rooms?${queryString}` : '/rooms';
    return apiRequest('GET', path, null, false);
};

export const getMess = (filters = {}) => {
    const params = new URLSearchParams();
    const skipDefaults = { roomType: 'all', gender: 'any', messType: 'all', sortBy: 'newest_first' };
    Object.entries(filters).forEach(([key, value]) => {
        if (value !== null && value !== undefined && value !== '' && value !== skipDefaults[key]) {
            params.append(key, value);
        }
    });
    const queryString = params.toString();
    const path = queryString ? `/mess?${queryString}` : '/mess';
    return apiRequest('GET', path, null, false);
};

export const getItemById = (itemType, itemId) => {
    const basePath = itemType === 'mess' ? 'mess' : `${itemType}s`;
    const path = `/${basePath}/${itemId}`;
    return apiRequest('GET', path, null, false);
};

// ===== PROTECTED REQUESTS (auth required) =====
export const createRoom = (roomData) => {
    return apiRequest('POST', '/rooms', roomData, true);
};

export const createMess = (messData) => {
    return apiRequest('POST', '/mess', messData, true);
};

export const getUploadUrl = (fileType, itemType) => {
    const body = { fileType, itemType };
    return apiRequest('POST', '/uploads', body, true);
};

export const createBooking = (bookingData) => {
    return apiRequest('POST', '/bookings', bookingData, true);
};

export const getBookingsForOwner = () => {
    return apiRequest('GET', '/bookings/owner', null, true);
};

export const getBookingsForStudent = () => {
    return apiRequest('GET', '/bookings/student', null, true);
};

export const updateBookingStatus = (bookingId, newStatus, reason = '') => {
    const path = `/bookings/${bookingId}`;
    const body = { newStatus, reason };
    return apiRequest('PUT', path, body, true);
};

export const confirmPayment = (bookingId, paymentMethod = 'card') => {
    return updateBookingStatus(bookingId, 'confirmed', 'payment_completed');
};

export const getPendingListings = () => {
    return apiRequest('GET', '/admin/listings', null, true);
};

export const updateListingStatus = (listingId, newStatus, itemType) => {
    const body = { listingId, newStatus, itemType };
    return apiRequest('PUT', '/admin/listings', body, true);
};

export const getAllUsers = () => apiRequest('GET', '/admin/users', null, true);

export const updateUserStatus = (username, action) => {
    const path = `/admin/users/${username}`;
    const body = { action };
    return apiRequest('PUT', path, body, true);
};

export const getAdminStats = () => {
    return apiRequest('GET', '/admin/stats', null, true);
};

export const getAdminBookings = () => {
    return apiRequest('GET', '/admin/bookings', null, true);
};

export const updateAdminBookingStatus = (bookingId, action) => {
    const path = `/admin/bookings/${bookingId}`;
    const body = { action };
    return apiRequest('PUT', path, body, true);
};

export const getUserGrowth = () => {
    return apiRequest('GET', '/admin/user-growth', null, true);
};

export const getListingsBreakdown = () => {
    return apiRequest('GET', '/admin/listings-breakdown', null, true);
};

export const getPendingOwnerProfiles = () => {
    return apiRequest('GET', '/admin/owners/pending', null, true);
};

export const getOwnerProfileById = (ownerId) => {
    return apiRequest('GET', `/admin/owners/${ownerId}`, null, true);
};

export const verifyOwnerProfile = (ownerId, verificationData) => {
    return apiRequest('PUT', `/admin/owners/${ownerId}/verify`, verificationData, true);
};

export const getAllOwners = (filters = {}) => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
        if (value !== null && value !== undefined && value !== '') {
            params.append(key, value);
        }
    });
    const queryString = params.toString();
    const path = queryString ? `/admin/owners?${queryString}` : '/admin/owners';
    return apiRequest('GET', path, null, true);
};

export const getProfile = () => {
    return apiRequest('GET', '/profiles/me', null, true);
};

export const saveProfile = (profileData) => {
    return apiRequest('POST', '/profiles', profileData, true);
};

export const updateProfile = (profileData) => {
    return apiRequest('PUT', '/profiles', profileData, true);
};

export const getMessForOwner = () => {
    return apiRequest('GET', '/owner/listings?type=mess', null, true);
};

export const updateMessStatus = (messId, newStatus) => {
    const path = `/mess/${messId}`;
    const body = { status: newStatus };
    return apiRequest('PUT', path, body, true);
};

export const deleteMess = (messId) => {
    return apiRequest('DELETE', `/mess/${messId}`, null, true);
};

// ===== ROOM FUNCTIONS =====
export const editRoom = (roomData) => {
    return apiRequest('PUT', '/rooms/edit', roomData, true);
};

export const editMess = (messData) => {
    return apiRequest('PUT', '/mess/edit', messData, true);
};

export const getRoomsForOwner = () => {
    return apiRequest('GET', '/owner/listings?type=room', null, true);
};

export const updateRoomStatus = (roomId, newStatus) => {
    const path = `/rooms/${roomId}`;
    const body = { status: newStatus };
    return apiRequest('PUT', path, body, true);
};

export const deleteRoom = (roomId) => {
    return apiRequest('DELETE', `/rooms/${roomId}`, null, true);
};

// ===== RECOMMENDATIONS (auth required) =====
export const getRecommendations = (type, limit = 8) => {
    return apiRequest('GET', `/recommendations?type=${type}&limit=${limit}`, null, true);
};

// ==========================================
// REVIEWS & RATINGS API
// ==========================================

export const reviewService = {
    // Fetch all reviews for a specific item (Room or Mess)
    getReviewsForItem: async (itemId, limit = 10, lastKey = null) => {
        let url = `/reviews/item/${itemId}?limit=${limit}`;
        if (lastKey) {
            url += `&lastEvaluatedKey=${encodeURIComponent(JSON.stringify(lastKey))}`;
        }
        return await apiRequest('GET', url, null, false);
    },
    
    // Create a new review (Requires student role & completed booking)
    createReview: async (reviewData) => {
        return await apiRequest('POST', '/reviews', reviewData, true);
    },
    
    // Update an existing review (Requires author, 24-hour window)
    updateReview: async (reviewId, reviewData) => {
        return await apiRequest('PUT', `/reviews/${reviewId}`, reviewData, true);
    },
    
    // Delete a review (Requires author or admin)
    deleteReview: async (reviewId) => {
        return await apiRequest('DELETE', `/reviews/${reviewId}`, null, true);
    },
    
    // Mark a review as helpful or not helpful
    markReviewHelpful: async (reviewId, isHelpful) => {
        return await apiRequest('POST', `/reviews/${reviewId}/helpful`, { isHelpful }, true);
    }
};
