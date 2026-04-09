# Review & Rating System Implementation Plan

## Project Status: Final Feature Before 100% Completion

After this feature is implemented, the Student Accommodation & Mess Service Finder will be **fully complete** and ready for:
- Review 4 seminar (April 30 - May 2, 2026)
- Thesis submission (May 5, 2026)
- Resume/portfolio showcase
- Potential future product launch

---

## Requirements Summary

### Core Requirements
1. **Only students with completed bookings** can write reviews (not just viewers)
2. **Multi-criteria rating system**: Overall (1-5) + 5 criteria (cleanliness, accuracy, communication, location, value)
3. **Text reviews** with optional photos
4. **Edit window**: 24 hours to edit, delete anytime
5. **Admin moderation**: Approval queue for all reviews
6. **Display**: Aggregate rating on cards, full reviews on detail pages

### User Roles & Permissions

| Role | Create Review | Edit (24hr) | Delete | View All | Moderate |
|------|--------------|-------------|--------|----------|----------|
| **Student (completed booking)** | ✅ | ✅ | ✅ (own) | ✅ | ❌ |
| **Student (no booking)** | ❌ | ❌ | ❌ | ✅ | ❌ |
| **Owner** | ❌ | ❌ | ❌ | ✅ (their listings) | ❌ |
| **Admin** | ❌ | ❌ | ✅ (any) | ✅ | ✅ |

---

## Database Schema

### Reviews Table (DynamoDB)

**Primary Key:**
- `PK`: review_id (S) - Unique review ID
- `SK`: created_at (S) - ISO timestamp for sorting

**Core Attributes:**
- `user_id` (S) - Student's user_id who wrote the review
- `item_id` (S) - room_id or mess_id being reviewed
- `item_type` (S) - "room" or "mess"
- `booking_id` (S) - Reference to completed booking (for verification)
- `rating` (N) - Overall rating (1-5)
- `criteria` (M) - Multiple criteria scores:
  - `cleanliness` (N)
  - `accuracy` (N)
  - `communication` (N)
  - `location` (N)
  - `value` (N)
- `text` (S) - Review text content
- `photos` (L) - Optional photo URLs from S3
- `status` (S) - "pending", "approved", or "rejected"
- `admin_notes` (S) - Optional rejection reason
- `created_at` (S) - Creation timestamp
- `edited` (BOOL) - Whether review was edited
- `editedAt` (S) - Last edit timestamp
- `helpful_count` (N) - Count of helpful votes
- `not_helpful_count` (N) - Count of not helpful votes

### Global Secondary Indices (GSI)

| Index Name | Partition Key | Sort Key | Purpose |
|------------|--------------|----------|---------|
| **GSI1** (item_id-index) | item_id | created_at | Fetch all reviews for a listing |
| **GSI2** (user_id-index) | user_id | created_at | Fetch all reviews by a user |
| **GSI3** (booking_id-index) | booking_id | N/A | Check if booking already reviewed |

### ListingRatings Table (Denormalized Cache)

**Purpose:** Optimize read performance for aggregate ratings

**Primary Key:**
- `PK`: item_id (S) - room_id or mess_id

**Attributes:**
- `overall_rating` (N) - Average rating
- `total_reviews` (N) - Count of approved reviews
- `rating_distribution` (M) - Count per star (5:15, 4:8, etc.)
- `criteria_averages` (M) - Average by criteria
- `updated_at` (S) - Last update timestamp

---

## Rating Calculation Algorithm

### Overall Rating Formula

```
overall_rating = (
  rating * 0.40 +           // Overall star (40%)
  cleanliness * 0.20 +      // Cleanliness (20%)
  accuracy * 0.15 +         // Accuracy (15%)
  communication * 0.10 +    // Communication (10%)
  location * 0.05 +         // Location (5%)
  value * 0.10              // Value (10%)
)
```

**Example Calculation:**
- rating=4, cleanliness=5, accuracy=4, communication=4, location=3, value=5
- = (4×0.40) + (5×0.20) + (4×0.15) + (4×0.10) + (3×0.05) + (5×0.10)
- = 1.6 + 1.0 + 0.6 + 0.4 + 0.15 + 0.5
- = 4.25 → rounds to **4.3**

### Display Logic

