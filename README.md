# 🏠 Dorm & Dish

**Student Accommodation and Mess Service Discovery Platform**  
*Academic Capstone Engineering Project (Final Year B.E. / B.Tech)*

---

## 📌 Project Overview

**Dorm & Dish** was designed and built as an academic capstone project to address the challenges students face when relocating to college towns: unverified PG accommodations, broker commissions, and lack of transparent mess service information.

The platform provides a centralized portal where:
- **Students** can discover nearby PGs and mess services, filter by distance, budget, and amenities, send booking inquiries, and submit verified reviews.
- **Landlords / Owners** can manage room and meal listings, track booking requests, and verify their profiles.
- **Administrators** can moderate submitted listings, verify landlord credentials, and monitor platform activity.

---

## 🏗️ Architecture & Demo Implementation

To allow recruiters, reviewers, and interviewers to run and evaluate the application instantly without provisioning AWS accounts, paying cloud bills, or managing expired API keys, the repository is structured into two clean layers:

```
┌────────────────────────────────────────────────────────────────────────┐
│                        Interactive Frontend Layer                      │
│                  (React 18 + TailwindCSS + Radix UI)                   │
│                                                                        │
│  • 1-Click Role Logins: Student, Landlord, Administrator               │
│  • Self-Contained In-Memory Mock Engine (src/api/listingService.js)    │
│  • Instant Local Execution: Zero .env or AWS credentials required      │
└────────────────────────────────────┬───────────────────────────────────┘
                                     │
                                     │ Reference Implementation
                                     ▼
┌────────────────────────────────────────────────────────────────────────┐
│                   Serverless Reference Backend Layer                   │
│                          (lambda-functions/)                           │
│                                                                        │
│  • 41 AWS Lambda functions (ES Modules)                                │
│  • Amazon S3 Pre-signed URL pattern for client-direct photo uploads    │
│  • Amazon DynamoDB data models (Rooms, Mess, Bookings, Reviews)        │
│  • Role-based access control via AWS Cognito User Groups               │
└────────────────────────────────────────────────────────────────────────┘
```

