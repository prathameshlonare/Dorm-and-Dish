// Original file: src/api/listingService.js

import { get, post, put } from 'aws-amplify/api';
import { fetchAuthSession } from 'aws-amplify/auth';

const API_NAME = 'StudentAccommodationAPI';

// Helper function to get authorization token
async function getAuthToken() {
    try {
        const { tokens } = await fetchAuthSession();
        return tokens?.idToken?.toString();
    } catch (error) {
        console.error('Error fetching auth session:', error);
        return null;
    }
}

export const createRoom = async (roomData) => {
    const authToken = await getAuthToken();
    const restOperation = post({
        apiName: API_NAME,
        path: '/rooms',
        options: {
            body: roomData,
            headers: { Authorization: authToken, 'Content-Type': 'application/json' }
        }
    });
    const response = await restOperation.response;
    return response.body.json();
};

// getUploadUrl function add kara (jar adhi kadhla asel tar)
export const getUploadUrl = async (fileType, itemType) => {
    const authToken = await getAuthToken();
    const restOperation = post({
        apiName: API_NAME,
        path: '/uploads',
        options: {
            headers: { Authorization: authToken },
            body: { fileType, itemType }
        }
    });
    const response = await restOperation.response;
    return response.body.json();
};


// Universal Helper to parse Lambda Proxy response
async function parseLambdaResponse(restOperation) {
    try {
        const response = await restOperation.response;
        const lambdaOutput = await response.body.json();

        // Check if the body from Lambda exists and is a string
        if (lambdaOutput.body && typeof lambdaOutput.body === 'string') {
            // Parse the stringified body to get the actual data
            return JSON.parse(lambdaOutput.body);
        }

        // If body is not a string (e.g., from createRoom which might not stringify the body), return it as is
        // This also handles the case where body might be missing.
        return lambdaOutput;

    } catch (error) {
        console.error('API Response Parse Error:', error);
        // Try to parse the error response as well
        if (error.response) {
            const errorBody = await error.response.body.json();
            throw new Error(errorBody.message || 'An API error occurred.');
        }
        throw error;
    }
}


// --- API Functions ---

export const getRooms = async () => {
    const authToken = await getAuthToken();
    const restOperation = get({
        apiName: API_NAME,
        path: '/rooms',
        options: { headers: { Authorization: authToken } }
    });
    return parseLambdaResponse(restOperation);
};


export const createMess = async (messData) => {
    try {
        const authToken = await getAuthToken();
        const restOperation = post({
            apiName: API_NAME,
            path: '/mess', // Path la /mess kara
            options: {
                body: messData,
                headers: { Authorization: authToken }
            }
        });
        const response = await restOperation.response;
        return response.body.json();
    } catch (error) {
        if (error.response) {
            const errorBody = await error.response.body.json();
            console.error('Error creating mess:', errorBody);
            throw new Error(errorBody.message || 'An error occurred.');
        }
        console.error('Error creating mess (Network):', error);
        throw error;
    }
};

export const getMess = async () => {
    const authToken = await getAuthToken();
    const restOperation = get({
        apiName: API_NAME,
        path: '/mess',
        options: { headers: { Authorization: authToken } }
    });
    return parseLambdaResponse(restOperation);
};

export const getAllUsers = async () => {
    const authToken = await getAuthToken();
    const restOperation = get({
        apiName: API_NAME,
        path: '/admin/users',
        options: { headers: { Authorization: authToken } }
    });
    return parseLambdaResponse(restOperation);
};

export const getPendingListings = async () => {
    const authToken = await getAuthToken();
    const restOperation = get({
        apiName: API_NAME,
        path: '/admin/listings',
        options: { headers: { Authorization: authToken } }
    });
    return parseLambdaResponse(restOperation);
};

export const updateListingStatus = async (listingId, newStatus, itemType) => {
    try {
        const authToken = await getAuthToken();
        const restOperation = put({ // Use 'put' method
            apiName: API_NAME,
            path: '/admin/listings',
            options: {
                headers: { Authorization: authToken },
                body: { // Body madhe ha data pathva
                    listingId: listingId,
                    newStatus: newStatus,
                    itemType: itemType // 'room' or 'mess'
                }
            }
        });
        const response = await restOperation.response;
        return response.body.json();
    } catch (error) {
        console.error('Error updating listing status:', error);
        throw error;
    }
};

