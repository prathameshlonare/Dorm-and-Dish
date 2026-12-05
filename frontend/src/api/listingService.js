// src/api/listingService.js
// 100% Self-Contained Demo Data Layer - Zero external API or .env dependency

import {
  MOCK_ROOMS,
  MOCK_MESS,
  MOCK_REVIEWS,
  MOCK_STUDENT_BOOKINGS,
  MOCK_OWNER_BOOKINGS,
  MOCK_ADMIN_STATS,
  MOCK_USERS_LIST,
  MOCK_PENDING_LISTINGS,
  MOCK_PENDING_OWNERS
} from '../data/mockData';

// In-memory state for dynamic client actions during demo sessions
let inMemoryRooms = [...MOCK_ROOMS];
let inMemoryMess = [...MOCK_MESS];
let inMemoryStudentBookings = [...MOCK_STUDENT_BOOKINGS];
let inMemoryOwnerBookings = [...MOCK_OWNER_BOOKINGS];
let inMemoryReviews = { ...MOCK_REVIEWS };
let inMemoryUsers = [...MOCK_USERS_LIST];
let inMemoryPendingListings = [...MOCK_PENDING_LISTINGS];
let inMemoryPendingOwners = [...MOCK_PENDING_OWNERS];

// ===== PUBLIC GET REQUESTS =====
export const getRooms = async (filters = {}) => {
  let filtered = [...inMemoryRooms];

  if (filters.search || filters.searchQuery) {
    const q = (filters.search || filters.searchQuery).toLowerCase();
    filtered = filtered.filter(
      r =>
        (r.title && r.title.toLowerCase().includes(q)) ||
        (r.name && r.name.toLowerCase().includes(q)) ||
        (r.address && r.address.toLowerCase().includes(q)) ||
        (r.description && r.description.toLowerCase().includes(q))
    );
  }

  if (filters.roomType && filters.roomType !== 'all') {
    filtered = filtered.filter(r => r.roomType === filters.roomType);
  }

  if (filters.gender && filters.gender !== 'any') {
    filtered = filtered.filter(r => r.gender === filters.gender || r.gender === 'any');
  }

  if (filters.maxPrice && Number(filters.maxPrice) > 0) {
    const max = Number(filters.maxPrice);
    filtered = filtered.filter(r => (r.rent || r.price_per_month) <= max);
  }

  return filtered;
};

export const getMess = async (filters = {}) => {
  let filtered = [...inMemoryMess];

  if (filters.search || filters.searchQuery) {
    const q = (filters.search || filters.searchQuery).toLowerCase();
    filtered = filtered.filter(
      m =>
        (m.title && m.title.toLowerCase().includes(q)) ||
        (m.name && m.name.toLowerCase().includes(q)) ||
        (m.address && m.address.toLowerCase().includes(q)) ||
        (m.description && m.description.toLowerCase().includes(q))
    );
  }

  if (filters.messType && filters.messType !== 'all') {
    filtered = filtered.filter(m => m.messType === filters.messType || m.messType === 'both');
  }

  if (filters.maxPrice && Number(filters.maxPrice) > 0) {
    const max = Number(filters.maxPrice);
    filtered = filtered.filter(m => (m.price_per_month || m.pricing?.monthlyOneTime || 0) <= max);
  }

  return filtered;
};

export const getItemById = async (itemType, itemId) => {
  if (itemType === 'mess') {
    const item = inMemoryMess.find(m => m.mess_id === itemId || m.id === itemId);
    return item || inMemoryMess[0];
  } else {
    const item = inMemoryRooms.find(r => r.room_id === itemId || r.id === itemId);
    return item || inMemoryRooms[0];
  }
};

// ===== ACTIONS & MUTATIONS =====
export const createRoom = async (roomData) => {
  const newRoom = {
    ...roomData,
    room_id: `room-custom-${Date.now()}`,
    title: roomData.title || roomData.name,
    status: 'approved',
    created_at: new Date().toISOString(),
    rating: 5.0,
    cover_photo_url: roomData.cover_photo_url || MOCK_ROOMS[0].cover_photo_url,
    location: roomData.location || { lat: 21.1458, lng: 79.0882 }
  };
  inMemoryRooms.unshift(newRoom);
  return newRoom;
};

export const createMess = async (messData) => {
  const newMess = {
    ...messData,
    mess_id: `mess-custom-${Date.now()}`,
    status: 'approved',
    created_at: new Date().toISOString(),
    rating: 5.0,
    cover_photo_url: messData.cover_photo_url || MOCK_MESS[0].cover_photo_url,
    location: messData.location || { lat: 21.1460, lng: 79.0890 }
  };
  inMemoryMess.unshift(newMess);
  return newMess;
};

export const getUploadUrl = async (fileType, itemType) => {
  return {
    uploadUrl: "https://mock-s3-upload-url.local",
    fileKey: `mock-photo-${Date.now()}.jpg`,
    finalUrl: "https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=1000&q=80"
  };
};

