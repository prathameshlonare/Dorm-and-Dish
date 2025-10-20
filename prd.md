# Product Requirements Document (PRD)

## 1. Introduction
The Student Accommodation and Mess Service Finder is a cloud-based web application designed to help students moving to new cities for education find safe, affordable, and convenient accommodation near their colleges, as well as suitable mess (meal) services. The platform connects students with verified room and mess providers, allowing seamless searching, filtering, and booking of accommodations or mess plans online. It also provides mess providers and room owners with a centralized digital platform to reach potential student customers.

## 2. Stakeholders
- **Students:** End-users who search and book rooms or mess services.
- **Owners (Room/Mess Providers):** Users who list their services (rooms, PGs, mess).
- **Admin:** Project owners who manage users, listings, and disputes.

## 3. Problem Statement
Students face significant challenges locating safe, affordable, and convenient accommodation near their college when moving to new cities for education. Additionally, mess providers and room owners lack a centralized digital platform to connect with students. This gap results in inefficiencies and missed opportunities for both students and service providers.

## 4. Goals & Objectives
- Provide students with a centralized platform to find accommodation and mess near their college.
- Allow owners to list and manage their rooms or mess services easily.
- Ensure listings have real-time availability and can be booked online.
- Enable secure, role-based access using AWS Cognito.
- Build a scalable, modern web platform hosted on AWS Cloud.

### Success Metrics / KPIs
*Pending more information*

## 5. Scope

### In-Scope (MVP)
- User Authentication (Students, Owners, Admin) via AWS Cognito.
- Room Listing & Management.
- Mess Listing & Management.
- Search & Filter (location, rent, facilities, mess options).
- Booking System (room/mess reservations, no payments).
- Contact Owners (only after booking confirmation).
- Admin Dashboard (manage users, listings).
- Map Integration (Google Maps API for location search).

### Out-of-Scope (for MVP, Future Version)
- Payments integration (Razorpay/AWS Pay).
- Notifications (Email/SMS using SES & SNS).
- College ID verification.
- Multi-language support.
- AI-based recommendations.
- Roommate finder.

## 6. User Personas & Roles

### Student
- Register/login.
- Search and filter available rooms/mess.
- Book a room or mess plan.
- Contact owner only after booking confirmation.

### Owner (Room/Mess Provider)
- Register/login.
- Create, update, and manage room/mess listings.
- Set availability status.
- View booking requests and confirm/reject them.

### Admin
- Manage users (activate, deactivate, or block).
- Approve or reject suspicious listings.
- Monitor system activity and resolve disputes.

## 7. System Modules (MVP)
- User Authentication & Role Management (via Cognito).
- Room Listing & Management.
- Mess Service Listing & Management.
- Location-Based Search & Filter.
- Booking System (room/mess reservations, no payments).
- Contact Owner functionality (only after booking confirmation).
- Admin Dashboard.
- Map Integration (Google Maps API for location search).

## 8. Technical Requirements

### Frontend
- React.js
- Modern CSS framework (TailwindCSS / Bootstrap / Material UI)

### Backend
- AWS Lambda (serverless functions)
- AWS API Gateway (API management)

### Database & Storage
- Amazon DynamoDB (user profiles, rooms, mess, bookings)
- Amazon S3 (for images & documents)

### Authentication
- AWS Cognito (User Pool + Groups for Students, Owners, Admin)

### Maps
- Google Maps API (for MVP)
- Optional: AWS Location Service (future cost optimization)

## 9. Database Schema (DynamoDB)

### Users Table
| Column Name     | Data Type | Description                 |
|-----------------|-----------|-----------------------------|
| user_id (PK)    | string    | Cognito ID                  |
| name            | string    | User name                   |
| email           | string    | User email                  |
| role            | string    | User role (Student/Owner/Admin) |
| college_name    | string    | College name                |
| created_at      | timestamp | Timestamp                   |

### Rooms Table
| Column Name     | Data Type | Description             |
|-----------------|-----------|-------------------------|
| room_id (PK)    | string    | Room ID                 |
| owner_id (FK)   | string    | Owner ID                |
| title           | string    | Room title              |
| description     | string    | Room description        |
| rent            | number    | Room rent               |
| location        | string    | Room location           |
| facilities      | string    | Room facilities         |
| availability    | boolean   | Room availability       |
| created_at      | timestamp | Timestamp               |

### Mess Table
| Column Name      | Data Type | Description           |
|------------------|-----------|-----------------------|
| mess_id (PK)     | string    | Mess ID               |
| owner_id (FK)    | string    | Owner ID              |
| name             | string    | Mess name             |
| menu             | string    | Mess menu             |
| price_per_month  | number    | Mess price per month  |
| location         | string    | Mess location         |
| availability     | boolean   | Mess availability     |
| created_at       | timestamp | Timestamp             |

### Bookings Table
| Column Name          | Data Type | Description           |
|----------------------|-----------|-----------------------|
| booking_id (PK)      | string    | Booking ID            |
| user_id (FK)         | string    | User ID               |
| item_id (room_id/mess_id) | string | Room/Mess ID      |
| item_type            | string    | Room/Mess type        |
| status               | string    | Booking status        |
| start_date           | date      | Start date            |
| end_date             | date      | End date              |
| created_at           | timestamp | Timestamp             |

## 10. Non-Functional Requirements
- **Scalability:** Cloud-native design with serverless AWS stack.
- **Security:** Cognito for authentication, role-based access.
- **Performance:** Optimized search & filters.
- **Usability:** Simple, student-friendly interface.

## 11. Future Scope
- Online payment integration (Razorpay/AWS Pay)
- Notifications (Email/SMS alerts)
- College ID verification
- Multi-language support
- AI-based recommendations
- Roommate finder
- National-level scaling

## 12. Project Structure

The project will be structured as follows:

```
src/
  components/
  containers/
  images/
  mess/
  models/
  owner/
  room/
  student/
  ui/
  utils/
App.js
index.js
styles.css
package.json
README.md
requirements.txt
```

## 13. Technical Stack
- **Frontend:** React.js, TailwindCSS
- **Backend:** AWS Lambda, AWS API Gateway
- **Database:** Amazon DynamoDB
- **Storage:** Amazon S3
- **Authentication:** AWS Cognito
- **Maps:** Google Maps API

## 14. Developer Tooling
- **ESLint:** For code linting.
- **Prettier:** For code formatting.
- **React Router:** For app routing.
- **TailwindCSS:** For styling.

## 15. Files and Folders
- `src/`: The source code directory.
- `components/`: Reusable UI components.
- `containers/`: Higher-order components.
- `images/`: Image assets.
- `mess/`: Mess-related components and APIs.
- `models/`: Data models.
- `owner/`: Owner-related components and APIs.
- `room/`: Room-related components and APIs.
- `student/`: Student-related components and APIs.
- `ui/`: UI components.
- `utils/`: Utility functions.
- `App.js`, `index.js`, `styles.css`, `package.json`, `README.md`, `requirements.txt`: Project configuration and main files.

## 16. Assumptions and Dependencies
- Platform will use AWS Cloud infrastructure, including Lambda, API Gateway, DynamoDB, S3, and Cognito.
- Google Maps API will be used for location services in MVP.
- Owners and students will have internet connectivity to access the web application.

## 17. Risks and Open Questions
*Pending more information*

## 18. Timeline / Milestones
*Pending more information*

---

**Note:** Sections marked as *Pending more information* require further input to be completed.
