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

export const createRoom = async (roomData) => {
    const authToken = await getAuthToken();
    const restOperation = post({
        apiName: API_NAME,
        path: '/rooms',
        options: {
            body: roomData,
            headers: { Authorization: authToken }
        }
    });
    // For createRoom, we get the direct JSON object from Lambda, not a stringified body inside a body
    const response = await restOperation.response;
    return response.body.json();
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
        // Path la dynamically banva: 'rooms/some-id' kiwa 'mess/some-id'
        const path = `/${itemType}/${itemId}`; 

        const restOperation = get({
            apiName: API_NAME,
            path: path,
            options: { headers: { Authorization: authToken } }
        });

        const response = await restOperation.response;
        const lambdaOutput = await response.body.json();
        
        // Lambda Proxy Integration mule, aplyala body la parat parse karave lagel
        if (typeof lambdaOutput.body === 'string') {
            return JSON.parse(lambdaOutput.body);
        }
        
        return lambdaOutput; // Jar adhipasun object asel tar

    } catch (error) {
        console.error(`Error fetching item by id (${itemId}):`, error);
        throw error;
    }
};