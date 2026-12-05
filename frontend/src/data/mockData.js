// src/data/mockData.js
// Self-contained demo mock dataset for Dorm & Dish

export const MOCK_ROOMS = [
  {
    room_id: "d1",
    title: "Sunrise Hostel & Student Residency",
    name: "Sunrise Hostel",
    address: "Block A, North Campus, Nagpur, Maharashtra 440010, India",
    location: { lat: 21.1458, lng: 79.0882 },
    rent: 8500,
    price_per_month: 8500,
    roomType: "single",
    gender: "boys",
    availability: true,
    status: "approved",
    lightBillIncluded: true,
    bathroom: "attached",
    facilities: ["wifi", "electricity", "mineral_water", "hot_water", "parking", "cctv", "laundry"],
    cover_photo_url: "https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=1000&q=80",
    other_photos_urls: [
      "https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1000&q=80"
    ],
    description: "Premium single occupancy student room with high-speed WiFi, dedicated study desk, ergonomic chair, wardrobe, and attached washroom with 24/7 hot water. Located 5 minutes walking distance from university campus with round-the-clock security and biometric entry.",
    rating: 4.8,
    reviewsCount: 14,
    created_at: "2026-03-15T10:00:00.000Z",
    owner_id: "owner-rajesh-001"
  },
  {
    room_id: "d2",
    title: "Green Valley Premium Residence for Girls",
    name: "Green Valley Residence",
    address: "Block B, South Campus, Nagpur, Maharashtra 440015, India",
    location: { lat: 21.1130, lng: 79.0874 },
    rent: 10000,
    price_per_month: 10000,
    roomType: "double",
    gender: "girls",
    availability: true,
    status: "approved",
    lightBillIncluded: true,
    bathroom: "attached",
    facilities: ["wifi", "ac", "mineral_water", "hot_water", "gym", "parking", "cctv", "mess"],
    cover_photo_url: "https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=1000&q=80",
    other_photos_urls: [
      "https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1000&q=80"
    ],
    description: "Fully furnished double-sharing luxury room designed exclusively for female students. Includes split air conditioner, individual study stations, high-speed fiber internet, housekeeping, power backup, and an in-house fitness studio.",
    rating: 4.7,
    reviewsCount: 19,
    created_at: "2026-03-20T11:30:00.000Z",
    owner_id: "owner-rajesh-001"
  },
  {
    room_id: "d3",
    title: "Lakeview Executive Dorms & Suites",
    name: "Lakeview Apartments",
    address: "Block C, East Wing, Civil Lines, Nagpur, Maharashtra 440001, India",
    location: { lat: 21.1520, lng: 79.0886 },
    rent: 12000,
    price_per_month: 12000,
    roomType: "single",
    gender: "any",
    availability: true,
    status: "approved",
    lightBillIncluded: true,
    bathroom: "attached",
    facilities: ["wifi", "ac", "mineral_water", "hot_water", "gym", "pool", "cctv", "balcony"],
    cover_photo_url: "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=1000&q=80",
    other_photos_urls: [
      "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1000&q=80",
      "https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=1000&q=80"
    ],
    description: "Executive single-occupancy studio apartment with lake view balcony. Features king-single bed, modular wardrobe, smart TV, split AC, refrigerator, microwave access, and access to swimming pool and gym facilities.",
    rating: 4.9,
    reviewsCount: 22,
    created_at: "2026-04-01T09:15:00.000Z",
    owner_id: "owner-rajesh-001"
  },
  {
    room_id: "d4",
    title: "City Central Sharing PG for Students",
    name: "City Central PG",
    address: "Ram Nagar, Near Law College Square, Nagpur, Maharashtra 440033, India",
    location: { lat: 21.1422, lng: 79.0530 },
    rent: 6500,
    price_per_month: 6500,
    roomType: "double",
    gender: "boys",
    availability: true,
    status: "approved",
    lightBillIncluded: true,
    bathroom: "attached",
    facilities: ["wifi", "electricity", "mineral_water", "hot_water", "parking"],
    cover_photo_url: "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1000&q=80",
    other_photos_urls: [
      "https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=1000&q=80"
    ],
    description: "Budget-friendly, highly ventilated double sharing PG room located in a quiet, green neighborhood. Walking distance to libraries, coaching institutes, and transit stations.",
    rating: 4.5,
    reviewsCount: 11,
    created_at: "2026-04-10T14:20:00.000Z",
    owner_id: "owner-rajesh-001"
  }
];

