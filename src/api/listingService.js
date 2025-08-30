import { get, post } from 'aws-amplify/api';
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

// --- API Functions ---

export const getRooms = async () => {
    try {
        const authToken = await getAuthToken();
        const restOperation = get({
            apiName: API_NAME,
            path: '/rooms',
            options: { headers: { Authorization: authToken } }
        });
        
        const response = await restOperation.response;
        const lambdaOutput = await response.body.json(); // Step 1: Purna object parse kara

        // Step 2: Tyatlya 'body' property la parat JSON.parse karun actual array milva
        if (lambdaOutput.body) {
            return JSON.parse(lambdaOutput.body); 
        }
        
        return []; // Jar body nasel tar empty array pathva

    } catch (error) {
        console.error('Error fetching rooms:', error);
        throw error;
    }
};

export const createRoom = async (roomData) => {
    try {
        const authToken = await getAuthToken();
        const restOperation = post({
            apiName: API_NAME,
            path: '/rooms',
            options: {
                body: roomData,
                headers: { Authorization: authToken }
            }
        });
        const response = await restOperation.response;
        return response.body.json();
    } catch (error) {
        if (error.response) {
            const errorBody = await error.response.body.json();
            console.error('Error creating room:', errorBody);
            throw new Error(errorBody.message || 'An error occurred.');
        }
        console.error('Error creating room (Network):', error);
        throw error;
    }
};

export const getMess = async () => {
    try {
        const authToken = await getAuthToken();
        const restOperation = get({
            apiName: API_NAME,
            path: '/mess',
            options: { headers: { Authorization: authToken } }
        });

        const response = await restOperation.response;
        const lambdaOutput = await response.body.json(); // Step 1: Purna object parse kara

        // Step 2: Tyatlya 'body' property la parat JSON.parse karun actual array milva
        if (lambdaOutput.body) {
            return JSON.parse(lambdaOutput.body);
        }
        
        return []; // Jar body nasel tar empty array pathva

    } catch (error) {
        console.error('Error fetching mess services:', error);
        throw error;
    }
};

export const getAllUsers = async () => {
    try {
        const authToken = await getAuthToken();
        const restOperation = get({
            apiName: API_NAME,
            path: '/admin/users', // Navin endpoint
            options: { headers: { Authorization: authToken } }
        });
        const response = await restOperation.response;
        return response.body.json();
    } catch (error) {
        console.error('Error fetching all users:', error);
        throw error;
    }
};