1. **Portfolio Demo Layer (`src/`)**:
   A complete React single-page application powered by an in-memory mock engine ([`src/api/listingService.js`](file:///src/api/listingService.js)). State changes (booking submissions, approvals, reviews, and listing updates) persist dynamically in memory during the browser session.
2. **Serverless Reference Layer ([`lambda-functions/`](file:///lambda-functions)):**
   The original 41 serverless functions written for the capstone project submission, demonstrating cloud architecture patterns including S3 Pre-signed URLs, JWT role verification, and DynamoDB data handling.

---

## 🌟 Key Features

### For Students
- **Location-Based Search**: Filter rooms and mess services by distance radius, monthly budget, gender (boys/girls/any), room occupancy (single/double/triple), and amenities.
- **Interactive Map & Discovery**: Visual preview of accommodations with coordinates and distance badges calculated via the Haversine formula.
- **Booking Inquiry Workflow**: Submit reservations with start dates, special notes, and status tracking (`pending` -> `confirmed` / `rejected`).
- **Multi-Criteria Reviews**: 5-aspect rating system (cleanliness, accuracy, communication, location, value) on completed stays.

### For Landlords & Owners
- **Listing Creation**: Add room and mess listings with occupancy details, pricing rules, meal plans, and photo uploads.
- **Inquiry Management**: Landlord dashboard to review incoming student requests and approve or reject inquiries.
- **Profile Verification**: Submit identification details for administrator verification.

### For Administrators
- **Moderation Console**: Review pending room and mess listings before they appear in public search.
- **User & Owner Oversight**: Manage user accounts and approve landlord verification requests.
- **Platform Analytics**: Visual overview of platform growth, listing breakdown, and booking volume.

---

## 🛠️ Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend Framework** | React 18.2.0, React Router 7.8.2 |
| **Styling & UI** | TailwindCSS, Radix UI primitives, Lucide Icons |
| **State & Navigation** | React Context (`AuthContext`, `GoogleMapsContext`) |
| **Visualizations** | Chart.js, react-chartjs-2 |
| **Notifications** | Sonner |
| **Containerization** | Docker, Nginx (Alpine-based static serving) |
| **Cloud Reference** | AWS Lambda (Node.js ESM), API Gateway, Amazon S3, Amazon DynamoDB, AWS Cognito |

---

## 🚀 Quick Start (Run Locally)

The project requires **zero cloud configuration, zero AWS accounts, and zero environment variables** to run in portfolio demo mode.

### 1. Clone the repository
```bash
git clone https://github.com/your-username/dorm-and-dish.git
cd dorm-and-dish
```

### 2. Install dependencies
```bash
npm install
```

### 3. Start the development server
```bash
npm start
```
The application will launch at `http://localhost:3000`.

### 4. 1-Click Reviewer Logins
On the login screen, click any of the 1-click demo buttons:
- **Student**: Explores listings, sends booking inquiries, writes reviews.
- **Landlord**: Accesses landlord dashboard, manages room listings, approves student bookings.
- **Admin**: Moderates submitted listings, reviews owner verifications, inspects platform metrics.

---

## 🐳 Docker Container Deployment

A production-ready Dockerfile and Nginx configuration are included for containerized hosting:

```bash
# Build the container image
docker build -t dorm-and-dish:latest -f Docker/Dockerfile .

# Run the container
docker run -d -p 8080:80 --name dorm-and-dish-demo dorm-and-dish:latest
```
Access the application at `http://localhost:8080`.

---

## 📁 Repository Structure

```
dorm-and-dish/
├── Docker/                      # Container configuration
│   ├── Dockerfile               # Multi-stage production build (Node build -> Nginx Alpine)
│   ├── Dockerfile.dev           # Development container
│   ├── docker-compose.yml       # Production Compose file
│   └── nginx.conf               # Nginx reverse proxy & static asset cache rules
├── lambda-functions/            # 41 AWS Serverless reference functions
│   ├── createBookingFunction/   # Student reservation handler
│   ├── generateUploadUrlFunction/ # S3 Pre-signed URL generator
│   ├── listRoomsFunction/       # Room search & Haversine distance filtering
│   ├── listMessFunction/        # Mess service discovery
│   ├── createReviewFunction/    # Multi-criteria review submission
│   └── ...                      # Auth, profile, and admin moderation functions
├── public/                      # Static assets and HTML template
├── scripts/
│   └── generate-static-routes.js # Pre-renders static route shells for hosting
├── src/
│   ├── api/
│   │   └── listingService.js    # Self-contained mock data API layer
│   ├── components/
│   │   ├── admin/               # Admin dashboards, moderation, and charts
│   │   ├── common/              # Layout, Sidebar, ErrorBoundary, Map
│   │   ├── listings/            # Room/Mess cards, forms, reviews, bookings
│   │   └── ui/                  # Accessible UI primitives (Radix UI)
│   ├── context/
│   │   ├── AuthContext.js       # Client authentication state & demo logins
│   │   └── GoogleMapsContext.js # Google Maps SDK wrapper with graceful offline fallback
│   ├── data/
│   │   └── mockData.js          # Realistic demo datasets (Nagpur college student zone)
│   ├── pages/                   # Application route views
│   ├── utils/
│   │   └── distance.js          # Haversine distance calculations
│   ├── App.js                   # Client-side routes & navigation guards
│   └── index.js                 # React DOM mount point
├── DORM-AND-DISH-GUIDE.md       # Interview technical defense guide
└── README.md                    # Project documentation
```

---

## 💡 Key Engineering Patterns in the Codebase

### 1. Amazon S3 Pre-Signed URLs ([`lambda-functions/generateUploadUrlFunction/`](file:///lambda-functions/generateUploadUrlFunction/index.mjs))
* **The Problem**: AWS API Gateway and Lambda enforce a strict 6MB payload limit. Passing high-resolution listing photos through serverless compute consumes Lambda memory, extends runtime duration, and increases operational costs.
* **The Solution**: The frontend asks Lambda for a cryptographic, temporary pre-signed S3 upload URL. The browser uploads the image binary directly to S3. Lambda only handles a minimal JSON request.

### 2. Client-Side Graceful Degradation
* If a Google Maps API key is not configured, the map component displays a coordinate badge and neighborhood view rather than crashing the page.
* The mock API layer simulates network latency and returns realistic relational data models matching the original DynamoDB schema.

---

## 📖 Technical Defense & Interview Preparation

For a breakdown of technical trade-offs, architecture decisions, and sample questions for fresher engineering interviews, read [DORM-AND-DISH-GUIDE.md](file:///DORM-AND-DISH-GUIDE.md).
