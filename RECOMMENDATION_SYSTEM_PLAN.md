# Recommendation System Implementation Plan

## Project Status: Final Feature Before 100% Completion

After this feature is implemented, the Student Accommodation & Mess Service Finder will be **fully complete** and ready for:
- Review 4 seminar (April 30 - May 2, 2026)
- Thesis submission (May 5, 2026)
- Resume/portfolio showcase
- Potential future product launch

---

## Questions to Resolve Before Implementation

**All questions have been resolved by verifying the live profile form.** See Answers Log below.

---

## DynamoDB Field Structures (Verified from Live Tables)

### UserProfiles Table
```
PK: user_id (S)
profileType (S)         → "completed" | "draft"
personal (M)            → firstName, lastName, email, phone, address, gender, college, collegeAddress, altPhone, collegeLat (N), collegeLng (N)
room (M)                → roomType: "private"|"shared-2"|"shared-3+", budget: 5000 (Number), amenities: ["wifi","electricity","bed",...] (lowercase IDs)
mess (M)                → budget: 3500 (Number), foodPref: "vegetarian"|"non-veg"|"both", serviceType: "tiffin"|"dine-in"|"any"
updatedAt (S)
```

### Rooms Table
```
PK: room_id (S)
owner_id (S), title (S), description (S), rent (N), address (S)
location (M)            → lat (N), lng (N)
cover_photo_url (S), other_photos_urls (L)
facilities (L)          → ["wifi","electricity","bed","security","laundry",...]  ← lowercase
gender (S)              → "boys"|"girls"|"any"
roomType (S)            → "single"|"double"|"triple"
bathroom (S)            → "attached"|"shared"
lightBillIncluded (BOOL), availability (BOOL), status (S), created_at (S)
```

### Mess Table
```
PK: mess_id (S)
owner_id (S), name (S), description (S), address (S)
location (M)            → lat (N), lng (N)
cover_photo_url (S), other_photos_urls (L)
messType (S)            → "veg"|"both"  ← NOTE: no "non-veg" option exists in DB
menu (M)                → type, vegItems, nonVegItems, nonVegDays
pricing (M)             → monthlyTwoTime {halfTiffin, fullTiffin}, monthlyOneTime {halfTiffin, fullTiffin}
availability (BOOL), status (S), created_at (S), updated_at (S)
```

### UserPreferences Table
- **1 dummy record only** — not used anywhere in the application.
- **Action:** Delete this table before or after recommendation implementation.

---

## Scoring Algorithm

### Room Scoring (Total: 100 points)

| Criteria | Weight | Max Points | Logic |
|----------|--------|------------|-------|
| **Budget Match** | 35% | 35 | `profile.room.budget` is a **Number** (slider 1500-50000). If `room.rent` <= budget = 35pts. Within 20% above budget = 20pts. Above 20% = 0pts. Below budget by >30% = 15pts (too cheap may indicate low quality). |
| **Room Type Match** | 25% | 25 | Profile `"private"` → Room `"single"` = 25pts. `"shared-2"` → `"double"` = 25pts. `"shared-3+"` → `"triple"` = 25pts. Partial match (e.g., `"shared-2"` → `"triple"`) = 12pts. No match = 0pts. |
| **Amenities Overlap** | 20% | 20 | `(matched_amenities / required_amenities) * 20`. Both stored as lowercase IDs (profile `"wifi"` vs room `"wifi"`). If no amenities selected = 10pts (neutral). |
| **Gender Compatibility** | 15% | 15 | Profile `"male"` → Room `"boys"` or `"any"` = 15pts. `"female"` → `"girls"` or `"any"` = 15pts. `"other"` → `"any"` only = 15pts. Mismatch = 0pts. |
| **Proximity to College** | 5% | 5 | Optional — skip if `collegeLat`/`collegeLng` not set. < 2km = 5pts, 2-5km = 3pts, > 5km = 1pt. |

**Room Type Mapping:**
```
Profile       →  Listing
private       →  single
shared-2      →  double
shared-3+     →  triple
```

### Mess Scoring (Total: 100 points)

