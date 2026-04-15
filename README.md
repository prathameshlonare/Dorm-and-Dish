# Student Accommodation and Mess Service Finder

A comprehensive cloud-based web application designed to help students find safe, affordable accommodation and mess services near their colleges. The platform connects students with verified room and mess providers, offering seamless searching, filtering, and booking capabilities.

## 📑 Table of Contents

- [Features](#-features)
- [Technology Stack](#-technology-stack)
- [Prerequisites](#-prerequisites)
- [Installation and Setup](#-installation-and-setup)
- [Project Structure](#-project-structure)
- [Core Components & Architecture](#-core-components--architecture)
- [Available Scripts](#-available-scripts)
- [Security Features](#-security-features)
- [Database Schema](#-database-schema)
- [Deployment Guide](#-deployment-guide)
- [Testing Strategy](#-testing-strategy)
- [Performance Optimization](#-performance-optimization)
- [Configuration Options](#-configuration-options)
- [Contributing Guidelines](#-contributing-guidelines)
- [Troubleshooting](#-troubleshooting)
- [API Documentation](#-api-documentation)
- [Roadmap](#-roadmap)
- [Support](#-support)

## 🌟 Features

### For Students
- **Search & Discovery**: Find rooms and mess services with advanced filtering by location, price, facilities, and availability
- **Location-Based Search**: "Near Me" button with browser geolocation and IP-based fallback; filter listings within 1-20 km radius, sort by closest distance
- **Interactive Maps**: Google Maps integration for visual location search and neighborhood exploration
- **Booking System**: Secure reservation system for rooms and mess plans
- **Owner Contact**: Connect with service providers after booking confirmation
- **Profile Management**: Complete and manage personal profiles for better matching

### For Owners (Room/Mess Providers)
- **Listing Management**: Create, update, and manage room and mess service listings
- **Availability Control**: Set real-time availability status for accommodations
- **Booking Management**: View and respond to student booking requests
- **Profile Completion**: Enhanced profiles to attract more students

### For Administrators
- **User Management**: Monitor and manage all user accounts with role-based access control
- **Content Moderation**: Approve or review suspicious listings
- **System Oversight**: Comprehensive dashboard for monitoring platform activity
- **Dispute Resolution**: Handle and resolve user disputes efficiently

## 🚀 Technology Stack

### Frontend
- **React 18.2.0** - Modern component-based UI framework
- **React Router 7.8.2** - Client-side routing and navigation
- **TailwindCSS** - Utility-first CSS framework for rapid UI development
- **Radix UI** - Comprehensive set of accessible UI components
- **Framer Motion** - Production-ready motion library for animations
- **Lucide React** - Beautifully crafted icon library

### Backend & Cloud Infrastructure
- **AWS Lambda** - Serverless compute for API endpoints
- **AWS API Gateway** - Scalable API management
- **AWS Cognito** - Secure user authentication and authorization
- **Amazon DynamoDB** - NoSQL database for scalable data storage
- **Amazon S3** - Object storage for images and documents

### Third-Party Services
- **Google Maps API** - Location services and mapping functionality
- **AWS Amplify** - Simplified AWS integration for frontend

### Development Tools
- **Create React App** - React development environment setup
- **ESLint & Jest** - Code quality and testing framework
- **PostCSS & Autoprefixer** - CSS processing pipeline

## 📋 Prerequisites

Before running this application, ensure you have:

- **Node.js** (version 14.x or higher)
- **npm** (version 6.x or higher) or **yarn** (version 1.22.x or higher)
- **AWS Account** with appropriate IAM permissions for:
  - Cognito User Pool management
  - Lambda function deployment
  - DynamoDB table creation
  - S3 bucket access
  - API Gateway configuration
- **Google Maps API Key** with enabled:
  - Maps JavaScript API
  - Geocoding API
  - Places API

## 🛠️ Installation and Setup

### 1. Clone the Repository
```bash
git clone https://github.com/your-username/student-accommodation-finder.git
cd student-accommodation-finder
```

### 2. Install Dependencies
```bash
npm install
# or
yarn install
```

### 3. Environment Configuration
Create a `.env` file in the root directory with the following variables:

```env
# AWS Configuration
REACT_APP_AWS_REGION=your-aws-region
REACT_APP_AWS_USER_POOL_ID=your-cognito-user-pool-id
REACT_APP_AWS_USER_POOL_CLIENT_ID=your-cognito-client-id
REACT_APP_AWS_IDENTITY_POOL_ID=your-identity-pool-id

# Google Maps API
REACT_APP_GOOGLE_MAPS_API_KEY=your-google-maps-api-key

# API Configuration
REACT_APP_API_GATEWAY_URL=your-api-gateway-url

# Optional: Feature Flags
REACT_APP_ENABLE_ANALYTICS=false
REACT_APP_ENABLE_NOTIFICATIONS=false
```

### 4. AWS Backend Setup

#### Configure AWS Cognito
```bash
# Create User Pool (via AWS Console or CLI)
aws cognito-idp create-user-pool \
  --pool-name StudentAccommodationPool \
  --policies "PasswordPolicy={MinimumLength=8,RequireUppercase=true,RequireLowercase=true,RequireNumbers=true,RequireSymbols=true}" \
  --auto-verified-attributes email

# Create User Pool Client
aws cognito-idp create-user-pool-client \
  --user-pool-id YOUR_USER_POOL_ID \
  --client-name StudentAccommodationClient \
  --generate-secret \
  --explicit-auth-flows ALLOW_USER_PASSWORD_AUTH ALLOW_REFRESH_TOKEN_AUTH
```

#### Set up DynamoDB Tables
```bash
# Users Table
aws dynamodb create-table \
  --table-name Users \
  --attribute-definitions AttributeName=user_id,AttributeType=S \
  --key-schema AttributeName=user_id,KeyType=HASH \
  --billing-mode PAY_PER_REQUEST

# Rooms Table
aws dynamodb create-table \
  --table-name Rooms \
  --attribute-definitions AttributeName=room_id,AttributeType=S AttributeName=owner_id,AttributeType=S \
  --key-schema AttributeName=room_id,KeyType=HASH \
  --billing-mode PAY_PER_REQUEST

# Mess Table
aws dynamodb create-table \
  --table-name Mess \
  --attribute-definitions AttributeName=mess_id,AttributeType=S AttributeName=owner_id,AttributeType=S \
  --key-schema AttributeName=mess_id,KeyType=HASH \
  --billing-mode PAY_PER_REQUEST

# Bookings Table
aws dynamodb create-table \
  --table-name Bookings \
  --attribute-definitions AttributeName=booking_id,AttributeType=S AttributeName=user_id,AttributeType=S \
  --key-schema AttributeName=booking_id,KeyType=HASH \
  --billing-mode PAY_PER_REQUEST
```

### 5. Start the Development Server
```bash
npm start
# or
yarn start
```

The application will be available at `http://localhost:3000`

## 📁 Project Structure

```
student-accommodation-finder/
├── public/                          # Static assets
│   ├── index.html                   # HTML template
│   ├── favicon.png                  # Favicon
│   ├── homepage_logo.png           # Logo assets
│   └── manifest.json                # PWA manifest
├── src/                             # Source code
│   ├── components/                  # Reusable components
│   │   ├── admin/                   # Admin dashboard components
│   │   │   ├── AdminDashboard.jsx
│   │   │   ├── ApproveListings.jsx
│   │   │   ├── UserManagement.jsx
│   │   │   └── BookingsManagement.jsx
│   │   ├── common/                  # Common components
│   │   │   ├── Layout.jsx
│   │   │   ├── ErrorBoundary.jsx
│   │   │   ├── Spinner.jsx
│   │   │   └── DashboardRedirect.jsx
│   │   ├── listings/                # Listing management
│   │   │   ├── CreateRoomForm.jsx
│   │   │   ├── CreateMessForm.jsx
│   │   │   ├── OwnerBookings.jsx
│   │   │   └── StudentBookings.jsx
│   │   ├── profile/                 # Profile management
│   │   │   ├── ProfileCompletePage.jsx
│   │   │   ├── ProfileViewPage.jsx
│   │   │   └── ProfileCompletionCheck.jsx
│   │   ├── layout/                  # Layout components
│   │   │   └── ProtectedRoute.jsx
│   │   └── ui/                      # UI components (Radix UI based)
│   │       ├── button.jsx
│   │       ├── card.jsx
│   │       ├── dialog.jsx
│   │       ├── input.jsx
│   │       ├── textarea.jsx
│   │       ├── select.jsx
│   │       ├── tabs.jsx
│   │       ├── badge.jsx
│   │       ├── avatar.jsx
│   │       ├── calendar.jsx
│   │       ├── carousel.jsx
│   │       ├── dropdown-menu.jsx
│   │       ├── navigation-menu.jsx
│   │       ├── sheet.jsx
│   │       ├── switch.jsx
│   │       ├── table.jsx
│   │       ├── tabs.jsx
│   │       ├── toast.jsx
│   │       └── sonner.jsx
│   ├── context/                     # React contexts
│   │   └── AuthContext.js           # Authentication context
│   ├── lib/                         # Utility libraries
│   │   └── utils.js                 # Helper functions
│   ├── utils/                       # Utility functions
│   │   └── distance.js              # Haversine distance + geolocation helpers
│   ├── pages/                       # Page components
│   │   ├── HomePage.js               # Landing page
│   │   ├── LoginPage.js             # Authentication
│   │   ├── SignUpPage.js            # User registration
│   │   ├── ForgotPassword.js        # Password recovery
│   │   ├── RoomsPage.js             # Room listings
│   │   ├── MessPage.js              # Mess listings
│   │   ├── RoomDetailPage.js        # Room details
│   │   ├── MessDetailPage.js        # Mess details
│   │   ├── OwnerRoomsPage.js        # Owner room management
│   │   ├── OwnerMessPage.js         # Owner mess management
│   │   ├── SettingsPage.js          # User settings
│   │   ├── DashboardPage.js         # Main dashboard
│   │   ├── MyListingsPage.js        # User listings
│   │   └── NotFoundPage.js          # 404 page
│   ├── App.js                       # Main application component
│   ├── index.js                     # Application entry point
│   ├── index.css                    # Global styles
│   ├── setupTests.js                # Test configuration
│   └── reportWebVitals.js           # Performance monitoring
├── build/                           # Production build output
├── .gitignore                       # Git ignore file
├── package.json                     # Project dependencies and scripts
├── yarn.lock # Dependency lock file
├── tailwind.config.js # TailwindCSS configuration
├── postcss.config.js # PostCSS configuration
├── .env.example # Example environment variables
└── README.md # This file
```

## 🧩 Core Components & Architecture

### Authentication System
- **AWS Cognito Integration**: Secure user authentication with role-based access control
- **Role Management**: Three-tier system (Student, Owner, Admin) with different permissions
- **Protected Routes**: Route-level protection with role verification
- **Profile Completion**: Mandatory profile completion before accessing core features

### Data Flow Architecture
```
Frontend (React) → API Gateway → Lambda Functions → DynamoDB
                      ↓
                 AWS Cognito (Authentication)
                      ↓
                 Amazon S3 (File Storage)
```

### Location-Based Search Architecture
```
User clicks "Near Me" → Browser Geolocation API
                            ↓ (if denied/unavailable)
                        IP-based Fallback (ip-api.com)
                            ↓
                    { lat, lng } → Frontend State
                            ↓
                    GET /rooms?lat=19.96&lng=79.30&maxDistance=5
                            ↓
                    Lambda: Haversine distance calculation for each item
                            ↓
                    Filter + Sort by distance → Return with `distance` field
                            ↓
                    Frontend: Show distance badge on cards ("0.3 km away")
```

**Geolocation Flow:**
1. **Primary**: Browser `navigator.geolocation` API (street-level accuracy)
2. **Fallback**: IP-based geolocation via `ip-api.com` (city-level accuracy, no permission needed)
3. **Distance Calculation**: Haversine formula, computed in Lambda alongside existing JS filters

### Key Components

#### distance.js (src/utils/)
Geolocation and distance utility:
- **haversineDistance(lat1, lng1, lat2, lng2)**: Calculates distance in km between two coordinates
- **getUserLocation()**: Gets user's current location via browser geolocation with IP-based fallback
- **getLocationByIP()**: IP-based geolocation fallback using ip-api.com (city-level accuracy)

#### AuthContext.js
Centralized authentication state management handling:
- User login/logout
- JWT token management
- Role-based access control
- Session persistence

#### ProtectedRoute.jsx
Higher-order component for route protection:
- Role-based route access
- Authentication verification
- Profile completion checks
- Redirect logic

#### Layout Components
Responsive layout with:
- Navigation bar with role-based menu items
- User profile dropdown
- Search functionality
- Mobile-responsive design

#### UI Components Library
Comprehensive component library built with:
- **Radix UI**: Accessible primitives
- **TailwindCSS**: Consistent styling
- **Framer Motion**: Smooth animations
- **Lucide React**: Beautiful icons

## 🎯 Available Scripts

### Development
```bash
npm start     # Start development server
npm test      # Run tests in watch mode
npm run build # Create production build
```

### Production
```bash
npm run build    # Build for production
npm test         # Run tests once
npm run eject    # Eject from Create React App (irreversible)
```

## 🔒 Security Features

### Authentication & Authorization
- **Multi-factor Authentication** (configurable)
- **Role-based Access Control** (RBAC)
- **JWT Token Management** with automatic refresh
- **Session Management** with timeout handling

### Data Protection
- **Input Validation** on all forms
- **XSS Protection** through React's built-in safeguards
- **CSRF Protection** via same-site cookies
- **Secure File Upload** validation and scanning

### AWS Security Integration
- **IAM Role-based** access to AWS resources
- **VPC Configuration** for network isolation
- **AWS WAF** protection for API endpoints
- **CloudTrail Logging** for audit trails

## 📊 Database Schema

### Users Table
| Field | Type | Description |
|-------|------|-------------|
| user_id | String (PK) | Cognito User ID |
| name | String | User's full name |
| email | String | User's email address |
| role | String | student/owner/admin |
| college_name | String | Associated college |
| created_at | Timestamp | Account creation date |
| profile_completed | Boolean | Profile completion status |

### Rooms Table
| Field | Type | Description |
|-------|------|-------------|
| room_id | String (PK) | Unique room identifier |
| owner_id | String (FK) | Owner's user ID |
| title | String | Room listing title |
| description | String | Detailed description |
| rent | Number | Monthly rent amount |
| address | String | Full text address |
| location | Map `{lat, lng}` | Geocoordinates for location-based search |
| cover_photo_url | String | Cover image S3 URL |
| other_photos_urls | String Array | Additional image S3 URLs |
| facilities | String Array | Available facilities (e.g. wifi, electricity) |
| gender | String | boys/girls/any |
| roomType | String | single/double/triple |
| bathroom | String | attached/shared |
| lightBillIncluded | Boolean | Whether electricity bill is in rent |
| availability | Boolean | Current availability |
| status | String | pending/approved/rejected |
| created_at | Timestamp | Listing creation date |

### Mess Table
| Field | Type | Description |
|-------|------|-------------|
| mess_id | String (PK) | Unique mess identifier |
| owner_id | String (FK) | Owner's user ID |
| name | String | Mess service name |
| description | String | Detailed description |
| address | String | Full text address |
| location | Map `{lat, lng}` | Geocoordinates for location-based search |
| cover_photo_url | String | Cover image S3 URL |
| other_photos_urls | String Array | Additional image S3 URLs |
| messType | String | veg/both |
| menu | Map | Menu details `{type, vegItems[], nonVegItems[], nonVegDays[]}` |
| pricing | Map | Monthly pricing `{monthlyTwoTime, monthlyOneTime}` |
| availability | Boolean | Current availability |
| status | String | pending/approved/rejected |
| created_at | Timestamp | Listing creation date |

### Bookings Table
| Field | Type | Description |
|-------|------|-------------|
| booking_id | String (PK) | Unique booking identifier |
| user_id | String (FK) | Student's user ID |
| item_id | String | Room/Mess ID |
| item_type | String | room/mess |
| status | String | pending/confirmed/cancelled |
| start_date | Date | Booking start date |
| end_date | Date | Booking end date |
| created_at | Timestamp | Booking creation date |

## 🚀 Deployment Guide

### AWS Infrastructure Deployment

#### 1. Serverless Application Model (SAM)
```bash
# Install AWS SAM CLI
npm install -g aws-sam-cli

# Build the application
sam build

# Deploy to AWS
sam deploy --guided
```

#### 2. Frontend Deployment (S3 + CloudFront)
```bash
# Build the React application
npm run build

# Deploy to S3
aws s3 sync build/ s3://your-bucket-name --delete

# Invalidate CloudFront cache
aws cloudfront create-invalidation --distribution-id YOUR_DISTRIBUTION_ID --paths "/*"
```

#### 3. CI/CD Pipeline (GitHub Actions)
```yaml
# .github/workflows/deploy.yml
name: Deploy to Production
on:
  push:
    branches: [main]
jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Setup Node.js
        uses: actions/setup-node@v2
        with:
          node-version: '18'
      - name: Install dependencies
        run: npm install
      - name: Run tests
        run: npm test
      - name: Build application
        run: npm run build
      - name: Deploy to S3
        run: aws s3 sync build/ s3://${{ secrets.S3_BUCKET }}
```

## 🧪 Testing Strategy

### Unit Testing
```bash
# Run all tests
npm test

# Run tests in watch mode
npm test -- --watch

# Generate coverage report
npm test -- --coverage
```

### Component Testing Example
```javascript
// src/components/__tests__/Button.test.js
import { render, screen } from '@testing-library/react';
import Button from '../ui/button';

test('renders button with correct text', () => {
  render(<Button>Click me</Button>);
  const buttonElement = screen.getByText(/click me/i);
  expect(buttonElement).toBeInTheDocument();
});
```

### Integration Testing
- Authentication flow testing
- API integration testing
- User journey testing

## 📈 Performance Optimization

### Frontend Optimization
- **Code Splitting**: Lazy loading of routes and components
- **Bundle Analysis**: Regular bundle size monitoring
- **Image Optimization**: WebP format and lazy loading
- **Caching Strategy**: Service worker implementation

### Backend Optimization
- **Lambda Cold Starts**: Provisioned concurrency
- **Database Query Optimization**: Efficient DynamoDB queries
- **API Response Caching**: CloudFront edge caching
- **Compression**: Gzip compression for API responses

### Monitoring & Analytics
```javascript
// Performance monitoring
import { getCLS, getFID, getFCP, getLCP, getTTFB } from 'web-vitals';

getCLS(console.log);
getFID(console.log);
getFCP(console.log);
getLCP(console.log);
getTTFB(console.log);
```

## 🔧 Configuration Options

### Environment Variables
```env
# Application Settings
REACT_APP_APP_NAME=Student Accommodation Finder
REACT_APP_VERSION=1.0.0
REACT_APP_ENVIRONMENT=development

# Feature Flags
REACT_APP_ENABLE_ANALYTICS=false
REACT_APP_ENABLE_NOTIFICATIONS=false
REACT_APP_ENABLE_DARK_MODE=true

# Map Configuration
REACT_APP_DEFAULT_LATITUDE=28.6139
REACT_APP_DEFAULT_LONGITUDE=77.2090
REACT_APP_DEFAULT_ZOOM=12

# API Settings
REACT_APP_API_TIMEOUT=10000
REACT_APP_RETRY_ATTEMPTS=3
```

### AWS Configuration
```javascript
// src/config/aws.js
export const awsConfig = {
  Auth: {
    region: process.env.REACT_APP_AWS_REGION,
    userPoolId: process.env.REACT_APP_AWS_USER_POOL_ID,
    userPoolWebClientId: process.env.REACT_APP_AWS_USER_POOL_CLIENT_ID,
    authenticationFlowType: 'USER_PASSWORD_AUTH'
  },
  API: {
    endpoints: [
      {
        name: 'accommodationAPI',
        endpoint: process.env.REACT_APP_API_GATEWAY_URL,
        region: process.env.REACT_APP_AWS_REGION
      }
    ]
  }
};
```

## 🤝 Contributing Guidelines

### Development Workflow
1. **Fork** the repository
2. **Create** a feature branch (`git checkout -b feature/amazing-feature`)
3. **Commit** your changes (`git commit -m 'Add some amazing feature'`)
4. **Push** to the branch (`git push origin feature/amazing-feature`)
5. **Open** a Pull Request

### Code Standards
- **ESLint**: Follow configured linting rules
- **Prettier**: Use automatic code formatting
- **Commit Messages**: Conventional Commits format
- **Component Naming**: PascalCase for components
- **File Organization**: Follow established folder structure

### Pull Request Process
1. Update documentation if needed
2. Ensure all tests pass
3. Request code review from team members
4. Address review comments
5. Merge after approval

## 🐛 Troubleshooting

### Common Issues

#### Authentication Problems
```bash
# Clear Cognito tokens
aws cognito-idp admin-set-user-password \
  --user-pool-id YOUR_POOL_ID \
  --username user@example.com \
  --password TempPassword123! \
  --permanent
```

#### Build Issues
```bash
# Clear cache
npm cache clean --force
rm -rf node_modules package-lock.json
npm install
```

#### AWS Permission Errors
Ensure IAM role has these permissions:
```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "cognito-idp:*",
        "dynamodb:*",
        "lambda:*",
        "apigateway:*",
        "s3:*"
      ],
      "Resource": "*"
    }
  ]
}
```

### Debug Mode
```javascript
// Enable debug logging in development
if (process.env.REACT_APP_ENVIRONMENT === 'development') {
  console.log('Debug mode enabled');
  window.LOG_LEVEL = 'DEBUG';
}
```

## 📚 API Documentation

### Authentication Endpoints
```
POST /auth/login
POST /auth/signup
POST /auth/forgot-password
POST /auth/confirm-signup
POST /auth/logout
```

### Room Management
```
GET /rooms                    # List all rooms (with optional filters)
GET /rooms/:id                # Get room details
POST /rooms                   # Create room listing
PUT /rooms/edit               # Update room
DELETE /rooms/:id             # Delete room
```

**GET /rooms Query Parameters:**
| Param | Type | Description |
|-------|------|-------------|
| search | String | Search by title or address |
| minPrice | Number | Minimum rent filter |
| maxPrice | Number | Maximum rent filter |
| gender | String | boys/girls/any |
| roomType | String | single/double/triple (comma-separated) |
| bathroom | String | attached/shared |
| lightBillIncluded | Boolean | true/false |
| sortBy | String | newest_first/price_low_high/price_high_low/distance_closest |
| lat | Number | User latitude (for distance filtering) |
| lng | Number | User longitude (for distance filtering) |
| maxDistance | Number | Max distance in km (requires lat & lng) |

### Mess Management
```
GET /mess                     # List all mess services (with optional filters)
GET /mess/:id                 # Get mess details
POST /mess                    # Create mess listing
PUT /mess/edit                # Update mess
DELETE /mess/:id              # Delete mess
```

**GET /mess Query Parameters:**
| Param | Type | Description |
|-------|------|-------------|
| searchQuery | String | Search by name or address |
| minPrice | Number | Minimum price filter |
| maxPrice | Number | Maximum price filter |
| messType | String | veg/both |
| sortBy | String | newest_first/price_low_high/price_high_low/distance_closest |
| lat | Number | User latitude (for distance filtering) |
| lng | Number | User longitude (for distance filtering) |
| maxDistance | Number | Max distance in km (requires lat & lng) |

### Booking Management
```
GET /bookings               # Get user bookings
POST /bookings              # Create booking
PUT /bookings/:id           # Update booking status
DELETE /bookings/:id        # Cancel booking
```

## 🌍 Internationalization (Future)

### Language Support Structure
```
src/
├── locales/
│   ├── en/
│   │   └── common.json
│   ├── hi/
│   │   └── common.json
│   └── es/
│       └── common.json
```

### Implementation Example
```javascript
// Future i18n setup
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

i18n
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: require('./locales/en/common.json') },
      hi: { translation: require('./locales/hi/common.json') }
    },
    lng: 'en',
    fallbackLng: 'en'
  });
```

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 📞 Support

For support and queries:
- **Email**: support@accommodation-finder.com
- **Issues**: [GitHub Issues](https://github.com/your-repo/issues)

## 🗺️ Roadmap

### Version 1.5 (Completed)
- [x] Location-based search with "Near Me" feature
- [x] Distance-based filtering (1-20 km radius)
- [x] Haversine distance calculation for proximity sorting
- [x] IP-based geolocation fallback for unsupported browsers
- [x] Distance badge on room and mess listing cards

### Version 2.0 (Planned)
- [ ] Payment gateway integration (Razorpay/AWS Pay)
- [ ] Real-time notifications (Email/SMS)
- [ ] College ID verification system
- [ ] Advanced search with AI recommendations
- [ ] Mobile applications (iOS/Android)

### Version 3.0 (Future)
- [ ] Multi-language support
- [ ] Roommate finder feature
- [ ] Virtual tours for rooms
- [ ] Integrated chat system
- [ ] Analytics dashboard for owners

---

**Built with ❤️ for students seeking better accommodation options** (End of file)