export const createBooking = async (bookingData) => {
  const isMess = bookingData.itemType === 'mess';
  const newBooking = {
    booking_id: `bk-${Date.now()}`,
    ...bookingData,
    status: isMess ? 'confirmed' : 'pending',
    created_at: new Date().toISOString(),
    title: isMess
      ? (inMemoryMess.find(m => m.mess_id === bookingData.itemId)?.name || inMemoryMess.find(m => m.mess_id === bookingData.itemId)?.title || "Selected Mess")
      : (inMemoryRooms.find(r => r.room_id === bookingData.itemId)?.title || "Selected Room")
  };
  inMemoryStudentBookings.unshift(newBooking);
  return { success: true, booking: newBooking, message: isMess ? "Mess subscription confirmed!" : "Booking inquiry submitted successfully!" };
};

export const getBookingsForOwner = async () => {
  return inMemoryOwnerBookings;
};

export const getBookingsForStudent = async () => {
  return inMemoryStudentBookings;
};

export const updateBookingStatus = async (bookingId, newStatus) => {
  inMemoryStudentBookings = inMemoryStudentBookings.map(b => b.booking_id === bookingId ? { ...b, status: newStatus } : b);
  inMemoryOwnerBookings = inMemoryOwnerBookings.map(b => b.booking_id === bookingId ? { ...b, status: newStatus } : b);
  return { success: true, newStatus };
};

export const confirmPayment = async (bookingId) => {
  return updateBookingStatus(bookingId, 'confirmed');
};

export const getPendingListings = async () => {
  return inMemoryPendingListings;
};

export const updateListingStatus = async (listingId, newStatus) => {
  inMemoryPendingListings = inMemoryPendingListings.filter(l => l.listingId !== listingId && l.room_id !== listingId);
  return { success: true, listingId, newStatus };
};

export const getAllUsers = async () => {
  return inMemoryUsers;
};

export const updateUserStatus = async (username, action) => {
  if (action === 'delete') {
    inMemoryUsers = inMemoryUsers.filter(u => u.username !== username && u.userId !== username);
  } else if (action === 'suspend') {
    inMemoryUsers = inMemoryUsers.map(u => (u.username === username || u.userId === username) ? { ...u, status: 'DISABLED' } : u);
  } else if (action === 'activate') {
    inMemoryUsers = inMemoryUsers.map(u => (u.username === username || u.userId === username) ? { ...u, status: 'CONFIRMED' } : u);
  }
  return { success: true, username, action };
};

export const getAdminStats = async () => {
  return {
    ...MOCK_ADMIN_STATS,
    totalUsers: inMemoryUsers.length,
    totalRooms: inMemoryRooms.length,
    totalMess: inMemoryMess.length,
    activeBookings: inMemoryStudentBookings.length + inMemoryOwnerBookings.length,
    pendingRoomApprovals: inMemoryPendingListings.filter(l => l.itemType === 'room').length,
    pendingMessApprovals: inMemoryPendingListings.filter(l => l.itemType === 'mess').length
  };
};

export const getAdminBookings = async () => {
  return [...inMemoryOwnerBookings, ...inMemoryStudentBookings];
};

export const updateAdminBookingStatus = async (bookingId, action) => {
  const newStatus = action === 'approve' ? 'confirmed' : 'rejected';
  return updateBookingStatus(bookingId, newStatus);
};

export const getUserGrowth = async () => {
  return {
    dailySignups: {
      "2026-08-18": 3,
      "2026-08-19": 5,
      "2026-08-20": 4,
      "2026-08-21": 7,
      "2026-08-22": 6,
      "2026-08-23": 8,
      "2026-08-24": 5,
      "2026-08-25": 9,
      "2026-08-26": 6,
      "2026-08-27": 11,
      "2026-08-28": 8,
      "2026-08-29": 10,
      "2026-08-30": 7,
      "2026-08-31": 12
    },
    newUsersLast7Days: 63
  };
};

export const getListingsBreakdown = async () => {
  return {
    rooms: { total: inMemoryRooms.length, pending: inMemoryPendingListings.filter(l => l.itemType === 'room').length, available: inMemoryRooms.length, rejected: 1, maintenance: 0 },
    mess: { total: inMemoryMess.length, pending: inMemoryPendingListings.filter(l => l.itemType === 'mess').length, available: inMemoryMess.length, rejected: 0, maintenance: 0 }
  };
};

export const getPendingOwnerProfiles = async () => {
  return inMemoryPendingOwners;
};

export const getOwnerProfileById = async (ownerId) => {
  const profile = inMemoryPendingOwners.find(o => o.ownerId === ownerId);
  return profile || {
    ownerId,
    name: "Rajesh Sharma",
    email: "owner.demo@dormdish.com",
    phone: "+91 98230 45678",
    serviceType: "both",
    verificationStatus: "approved",
    profileType: "completed"
  };
};

