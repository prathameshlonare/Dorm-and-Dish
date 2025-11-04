async functionapiRequest(method, path, body = null) {
    try {
        const authToken = await getAuthToken();
        if (!authToken) {
            throw new Error("Authentication token not found. Please log in again.");
        }

        const options = {
            headers: { Authorization: authToken },
        };

        if (body) {
            options.body = body;
        }

        const restOperation = method({ // 'method' mhanje get, post, kiva put
            apiName: API_NAME,
            path: path,
            options: options
        });

        const response = await restOperation.response;
        
        // Simplified and Robust Parsing
        const data = await response.body.json();
        if (response.statusCode >= 400) {
            // Jar backend ne error pathavla, tar to message dakhva
            throw new Error(data.message || 'An unexpected error occurred.');
        }

        // Backend ne hamesha ek object pathavla pahije jyachya at body asel
        // He logic apan backend la suddha standardize karu
        return data.body ? JSON.parse(data.body) : data;

    } catch (error) {
        console.error(`API Error on ${path}:`, error);
        // User la samjnyasathi soppa error message banva
        const errorMessage = error.message || 'A network error occurred. Please check your connection.';
        // Ha error frontend var toast madhe dakhvnyasathi
        throw new Error(errorMessage);
    }
}

// --- Listings (Rooms & Mess) ---
export const getRooms = () => apiRequest(get, '/rooms');
export const getMess = () => apiRequest(get, '/mess');
export const getItemById = (itemType, itemId) => apiRequest(get, `/${itemType}s/${itemId}`); // path la plural theva

export const createRoom = (roomData) => apiRequest(post, '/rooms', roomData);
export const createMess = (messData) => apiRequest(post, '/mess', messData);

export const getUploadUrl = (fileType, itemType) => apiRequest(post, '/uploads', { fileType, itemType });

// --- Bookings ---
export const createBooking = (bookingData) => apiRequest(post, '/bookings', bookingData);
export const getBookingsForOwner = () => apiRequest(get, '/bookings/owner');
export const getBookingsForStudent = () => apiRequest(get, '/bookings/student');
export const updateBookingStatus = (bookingId, newStatus) => apiRequest(put, `/bookings/${bookingId}`, { newStatus });

// --- Admin ---
export const getAllUsers = () => apiRequest(get, '/admin/users');
export const getPendingListings = () => apiRequest(get, '/admin/listings');
export const updateListingStatus = (listingId, newStatus, itemType) => apiRequest(put, '/admin/listings', { listingId, newStatus, itemType });
export const getAdminStats = () => apiRequest(get, '/admin/stats');
export const getUserGrowth = () => apiRequest(get, '/admin/user-growth');
export const getListingsBreakdown = () => apiRequest(get, '/admin/listings-breakdown');