| Component | Display Format | Source |
|-----------|---------------|--------|
| **RoomCard/MessCard** | `4.3 ★` (1 decimal) | ListingRatings.overall_rating |
| **Detail Page Header** | `4.3 ★ (28 reviews)` | ListingRatings |
| **Detail Page Reviews** | Full breakdown by criteria | Reviews table (GSI1) |
| **Admin Dashboard** | All ratings with filters | Reviews table (all) |

---

## API Specification

### Endpoints Overview

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| POST | `/reviews` | Create new review | Student (completed booking) |
| GET | `/reviews/:itemId` | Get all reviews for item | Public (approved only) |
| GET | `/reviews/user/:userId` | Get user's reviews | User/Admin |
| PUT | `/reviews/:reviewId` | Edit review (24hr limit) | Review owner/Admin |
| DELETE | `/reviews/:reviewId` | Delete review | Review owner/Admin |
| POST | `/reviews/:reviewId/helpful` | Mark review helpful | Logged-in users |
| PUT | `/reviews/:reviewId/status` | Approve/reject review | Admin only |
| GET | `/reviews/pending` | Get pending reviews | Admin only |

---

### POST /reviews

**Create a new review**

**Request Body:**
```json
{
  "item_id": "room_456",
  "item_type": "room",
  "booking_id": "booking_789",
  "rating": 4,
  "criteria": {
    "cleanliness": 5,
    "accuracy": 4,
    "communication": 4,
    "location": 3,
    "value": 5
  },
  "text": "Great place, very clean and affordable. Host was responsive.",
  "photos": ["s3_url_1", "s3_url_2"]
}
```

**Success Response (201):**
```json
{
  "review_id": "review_001",
  "message": "Review submitted for approval",
  "status": "pending"
}
```

**Error Responses:**
- 403: Booking not found / You can only review completed bookings
- 409: Duplicate review / You have already reviewed this listing
- 400: Invalid rating / All ratings must be between 1 and 5

---

### GET /reviews/:itemId

**Get all approved reviews for a listing**

**Query Parameters:**
- `page` (Number, default: 1): Page number
- `limit` (Number, default: 10): Reviews per page
- `sortBy` (String, default: "recent"): "recent", "rating_high", "rating_low", "helpful"

**Success Response (200):**
```json
{
  "reviews": [
    {
      "review_id": "review_001",
      "user_id": "student_123",
      "user_name": "John D.",
      "user_avatar": "avatar_url",
      "rating": 4,
      "criteria": {
        "cleanliness": 5,
        "accuracy": 4,
        "communication": 4,
        "location": 3,
        "value": 5
      },
      "text": "Great place, very clean and affordable.",
      "photos": ["s3_url_1"],
      "created_at": "2026-04-09T10:30:00Z",
      "edited": false,
      "helpful_count": 12,
      "not_helpful_count": 2
    }
  ],
  "pagination": {
    "currentPage": 1,
    "totalPages": 3,
    "totalReviews": 28,
    "hasMore": true
  },
  "summary": {
    "overall_rating": 4.3,
    "total_reviews": 28,
    "rating_distribution": {
      "5": 15,
      "4": 8,
      "3": 3,
      "2": 1,
      "1": 1
    },
    "criteria_averages": {
      "cleanliness": 4.5,
      "accuracy": 4.2,
      "communication": 4.0,
      "location": 3.8,
      "value": 4.6
    }
  }
}
```

---

### PUT /reviews/:reviewId

**Edit an existing review (24-hour window)**

**Request Body:**
```json
{
  "rating": 5,
  "criteria": {
    "cleanliness": 5,
    "accuracy": 5,
    "communication": 5,
    "location": 3,
    "value": 5
  },
  "text": "Updated: Even better than expected!"
}
```

**Success Response (200):**
```json
{
  "review_id": "review_001",
  "message": "Review updated successfully",
  "edited": true,
  "editedAt": "2026-04-09T12:30:00Z"
}
```

**Error Response (403):**
```json
{
  "error": "Edit window expired",
  "message": "Reviews can only be edited within 24 hours of posting"
}
```

---

### PUT /reviews/:reviewId/status

**Admin: Approve or reject a review**

**Request Body (Approve):**
```json
{
  "status": "approved",
  "admin_notes": ""
}
```

**Request Body (Reject):**
```json
{
  "status": "rejected",
  "admin_notes": "Inappropriate language detected"
}
```

