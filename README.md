# Dorm & Dish

Student Accommodation and Mess Service Finder

Cloud-based web application connecting students with verified accommodation and mess services near colleges. Features location-based search, booking system, multi-criteria reviews, payment integration, recommendation engine, and role-based access.

## 📑 Table of Contents

- [Features](#-features)
- [Technology Stack](#-technology-stack)
- [Prerequisites](#-prerequisites)
- [Installation](#-installation)
- [Project Structure](#-project-structure)
- [Architecture](#-architecture)
- [Available Scripts](#-available-scripts)
- [Environment Variables](#-environment-variables)
- [API Documentation](#-api-documentation)
- [Lambda Functions](#-lambda-functions)
- [Troubleshooting](#-troubleshooting)

## 🌟 Features

### For Students
- **Smart Search**: Location-based filtering with "Near Me", distance radius (1-20km), price range, gender, room type, bathroom type, electricity included
- **Interactive Maps**: Google Maps with advanced markers, neighborhood exploration
- **Booking System**: Secure reservations with status workflow (pending → confirmed/rejected → completed/cancelled)
- **Multi-Criteria Reviews**: Rate on 5 criteria (cleanliness, accuracy, communication, location, value) plus overall rating. 24-hour edit window
- **Recommendations**: Preference-matching algorithm suggesting rooms/mess based on user preferences and past behavior
- **Profile Management**: Complete profiles for better matching with profile completion tracking
- **Payment Integration**: Booking confirmation with payment modal

### For Owners
- **Listing Management**: Create/edit room and mess listings with image uploads (S3 presigned URLs)
- **Booking Dashboard**: Manage student requests, approve/reject bookings
- **Listing Analytics**: View performance stats per listing
- **Profile Verification**: Verified owner badges for trust (admin-approved)

### For Administrators
- **Dashboard**: System overview with charts (user growth, listing breakdown, booking stats)
- **User Management**: Monitor accounts, approve owners, deactivate/block
- **Content Moderation**: Review/approve listings and owner profiles
- **Booking Oversight**: Track and manage all platform bookings

## 🚀 Technology Stack

### Frontend
- **React 18.2.0** - Component-based UI with lazy loading
- **React Router 7.8.2** - Client-side routing
- **TailwindCSS** - Utility-first styling with custom design tokens
- **Radix UI** - 35+ accessible component primitives
- **Framer Motion** - Animations and transitions
- **AWS Amplify v6** - AWS integration (Cognito, API)
- **@react-google-maps/api** - Google Maps integration
- **Chart.js + react-chartjs-2** - Analytics charts
- **Sonner** - Toast notifications
- **Lucide React** - Icon library
- **date-fns** - Date utilities
- **embla-carousel-react** - Carousel component

### Backend (AWS Serverless)
- **AWS Lambda** - 41 serverless functions (ES Modules)
- **API Gateway** - REST API management
- **AWS Cognito** - Authentication & authorization (User Pools + Groups)
- **DynamoDB** - NoSQL database (users, rooms, mess, bookings, reviews)
- **Amazon S3** - Image/document storage with CloudFront CDN
- **Amazon CloudFront** - Content delivery network

### Third-Party Services
- **Google Maps API** - Location services (Maps JavaScript, Geocoding, Places)
- **IP-API** - IP-based geolocation fallback

## 📋 Prerequisites

- Node.js 14+
- npm 6+ or yarn 1.22+
- AWS Account with IAM permissions for Cognito, Lambda, DynamoDB, S3, API Gateway
- Google Maps API Key (Maps JavaScript API, Geocoding API, Places API)

## 🛠️ Installation

```bash
# Clone repository
git clone <repository-url>
cd mvp

# Install dependencies
npm install

# Configure environment
cp .env.example .env
# Edit .env with your credentials

# Start development server
npm start
```

App runs at `http://localhost:3000`

## 📁 Project Structure

```
mvp/
├── lambda-functions/          # 41 AWS Lambda functions (auth, rooms, mess, bookings, reviews, admin)
├── public/                    # Static files (index.html, manifest, icons, robots.txt)
├── src/
│   ├── api/                   # API service layer (listingService.js)
│   ├── assets/                # Images (logo, login, signup)
│   ├── components/
│   │   ├── admin/             # Admin dashboard + charts
│   │   ├── common/            # Layout, Sidebar, Map, ErrorBoundary, Spinner, etc.
│   │   ├── layout/            # ProtectedRoute
│   │   ├── listings/          # Room/Mess cards, forms, reviews, bookings, payment
│   │   ├── profile/           # Profile completion, view, verification
│   │   └── ui/                # 35+ shadcn/ui primitives
│   ├── context/               # AuthContext, GoogleMapsContext
│   ├── hooks/                 # useDebounce, useFetchWithDeduplication
│   ├── lib/                   # cn() utility
│   ├── pages/                 # 17 route pages (Home, Login, Rooms, Mess, Detail, etc.)
│   ├── utils/                 # distance.js (haversine, geolocation)
│   ├── App.js / App.test.js
│   └── index.js / index.css
├── .env.example               # Environment variable template
├── .gitignore / jsconfig.json / package.json
├── postcss.config.js / tailwind.config.js
└── LICENSE
```

## 🧩 Architecture

### Authentication Flow
```
Login → AWS Cognito → JWT Token → Protected Routes → Role-based Access (Student/Owner/Admin)
```

### Data Flow
```
React Frontend → API Gateway → Lambda Functions → DynamoDB
                     ↓
          S3 (images via presigned URLs)
```

### Image Upload Flow
```
User Selects Image → Lambda generates S3 Presigned URL → Frontend uploads directly to S3
                                                                     ↓
                                                            CloudFront CDN serves image
```

### Location Search Flow
```
"Near Me" Click → Browser Geolocation → Fallback IP-API
       ↓
Haversine Distance Calculation (Lambda)
       ↓
Filter + Sort by Distance → Results with Distance Badges
```

### Review Flow
```
Completed Booking → Write Review → Multi-Criteria Form (5 aspects)
       ↓
Review Stored in DynamoDB → Listing Rating Updated
       ↓
24hr Edit Window / Delete Anytime
```

### Key Utilities

**`src/utils/distance.js`**
- `haversineDistance(lat1, lng1, lat2, lng2)` - Distance in km using haversine formula
- `getUserLocation()` - Browser geolocation with IP fallback
- `getLocationByIP()` - IP-based geolocation via IP-API

**`src/hooks/useDebounce.js`**
- Debounce hook for search inputs (configurable delay)

**`src/hooks/useFetchWithDeduplication.js`**
- Fetch wrapper with request deduplication (prevents duplicate API calls)

## 🎯 Available Scripts

| Command | Description |
|---------|-------------|
| `npm start` | Development server at localhost:3000 |
| `npm run build` | Production build to `build/` |
| `npm test` | Run tests with Jest |
| `npm run eject` | Eject from CRA (irreversible) |

## 🔧 Environment Variables

```env
# AWS Configuration
REACT_APP_AWS_REGION=your-region
REACT_APP_USER_POOL_ID=your-user-pool-id
REACT_APP_USER_POOL_CLIENT_ID=your-user-pool-client-id
REACT_APP_API_ENDPOINT=your-api-gateway-url
REACT_APP_API_NAME=your-api-name

# Google Maps
REACT_APP_GOOGLE_MAPS_API_KEY=your-google-maps-api-key
REACT_APP_GOOGLE_MAPS_MAP_ID=your-map-id
```

## 📚 API Documentation

### Authentication
```
POST /auth/login                  # User login
POST /auth/signup                 # User registration
POST /auth/confirm-signup         # Confirm email verification
POST /auth/forgot-password        # Request password reset
POST /auth/logout                 # User logout
```

### Rooms
```
GET    /rooms                     # List rooms (with filters)
GET    /rooms/:id                 # Room details
POST   /rooms                     # Create room listing
PUT    /rooms/edit                # Update room listing
DELETE /rooms/:id                 # Delete room listing
```

**Query Parameters:**
| Param | Type | Description |
|-------|------|-------------|
| search | string | Title/address search |
| minPrice/maxPrice | number | Price range |
| gender | string | boys/girls/any |
| roomType | string | single/double/triple |
| bathroom | string | attached/shared |
| lightBillIncluded | boolean | Include electricity |
| lat/lng | number | User coordinates |
| maxDistance | number | Distance radius in km |
| sortBy | string | newest_first / price_low_high / price_high_low / distance_closest |

### Mess Services
```
GET    /mess                     # List mess services (with filters)
GET    /mess/:id                 # Mess details
POST   /mess                     # Create mess listing
PUT    /mess/edit                # Update mess listing
DELETE /mess/:id                 # Delete mess listing
```

### Bookings
```
GET    /bookings                 # User bookings
POST   /bookings                 # Create booking
PUT    /bookings/:id             # Update booking status
DELETE /bookings/:id             # Cancel booking
```

### Reviews
```
GET    /reviews                  # Get reviews for an item
POST   /reviews                  # Create review
PUT    /reviews/:id              # Update review (within 24hr window)
DELETE /reviews/:id              # Delete review
```

### Admin
```
GET    /admin/stats              # System statistics
GET    /admin/users              # List all users
PUT    /admin/users/:id/status   # Update user status
GET    /admin/listings/pending   # Get pending listings
PUT    /admin/listings/:id/status # Approve/reject listing
GET    /admin/profiles/pending   # Get pending owner profiles
PUT    /admin/profiles/:id/verify # Verify owner profile
GET    /admin/bookings           # All bookings (admin view)
```

### Profiles
```
GET    /profile                  # Get user profile
POST   /profile                  # Save user profile
PUT    /profile                  # Update user profile
```

### Image Upload
```
POST   /upload/generate-url      # Generate S3 presigned upload URL
```

## 📡 Lambda Functions

The project includes 41 AWS Lambda functions:

| Category | Functions |
|----------|-----------|
| **Auth** | addUserToDBOnConfirm, addUserToGroupFunction |
| **Rooms** | createRoom, editRoom, deleteRoom, listRooms, getItemById |
| **Mess** | createMess, editMess, deleteMess, listMess |
| **Bookings** | createBooking, getBookingsForOwner, getBookingsForStudent, updateBookingStatus, updateAdminBookingStatus, getAdminBookings, getItemById |
| **Reviews** | createReview, updateReview, deleteReview, getReviewsForItem, calculateListingRating, markReviewHelpful |
| **Users/Profiles** | getProfile, saveProfile, updateProfile, getOwnerProfileById, listAllUsers, updateUserStatus |
| **Admin** | getAdminStats, getListingsBreakdown, getUserGrowth, getPendingListings, updateListingStatus, getPendingOwnerProfiles, verifyOwnerProfile, updateOwnerListingStatus |
| **Owner** | getOwnerListings, updateOwnerListingStatus |
| **Payments** | confirmPayment |
| **Upload** | generateUploadUrl |
| **Recommendations** | recommendationsFunction |

## 🐛 Troubleshooting

### Clear Cache
```bash
npm cache clean --force
Remove-Item -Recurse -Force node_modules, package-lock.json
npm install
```

### Debug Mode
```javascript
// Enable in development
if (process.env.NODE_ENV === 'development') {
  window.LOG_LEVEL = 'DEBUG';
}
```

---

Built with React + AWS Serverless for students seeking better accommodation options