| Criteria | Weight | Max Points | Logic |
|----------|--------|------------|-------|
| **Budget Match** | 40% | 40 | Compare `profile.mess.budget` (Number) with `mess.pricing.monthlyTwoTime.fullTiffin` (Number). Within 10% = 40pts. Within 25% above = 25pts. Above 25% = 0pts. Below = 20pts (undershoot is okay). |
| **Food Type Match** | 35% | 35 | Profile `"vegetarian"` → Mess `"veg"` = 35pts, `"both"` = 20pts. Profile `"non-veg"` → Mess `"both"` = 35pts. Profile `"both"` → any = 35pts. **Note:** Mess table has no `"non-veg"` messType, only `"veg"` and `"both"`. |
| **Service Type Match** | 25% | 25 | Exact match = 25pts. Profile `"any"` = 25pts. No match = 0pts. |

---

## API Specification

### Endpoint
```
GET /recommendations?type=room|mess
```

### Query Parameters
| Param | Required | Default | Description |
|-------|----------|---------|-------------|
| `type` | Yes | — | `room` or `mess` |
| `limit` | No | 8 | Max results to return |
| `minScore` | No | 30 | Minimum relevance score threshold |

### Request Headers
```
Authorization: Bearer <JWT Token from Cognito>
```

### Success Response (200)
```json
{
  "recommendations": [
    {
      "room_id": "5656963e-5cbf-4b54-ad0e-86402964be43",
      "title": "Sharma's Flat",
      "rent": 5500,
      "location": { "lat": 19.9457034, "lng": 79.3026815 },
      "cover_photo_url": "https://student-accom-images-mvp-20251006.s3.eu-north-1.amazonaws.com/rooms/...",
      "facilities": ["wifi", "electricity", "bed", "security", "laundry"],
      "gender": "any",
      "roomType": "double",
      "availability": true,
      "recommendationScore": 87,
      "matchReasons": [
        "Within your budget (₹5,500)",
        "Matches your preferred room type (Double)",
        "Has 3 of your required amenities (WiFi, Electricity, Bed)",
        "Open to all genders"
      ]
    }
  ],
  "total": 5
}
```

### Error Responses

**No Profile (400):**
```json
{
  "error": "Profile not completed",
  "message": "Complete your profile to get personalized recommendations"
}
```

**No Matches (200):**
```json
{
  "recommendations": [],
  "total": 0,
  "message": "No strong matches found. Try adjusting your preferences."
}
```

**Invalid Type (400):**
```json
{
  "error": "Invalid type",
  "message": "Type must be 'room' or 'mess'"
}
```

---

## Implementation Steps

### Step 0: Delete UserPreferences Table
```bash
aws dynamodb delete-table --table-name UserPreferences
```
This table has 1 dummy record and is not used anywhere in the codebase.

---

### Step 1: Add `getRecommendations` to API Client

**File:** `src/api/listingService.js`

Add new function:
```javascript
export const getRecommendations = async (type, limit = 8) => {
  return apiRequest(`/recommendations?type=${type}&limit=${limit}`, {
    method: 'GET',
  });
};
```

---

### Step 2: Create RecommendationBadge Component

**File:** `src/components/listings/RecommendationBadge.jsx` (NEW)

A badge component that displays match score and reasons:
- Shows score as percentage (e.g., "87% Match")
- Color coding: green (≥70), amber (50-69), gray (<50)
- Tooltip on hover showing top 2-3 match reasons
- Positioned absolute top-right on cards

**Props:**
```javascript
{
  score: number,        // 0-100
  reasons: string[],    // ["Within budget", "Has WiFi", ...]
  className: string     // optional Tailwind classes
}
```

---

### Step 3: Update RoomCard Component

**File:** `src/components/listings/RoomCard.js`

Add optional props:
```javascript
function RoomCard({
  // ... existing props
  recommendationScore,  // number | null
  matchReasons          // string[] | null
})
```

Changes:
- If `recommendationScore` is provided, render `RecommendationBadge` in the top-right corner of the card image
- Badge positioned absolute, z-index above availability badge
- Keep existing layout intact

---

### Step 4: Update MessCard Component

**File:** `src/components/listings/MessCard.js`