export const verifyOwnerProfile = async (ownerId, verificationData) => {
  inMemoryPendingOwners = inMemoryPendingOwners.filter(o => o.ownerId !== ownerId);
  return { success: true, ownerId, verificationData };
};

export const getAllOwners = async () => {
  return [
    {
      ownerId: "owner-rajesh-001",
      name: "Rajesh Sharma",
      email: "owner.demo@dormdish.com",
      phone: "+91 98230 45678",
      status: "approved",
      listingsCount: 4
    }
  ];
};

export const getProfile = async () => {
  return {
    profileType: "completed",
    verificationStatus: "approved",
    serviceType: "both",
    given_name: "Alex",
    family_name: "Johnson",
    phone: "+91 98765 43210",
    college: "Government Engineering College, Nagpur",
    personal: {
      firstName: "Alex",
      lastName: "Johnson",
      email: "student.demo@dormdish.com",
      phone: "+91 98765 43210",
      college: "Government Engineering College, Nagpur",
      collegeLat: 21.1458,
      collegeLng: 79.0882,
      bio: "Computer Science student looking for quiet study-friendly housing."
    },
    room: {
      roomType: "single",
      dietaryPreference: "vegetarian"
    },
    mess: {
      dietaryPreference: "vegetarian"
    },
    bio: "Active member of the Dorm & Dish accommodation community."
  };
};

export const saveProfile = async (profileData) => {
  return { success: true, profileData };
};

export const updateProfile = async (profileData) => {
  return { success: true, profileData };
};

export const getMessForOwner = async () => {
  return inMemoryMess;
};

export const updateMessStatus = async (messId, newStatus) => {
  inMemoryMess = inMemoryMess.map(m => m.mess_id === messId ? { ...m, status: newStatus } : m);
  return { success: true, messId, newStatus };
};

export const deleteMess = async (messId) => {
  inMemoryMess = inMemoryMess.filter(m => m.mess_id !== messId);
  return { success: true, messId };
};

export const editRoom = async (roomData) => {
  inMemoryRooms = inMemoryRooms.map(r => r.room_id === roomData.room_id ? { ...r, ...roomData } : r);
  return { success: true, roomData };
};

export const editMess = async (messData) => {
  inMemoryMess = inMemoryMess.map(m => m.mess_id === messData.mess_id ? { ...m, ...messData } : m);
  return { success: true, messData };
};

export const getRoomsForOwner = async () => {
  return inMemoryRooms;
};

export const updateRoomStatus = async (roomId, newStatus) => {
  inMemoryRooms = inMemoryRooms.map(r => r.room_id === roomId ? { ...r, status: newStatus } : r);
  return { success: true, roomId, newStatus };
};

export const deleteRoom = async (roomId) => {
  inMemoryRooms = inMemoryRooms.filter(r => r.room_id !== roomId);
  return { success: true, roomId };
};

export const getRecommendations = async (type, limit = 8) => {
  const items = type === 'mess' ? inMemoryMess.slice(0, limit) : inMemoryRooms.slice(0, limit);
  return { recommendations: items };
};

// ==========================================
// REVIEWS & RATINGS API
// ==========================================
export const reviewService = {
  getReviewsForItem: async (itemId) => {
    const list = inMemoryReviews[itemId] || inMemoryReviews.d1 || [];
    const normalizedReviews = list.map(r => ({
      ...r,
      text: r.comment || r.text || "Great accommodation and service!",
      helpful_count: r.helpful_count || 0,
      not_helpful_count: r.not_helpful_count || 0,
      rating: Number(r.rating) || 5,
      created_at: r.created_at || new Date().toISOString()
    }));
    const total = normalizedReviews.length;
    const avg = total > 0 ? (normalizedReviews.reduce((acc, r) => acc + r.rating, 0) / total).toFixed(1) : 4.8;
    return {
      reviews: normalizedReviews,
      summary: {
        total_reviews: total,
        average_rating: avg,
        rating_distribution: { "5": total, "4": 0, "3": 0, "2": 0, "1": 0 },
        criteria_averages: { cleanliness: 4.8, value: 4.7, location: 4.9, amenities: 4.6 }
      },
      pagination: { hasMore: false, lastEvaluatedKey: null }
    };
  },

  createReview: async (reviewData) => {
    const newRev = {
      review_id: `rev-${Date.now()}`,
      ...reviewData,
      author_name: "Demo Student",
      created_at: new Date().toISOString(),
      helpful_count: 0
    };
    if (!inMemoryReviews[reviewData.itemId]) {
      inMemoryReviews[reviewData.itemId] = [];
    }
    inMemoryReviews[reviewData.itemId].unshift(newRev);
    return newRev;
  },

  updateReview: async (reviewId, reviewData) => {
    return { success: true, reviewId, reviewData };
  },

  deleteReview: async (reviewId) => {
    return { success: true, reviewId };
  },

  markReviewHelpful: async (reviewId, isHelpful) => {
    return { success: true, reviewId, isHelpful };
  }
};