export const MOCK_MESS = [
  {
    mess_id: "m1",
    name: "Swadisht Rasoi Pure Veg Mess",
    title: "Swadisht Rasoi Pure Veg Mess",
    address: "Opposite Govt Engineering College, Nagpur, Maharashtra 440010, India",
    location: { lat: 21.1460, lng: 79.0890 },
    messType: "veg",
    status: "approved",
    availability: true,
    price_per_month: 2800,
    pricing: {
      monthlyOneTime: {
        fullTiffin: 2800,
        halfTiffin: 1900
      },
      monthlyTwoTime: {
        fullTiffin: 4600,
        halfTiffin: 3200
      }
    },
    menu: {
      type: "veg",
      vegItems: ["Paneer Butter Masala", "Dal Tadka", "Jeera Rice", "Butter Roti", "Gulab Jamun", "Seasonal Sabzi", "Fresh Curd"],
      nonVegItems: []
    },
    facilities: ["hygienic_kitchen", "unlimited_servings", "water_purifier", "seating_area", "tiffin_delivery"],
    cover_photo_url: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=1000&q=80",
    other_photos_urls: [
      "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=1000&q=80"
    ],
    description: "Fresh, healthy, and hygienic home-style vegetarian meals prepared daily with pure ghee and organic spices. Offering balanced nutrition tailored for students with unlimited rotis and daily rotating specials.",
    rating: 4.9,
    reviewsCount: 28,
    created_at: "2026-03-10T08:00:00.000Z",
    owner_id: "owner-rajesh-001"
  },
  {
    mess_id: "m2",
    name: "HomeStyle Multi-Cuisine Dining & Tiffin",
    title: "HomeStyle Multi-Cuisine Mess",
    address: "Bhiwapur Ward, Near Laxmi Nagar, Nagpur, Maharashtra 440022, India",
    location: { lat: 21.1360, lng: 79.0560 },
    messType: "both",
    status: "approved",
    availability: true,
    price_per_month: 3200,
    pricing: {
      monthlyOneTime: {
        fullTiffin: 3200,
        halfTiffin: 2200
      },
      monthlyTwoTime: {
        fullTiffin: 5400,
        halfTiffin: 3800
      }
    },
    menu: {
      type: "both",
      vegItems: ["Mix Veg Handi", "Dal Fry", "Steamed Basmati Rice", "Tawa Chapati", "Kheer"],
      nonVegItems: ["Homestyle Chicken Curry", "Egg Curry", "Kolhapuri Chicken Masala (Wed/Sun)"]
    },
    facilities: ["hygienic_kitchen", "tiffin_delivery", "water_purifier", "air_conditioned_dining"],
    cover_photo_url: "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=1000&q=80",
    other_photos_urls: [
      "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=1000&q=80"
    ],
    description: "Delicious multi-cuisine student dining service offering both vegetarian and non-vegetarian delicacies. Doorstep tiffin delivery available across all campus hostels.",
    rating: 4.7,
    reviewsCount: 21,
    created_at: "2026-03-18T09:30:00.000Z",
    owner_id: "owner-rajesh-001"
  },
  {
    mess_id: "m3",
    name: "The Daily Thali & Nutrition Hub",
    title: "The Daily Thali & Nutrition Hub",
    address: "Vivekanand Nagar, Wardha Road, Nagpur, Maharashtra 440015, India",
    location: { lat: 21.1089, lng: 79.0698 },
    messType: "veg",
    status: "approved",
    availability: true,
    price_per_month: 3000,
    pricing: {
      monthlyOneTime: {
        fullTiffin: 3000,
        halfTiffin: 2000
      },
      monthlyTwoTime: {
        fullTiffin: 5000,
        halfTiffin: 3500
      }
    },
    menu: {
      type: "veg",
      vegItems: ["Chole Bhature (Specials)", "Dal Makhani", "Jeera Rice", "Soft Phulkas", "Sprouts Salad"],
      nonVegItems: []
    },
    facilities: ["hygienic_kitchen", "unlimited_servings", "water_purifier", "contactless_payment"],
    cover_photo_url: "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=1000&q=80",
    other_photos_urls: [],
    description: "Nutritious and light home-cooked meals focused on student health and wellness. Low oil, fresh greens, and seasonal fruits included in weekly subscriptions.",
    rating: 4.8,
    reviewsCount: 16,
    created_at: "2026-04-05T12:00:00.000Z",
    owner_id: "owner-rajesh-001"
  }
];