Same changes as RoomCard:
- Add `recommendationScore` and `matchReasons` props
- Render `RecommendationBadge` in top-right corner

---

### Step 5: Update RoomsPage with Recommendation Section

**File:** `src/pages/RoomsPage.js`

Add recommendation section below search bar, above the main listing grid:

```
┌─────────────────────────────────────────────┐
│  Search Bar + Filters + Near Me             │
├─────────────────────────────────────────────┤
│  ⭐ Recommended For You                     │
│  ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐       │
│  │ Card │ │ Card │ │ Card │ │ Card │  ←──  │ (horizontal scroll)
│  │+badge│ │+badge│ │+badge│ │+badge│       │
│  └──────┘ └──────┘ └──────┘ └──────┘       │
├─────────────────────────────────────────────┤
│  All Rooms (existing grid listing)          │
│  ┌──────┐ ┌──────┐ ┌──────┐                 │
│  │ Card │ │ Card │ │ Card │                 │
│  └──────┘ └────── └──────┘                 │
└─────────────────────────────────────────────┘
```

**Implementation Details:**
1. Import `getRecommendations` from `listingService.js`
2. Add state: `recommendedRooms`, `loadingRecommendations`
3. Add `useEffect` that fetches recommendations when:
   - User is logged in (`user` exists)
   - User role is `student`
   - Profile is completed (`user.profileComplete === true`)
4. Render horizontal scroll section using CSS `overflow-x-auto` with `snap-x`
5. Each card uses `RoomCard` with `recommendationScore` and `matchReasons` props
6. If no recommendations or user not eligible → section is not rendered
7. Recommended items are **excluded** from the main listing below to avoid duplicates

---

### Step 6: Update MessPage with Recommendation Section

**File:** `src/pages/MessPage.js`

Same implementation as RoomsPage but for mess:
- Fetch `getRecommendations('mess')`
- Render horizontal scroll with `MessCard` components
- Exclude recommended from main listing

---

### Step 7: Create Lambda Function

**File:** `lambda-functions/recommendations.js` (NEW)

Handles `GET /recommendations?type=room|mess`.

**Logic Flow:**
```
1. Extract user_id from JWT token (Cognito sub claim)
2. GetItem from UserProfiles table
   - If no profile or profileType !== "completed" → return 400
3. Based on type param:
   a. Scan Rooms or Mess table (filter status="approved" AND availability=true)
   b. For each listing, calculate score using algorithm above
   c. Generate matchReasons array (human-readable strings)
4. Filter: score >= minScore (default 30)
5. Sort: descending by score
6. Limit: top N results (default 8)
7. Return JSON response
```

**Key Implementation Details:**
- Budget is a **Number** (not a string range) — direct numeric comparison
- Amenities matching: both stored as lowercase IDs — direct equality check
- Gender mapping: profile `"male"` → room `"boys"`, `"female"` → `"girls"`, `"other"` → only `"any"`
- Mess pricing: use `monthlyTwoTime.fullTiffin` as primary comparison
- Mess food type: only `"veg"` and `"both"` exist in DB (no `"non-veg"`)
- College proximity: use `personal.collegeLat` and `personal.collegeLng` (Numbers) with Haversine
- Keep function under 200 lines for maintainability

---

### Step 8: API Gateway Route Configuration

Add new route to API Gateway:
```
GET /recommendations → recommendations Lambda
```

**CORS:** Ensure CORS headers are set (should inherit from existing API Gateway config).

**IAM:** The Lambda needs read access to:
- `UserProfiles` DynamoDB table
- `Rooms` DynamoDB table
- `Mess` DynamoDB table

---

## File Change Summary

| File | Action | Description |
|------|--------|-------------|
| `UserPreferences` (DynamoDB) | **Delete** | Unused table, 1 dummy record |
| `src/api/listingService.js` | Modify | Add `getRecommendations(type)` function |
| `src/components/listings/RecommendationBadge.jsx` | **Create** | New badge component for match score + reasons |
| `src/components/listings/RoomCard.js` | Modify | Add `recommendationScore` + `matchReasons` props |
| `src/components/listings/MessCard.js` | Modify | Add `recommendationScore` + `matchReasons` props |
| `src/pages/RoomsPage.js` | Modify | Add recommendation section below search bar |
| `src/pages/MessPage.js` | Modify | Add recommendation section below search bar |
| `lambda-functions/recommendations.js` | **Create** | New Lambda for scoring + returning recommendations |
| API Gateway | Modify | Add `GET /recommendations` route |