**Success Response (200):**
```json
{
  "review_id": "review_001",
  "status": "approved",
  "message": "Review status updated"
}
```

---

## Lambda Functions

### 1. createReviewFunction

**Purpose:** Create a new review

**Logic Flow:**
1. Extract user_id from JWT token
2. Verify booking exists and status is 'completed'
3. Check if user already reviewed this item (via booking_id)
4. Validate all ratings are 1-5
5. Validate text length (min 20, max 1000 chars)
6. Create review with status='pending'
7. Return review_id

**Error Handling:**
- 403: Booking not found or not completed
- 409: Duplicate review
- 400: Invalid ratings or text

---

### 2. getReviewsForItemFunction

**Purpose:** Fetch reviews for a listing

**Logic Flow:**
1. Query GSI1 (item_id-index) with filter status='approved'
2. Apply pagination (page, limit)
3. Apply sorting (recent, rating_high, rating_low, helpful)
4. Calculate summary (overall rating, distribution, criteria averages)
5. Return reviews + pagination + summary

**Error Handling:**
- 404: Item not found
- 400: Invalid pagination params

---

### 3. updateReviewFunction

**Purpose:** Edit an existing review

**Logic Flow:**
1. Extract user_id from JWT
2. Get existing review
3. Verify ownership (review.user_id === user_id)
4. Check 24-hour window: (now - created_at) < 24 hours
5. Update rating, criteria, text
6. Set edited=true, editedAt=now
7. Return updated review

**Error Handling:**
- 404: Review not found
- 403: Unauthorized or edit window expired
- 400: Invalid ratings

---

### 4. deleteReviewFunction

**Purpose:** Delete a review

**Logic Flow:**
1. Extract user_id and role from JWT
2. Get existing review
3. Verify ownership OR admin role
4. Delete review from DynamoDB
5. Update aggregate ratings (ListingRatings table)

**Error Handling:**
- 404: Review not found
- 403: Unauthorized

---

### 5. markReviewHelpfulFunction

**Purpose:** Mark a review as helpful or not helpful

**Logic Flow:**
1. Extract user_id from JWT
2. Get review
3. Check if user already voted (optional: track in separate table)
4. Increment helpful_count or not_helpful_count
5. Return updated counts

**Error Handling:**
- 404: Review not found

---

### 6. updateReviewStatusFunction

**Purpose:** Admin approval/rejection of reviews

**Logic Flow:**
1. Verify admin role from JWT
2. Validate status (pending, approved, rejected)
3. Get review
4. Update status and admin_notes
5. If approved, update ListingRatings aggregate
6. Return updated review

**Error Handling:**
- 403: Admin access required
- 404: Review not found
- 400: Invalid status

---

### 7. calculateListingRatingFunction

**Purpose:** Aggregate rating calculator (triggered on review changes)

**Logic Flow:**
1. Query all approved reviews for item_id
2. Calculate overall average
3. Calculate criteria averages
4. Update ListingRatings table
5. Return summary

---

## Frontend Components

### New Components to Create

| Component | File | Description |
|-----------|------|-------------|
| **ReviewCard** | `src/components/listings/ReviewCard.jsx` | Display individual review with ratings, text, photos, actions |
| **ReviewForm** | `src/components/listings/ReviewForm.jsx` | Multi-criteria rating input + text area + photo upload |
| **ReviewList** | `src/components/listings/ReviewList.jsx` | Paginated list with filters (sort by recent/helpful) |
| **RatingSummary** | `src/components/listings/RatingSummary.jsx` | Aggregate stats (avg, distribution bar chart, criteria breakdown) |
| **CriteriaRating** | `src/components/listings/CriteriaRating.jsx` | 5-criteria star rating input component |
| **ReviewBadge** | `src/components/listings/ReviewBadge.jsx` | Small badge for cards (e.g., "4.5 ★") |

### Modified Components

| Component | File | Changes |
|-----------|------|---------|
| **RoomCard** | `src/components/listings/RoomCard.js` | Add rating display (stars + count) |
| **MessCard** | `src/components/listings/MessCard.js` | Add rating display (stars + count) |
| **RoomDetailPage** | `src/pages/RoomDetailPage.js` | Replace placeholder with ReviewList component |
| **MessDetailPage** | `src/pages/MessDetailPage.js` | Replace placeholder with ReviewList component |
| **StudentBookings** | `src/components/listings/StudentBookings.js` | Add "Write Review" button for completed bookings |
| **AdminDashboard** | `src/components/admin/AdminDashboard.js` | Add review moderation section |