export const MOCK_REVIEWS = {
  d1: [
    {
      review_id: "rev-1",
      item_id: "d1",
      user_id: "usr-student-1",
      author_name: "Aman Sharma",
      rating: 5,
      comment: "Lived here for two semesters. High speed WiFi is super reliable during exam prep and the security staff is always friendly.",
      created_at: "2026-04-12T14:22:00.000Z",
      helpful_count: 8
    },
    {
      review_id: "rev-2",
      item_id: "d1",
      user_id: "usr-student-2",
      author_name: "Pooja Verma",
      rating: 4.5,
      comment: "Very clean rooms and immediate maintenance response whenever needed. Walking distance from the university library.",
      created_at: "2026-04-18T10:15:00.000Z",
      helpful_count: 4
    }
  ],
  m1: [
    {
      review_id: "rev-m1",
      item_id: "m1",
      user_id: "usr-student-3",
      author_name: "Rohan Patel",
      rating: 5,
      comment: "Taste just like home! Unlimited rotis and fresh sabzi every day. Best value for money for college students.",
      created_at: "2026-04-15T19:00:00.000Z",
      helpful_count: 12
    }
  ]
};

export const MOCK_STUDENT_BOOKINGS = [
  {
    booking_id: "bk-101",
    itemId: "d1",
    itemType: "room",
    title: "Sunrise Hostel & Student Residency",
    status: "confirmed",
    startDate: "2026-09-01",
    price: 8500,
    paymentStatus: "paid",
    owner_name: "Rajesh Sharma",
    owner_phone: "+91 98230 45678",
    created_at: "2026-08-25T11:00:00.000Z"
  },
  {
    booking_id: "bk-102",
    itemId: "m1",
    itemType: "mess",
    title: "Swadisht Rasoi Pure Veg Mess",
    status: "pending",
    startDate: "2026-09-05",
    price: 4600,
    paymentStatus: "unpaid",
    owner_name: "Rajesh Sharma",
    owner_phone: "+91 98230 45678",
    created_at: "2026-08-28T16:30:00.000Z"
  }
];

export const MOCK_OWNER_BOOKINGS = [
  {
    booking_id: "bk-101",
    itemId: "d1",
    itemType: "room",
    student_name: "Alex Johnson",
    student_email: "student.demo@dormdish.com",
    student_phone: "+91 98765 43210",
    title: "Sunrise Hostel & Student Residency",
    status: "confirmed",
    startDate: "2026-09-01",
    rent: 8500,
    price: 8500,
    created_at: "2026-08-25T11:00:00.000Z"
  },
  {
    booking_id: "bk-103",
    itemId: "d2",
    itemType: "room",
    student_name: "Sneha Patil",
    student_email: "sneha.p@gmail.com",
    student_phone: "+91 91234 56789",
    title: "Green Valley Premium Residence",
    status: "pending",
    startDate: "2026-09-10",
    rent: 10000,
    price: 10000,
    created_at: "2026-08-30T09:15:00.000Z"
  }
];