export const getItemById = async (itemType, itemId) => {
    try {
        const authToken = await getAuthToken();

        // --- CORRECTED PATH LOGIC ---
        // Dynamically create the plural path
        let path = '';
        if (itemType === 'mess') {
            // 'mess' cha plural 'mess' ch thevu (mess + es = messes chukiche disel)
            // API Gateway madhe apan endpoint '/mess/{messId}' banavla ahe
            path = `/mess/${itemId}`;
        } else {
            // Baki saglyansathi 's' lava (e.g., room -> rooms)
            path = `/${itemType}s/${itemId}`;
        }
        // -----------------------------

        const restOperation = get({
            apiName: API_NAME,
            path: path,
            options: { headers: { Authorization: authToken } }
        });
        
        // ... baki cha parsing logic tasaich theva ...
        const response = await restOperation.response;
        const lambdaOutput = await response.body.json();
        let data;
        if (typeof lambdaOutput.body === 'string') {
            data = JSON.parse(lambdaOutput.body);
        } else {
            data = lambdaOutput;
        }

        // BUG FIX: If the API incorrectly returns an array, find the correct item.
        if (Array.isArray(data)) {
            const key = itemType === 'room' ? 'room_id' : 'mess_id';
            return data.find(item => item[key] === itemId);
        }
        
        return data;

    } catch (error) {
        console.error(`Error fetching item by id (${itemId}):`, error);
        throw error;
    }
};

export const createBooking = async (bookingData) => {
    try {
        const authToken = await getAuthToken();
        const restOperation = post({ // Use 'post' method
            apiName: API_NAME,
            path: '/bookings',
            options: {
                headers: { Authorization: authToken },
                body: bookingData // bookingData madhe itemId, itemType, etc. asel
            }
        });
        // Use the same response parser as createRoom/createMess
        const response = await restOperation.response;
        return response.body.json();
    } catch (error) {
        if (error.response) {
            const errorBody = await error.response.body.json();
            console.error('Error creating booking:', errorBody);
            throw new Error(errorBody.message || 'An error occurred.');
        }
        console.error('Error creating booking (Network):', error);
        throw error;
    }
};

export const getBookingsForOwner = async () => {
    try { // Add try-catch block
        const authToken = await getAuthToken();
        const restOperation = get({
            apiName: API_NAME,
            path: '/bookings/owner',
            options: { headers: { Authorization: authToken } }
        });

        // Add the parsing logic here directly
        const response = await restOperation.response;
        const lambdaOutput = await response.body.json();
        if (lambdaOutput.body && typeof lambdaOutput.body === 'string') {
            return JSON.parse(lambdaOutput.body);
        }
        return lambdaOutput;

    } catch (error) { // Add error handling
        console.error('Error fetching bookings for owner:', error);
        throw error;
    }
};

export const updateBookingStatus = async (bookingId, newStatus) => {
    try {
        const authToken = await getAuthToken();
        const restOperation = put({
            apiName: API_NAME,
            path: `/bookings/${bookingId}`, // Use the dynamic path
            options: {
                headers: { Authorization: authToken },
                body: { newStatus: newStatus } // Send the new status in the body
            }
        });
        // Use a standard parser for mutation responses
        const response = await restOperation.response;
        return response.body.json();
    } catch (error) {
        if (error.response) {
            const errorBody = await error.response.body.json();
            console.error('Error updating booking status:', errorBody);
            throw new Error(errorBody.message || 'An error occurred.');
        }
        console.error('Error updating booking status (Network):', error);
        throw error;
    }
};

export const getBookingsForStudent = async () => {
    try {
        const authToken = await getAuthToken();
        const restOperation = get({
            apiName: API_NAME,
            path: '/bookings/student', // The new endpoint
            options: { headers: { Authorization: authToken } }
        });

        // Use the same reliable parsing logic
        const response = await restOperation.response;
        const lambdaOutput = await response.body.json();
        if (lambdaOutput.body && typeof lambdaOutput.body === 'string') {
            return JSON.parse(lambdaOutput.body);
        }
        return lambdaOutput;

    } catch (error) {
        console.error('Error fetching bookings for student:', error);
        throw error;
    }
};

// --- Admin Dashboard Functions ---

export const getAdminStats = async () => {
    const authToken = await getAuthToken();
    const restOperation = get({
        apiName: API_NAME,
        path: '/admin/stats',
        options: { headers: { Authorization: authToken } }
    });
    return parseLambdaResponse(restOperation);
};

export const getUserGrowth = async () => {
    const authToken = await getAuthToken();
    const restOperation = get({
        apiName: API_NAME,
        path: '/admin/user-growth',
        options: { headers: { Authorization: authToken } }
    });
    return parseLambdaResponse(restOperation);
};

export const getListingsBreakdown = async () => {
    const authToken = await getAuthToken();
    const restOperation = get({
        apiName: API_NAME,
        path: '/admin/listings-breakdown',
        options: { headers: { Authorization: authToken } }
    });
    return parseLambdaResponse(restOperation);
};