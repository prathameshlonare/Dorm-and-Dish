# Dorm & Dish

Student Accommodation and Mess Service Finder

Cloud-based web application connecting students with verified accommodation and mess services near colleges. Features location-based search, booking system, reviews, payments, and role-based access.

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
- [Troubleshooting](#-troubleshooting)

## 🌟 Features

### For Students
- **Smart Search**: Location-based filtering with "Near Me", distance radius (1-20km), price, facilities
- **Interactive Maps**: Google Maps with advanced markers, neighborhood exploration
- **Booking System**: Secure reservations with payment integration
- **Reviews**: Rate and review rooms/mess services
- **Recommendations**: AI-powered suggestions based on preferences
- **Profile Management**: Complete profiles for better matching

### For Owners
- **Listing Management**: Create/edit room and mess listings with image uploads
- **Booking Dashboard**: Manage student requests, approve/reject bookings
- **Analytics**: View listing performance stats
- **Profile Verification**: Verified owner badges for trust

### For Administrators
- **Dashboard**: System overview with charts and statistics
- **User Management**: Monitor accounts, approve owners
- **Content Moderation**: Review/approve listings
- **Booking Oversight**: Track all platform transactions

## 🚀 Technology Stack

### Frontend
- **React 18.2.0** - Component-based UI
- **React Router 7.8.2** - Client-side routing
- **TailwindCSS** - Utility-first styling
- **Radix UI** - Accessible component primitives
- **Framer Motion** - Animations
- **AWS Amplify v6** - AWS integration
- **@react-google-maps/api** - Maps integration
- **Chart.js** - Analytics charts
- **Sonner** - Toast notifications

### Backend (AWS Serverless)
- **AWS Lambda** - Serverless compute (40+ functions)
- **API Gateway** - REST API management
- **AWS Cognito** - Authentication & authorization
- **DynamoDB** - NoSQL database
- **Amazon S3** - Image/document storage

### Third-Party Services
- **Google Maps API** - Location services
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
src/
├── api/                          # API service functions
│   └── listingService.js
├── assets/                       # Static assets (images, logos)
├── components/
│   ├── admin/                    # Admin dashboard components
│   │   ├── AdminDashboard.js
│   │   ├── ApproveListings.js
│   │   ├── ApproveOwnerProfiles.js
│   │   ├── BookingsManagement.js
│   │   ├── UserManagement.js
│   │   └── charts/PieChart.js
│   ├── common/                   # Shared components
│   │   ├── Layout.js
│   │   ├── Sidebar.js
│   │   ├── Footer.js
│   │   ├── Spinner.js
│   │   ├── EmptyState.js
│   │   ├── ErrorBoundary.js
│   │   ├── DashboardRedirect.js
│   │   └── AdvancedMarkerMap.jsx
│   ├── listings/                 # Listing components
│   │   ├── CreateRoomForm.js
│   │   ├── CreateMessForm.js
│   │   ├── RoomCard.js
│   │   ├── MessCard.js
│   │   ├── RoomDetailSkeleton.js
│   │   ├── MessDetailSkeleton.js
│   │   ├── OwnerBookings.js
│   │   ├── StudentBookings.js
│   │   ├── PaymentModal.js
│   │   ├── ReviewCard.jsx
│   │   ├── ReviewList.jsx
│   │   ├── ReviewForm.jsx
│   │   ├── CriteriaRating.jsx
│   │   ├── RatingSummary.jsx
│   │   ├── RecommendationBadge.js
│   │   ├── ReviewBadge.jsx
│   │   └── SkeletonCard.js
│   ├── profile/                  # Profile components
│   │   ├── ProfileCompletePage.jsx
│   │   ├── ProfileViewPage.jsx
│   │   └── ProfileCompletionCheck.js
│   ├── layout/                   # Layout components
│   │   └── ProtectedRoute.js
│   └── ui/                       # UI primitives (35+ components)
│       ├── button.jsx
│       ├── card.jsx
│       ├── dialog.jsx
│       ├── input.jsx
│       ├── select.jsx
│       ├── tabs.jsx
│       ├── badge.jsx
│       ├── avatar.jsx
│       ├── calendar.jsx
│       ├── carousel.jsx
│       ├── dropdown-menu.jsx
│       ├── navigation-menu.jsx
│       ├── sheet.jsx
│       ├── switch.jsx
│       ├── table.jsx
│       ├── sonner.jsx
│       ├── tooltip.jsx
│       ├── slider.jsx
│       ├── skeleton.jsx
│       ├── progress.jsx
│       ├── popover.jsx
│       ├── hover-card.jsx
│       ├── accordion.jsx
│       ├── alert.jsx
│       ├── checkbox.jsx
│       ├── date-picker.jsx
│       ├── label.jsx
│       ├── scroll-area.jsx
│       ├── separator.jsx
│       ├── textarea.jsx
│       ├── StepProgress.jsx
│       ├── Pagination.jsx
│       ├── StatsCard.jsx
│       ├── RadioGroup.jsx
│       └── gradient-background.jsx
├── context/                      # React contexts
│   ├── AuthContext.js
│   └── GoogleMapsContext.js
├── hooks/                        # Custom hooks
│   ├── useDebounce.js
│   └── useFetchWithDeduplication.js
├── lib/                          # Utilities
│   └── utils.js
├── pages/                        # Page components
│   ├── HomePage.js
│   ├── LoginPage.js
│   ├── SignUpPage.js
│   ├── ForgotPassword.js
│   ├── RoomsPage.js
│   ├── MessPage.js
│   ├── RoomDetailPage.js
│   ├── MessDetailPage.js
│   ├── OwnerRoomsPage.js
│   ├── OwnerMessPage.js
│   ├── MyListingsPage.js
│   ├── DashboardPage.js
│   ├── SettingsPage.js
│   ├── AboutPage.js
│   ├── ContactPage.js
│   ├── HelpPage.js
│   └── NotFoundPage.js
├── utils/                        # Helper functions
│   └── distance.js
├── App.js                        # Main app component
├── index.js                      # Entry point
└── index.css                     # Global styles
```

## 🧩 Architecture

### Authentication Flow
```
Login → AWS Cognito → JWT Token → Protected Routes → Role-based Access
```

### Data Flow
```
React Frontend → API Gateway → Lambda Functions → DynamoDB
                     ↓
               S3 (images)
```

### Location Search Flow
```
"Near Me" Click → Browser Geolocation → Fallback IP-API
       ↓
Haversine Distance Calculation (Lambda)
       ↓
Filter + Sort by Distance → Results with Distance Badges
```

### Key Utilities

**`src/utils/distance.js`**
- `haversineDistance(lat1, lng1, lat2, lng2)` - Distance in km
- `getUserLocation()` - Browser geolocation with IP fallback
- `getLocationByIP()` - IP-based geolocation

**`src/hooks/useDebounce.js`**
- Debounce hook for search inputs

**`src/hooks/useFetchWithDeduplication.js`**
- Fetch with request deduplication

## 🎯 Available Scripts

| Command | Description |
|---------|-------------|
| `npm start` | Development server |
| `npm run build` | Production build |
| `npm test` | Run tests |
| `npm run eject` | Eject from CRA (irreversible) |

## 🔧 Environment Variables

```env
# AWS Configuration
REACT_APP_AWS_REGION=your-region
REACT_APP_USER_POOL_ID=your-pool-id
REACT_APP_USER_POOL_CLIENT_ID=your-client-id
REACT_APP_API_ENDPOINT=your-api-gateway-url
REACT_APP_API_NAME=your-api-name

# Google Maps
REACT_APP_GOOGLE_MAPS_API_KEY=your-key
REACT_APP_GOOGLE_MAPS_MAP_ID=your-map-id
```

## 📚 API Documentation

### Authentication
```
POST /auth/login
POST /auth/signup
POST /auth/confirm-signup
POST /auth/forgot-password
POST /auth/logout
```

### Rooms
```
GET    /rooms                # List rooms (with filters)
GET    /rooms/:id            # Room details
POST   /rooms                # Create room
PUT    /rooms/edit           # Update room
DELETE /rooms/:id            # Delete room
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
| sortBy | string | newest_first/price_low_high/price_high_low/distance_closest |

### Mess
```
GET    /mess                 # List mess services
GET    /mess/:id             # Mess details
POST   /mess                 # Create mess
PUT    /mess/edit            # Update mess
DELETE /mess/:id             # Delete mess
```

### Bookings
```
GET    /bookings             # User bookings
POST   /bookings             # Create booking
PUT    /bookings/:id         # Update booking status
DELETE /bookings/:id         # Cancel booking
```

### Reviews
```
GET    /reviews              # Get reviews for item
POST   /reviews              # Create review
PUT    /reviews/:id          # Update review
DELETE /reviews/:id          # Delete review
```

## 🐛 Troubleshooting

### Clear Cache
```bash
npm cache clean --force
rm -rf node_modules package-lock.json
npm install
```

### Debug Mode
```javascript
// Enable in development
if (process.env.NODE_ENV === 'development') {
  window.LOG_LEVEL = 'DEBUG';
}
```

## 🗺️ Roadmap

### Completed
- [x] Location-based search with "Near Me"
- [x] Distance filtering (1-20 km radius)
- [x] Review and rating system
- [x] Payment integration
- [x] Owner verification
- [x] Admin dashboard with analytics

### Planned
- [ ] Real-time notifications (Email/SMS)
- [ ] College ID verification
- [ ] Mobile apps (iOS/Android)
- [ ] Multi-language support
- [ ] Roommate finder
- [ ] Virtual tours
- [ ] Integrated chat

---

Built for students seeking better accommodation options