export const MOCK_ADMIN_STATS = {
  totalUsers: 148,
  totalStudents: 124,
  totalOwners: 24,
  totalRooms: 36,
  totalMess: 18,
  activeBookings: 52,
  pendingRoomApprovals: 2,
  pendingMessApprovals: 1,
  monthlyRevenue: "₹5,40,000"
};

export const MOCK_USERS_LIST = [
  {
    userId: "usr-01",
    username: "student.demo@dormdish.com",
    name: "Alex Johnson",
    email: "student.demo@dormdish.com",
    role: "student",
    status: "CONFIRMED",
    createdDate: "2026-02-15T10:00:00.000Z",
    profilePhoto: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80"
  },
  {
    userId: "usr-02",
    username: "owner.demo@dormdish.com",
    name: "Rajesh Sharma",
    email: "owner.demo@dormdish.com",
    role: "owner",
    status: "CONFIRMED",
    createdDate: "2026-01-10T14:30:00.000Z",
    profilePhoto: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80"
  },
  {
    userId: "usr-03",
    username: "admin@dormdish.com",
    name: "System Administrator",
    email: "admin@dormdish.com",
    role: "admin",
    status: "CONFIRMED",
    createdDate: "2026-01-01T08:00:00.000Z",
    profilePhoto: null
  },
  {
    userId: "usr-04",
    username: "priya.sharma@gmail.com",
    name: "Priya Sharma",
    email: "priya.sharma@gmail.com",
    role: "student",
    status: "CONFIRMED",
    createdDate: "2026-03-05T11:20:00.000Z",
    profilePhoto: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80"
  },
  {
    userId: "usr-05",
    username: "vikram.m@gmail.com",
    name: "Vikram Malhotra",
    email: "vikram.m@gmail.com",
    role: "owner",
    status: "DISABLED",
    createdDate: "2026-03-12T16:45:00.000Z",
    profilePhoto: null
  }
];

export const MOCK_PENDING_LISTINGS = [
  {
    room_id: "pend-r1",
    listingId: "pend-r1",
    title: "Maple Luxury Student House",
    address: "Plot 14, Dharampeth, Nagpur, Maharashtra",
    roomType: "single",
    availability: true,
    rent: 9000,
    price_per_month: 9000,
    facilities: ["wifi", "electricity", "hot_water", "parking"],
    description: "New property opened near colleges, looking for approval to start onboarding students.",
    cover_photo_url: "https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=800&q=80",
    status: "pending",
    itemType: "room",
    owner_name: "Vikram Malhotra",
    owner_id: "owner-pend-1",
    created_at: "2026-08-30T10:00:00.000Z"
  }
];

export const MOCK_PENDING_OWNERS = [
  {
    ownerId: "owner-pend-1",
    user_id: "owner-pend-1",
    name: "Vikram Malhotra",
    email: "vikram.m@gmail.com",
    phone: "+91 98221 12345",
    serviceType: "room",
    propertyAddress: "Plot 14, Dharampeth, Nagpur",
    status: "pending",
    verificationStatus: "pending",
    profileType: "completed",
    submittedAt: "2026-08-30T10:00:00.000Z",
    personal: {
      firstName: "Vikram",
      lastName: "Malhotra",
      email: "vikram.m@gmail.com",
      phone: "+91 98221 12345",
      gender: "male",
      address: "Plot 14, Dharampeth, Nagpur, Maharashtra",
      bio: "Property manager with 5 years experience in student housing."
    },
    identity: {
      idProofType: "aadhaar",
      idNumber: "XXXX-XXXX-4521",
      uploadedFiles: [
        {
          name: "Aadhaar Card Front & Back",
          url: "https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=800&q=80"
        }
      ]
    },
    policeVerification: {
      status: "verified",
      uploadedFiles: [
        {
          name: "Police Verification Certificate",
          url: "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=800&q=80"
        }
      ]
    },
    documents: [
      {
        id: "doc-1",
        name: "Electricity Bill (Address Proof)",
        type: "address_proof",
        url: "https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=800&q=80"
      },
      {
        id: "doc-2",
        name: "Government ID",
        type: "id_proof",
        url: "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=800&q=80"
      }
    ]
  }
];