---

## Testing Checklist

### Frontend
- [ ] Recommendation section renders only for logged-in students with completed profiles
- [ ] Recommendation section is hidden for owners, admins, and guests
- [ ] Horizontal scroll works smoothly on desktop and mobile
- [ ] Recommendation badge displays correct score and color
- [ ] Badge tooltip shows match reasons on hover
- [ ] Recommended items are excluded from main listing
- [ ] Loading state shown while recommendations are fetched
- [ ] Graceful handling when no recommendations are available
- [ ] RoomCard and MessCard still render correctly without recommendation props

### Backend (Lambda)
- [ ] Returns 400 when user has no profile
- [ ] Returns 400 when profile is not completed
- [ ] Room scoring produces correct scores for known test cases
- [ ] Mess scoring produces correct scores for known test cases
- [ ] Results are sorted by score descending
- [ ] Results are limited to `limit` param
- [ ] Results filtered by `minScore` param
- [ ] Match reasons are human-readable and accurate
- [ ] Edge case: budget string parsing handles all formats
- [ ] Edge case: empty amenities array handled
- [ ] Edge case: no approved listings → returns empty array

### Integration
- [ ] JWT authentication works for recommendations endpoint
- [ ] CORS headers present on response
- [ ] Response matches documented JSON format
- [ ] Performance: response time < 500ms with 100+ listings

---

## Estimated Effort

| Task | Time |
|------|------|
| Delete UserPreferences table | 5 min |
| Lambda function + scoring logic | 3-4 hours |
| API Gateway route setup | 30 min |
| RecommendationBadge component | 1-2 hours |
| RoomCard + MessCard updates | 1 hour |
| RoomsPage integration | 2 hours |
| MessPage integration | 2 hours |
| Testing + bug fixes | 2-3 hours |
| **Total** | **~12-14 hours (1.5-2 days)** |

---

## After Completion: Project is 100% Complete

Once this feature is implemented and tested, the project will be fully complete with:

### Frontend (73+ components)
- Authentication (login, signup, forgot password)
- Room listing & management (CRUD, search, filter, detail)
- Mess listing & management (CRUD, search, filter, detail)
- Booking system (student/owner/admin views)
- Profile completion (multi-step wizard)
- Admin dashboard (stats, charts, user management)
- Settings page
- About, Help, Contact pages
- **Personalized recommendations** (new)

### Backend (30+ Lambda functions)
- All CRUD operations for rooms, mess, bookings
- Profile management
- Admin operations
- File upload (S3 presigned URLs)
- Cognito triggers (user provisioning)
- **Recommendation scoring engine** (new)

### Infrastructure
- 6 DynamoDB tables (Users, Rooms, Mess, Bookings, UserProfiles, ~~UserPreferences~~)
- API Gateway with 25+ routes
- S3 for image storage
- Cognito for authentication
- CloudWatch for monitoring

---

## Answers Log

*Record decisions here as questions are answered during implementation.*

| Question | Answer | Date |
|----------|--------|------|
| Q1: Budget field format | **Number** (not string range). Profile form uses slider → stores as single Number. Room budget: 1500-50000. Mess budget: 1500-6000. Scoring: direct numeric comparison against `room.rent` and `mess.pricing.monthlyTwoTime.fullTiffin`. | 2026-04-04 |
| Q2: Mess pricing comparison | **Option A** — compare against `monthlyTwoTime.fullTiffin`. Fallback to `monthlyOneTime.fullTiffin` if missing. | 2026-04-04 |
| Q3: Minimum score threshold | **30** — better to show some recommendations than none, especially early on with limited listings. | 2026-04-04 |
| Q4: Number of recommendations | **8** with horizontal scroll — gives enough variety while keeping the section compact. | 2026-04-04 |