---

## User Flow

### For Students (Reviewers)

1. Student completes booking → status changes to `completed`
2. After booking completion, "Write Review" button appears in:
   - My Bookings page
   - Room/Mess detail page (if they have a completed booking for that item)
3. Click "Write Review" → Opens ReviewForm modal
4. Fill criteria ratings + overall rating + text review
5. Submit → Review status = `pending` (awaiting admin approval)
6. Within 24 hours: Can edit or delete
7. After 24 hours: Edit disabled, delete still available
8. Review appears on listing after admin approval

### For Students (Viewers)

1. Browse room/mess detail pages
2. See all approved reviews with ratings
3. Cannot submit review (button hidden or disabled with tooltip: "You need a completed booking to review")
4. Can mark reviews as helpful/not helpful
5. Can flag inappropriate reviews

### For Owners

1. View reviews for their listings on detail pages
2. See aggregate rating on their listing cards
3. Cannot write reviews
4. Cannot delete reviews (only admin)

### For Admins

1. Dashboard shows pending reviews queue
2. Can approve or reject with optional reason
3. Can delete any review (inappropriate, spam, etc.)
4. Can view all reviews across platform
5. Can filter by status, rating, item type

---

## Validation Rules

| Rule | Description |
|------|-------------|
| **Booking Verification** | Only students with `status: 'completed'` bookings can review |
| **One Review per Booking** | Check `booking_id` uniqueness - same booking cannot submit twice |
| **24-Hr Edit Window** | `Date.now() - created_at < 24 hours` for edits |
| **Rating Range** | All ratings must be 1-5 (integer values only) |
| **Text Length** | Min 20 chars, max 1000 chars |
| **Photo Limit** | Max 3 photos per review (S3 upload via presigned URL) |
| **Duplicate Prevention** | Same user cannot review same item twice (check via booking_id) |
| **Status Validation** | Reviews must go through pending → approved/rejected workflow |

---

## Implementation Steps

### Step 1: Database Setup (30 min)

1. Create `Reviews` DynamoDB table
2. Create GSI1 (item_id-index)
3. Create GSI2 (user_id-index)
4. Create GSI3 (booking_id-index)
5. Create `ListingRatings` table (denormalized cache)
6. Test table creation with AWS Console or CLI

---

### Step 2: Lambda Functions (4-5 hours)

1. **createReviewFunction**
   - Verify booking completion
   - Check for duplicates
   - Validate ratings
   - Create review record

2. **getReviewsForItemFunction**
   - Query by item_id
   - Filter by status='approved'
   - Pagination support
   - Calculate summary

3. **updateReviewFunction**
   - Verify ownership
   - Check 24-hour window
   - Update review
   - Recalculate aggregates

4. **deleteReviewFunction**
   - Verify ownership or admin
   - Delete review
   - Update aggregates

5. **markReviewHelpfulFunction**
   - Increment counters
   - Return updated counts

6. **updateReviewStatusFunction**
   - Verify admin role
   - Update status
   - Update aggregates if approved

---

### Step 3: API Gateway Setup (45 min)

1. Create endpoints for all 6 lambda functions
2. Configure CORS headers
3. Set up JWT authorizer
4. Test endpoints with Postman/AWS Console
5. Document endpoints in API docs

---

### Step 4: Frontend API Client (30 min)

**File: `src/api/listingService.js`**

Add functions:
- `createReview(data)`
- `getReviewsForItem(itemId, params)`
- `updateReview(reviewId, data)`
- `deleteReview(reviewId)`
- `markReviewHelpful(reviewId, helpful)`
- `updateReviewStatus(reviewId, status, adminNotes)`

---

### Step 5: Create UI Components (4-5 hours)

1. **ReviewCard.jsx**
   - Display user avatar, name, timestamp
   - Show overall rating stars
   - Show criteria breakdown
   - Display review text
   - Show photo thumbnails
   - Helpful/not helpful buttons
   - Edit/delete buttons (if owner)

2. **ReviewForm.jsx**
   - Overall star rating input
   - 5 criteria star ratings
   - Text area with character counter
   - Photo upload (max 3)
   - Submit/cancel buttons
   - Validation on all fields

3. **ReviewList.jsx**
   - Fetch reviews on mount
   - Pagination controls
   - Sort by recent/helpful
   - Loading state
   - Empty state

4. **RatingSummary.jsx**
   - Overall rating display
   - Star distribution bar chart
   - Criteria averages
   - Total review count

5. **CriteriaRating.jsx**
   - Reusable star rating component
   - Label + 5 stars + value display

6. **ReviewBadge.jsx**
   - Small badge component
   - Display rating + star icon
   - Color-coded by rating

---

### Step 6: Update Existing Components (2-3 hours)

1. **RoomCard.js**
   - Add `rating` and `reviewCount` props
   - Display rating badge if available
   - Keep existing layout intact

2. **MessCard.js**
   - Same changes as RoomCard

3. **RoomDetailPage.js**
   - Import ReviewList component
   - Replace placeholder tabs content
   - Add "Write Review" button (conditional on booking status)
   - Add ReviewForm modal

4. **MessDetailPage.js**
   - Same changes as RoomDetailPage

5. **StudentBookings.js**
   - Add "Write Review" button for completed bookings
   - Link to room/mess detail page with review modal open
   - Show disabled button for pending bookings

6. **AdminDashboard.js**
   - Add "Reviews" tab or section
   - Show pending reviews queue
   - Approve/reject buttons
   - Filter by status

---

### Step 7: Testing & Bug Fixes (2-3 hours)

#### Backend Testing
- [ ] Only completed bookings can create reviews
- [ ] Duplicate review prevention works
- [ ] 24-hour edit window enforced
- [ ] Rating calculation is accurate
- [ ] Admin moderation works
- [ ] Pagination works for large review sets
- [ ] Aggregate ratings update correctly

#### Frontend Testing
- [ ] Review form shows only for eligible users
- [ ] Criteria ratings input correctly
- [ ] Text area has character counter
- [ ] Edit button disabled after 24 hours
- [ ] Delete confirmation dialog works
- [ ] Aggregate rating updates in real-time
- [ ] Review badge displays on cards
- [ ] Admin can approve/reject reviews

#### Integration Testing
- [ ] JWT authentication on all endpoints
- [ ] CORS headers present
- [ ] Performance: < 300ms response time
- [ ] Error handling for network failures
- [ ] Loading states work correctly
- [ ] Toast notifications on success/error

---

## File Change Summary

| File | Action | Description |
|------|--------|-------------|
| **Reviews** (DynamoDB) | Create | New table with 3 GSI indices |
| **ListingRatings** (DynamoDB) | Create | Denormalized cache table |
| `src/api/listingService.js` | Modify | Add 6 review API functions |
| `lambda-functions/createReviewFunction.js` | Create | Create review logic |
| `lambda-functions/getReviewsForItemFunction.js` | Create | Fetch reviews with pagination |
| `lambda-functions/updateReviewFunction.js` | Create | Edit review (24hr check) |
| `lambda-functions/deleteReviewFunction.js` | Create | Delete review |
| `lambda-functions/markReviewHelpfulFunction.js` | Create | Helpful counter |
| `lambda-functions/updateReviewStatusFunction.js` | Create | Admin moderation |
| `lambda-functions/calculateListingRatingFunction.js` | Create | Aggregate calculator |
| `src/components/listings/ReviewCard.jsx` | Create | Review display component |
| `src/components/listings/ReviewForm.jsx` | Create | Review input form |
| `src/components/listings/ReviewList.jsx` | Create | Paginated list |
| `src/components/listings/RatingSummary.jsx` | Create | Aggregate stats |
| `src/components/listings/CriteriaRating.jsx` | Create | 5-criteria input |
| `src/components/listings/ReviewBadge.jsx` | Create | Card badge |
| `src/components/listings/RoomCard.js` | Modify | Display rating |
| `src/components/listings/MessCard.js` | Modify | Display rating |
| `src/pages/RoomDetailPage.js` | Modify | Full review section |
| `src/pages/MessDetailPage.js` | Modify | Full review section |
| `src/components/listings/StudentBookings.js` | Modify | Add review button |
| `src/components/admin/AdminDashboard.js` | Modify | Review moderation |
| **API Gateway** | Modify | Add 6 new endpoints |

---

## Estimated Effort

| Task | Time |
|------|------|
| DynamoDB table creation (2 tables + indices) | 30 min |
| Lambda functions (6 functions) | 4-5 hours |
| API Gateway routes + authorizers | 45 min |
| Frontend API client functions | 30 min |
| UI components (6 new components) | 4-5 hours |
| Modify existing components | 2-3 hours |
| Testing & bug fixes | 2-3 hours |
| **Total** | **~13-16 hours (1.5-2 days)** |

---

## Testing Checklist

### Backend (Lambda)
- [ ] Returns 403 when user has no completed booking
- [ ] Returns 409 when user tries to review same item twice
- [ ] Returns 400 when ratings are outside 1-5 range
- [ ] Returns 403 when edit window expired (>24 hours)
- [ ] Returns 403 when non-owner tries to edit/delete
- [ ] Admin can approve/reject reviews
- [ ] Aggregate ratings calculate correctly
- [ ] Pagination returns correct page size
- [ ] Sorting works (recent, helpful, rating_high, rating_low)

### Frontend
- [ ] Review section renders only for logged-in students with completed bookings
- [ ] Review section is hidden for owners, admins, and guests
- [ ] Review form validates all fields
- [ ] Character counter shows on text area
- [ ] Photo upload limits to 3 photos
- [ ] Edit button disabled after 24 hours
- [ ] Delete confirmation dialog works
- [ ] Aggregate rating updates in real-time
- [ ] Review badge displays on cards
- [ ] Admin can approve/reject reviews
- [ ] Loading states shown during API calls
- [ ] Toast notifications on success/error

### Integration
- [ ] JWT authentication works for all endpoints
- [ ] CORS headers present on all responses
- [ ] Performance: response time < 300ms with 100+ reviews
- [ ] Error handling for network failures
- [ ] Graceful handling when no reviews exist

---

## After Completion: Project is 100% Complete

Once this feature is implemented and tested, the project will be fully complete with:

### Frontend (80+ components)
- Authentication (login, signup, forgot password)
- Room listing & management (CRUD, search, filter, detail)
- Mess listing & management (CRUD, search, filter, detail)
- Booking system (student/owner/admin views)
- Profile completion (multi-step wizard)
- Admin dashboard (stats, charts, user management)
- Settings page
- About, Help, Contact pages
- Personalized recommendations
- **Review & rating system** (new)

### Backend (35+ Lambda functions)
- All CRUD operations for rooms, mess, bookings
- Profile management
- Admin operations
- File upload (S3 presigned URLs)
- Cognito triggers (user provisioning)
- Recommendation scoring engine
- **Review management** (new)

### Infrastructure
- 7 DynamoDB tables (Users, Rooms, Mess, Bookings, UserProfiles, Reviews, ListingRatings)
- API Gateway with 30+ routes
- S3 for image storage
- Cognito for authentication
- CloudWatch for monitoring

---

## Open Questions

1. **Photo uploads**: Should reviews allow photos? (adds complexity with S3 presigned URLs)
   - **Recommendation:** Yes, max 3 photos per review for MVP

2. **Helpful votes**: Should viewers be able to mark reviews helpful/not helpful?
   - **Recommendation:** Yes, helps surface quality reviews

3. **Admin workflow**: Should admins approve ALL reviews before publishing, or only flagged ones?
   - **Recommendation:** Approve ALL for MVP (safer for launch)

4. **Notification**: Should owners be notified when they receive a new review?
   - **Recommendation:** Yes, but can be future enhancement (SES/SNS not in MVP scope)

---

## Success Metrics

| Metric | Target |
|--------|--------|
| Review submission rate | >30% of completed bookings |
| Average rating across platform | 4.0+ stars |
| Admin approval time | <24 hours |
| User satisfaction with reviews | >80% positive feedback |
| Performance: Review load time | <300ms |

---

## Future Enhancements (Post-MVP)

1. **Review responses**: Allow owners to respond to reviews
2. **Photo verification**: Auto-detect inappropriate photos with AI
3. **Review reminders**: Email/SMS reminders to review after booking
4. **Helpful review sorting**: Surface most helpful reviews first
5. **Review analytics**: Dashboard for owners to see review trends
6. **Multi-language reviews**: Translation support
7. **Verified stay badge**: Highlight reviews from verified completed bookings

---

**Document Version:** 1.0  
**Last Updated:** April 9, 2026  
**Status:** Ready for Implementation
