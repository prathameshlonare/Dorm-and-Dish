# Manual Testing Plan — Dorm & Dish

## Project: Student Accommodation and Mess Service Finder
**Version:** MVP Final Build  
**Testing Type:** Manual Functional Testing  
**Team Size:** 5 Members  
**Testing Cycle:** Iterative (Test → Log Bugs → Fix → Re-test → Repeat until 100% pass)

---

## How This Testing Works

1. **Each member tests their assigned section independently and simultaneously**
2. **Use a fresh browser (or incognito) for each test session**
3. **Test with REAL user accounts** (create test accounts for each role: student, owner, admin)
4. **Log every failure** in the "Bug Log" section at the bottom of this document
5. **After all members finish**, meet and discuss all logged bugs
6. **Fix bugs**, then **re-test only the failed items**
7. **Repeat** until all tests pass

---

## Test Accounts Needed (Create Before Testing)

| Role | Email | Password | Notes |
|------|-------|----------|-------|
| Student | teststudent@dormanddish.com | Test@1234 | Complete profile before testing |
| Owner | testowner@dormanddish.com | Test@1234 | Complete profile before testing |
| Admin | testadmin@dormanddish.com | Test@1234 | Use existing admin account |

---

# MEMBER 1: Authentication & Profile Management

**Tester:** Prathamesh Lonare  
**Scope:** Login, Signup, Forgot Password, Profile Completion, Profile View, Settings

---

## Test Group 1.1: Signup Flow

| # | Test Case | Steps | Expected Result | Pass/Fail | Notes |
|---|-----------|-------|-----------------|-----------|-------|
| 1.1.1 | Student Signup — Valid Data | 1. Go to /signup<br>2. Select role "Student"<br>3. Fill all fields with valid data<br>4. Click "Sign Up" | Account created, confirmation email sent, redirect to email verification step | | |
| 1.1.2 | Owner Signup — Valid Data | 1. Go to /signup<br>2. Select role "Owner"<br>3. Fill all fields with valid data<br>4. Click "Sign Up" | Account created, confirmation email sent, redirect to email verification step | | |
| 1.1.3 | Signup — Duplicate Email | 1. Go to /signup<br>2. Use an existing email<br>3. Fill other fields<br>4. Click "Sign Up" | Error message shown: "Email already exists" or similar | | |
| 1.1.4 | Signup — Weak Password | 1. Go to /signup<br>2. Use password "123" (too short)<br>3. Fill other fields<br>4. Click "Sign Up" | Error: password must be 8+ chars with uppercase, lowercase, number | | |
| 1.1.5 | Signup — Password Mismatch | 1. Go to /signup<br>2. Enter different passwords in confirm field<br>3. Click "Sign Up" | Error: passwords do not match | | |
| 1.1.6 | Signup — Empty Required Fields | 1. Go to /signup<br>2. Leave required fields blank<br>3. Click "Sign Up" | Validation errors shown for each empty required field | | |
| 1.1.7 | Email Confirmation | 1. After signup, check email<br>2. Click confirmation link or enter code<br>3. Verify account | Account confirmed, can now login | | |
| 1.1.8 | Resend Confirmation Code | 1. After signup, click "Resend Code"<br>2. Check email for new code | New confirmation code received | | |

---

## Test Group 1.2: Login Flow

| # | Test Case | Steps | Expected Result | Pass/Fail | Notes |
|---|-----------|-------|-----------------|-----------|-------|
| 1.2.1 | Student Login — Valid Credentials | 1. Go to /login<br>2. Enter student email & password<br>3. Click "Login" | Redirected to homepage, user menu shows student name | | |
| 1.2.2 | Owner Login — Valid Credentials | 1. Go to /login<br>2. Enter owner email & password<br>3. Click "Login" | Redirected to homepage, user menu shows owner name | | |
| 1.2.3 | Admin Login — Valid Credentials | 1. Go to /login<br>2. Enter admin email & password<br>3. Click "Login" | Redirected to admin dashboard or homepage with admin access | | |
| 1.2.4 | Login — Wrong Password | 1. Go to /login<br>2. Enter valid email, wrong password<br>3. Click "Login" | Error: "Incorrect username or password" | | |
| 1.2.5 | Login — Non-existent Email | 1. Go to /login<br>2. Enter email that doesn't exist<br>3. Click "Login" | Error: "Incorrect username or password" (same message for security) | | |
| 1.2.6 | Login — Empty Fields | 1. Go to /login<br>2. Leave fields blank<br>3. Click "Login" | Validation errors shown | | |
| 1.2.7 | Login — Unconfirmed Account | 1. Login with account that hasn't confirmed email | Error: account not confirmed, prompt to resend confirmation | | |
| 1.2.8 | Logout | 1. Login as any user<br>2. Click user avatar → "Log Out" | Redirected to login page, session cleared | | |

---

## Test Group 1.3: Forgot Password

| # | Test Case | Steps | Expected Result | Pass/Fail | Notes |
|---|-----------|-------|-----------------|-----------|-------|
| 1.3.1 | Forgot Password — Valid Email | 1. Go to /forgot-password<br>2. Enter valid email<br>3. Click "Send Code" | Confirmation code sent to email | | |
| 1.3.2 | Forgot Password — Invalid Email | 1. Go to /forgot-password<br>2. Enter non-existent email<br>3. Click "Send Code" | Either error or generic "If account exists, code sent" message | | |
| 1.3.3 | Reset Password — Valid Code | 1. Enter code from email<br>2. Enter new password (valid)<br>3. Confirm new password<br>4. Click "Reset" | Password reset successful, can login with new password | | |
| 1.3.4 | Reset Password — Wrong Code | 1. Enter wrong confirmation code<br>2. Enter new password<br>3. Click "Reset" | Error: invalid code | | |
| 1.3.5 | Reset Password — Weak New Password | 1. Enter valid code<br>2. Enter weak password<br>3. Click "Reset" | Error: password too weak | | |
| 1.3.6 | Reset Password — Mismatch | 1. Enter valid code<br>2. Enter different passwords in confirm<br>3. Click "Reset" | Error: passwords do not match | | |

---

## Test Group 1.4: Profile Completion (Student)

| # | Test Case | Steps | Expected Result | Pass/Fail | Notes |
|---|-----------|-------|-----------------|-----------|-------|
| 1.4.1 | Profile Completion — Step 1 (Personal) | 1. Login as student with incomplete profile<br>2. Fill personal details (phone, address, college, college address, gender)<br>3. Click "Next" | Moves to Step 2 (Room Preferences) | | |
| 1.4.2 | Profile Completion — Step 1 Validation | 1. Leave required fields empty in Step 1<br>2. Click "Next" | Error toast: "Please fill all required fields" | | |
| 1.4.3 | Profile Completion — Step 2 (Room) | 1. Select room type (private/shared-2/shared-3+)<br>2. Enter budget range (e.g., "5000-8000")<br>3. Select amenities (WiFi, AC, etc.)<br>4. Click "Next" | Moves to Step 3 (Mess Preferences) | | |
| 1.4.4 | Profile Completion — Step 2 Validation | 1. Leave room type or budget empty<br>2. Click "Next" | Error toast: "Please select room type and budget" | | |
| 1.4.5 | Profile Completion — Step 3 (Mess) | 1. Set mess budget using slider/buttons<br>2. Select food preference (vegetarian/non-veg/both)<br>3. Select service type (tiffin/dine-in/any)<br>4. Click "Next" | Moves to Step 4 (Review) | | |
| 1.4.6 | Profile Completion — Step 3 Validation | 1. Leave food preference or service type unselected<br>2. Click "Next" | Error toast: "Please select food preference and service type" | | |
| 1.4.7 | Profile Completion — Step 4 (Review) | 1. Review all entered data<br>2. Verify all fields display correctly<br>3. Click "Submit Profile" | Profile saved, redirected to /profile/view, toast: "Profile completed successfully!" | | |
| 1.4.8 | Profile Completion — Save as Draft | 1. Fill partial data in any step<br>2. Click "Save as Draft" | Data saved, toast: "Profile saved as draft!" | | |
| 1.4.9 | Profile Completion — Back Button | 1. Go to Step 3<br>2. Click "Back"<br>3. Verify previous step data is preserved | Returns to Step 2 with data intact | | |
| 1.4.10 | Profile Completion — Progress Indicator | 1. Navigate through steps<br>2. Verify progress bar and step indicators update correctly | Progress reflects current step accurately | | |

---

## Test Group 1.5: Profile View & Settings

| # | Test Case | Steps | Expected Result | Pass/Fail | Notes |
|---|-----------|-------|-----------------|-----------|-------|
| 1.5.1 | Profile View — Student | 1. Login as student with completed profile<br>2. Go to /profile/view<br>3. Verify all data displays correctly | All personal, room, and mess preferences shown accurately | | |
| 1.5.2 | Profile View — Owner | 1. Login as owner with completed profile<br>2. Go to /profile/view<br>3. Verify all data displays correctly | All personal and business details shown accurately | | |
| 1.5.3 | Profile View — Document Viewer | 1. On profile view, click on uploaded document<br>2. Verify document opens in modal | Document displays in viewer modal | | |
| 1.5.4 | Settings — Personal Info Edit | 1. Go to /settings<br>2. Modify personal info fields<br>3. Click "Save Changes" | Toast: "Settings saved successfully!" | | |
| 1.5.5 | Settings — Service Preferences | 1. Go to /settings<br>2. Change dietary preference and room type<br>3. Click "Save Changes" | Preferences saved successfully | | |
| 1.5.6 | Settings — Notification Toggles | 1. Go to /settings<br>2. Toggle notification switches<br>3. Observe behavior | Toggles switch on/off (note: backend save may not be implemented) | | |
| 1.5.7 | Settings — Password Change | 1. Go to /settings<br>2. Enter new password and confirm<br>3. Click "Update Password" | **KNOWN BUG:** Redirects to /change-password (404). Should use Cognito API directly. | | |
| 1.5.8 | Settings — Password Mismatch | 1. Enter different passwords<br>2. Click "Update Password" | Error: "Passwords do not match" | | |
| 1.5.9 | Profile Completion Gate | 1. Login with incomplete profile<br>2. Try to access /rooms or /mess | Blurred background + modal prompting to complete profile | | |
| 1.5.10 | Profile Completion Gate — Bypass | 1. After gate appears, click "Complete Profile"<br>2. Complete profile<br>3. Return to protected page | Access granted, content unblurred | | |

---

# MEMBER 2: Student Features — Rooms & Mess

**Tester:** Swapnil Kumbhare  
**Scope:** Room browsing, Mess browsing, Room detail, Mess detail, Student bookings, Search & filters, Near Me, Recommendations

---

## Test Group 2.1: Rooms Page — Browsing & Search

| # | Test Case | Steps | Expected Result | Pass/Fail | Notes |
|---|-----------|-------|-----------------|-----------|-------|
| 2.1.1 | Rooms Page — Load | 1. Go to /rooms<br>2. Wait for page to load | Rooms displayed in grid, no errors | | |
| 2.1.2 | Rooms Page — Empty State | 1. Set filters that match no rooms<br>2. Observe result | "No rooms found" message with reset button | | |
| 2.1.3 | Rooms Page — Search by Title | 1. Type a room title in search bar<br>2. Wait for debounce (500ms) | Results filtered by matching title | | |
| 2.1.4 | Rooms Page — Search by Location | 1. Type a location/area in search bar<br>2. Wait for debounce | Results filtered by matching address | | |
| 2.1.5 | Rooms Page — Max Price Filter | 1. Set max price to 5000 using slider<br>2. Observe results | Only rooms with rent ≤ 5000 shown | | |
| 2.1.6 | Rooms Page — Max Price Input | 1. Type "3000" in price input field<br>2. Observe results | Only rooms with rent ≤ 3000 shown | | |
| 2.1.7 | Rooms Page — Room Type Filter | 1. Select "Single" from room type dropdown<br>2. Observe results | Only single rooms shown | | |
| 2.1.8 | Rooms Page — Gender Filter | 1. Select "boys" or "girls" from gender filter<br>2. Observe results | Only matching gender rooms shown | | |
| 2.1.9 | Rooms Page — Multiple Filters Combined | 1. Set max price + room type + gender<br>2. Observe results | Results match ALL filter criteria | | |
| 2.1.10 | Rooms Page — Reset Filters | 1. Apply multiple filters<br>2. Click "Reset Filters" button | All filters cleared, all rooms shown | | |
| 2.1.11 | Rooms Page — Pagination | 1. Scroll to bottom of room list<br>2. Click page 2<br>3. Verify page scrolls to top | Next page of rooms loads, page scrolls to top | | |
| 2.1.12 | Rooms Page — Loading Skeleton | 1. Clear cache, reload /rooms<br>2. Observe loading state | Skeleton cards shown while loading | | |

---

## Test Group 2.2: Rooms Page — Near Me & Google Places

| # | Test Case | Steps | Expected Result | Pass/Fail | Notes |
|---|-----------|-------|-----------------|-----------|-------|
| 2.2.1 | Near Me — Browser Geolocation | 1. Click "Near Me" button<br>2. Allow location permission<br>3. Observe results | Rooms sorted by distance, distance badges shown on cards | | |
| 2.2.2 | Near Me — Distance Slider | 1. Activate Near Me<br>2. Adjust distance slider to 3km<br>3. Observe results | Only rooms within 3km shown | | |
| 2.2.3 | Near Me — Clear | 1. Activate Near Me<br>2. Click "Clear"<br>3. Observe results | Near Me deactivated, all rooms shown again | | |
| 2.2.4 | Near Me — Location Denied | 1. Click "Near Me"<br>2. Deny location permission<br>3. Observe behavior | Alert shown: "Could not get your location" | | |
| 2.2.5 | Google Places Autocomplete | 1. Type a place name in search bar<br>2. Select from autocomplete dropdown<br>3. Observe results | Search centered on selected place, Near Me activated | | |
| 2.2.6 | Google Places — Clear Search | 1. Select a place from autocomplete<br>2. Click X button to clear | Place selection cleared, search reset | | |
| 2.2.7 | Mobile Filter Sheet | 1. Open /rooms on mobile (or resize browser)<br>2. Click "Filters" button<br>3. Sheet opens from bottom | Filter sheet opens with all filter options | | |
| 2.2.8 | Mobile Filter — Apply | 1. Open mobile filter sheet<br>2. Set filters<br>3. Close sheet | Filters applied to room list | | |
| 2.2.9 | Mobile — Near Me Button | 1. On mobile, click "Near Me" button<br>2. Allow location | Same behavior as desktop Near Me | | |
| 2.2.10 | Mobile — Filter Button (KNOWN BUG) | 1. On mobile, click the FaBars icon button next to Filters<br>2. Observe | **KNOWN BUG:** Button does nothing (no onClick handler) | | |

---

## Test Group 2.3: Room Detail Page

| # | Test Case | Steps | Expected Result | Pass/Fail | Notes |
|---|-----------|-------|-----------------|-----------|-------|
| 2.3.1 | Room Detail — Load | 1. Click on any room card from /rooms<br>2. Wait for page load | Room details, images, map, booking section all load | | |
| 2.3.2 | Room Detail — Image Carousel | 1. On detail page, use carousel arrows<br>2. Navigate through images | Images cycle correctly, cover photo + other photos shown | | |
| 2.3.3 | Room Detail — Google Map | 1. Scroll to map section<br>2. Verify map renders with marker | Map shows room location with marker | | |
| 2.3.4 | Room Detail — Facilities Display | 1. Check facilities section<br>2. Verify all facilities listed | All room facilities shown as badges | | |
| 2.3.5 | Room Detail — Room Specifications | 1. Click "Room Details" tab<br>2. Verify room type, gender, bathroom, electricity | All specifications displayed correctly | | |
| 2.3.6 | Room Detail — Back Button | 1. Click "← Back" button<br>2. Observe navigation | Returns to previous page (/rooms) | | |
| 2.3.7 | Room Detail — Booking — Not Logged In | 1. Logout<br>2. Go to room detail<br>3. Click "Request Booking" | Toast: "Please login to book this room", redirect to /login | | |
| 2.3.8 | Room Detail — Booking — Incomplete Profile | 1. Login with incomplete profile<br>2. Go to room detail<br>3. Click "Request Booking" | Toast: "Please complete your profile", redirect to /profile/edit | | |
| 2.3.9 | Room Detail — Booking — Valid | 1. Login with completed profile<br>2. Go to available room detail<br>3. Click "Request Booking"<br>4. Select start date<br>5. Add optional message<br>6. Click "Send Request" | Toast: "Booking request sent! Owner will respond within 24 hours." | | |
| 2.3.10 | Room Detail — Booking — Past Date | 1. Try to select a past date<br>2. Click "Send Request" | Error: "Start date cannot be in the past" | | |
| 2.3.11 | Room Detail — Booking — No Date | 1. Open booking dialog without selecting date<br>2. Click "Send Request" | Error: "Please select a start date" | | |
| 2.3.12 | Room Detail — Unavailable Room | 1. Go to unavailable room detail<br>2. Observe booking section | Shows "Room Unavailable" message, no booking button | | |
| 2.3.13 | Room Detail — Owner Contact (KNOWN BUG) | 1. View room detail without booking<br>2. Check Owner Information section | **KNOWN BUG:** Owner contact info is PUBLIC. Should only show after confirmed booking. | | |
| 2.3.14 | Room Detail — Write Review Button | 1. Scroll to Reviews tab<br>2. Click "Write a Review" | **KNOWN BUG:** Button does nothing. Should show "Coming Soon" or be removed. | | |
| 2.3.15 | Room Detail — Availability Badge | 1. Check availability status on detail page<br>2. Compare with card view | **KNOWN BUG:** Availability check uses `=== false` on detail but `!== false && !== 'false'` on card. Inconsistent. | | |

---

## Test Group 2.4: Mess Page — Browsing & Search

| # | Test Case | Steps | Expected Result | Pass/Fail | Notes |
|---|-----------|-------|-----------------|-----------|-------|
| 2.4.1 | Mess Page — Load | 1. Go to /mess<br>2. Wait for page load | Mess services displayed in grid | | |
| 2.4.2 | Mess Page — Search | 1. Type mess name in search bar<br>2. Wait for debounce | Results filtered by matching name | | |
| 2.4.3 | Mess Page — Price Filter | 1. Set max price using slider<br>2. Observe results | Only mess within budget shown | | |
| 2.4.4 | Mess Page — Mess Type Filter | 1. Select "veg" or "both" filter<br>2. Observe results | Only matching mess type shown | | |
| 2.4.5 | Mess Page — Near Me | 1. Click "Near Me"<br>2. Allow location | Mess sorted by distance | | |
| 2.4.6 | Mess Page — Pagination | 1. Navigate to page 2<br>2. Verify scroll to top | Next page loads, scrolls to top | | |
| 2.4.7 | Mess Page — Loading Skeleton | 1. Reload page<br>2. Observe loading state | Skeleton cards shown | | |
| 2.4.8 | Mess Page — Empty State | 1. Set filters matching no results | "No mess found" message shown | | |

---

## Test Group 2.5: Mess Detail Page

| # | Test Case | Steps | Expected Result | Pass/Fail | Notes |
|---|-----------|-------|-----------------|-----------|-------|
| 2.5.1 | Mess Detail — Load | 1. Click on any mess card<br>2. Wait for page load | Mess details, menu, pricing, map all load | | |
| 2.5.2 | Mess Detail — Image Carousel | 1. Navigate through carousel images | Images cycle correctly | | |
| 2.5.3 | Mess Detail — Menu Items | 1. Check menu section<br>2. Verify veg/non-veg items listed | Menu items displayed as badges | | |
| 2.5.4 | Mess Detail — Pricing Options | 1. Check pricing section<br>2. Verify all 4 options shown (2-time full/half, 1-time full/half) | All pricing options displayed with prices | | |
| 2.5.5 | Mess Detail — Pricing Selection | 1. Click on a pricing option<br>2. Verify selection highlight | Selected option highlighted in green | | |
| 2.5.6 | Mess Detail — Subscribe — Not Logged In | 1. Logout<br>2. Click "Subscribe Now" | Toast: "Please login to book this mess", redirect to /login | | |
| 2.5.7 | Mess Detail — Subscribe — Incomplete Profile | 1. Login with incomplete profile<br>2. Click "Subscribe Now" | Toast: "Please complete your profile", redirect to /profile/edit | | |
| 2.5.8 | Mess Detail — Subscribe — No Option Selected | 1. Login with completed profile<br>2. Don't select pricing option<br>3. Click "Subscribe Now" | Toast: "Please select a pricing option first" | | |
| 2.5.9 | Mess Detail — Subscribe — No Date | 1. Select pricing option but no date<br>2. Click "Subscribe Now" | Button disabled or error shown | | |
| 2.5.10 | Mess Detail — Subscribe — Valid | 1. Select pricing option<br>2. Select start date<br>3. Click "Subscribe Now"<br>4. Confirm in modal | Toast: "Booking confirmed! Your subscription starts on [date]" | | |
| 2.5.11 | Mess Detail — Subscribe — Past Date | 1. Select past date<br>2. Click "Subscribe Now" | Error: "Start date cannot be in the past" | | |
| 2.5.12 | Mess Detail — Google Map | 1. Scroll to map section | Map renders with mess location marker | | |
| 2.5.13 | Mess Detail — Owner Contact (KNOWN BUG) | 1. View mess detail without booking<br>2. Check Owner Information | **KNOWN BUG:** Owner contact info is PUBLIC. Should only show after confirmed booking. | | |
| 2.5.14 | Mess Detail — Write Review (KNOWN BUG) | 1. Scroll to Reviews tab<br>2. Click "Write a Review" | **KNOWN BUG:** Button does nothing. | | |
| 2.5.15 | Mess Detail — Back Button | 1. Click "← Back" | Returns to /mess | | |

---

## Test Group 2.6: Student Bookings

| # | Test Case | Steps | Expected Result | Pass/Fail | Notes |
|---|-----------|-------|-----------------|-----------|-------|
| 2.6.1 | Student Bookings — Load | 1. Login as student<br>2. Go to /student/bookings | Bookings table loads with all bookings | | |
| 2.6.2 | Student Bookings — Empty State | 1. Login as student with no bookings<br>2. Go to /student/bookings | "No Bookings Found" with "Browse Listings" button | | |
| 2.6.3 | Student Bookings — Status Filters | 1. Click "Pending" filter<br>2. Verify only pending bookings shown | Only pending bookings displayed, count badge shown | | |
| 2.6.4 | Student Bookings — Search | 1. Type item name in search bar<br>2. Observe filtering | Bookings filtered by matching item name | | |
| 2.6.5 | Student Bookings — Cancel Pending | 1. Find a pending booking<br>2. Click "Cancel"<br>3. Add reason (optional)<br>4. Confirm | Booking status changes to "Cancelled", toast shown | | |
| 2.6.6 | Student Bookings — Cancel — Keep | 1. Click "Cancel" on a booking<br>2. Click "Keep Booking" | Dialog closes, booking unchanged | | |
| 2.6.7 | Student Bookings — Pay Now (Approved) | 1. Find an "Approved" booking<br>2. Click "Pay Now"<br>3. Fill payment form (demo)<br>4. Submit | Payment processed (demo), booking status → "Confirmed" | | |
| 2.6.8 | Student Bookings — Countdown Timer | 1. Find an approved booking with expiry<br>2. Observe countdown timer | Timer shows remaining hours/minutes, updates every second | | |
| 2.6.9 | Student Bookings — Confirmed Status | 1. Check confirmed booking row | Shows "Paid" badge, no cancel or pay button | | |
| 2.6.10 | Student Bookings — Rejected Status | 1. Check rejected booking row | Shows "Rejected" badge, no actions available | | |
| 2.6.11 | Student Bookings — Expired Status | 1. Check expired booking row | Shows "Expired" badge, no actions available | | |
| 2.6.12 | Student Bookings — Item Link | 1. Click on item name link in booking row | Navigates to correct /rooms/:id or /mess/:id page | | |
| 2.6.13 | Student Bookings — Pagination | 1. Navigate through pages | Bookings paginated correctly | | |
| 2.6.14 | Student Bookings — Note Display | 1. Check booking with a note/message | Note shown truncated with "..." if too long | | |

---

## Test Group 2.7: Recommendations (After Implementation)

| # | Test Case | Steps | Expected Result | Pass/Fail | Notes |
|---|-----------|-------|-----------------|-----------|-------|
| 2.7.1 | Recommendations — Student with Profile | 1. Login as student with completed profile<br>2. Go to /rooms<br>3. Check for "Recommended For You" section | Section visible with room cards showing match score badges | | |
| 2.7.2 | Recommendations — Mess Page | 1. Login as student with completed profile<br>2. Go to /mess<br>3. Check for "Recommended For You" section | Section visible with mess cards showing match score badges | | |
| 2.7.3 | Recommendations — No Profile | 1. Login as student WITHOUT completed profile<br>2. Go to /rooms | No recommendation section shown | | |
| 2.7.4 | Recommendations — Owner/Admin | 1. Login as owner or admin<br>2. Go to /rooms | No recommendation section shown | | |
| 2.7.5 | Recommendations — Not Logged In | 1. Browse /rooms as guest | No recommendation section shown | | |
| 2.7.6 | Recommendations — Score Badge Color | 1. Check recommendation cards<br>2. Verify badge colors | ≥70 = green, 50-69 = amber, <50 = gray | | |
| 2.7.7 | Recommendations — Match Reasons Tooltip | 1. Hover over recommendation badge | Tooltip shows top 2-3 match reasons | | |
| 2.7.8 | Recommendations — Excluded from Main List | 1. Check main listing below recommendations<br>2. Verify no duplicates | Recommended items NOT shown in main listing | | |
| 2.7.9 | Recommendations — Horizontal Scroll | 1. On recommendation section, scroll horizontally | Cards scroll smoothly, snap to each card | | |
| 2.7.10 | Recommendations — Loading State | 1. Clear cache, reload /rooms<br>2. Observe recommendation section | Loading skeleton shown while fetching | | |
| 2.7.11 | Recommendations — No Matches | 1. Set profile preferences that match no listings<br>2. Check recommendation section | Shows "No strong matches found" or section hidden | | |

---

# MEMBER 3: Owner Features — Listings & Bookings

**Tester:** Sayukta Giradkar  
**Scope:** Create room, Create mess, Edit room, Edit mess, Owner rooms page, Owner mess page, Owner bookings, My listings page

---

## Test Group 3.1: Create Room Listing

| # | Test Case | Steps | Expected Result | Pass/Fail | Notes |
|---|-----------|-------|-----------------|-----------|-------|
| 3.1.1 | Create Room — Access | 1. Login as owner<br>2. Navigate to /dashboard/create-room | Create room form loads | | |
| 3.1.2 | Create Room — Step 1 (Basic Info) | 1. Fill title, description, rent<br>2. Click "Next" | Moves to Step 2 | | |
| 3.1.3 | Create Room — Step 1 Validation | 1. Leave title or rent empty<br>2. Click "Next" | Error: required fields must be filled | | |
| 3.1.4 | Create Room — Step 2 (Location) | 1. Use Google Places to select location<br>2. Verify address and map marker<br>3. Click "Next" | Location saved, moves to Step 3 | | |
| 3.1.5 | Create Room — Step 2 — No Location | 1. Don't select a location<br>2. Click "Next" | Error: location is required | | |
| 3.1.6 | Create Room — Step 3 (Details) | 1. Select room type, gender, bathroom<br>2. Toggle facilities<br>3. Click "Next" | Moves to Step 4 (Photos) | | |
| 3.1.7 | Create Room — Step 4 (Photos) | 1. Upload cover photo<br>2. Upload additional photos (up to 6)<br>3. Preview photos<br>4. Remove a photo | Photos uploaded and previewed correctly | | |
| 3.1.8 | Create Room — Step 4 — No Cover Photo | 1. Don't upload cover photo<br>2. Try to submit | Error: cover photo is required | | |
| 3.1.9 | Create Room — Confirmation Modal | 1. Fill all steps<br>2. Click "Submit"<br>3. Review data in confirmation modal<br>4. Click "Confirm" | Room created, toast: "Room created successfully!", redirected to owner rooms page | | |
| 3.1.10 | Create Room — Cancel | 1. Start creating room<br>2. Click "Cancel" in confirmation modal | Returns to form, data preserved | | |
| 3.1.11 | Create Room — Back Navigation | 1. Go to Step 3<br>2. Click "Back"<br>3. Verify data preserved | Returns to Step 2 with data intact | | |
| 3.1.12 | Create Room — Electricity Toggle | 1. Toggle "Electricity Bill Included"<br>2. Submit | Toggle state saved correctly | | |

---

## Test Group 3.2: Create Mess Listing

| # | Test Case | Steps | Expected Result | Pass/Fail | Notes |
|---|-----------|-------|-----------------|-----------|-------|
| 3.2.1 | Create Mess — Access | 1. Login as owner<br>2. Navigate to /dashboard/create-mess | Create mess form loads | | |
| 3.2.2 | Create Mess — Step 1 (Basic Info) | 1. Fill name, description, mess type<br>2. Click "Next" | Moves to Step 2 | | |
| 3.2.3 | Create Mess — Step 1 Validation | 1. Leave required fields empty<br>2. Click "Next" | Error: required fields must be filled | | |
| 3.2.4 | Create Mess — Step 2 (Location) | 1. Use Google Places to select location<br>2. Verify address and map<br>3. Click "Next" | Location saved, moves to Step 3 | | |
| 3.2.5 | Create Mess — Step 3 (Menu) | 1. Add veg items<br>2. Add non-veg items (if applicable)<br>3. Select non-veg days<br>4. Click "Next" | Menu saved, moves to Step 4 | | |
| 3.2.6 | Create Mess — Step 4 (Pricing) | 1. Set monthlyTwoTime fullTiffin price<br>2. Set monthlyTwoTime halfTiffin price<br>3. Set monthlyOneTime prices<br>4. Click "Next" | Pricing saved, moves to Step 5 | | |
| 3.2.7 | Create Mess — Step 5 (Photos) | 1. Upload cover photo<br>2. Upload additional photos<br>3. Preview and remove photos | Photos handled correctly | | |
| 3.2.8 | Create Mess — Confirmation & Submit | 1. Review all data in confirmation modal<br>2. Click "Confirm" | Mess created, toast shown, redirected to owner mess page | | |
| 3.2.9 | Create Mess — Day Selector | 1. Select specific days for non-veg<br>2. Verify days saved | Selected days displayed correctly | | |
| 3.2.10 | Create Mess — Custom Menu Item | 1. Add a custom menu item<br>2. Verify it appears in the list | Custom item added to menu | | |

---

## Test Group 3.3: Edit Room Listing

| # | Test Case | Steps | Expected Result | Pass/Fail | Notes |
|---|-----------|-------|-----------------|-----------|-------|
| 3.3.1 | Edit Room — From Owner Rooms Page | 1. Go to /owner/rooms<br>2. Click "Edit" on a room | Navigates to /dashboard/create-room?edit=roomId with data pre-filled | | |
| 3.3.2 | Edit Room — Data Pre-filled | 1. On edit form, verify all fields<br>2. Check title, description, rent, location, facilities, photos | All existing data loaded correctly | | |
| 3.3.3 | Edit Room — Modify & Save | 1. Change title and rent<br>2. Navigate through steps<br>3. Submit | Room updated, toast: "Room updated successfully!" | | |
| 3.3.4 | Edit Room — Photos — Keep Existing | 1. On edit form, don't change photos<br>2. Submit | Existing photos preserved | | |
| 3.3.5 | Edit Room — Photos — Add New | 1. On edit form, add new photos<br>2. Submit | New photos added alongside existing ones | | |
| 3.3.6 | Edit Room — Photos — Remove | 1. On edit form, remove an existing photo<br>2. Submit | Photo removed from listing | | |
| 3.3.7 | Edit Room — Cancel | 1. Start editing<br>2. Click "Back" or navigate away | Changes discarded, original data preserved | | |

---

## Test Group 3.4: Edit Mess Listing

| # | Test Case | Steps | Expected Result | Pass/Fail | Notes |
|---|-----------|-------|-----------------|-----------|-------|
| 3.4.1 | Edit Mess — From Owner Mess Page | 1. Go to /owner/mess<br>2. Click "Edit" on a mess | Navigates to /dashboard/create-mess?edit=messId with data pre-filled | | |
| 3.4.2 | Edit Mess — Data Pre-filled | 1. Verify all fields on edit form | All existing mess data loaded correctly | | |
| 3.4.3 | Edit Mess — Modify & Save | 1. Change name and pricing<br>2. Submit | Mess updated successfully | | |
| 3.4.4 | Edit Mess — Menu Edit | 1. Add/remove menu items<br>2. Change non-veg days<br>3. Submit | Menu updated correctly | | |

---

## Test Group 3.5: Owner Rooms Page

| # | Test Case | Steps | Expected Result | Pass/Fail | Notes |
|---|-----------|-------|-----------------|-----------|-------|
| 3.5.1 | Owner Rooms — Load | 1. Login as owner<br>2. Go to /owner/rooms | Rooms list loads with stats cards | | |
| 3.5.2 | Owner Rooms — Stats Cards | 1. Verify stats cards show correct counts | Total rooms, available rooms, occupied rooms counts accurate | | |
| 3.5.3 | Owner Rooms — Search | 1. Type room title in search bar<br>2. Observe filtering | Rooms filtered by matching title or address | | |
| 3.5.4 | Owner Rooms — Status Filter | 1. Select "Available" from status dropdown<br>2. Observe results | Only available rooms shown | | |
| 3.5.5 | Owner Rooms — Sort by Newest | 1. Select "Sort by: Newest"<br>2. Verify order | Rooms ordered by creation date (newest first) | | |
| 3.5.6 | Owner Rooms — Sort by Price | 1. Select "Price: High to Low"<br>2. Verify order | Rooms ordered by rent descending | | |
| 3.5.7 | Owner Rooms — View Details | 1. Click "View Details" on a room<br>2. Observe navigation | **KNOWN BUG:** Uses window.location.href to /room/:id (singular, should be /rooms/:id). Causes full page reload AND 404. | | |
| 3.5.8 | Owner Rooms — Edit | 1. Click "Edit" on a room<br>2. Observe navigation | **KNOWN BUG:** Uses window.location.href causing full page reload. Should use React Router navigate(). | | |
| 3.5.9 | Owner Rooms — Delete | 1. Click "Delete" on an available room<br>2. Confirm in dialog | Room deleted, toast shown, room removed from list | | |
| 3.5.10 | Owner Rooms — Delete — Cancel | 1. Click "Delete"<br>2. Click "Cancel" in dialog | Dialog closes, room not deleted | | |
| 3.5.11 | Owner Rooms — Delete Occupied | 1. Try to delete an occupied room | Delete button disabled or shows "Occupied" instead | | |
| 3.5.12 | Owner Rooms — Reactivate | 1. Find a maintenance room<br>2. Click "Reactivate" | Room status changes to available, toast shown | | |
| 3.5.13 | Owner Rooms — Add New Room | 1. Click "Add New Room" button<br>2. Observe navigation | Navigates to /dashboard/create-room | | |
| 3.5.14 | Owner Rooms — Pagination | 1. Navigate through pages | Rooms paginated correctly | | |
| 3.5.15 | Owner Rooms — Empty State | 1. As owner with no rooms<br>2. Go to /owner/rooms | "No Rooms Found" with "Add Your First Room" button | | |

---

## Test Group 3.6: Owner Mess Page

| # | Test Case | Steps | Expected Result | Pass/Fail | Notes |
|---|-----------|-------|-----------------|-----------|-------|
| 3.6.1 | Owner Mess — Load | 1. Login as owner<br>2. Go to /owner/mess | Mess list loads with stats cards | | |
| 3.6.2 | Owner Mess — Stats Cards | 1. Verify stats | Total mess, available mess, active subscribers counts accurate | | |
| 3.6.3 | Owner Mess — Search | 1. Type mess name in search bar | Mess filtered by matching name or address | | |
| 3.6.4 | Owner Mess — Status Filter | 1. Select "Active" or "Maintenance" | Mess filtered by status | | |
| 3.6.5 | Owner Mess — Sort | 1. Sort by price high/low<br>2. Verify order | Mess ordered correctly by price | | |
| 3.6.6 | Owner Mess — View Details | 1. Click "View Details"<br>2. Observe navigation | **KNOWN BUG:** Uses window.location.href causing full page reload | | |
| 3.6.7 | Owner Mess — Edit | 1. Click "Edit"<br>2. Observe navigation | **KNOWN BUG:** Uses window.location.href causing full page reload | | |
| 3.6.8 | Owner Mess — Delete | 1. Click "Delete" on available mess<br>2. Confirm | Mess deleted, toast shown | | |
| 3.6.9 | Owner Mess — Reactivate | 1. Find maintenance mess<br>2. Click "Reactivate" | Mess reactivated, status changes to available | | |
| 3.6.10 | Owner Mess — Subscriber Badge | 1. Check mess with confirmed bookings | Subscriber count badge shows correct number | | |
| 3.6.11 | Owner Mess — Empty State | 1. As owner with no mess<br>2. Go to /owner/mess | "No Mess Services Found" with "Add Your First Mess" button | | |

---

## Test Group 3.7: Owner Bookings

| # | Test Case | Steps | Expected Result | Pass/Fail | Notes |
|---|-----------|-------|-----------------|-----------|-------|
| 3.7.1 | Owner Bookings — Load | 1. Login as owner<br>2. Go to /dashboard/bookings | Bookings load as cards | | |
| 3.7.2 | Owner Bookings — Empty State | 1. As owner with no bookings<br>2. Go to /dashboard/bookings | "No Booking Requests Yet" with "Create Your First Listing" button | | |
| 3.7.3 | Owner Bookings — Status Filters | 1. Click "Pending" filter<br>2. Verify count badge | Only pending bookings shown with correct count | | |
| 3.7.4 | Owner Bookings — Search | 1. Type student name or item name<br>2. Observe filtering | Bookings filtered correctly | | |
| 3.7.5 | Owner Bookings — Approve | 1. Find pending booking<br>2. Click "Approve for Payment" | Booking status → "Approved - Awaiting Payment", toast shown | | |
| 3.7.6 | Owner Bookings — Reject | 1. Find pending booking<br>2. Click "Reject"<br>3. Add reason (optional)<br>4. Confirm | Booking status → "Rejected", toast shown | | |
| 3.7.7 | Owner Bookings — Reject — Cancel | 1. Click "Reject"<br>2. Click "Cancel" in dialog | Dialog closes, booking unchanged | | |
| 3.7.8 | Owner Bookings — Countdown Timer | 1. Find approved booking with expiry<br>2. Observe timer | Timer shows remaining time, updates every second | | |
| 3.7.9 | Owner Bookings — Card Layout | 1. Check booking card displays | Student name, college, phone, item name, start date, status, note all shown | | |
| 3.7.10 | Owner Bookings — Dropdown Menu | 1. Click three-dot menu on booking card<br>2. Check options | Approve, Reject, Contact Student options shown | | |
| 3.11 | Owner Bookings — Contact Student | 1. Click "Contact Student" in dropdown | **KNOWN BUG:** Does nothing. No handler implemented. | | |
| 3.7.12 | Owner Bookings — Pagination | 1. Navigate through pages | Bookings paginated correctly | | |
| 3.7.13 | Owner Bookings — Rejection Dialog (KNOWN BUG) | 1. Click "Reject" on a booking<br>2. Observe page | **KNOWN BUG:** Entire booking list disappears, only rejection dialog shown. Dialog should overlay, not replace content. | | |
| 3.7.14 | Owner Bookings — Optimistic Update | 1. Approve a booking<br>2. Check if UI updates immediately | UI updates optimistically, reverts if API fails | | |

---

## Test Group 3.8: My Listings Page

| # | Test Case | Steps | Expected Result | Pass/Fail | Notes |
|---|-----------|-------|-----------------|-----------|-------|
| 3.8.1 | My Listings — Load | 1. Login as owner<br>2. Go to /my-listings (or wherever route is) | All room and mess listings shown in cards | | |
| 3.8.2 | My Listings — Status Filters | 1. Click "Approved", "Pending", "Rejected" filters | Listings filtered by status correctly | | |
| 3.8.3 | My Listings — Search | 1. Type listing title in search bar | Listings filtered by matching title or description | | |
| 3.8.4 | My Listings — View | 1. Click listing title or "View" button<br>2. Observe navigation | **KNOWN BUG:** Navigates to /room/:id or /mess/:id (singular). Should be /rooms/:id. | | |
| 3.8.5 | My Listings — Edit | 1. Click "Edit" button<br>2. Observe navigation | **KNOWN BUG:** Navigates to /dashboard/edit-room/:id which doesn't exist. Should be /dashboard/create-room?edit=:id. | | |
| 3.8.6 | My Listings — Delete | 1. Click "Delete" button<br>2. Confirm in dialog | **FIXED:** Now calls actual delete API. Listing removed from database and list refreshes. | | |
| 3.8.7 | My Listings — Delete — Cancel | 1. Click "Delete"<br>2. Click "Cancel" | Dialog closes, listing not deleted | | |
| 3.8.8 | My Listings — Status Badge Colors | 1. Check status badges | Pending = amber, Approved = green, Rejected = red | | |
| 3.8.9 | My Listings — Empty State | 1. As owner with no listings | "No Listings Created Yet" with Create Room and Create Mess buttons | | |
| 3.8.10 | My Listings — Pagination | 1. Navigate through pages | Listings paginated correctly | | |

---

# MEMBER 4: Admin Features & Navigation

**Tester:** Sakshi Kaurase  
**Scope:** Admin dashboard, Admin listings approval, Admin user management, Admin bookings, Navigation (header, sidebar, dropdown), Layout, Protected routes, 404 page

---

## Test Group 4.1: Admin Dashboard

| # | Test Case | Steps | Expected Result | Pass/Fail | Notes |
|---|-----------|-------|-----------------|-----------|-------|
| 4.1.1 | Admin Dashboard — Access | 1. Login as admin<br>2. Go to /admin/dashboard | Dashboard loads with stats and charts | | |
| 4.1.2 | Admin Dashboard — Stats Cards | 1. Verify all stats cards display | Total users, rooms, mess, bookings counts shown | | |
| 4.1.3 | Admin Dashboard — Bar Chart (Signups) | 1. Check daily signups chart | Chart renders with signup data (or "No data" if empty) | | |
| 4.1.4 | Admin Dashboard — Bar Chart (Listings) | 1. Check rooms vs mess distribution chart | Chart renders with listing distribution data | | |
| 4.1.5 | Admin Dashboard — Growth Rate | 1. Check growth rate calculation | Growth percentage displayed | | |
| 4.1.6 | Admin Dashboard — Non-Admin Access | 1. Login as student<br>2. Try to access /admin/dashboard | Redirected to 404 or unauthorized page | | |

---

## Test Group 4.2: Admin — Approve Listings

| # | Test Case | Steps | Expected Result | Pass/Fail | Notes |
|---|-----------|-------|-----------------|-----------|-------|
| 4.2.1 | Approve Listings — Load | 1. Login as admin<br>2. Go to /admin/listings | Table of pending listings loads | | |
| 4.2.2 | Approve Listings — Empty State | 1. When no pending listings | "No pending listings" message shown | | |
| 4.2.3 | Approve Listings — Approve Room | 1. Find a pending room listing<br>2. Click "Approve" | Listing status → "approved", toast shown, listing removed from pending table | | |
| 4.2.4 | Approve Listings — Approve Mess | 1. Find a pending mess listing<br>2. Click "Approve" | Listing status → "approved", toast shown | | |
| 4.2.5 | Approve Listings — Reject Room | 1. Find a pending room listing<br>2. Click "Reject" | Listing status → "rejected", toast shown | | |
| 4.2.6 | Approve Listings — Pagination | 1. Navigate through pages | Listings paginated correctly | | |
| 4.2.7 | Approve Listings — Listing Details | 1. Check listing info in table | Title, owner, type, date, status all displayed | | |

---

## Test Group 4.3: Admin — User Management

| # | Test Case | Steps | Expected Result | Pass/Fail | Notes |
|---|-----------|-------|-----------------|-----------|-------|
| 4.3.1 | User Management — Load | 1. Login as admin<br>2. Go to /admin/users | Table of all users loads | | |
| 4.3.2 | User Management — User Info | 1. Check user rows | Name, email, role, status displayed for each user | | |
| 4.3.3 | User Management — Role Badges | 1. Verify role badges | Student = blue, Owner = green, Admin = purple (or similar) | | |
| 4.3.4 | User Management — Ban User | 1. Find a user<br>2. Click "Ban" or "Suspend"<br>3. Confirm | User status updated, toast shown | | |
| 4.3.5 | User Management — Activate User | 1. Find a banned user<br>2. Click "Activate"<br>3. Confirm | User status updated to active | | |
| 4.3.6 | User Management — Delete User | 1. Find a user<br>2. Click "Delete"<br>3. Confirm in dialog | User deleted, toast shown | | |
| 4.3.7 | User Management — Delete — Cancel | 1. Click "Delete"<br>2. Click "Cancel" | Dialog closes, user not deleted | | |
| 4.3.8 | User Management — Unban Info | 1. Check if unban info dialog exists | Info about unbanning process displayed | | |
| 4.3.9 | User Management — Search | 1. Type user name or email in search | Users filtered by matching name or email | | |
| 4.3.10 | User Management — Pagination | 1. Navigate through pages | Users paginated correctly | | |

---

## Test Group 4.4: Admin — Bookings Management

| # | Test Case | Steps | Expected Result | Pass/Fail | Notes |
|---|-----------|-------|-----------------|-----------|-------|
| 4.4.1 | Admin Bookings — Load | 1. Login as admin<br>2. Go to /admin/bookings | Table of all bookings loads | | |
| 4.4.2 | Admin Bookings — Booking Info | 1. Check booking rows | Student, item, type, status, date all displayed | | |
| 4.4.3 | Admin Bookings — Approve | 1. Find a booking<br>2. Click "Approve" | Booking status updated, toast shown | | |
| 4.4.4 | Admin Bookings — Reject | 1. Find a booking<br>2. Click "Reject" | Booking status updated, toast shown | | |
| 4.4.5 | Admin Bookings — Search | 1. Type in search bar | Bookings filtered by student name or item name | | |
| 4.4.6 | Admin Bookings — Pagination | 1. Navigate through pages | Bookings paginated correctly | | |

---

## Test Group 4.5: Navigation — Header

| # | Test Case | Steps | Expected Result | Pass/Fail | Notes |
|---|-----------|-------|-----------------|-----------|-------|
| 4.5.1 | Header — Logo/Title | 1. On any page, check header | "Dorm & Dish" or page-specific title shown | | |
| 4.5.2 | Header — Nav Links (Desktop) | 1. On desktop, check navigation links | Home, Rooms, Mess, About links visible and clickable | | |
| 4.5.3 | Header — Nav Links — Active State | 1. Go to /rooms<br>2. Check "Rooms" link styling | "Rooms" link highlighted as active | | |
| 4.5.4 | Header — Hamburger Menu (Mobile) | 1. On mobile, click hamburger icon | Sidebar sheet opens from left | | |
| 4.5.5 | Header — User Dropdown — Logged In | 1. Login<br>2. Click user avatar | Dropdown opens with profile, bookings, settings, help, logout | | |
| 4.5.6 | Header — User Dropdown — Profile Link | 1. Click "My Profile" in dropdown | Navigates to /profile/view | | |
| 4.5.7 | Header — User Dropdown — Bookings (Student) | 1. Login as student<br>2. Click "My Bookings" in dropdown | Navigates to /student/bookings | | |
| 4.5.8 | Header — User Dropdown — Settings | 1. Click "Settings" in dropdown | Navigates to /settings | | |
| 4.5.9 | Header — User Dropdown — Help | 1. Click "Help & Support" in dropdown | Navigates to /help | | |
| 4.5.10 | Header — User Dropdown — Logout | 1. Click "Log Out" in dropdown | Logged out, redirected to /login | | |
| 4.5.11 | Header — Guest View | 1. Logout<br>2. Check header | "Login / Signup" link and "GUEST" badge shown | | |
| 4.5.12 | Header — Guest Login Link | 1. Click "Login / Signup" as guest | Navigates to /login | | |
| 4.5.13 | Header — Transparent on Homepage | 1. Go to /homepage<br>2. Check header styling | Header is transparent/overlay on homepage | | |
| 4.5.14 | Header — Opaque on Other Pages | 1. Go to /rooms<br>2. Check header styling | Header has solid background on non-homepage | | |

---

## Test Group 4.6: Navigation — Sidebar

| # | Test Case | Steps | Expected Result | Pass/Fail | Notes |
|---|-----------|-------|-----------------|-----------|-------|
| 4.6.1 | Sidebar — Guest Links | 1. Logout<br>2. Open sidebar | Home, Rooms, Mess, About, Login/Signup links shown | | |
| 4.6.2 | Sidebar — Student Links | 1. Login as student<br>2. Open sidebar | Student-specific links shown (Bookings, Profile, etc.) | | |
| 4.6.3 | Sidebar — Owner Links | 1. Login as owner<br>2. Open sidebar | Owner-specific links shown (My Listings, Create Room, etc.) | | |
| 4.6.4 | Sidebar — Admin Links | 1. Login as admin<br>2. Open sidebar | Admin-specific links shown (Dashboard, Users, Listings) | | |
| 4.6.5 | Sidebar — Active Link Highlight | 1. Navigate to a page<br>2. Open sidebar | Current page link highlighted | | |
| 4.6.6 | Sidebar — Logout | 1. Click "Logout" in sidebar | Logged out, redirected to /login | | |
| 4.6.7 | Sidebar — Close | 1. Open sidebar<br>2. Click outside or close button | Sidebar closes | | |

---

## Test Group 4.7: Protected Routes & Access Control

| # | Test Case | Steps | Expected Result | Pass/Fail | Notes |
|---|-----------|-------|-----------------|-----------|-------|
| 4.7.1 | Protected Route — Student Only (Guest) | 1. Logout<br>2. Go to /student/bookings | Redirected to /login | | |
| 4.7.2 | Protected Route — Student Only (Owner) | 1. Login as owner<br>2. Go to /student/bookings | Redirected to 404 or unauthorized | | |
| 4.7.3 | Protected Route — Owner Only (Student) | 1. Login as student<br>2. Go to /owner/rooms | Redirected to 404 or unauthorized | | |
| 4.7.4 | Protected Route — Admin Only (Student) | 1. Login as student<br>2. Go to /admin/dashboard | Redirected to 404 or unauthorized | | |
| 4.7.5 | Protected Route — Profile Check | 1. Login with incomplete profile<br>2. Go to /settings | Blurred background + profile completion modal | | |
| 4.7.6 | Protected Route — Admin No Profile Check | 1. Login as admin (no profile needed)<br>2. Go to /admin/dashboard | Access granted without profile completion | | |
| 4.7.7 | Protected Route — Dashboard Redirect | 1. Login as student<br>2. Go to /dashboard | Redirected to student-specific page | | |
| 4.7.8 | Protected Route — Dashboard Redirect (Owner) | 1. Login as owner<br>2. Go to /dashboard | Redirected to owner-specific page | | |

---

## Test Group 4.8: 404 Page & Error Handling

| # | Test Case | Steps | Expected Result | Pass/Fail | Notes |
|---|-----------|-------|-----------------|-----------|-------|
| 4.8.1 | 404 — Invalid URL | 1. Go to /this-page-does-not-exist | 404 page shown with navigation suggestions | | |
| 4.8.2 | 404 — Direct /404 | 1. Go to /404 | 404 page shown | | |
| 4.8.3 | 404 — Quick Links | 1. On 404 page, click "Browse Rooms" | Navigates to /rooms | | |
| 4.8.4 | 404 — Quick Links | 1. On 404 page, click "Browse Mess" | Navigates to /mess | | |
| 4.8.5 | 404 — Debug Info (Dev Mode) | 1. In development, check 404 page | Debug information shown about the invalid route | | |
| 4.8.6 | Root Redirect | 1. Go to / | Redirects to /homepage | | |
| 4.8.7 | Error Boundary — Runtime Error | 1. Force a runtime error in any component | Error boundary catches error, shows fallback UI with refresh button | | |

---

## Test Group 4.9: Layout & Responsive Design

| # | Test Case | Steps | Expected Result | Pass/Fail | Notes |
|---|-----------|-------|-----------------|-----------|-------|
| 4.9.1 | Layout — Desktop (1920px) | 1. View app at 1920px width | All elements properly spaced, no overflow | | |
| 4.9.2 | Layout — Laptop (1366px) | 1. View app at 1366px width | Layout adapts correctly | | |
| 4.9.3 | Layout — Tablet (768px) | 1. View app at 768px width | Grid changes to 2 columns, mobile nav shown | | |
| 4.9.4 | Layout — Mobile (375px) | 1. View app at 375px width | Single column layout, hamburger menu, touch-friendly buttons | | |
| 4.9.5 | Layout — Page Transitions | 1. Navigate between pages | Framer Motion fade + slide animation plays | | |
| 4.9.6 | Layout — Scroll Behavior | 1. Scroll down on any page<br>2. Navigate to new page | New page starts at top (no scroll position carryover) | | |
| 4.9.7 | Layout — Toaster Position | 1. Trigger a toast notification | Toast appears at bottom-right corner | | |
| 4.9.8 | Layout — Duplicate Toaster (KNOWN BUG) | 1. Trigger a toast<br>2. Check if toast appears twice | **KNOWN BUG:** Two `<Toaster />` components exist (App.js + Layout.js). Toasts may appear duplicated. | | |
| 4.9.9 | Layout — Footer (KNOWN BUG) | 1. Scroll to bottom of any page | **KNOWN BUG:** No footer component exists. Page ends abruptly. | | |

---

# MEMBER 5: Public Pages, Homepage & Cross-Feature Testing

**Tester:** Sanchi Borkar  
**Scope:** Homepage, About page, Help page, Contact page, Cross-feature user journeys, Browser compatibility, Performance, Accessibility basics

---

## Test Group 5.1: Homepage

| # | Test Case | Steps | Expected Result | Pass/Fail | Notes |
|---|-----------|-------|-----------------|-----------|-------|
| 5.1.1 | Homepage — Load | 1. Go to /homepage | Page loads with hero, search, featured sections | | |
| 5.1.2 | Homepage — Hero Section | 1. Check hero section | Title, subtitle, search bar, stats displayed | | |
| 5.1.3 | Homepage — Search Bar | 1. Type in homepage search bar<br>2. Press Enter or click search | Redirects to /rooms with search query | | |
| 5.1.4 | Homepage — Featured Rooms | 1. Scroll to "Featured Rooms" section | Horizontal scroll of room cards shown | | |
| 5.1.5 | Homepage — Featured Rooms — Click | 1. Click on a featured room card | Navigates to room detail page | | |
| 5.1.6 | Homepage — Featured Mess | 1. Scroll to "Featured Mess" section | Horizontal scroll of mess cards shown | | |
| 5.1.7 | Homepage — Featured Mess — Click | 1. Click on a featured mess card | Navigates to mess detail page | | |
| 5.1.8 | Homepage — FAQ Accordion | 1. Scroll to FAQ section<br>2. Click on FAQ items to expand/collapse | Accordion expands and collapses correctly | | |
| 5.1.9 | Homepage — Footer Links | 1. Scroll to footer<br>2. Check all footer links | All links present and clickable | | |
| 5.1.10 | Homepage — Footer — List Property | 1. Click "List Your Property" in footer | Navigates to /dashboard/create-room (or /login if not logged in) | | |
| 5.1.11 | Homepage — Footer — Register Mess | 1. Click "Register Mess" in footer | Navigates to /dashboard/create-mess (or /login if not logged in) | | |
| 5.1.12 | Homepage — Footer — Safety/Privacy (KNOWN BUG) | 1. Click "Safety" or "Privacy" link in footer | **KNOWN BUG:** Routes /safety and /privacy do not exist. Results in 404. | | |
| 5.1.13 | Homepage — Newsletter | 1. Check if newsletter signup exists | Newsletter section present (if implemented) | | |
| 5.1.14 | Homepage — Animations | 1. Scroll through homepage | Framer Motion animations trigger on scroll (whileInView) | | |
| 5.1.15 | Homepage — Loading State | 1. Clear cache, reload homepage | Skeleton loading states shown for featured sections | | |
| 5.1.16 | Homepage — Session Caching | 1. Load homepage<br>2. Navigate away<br>3. Return to homepage | Data loads from session cache (faster load) | | |

---

## Test Group 5.2: About Page

| # | Test Case | Steps | Expected Result | Pass/Fail | Notes |
|---|-----------|-------|-----------------|-----------|-------|
| 5.2.1 | About Page — Load | 1. Go to /about | Page loads with hero, overview, team sections | | |
| 5.2.2 | About Page — Hero | 1. Check hero section | Title, description, CTA buttons shown | | |
| 5.2.3 | About Page — Learn More Button | 1. Click "Learn More" button | **KNOWN BUG:** Button does nothing. No handler. | | |
| 5.2.4 | About Page — Contact Us Button | 1. Click "Contact Us" button | **KNOWN BUG:** Button has no handler. Should navigate to /contact. | | |
| 5.2.5 | About Page — Project Overview | 1. Scroll to overview section | Project description and details card shown | | |
| 5.2.6 | About Page — Team Members | 1. Scroll to team section | All 5 team members displayed with name, role, email | | |
| 5.2.7 | About Page — Mission Section | 1. Scroll to mission section | Mission statement and trusted platform card shown | | |
| 5.2.8 | About Page — Features Grid | 1. Scroll to features section | 6 feature cards displayed with icons | | |
| 5.2.9 | About Page — Tech Stack | 1. Scroll to tech stack section | 6 technology badges displayed | | |
| 5.2.10 | About Page — Academic Context | 1. Scroll to academic section | 4 context cards displayed | | |
| 5.2.11 | About Page — Statistics | 1. Scroll to statistics section | Team members, project count, graduation year shown | | |
| 5.2.12 | About Page — CTA Section | 1. Scroll to bottom CTA | "Start Searching" and "Learn More" buttons shown | | |
| 5.2.13 | About Page — Animations | 1. Scroll through page | Motion animations trigger on scroll | | |

---

## Test Group 5.3: Help Page

| # | Test Case | Steps | Expected Result | Pass/Fail | Notes |
|---|-----------|-------|-----------------|-----------|-------|
| 5.3.1 | Help Page — Load | 1. Go to /help | Page loads with hero, categories, FAQ sections | | |
| 5.3.2 | Help Page — Hero | 1. Check hero section | Title, description shown | | |
| 5.3.3 | Help Page — Support Categories | 1. Scroll to categories section | 4 category cards displayed (General, Account, Booking, Technical) | | |
| 5.3.4 | Help Page — Category Cards (KNOWN BUG) | 1. Click on any category card | **KNOWN BUG:** Cards are not clickable. No handler. | | |
| 5.3.5 | Help Page — FAQ Accordion | 1. Scroll to FAQ section<br>2. Expand/collapse FAQ items | Accordion works correctly | | |
| 5.3.6 | Help Page — Live Chat Button | 1. Scroll to Contact Support section<br>2. Click "Start Chat Now" | **KNOWN BUG:** Button does nothing. No live chat implemented. | | |
| 5.3.7 | Help Page — Contact Form | 1. Scroll to contact form<br>2. Fill out form fields<br>3. Click "Send Message" | **KNOWN BUG:** Form has no submit handler. Does nothing. | | |
| 5.3.8 | Help Page — Support Hours | 1. Scroll to support hours section | Business hours, email response time, live chat hours shown | | |
| 5.3.9 | Help Page — Email Links | 1. Check email addresses in support section | Email addresses displayed (copyable) | | |
| 5.3.10 | Help Page — Phone Number | 1. Check phone number in support section | Phone number displayed | | |

---

## Test Group 5.4: Contact Page

| # | Test Case | Steps | Expected Result | Pass/Fail | Notes |
|---|-----------|-------|-----------------|-----------|-------|
| 5.4.1 | Contact Page — Load | 1. Go to /contact | Page loads with hero, contact info, form sections | | |
| 5.4.2 | Contact Page — Hero | 1. Check hero section | Title, description shown | | |
| 5.4.3 | Contact Page — Contact Info Cards | 1. Scroll to contact info section | 4 cards: Office, Phone, Email, Working Hours | | |
| 5.4.4 | Contact Page — Contact Form | 1. Fill out contact form (name, email, subject, message)<br>2. Click "Send Message" | **KNOWN BUG:** Shows alert() popup. Should use toast notification. No backend integration. | | |
| 5.4.5 | Contact Page — Form Validation | 1. Submit form with empty required fields | Browser validation or error shown | | |
| 5.4.6 | Contact Page — Form Reset | 1. Submit form successfully<br>2. Verify form clears | Form fields reset after submission | | |
| 5.4.7 | Contact Page — Office Location | 1. Scroll to office location section | Address and office hours displayed | | |
| 5.4.8 | Contact Page — Map Placeholder | 1. Check map section | **KNOWN BUG:** Shows placeholder div with icon. No actual Google Map. | | |
| 5.4.9 | Contact Page — Social Links | 1. Check social media links | **KNOWN BUG:** All links point to "#". No real social URLs. | | |
| 5.4.10 | Contact Page — FAQ Section | 1. Scroll to FAQ section | 4 FAQ items displayed | | |
| 5.4.11 | Contact Page — Emergency Contact | 1. Scroll to emergency section | Emergency phone number displayed | | |
| 5.4.12 | Contact Page — Animations | 1. Scroll through page | Motion animations trigger on scroll | | |

---

## Test Group 5.5: Cross-Feature User Journeys

| # | Test Case | Steps | Expected Result | Pass/Fail | Notes |
|---|-----------|-------|-----------------|-----------|-------|
| 5.5.1 | Full Student Journey | 1. Signup as student<br>2. Confirm email<br>3. Login<br>4. Complete profile<br>5. Browse rooms<br>6. Filter by budget<br>7. View room detail<br>8. Book a room<br>9. Check /student/bookings | Entire flow works without errors | | |
| 5.5.2 | Full Owner Journey | 1. Signup as owner<br>2. Confirm email<br>3. Login<br>4. Complete profile<br>5. Create room listing<br>6. Create mess listing<br>7. View /owner/rooms<br>8. View /owner/mess<br>9. Check /dashboard/bookings | Entire flow works without errors | | |
| 5.5.3 | Booking Flow — End to End | 1. Student books a room<br>2. Owner sees booking in /dashboard/bookings<br>3. Owner approves booking<br>4. Student sees "Approved" status<br>5. Student clicks "Pay Now"<br>6. Payment confirmed (demo)<br>7. Owner sees "Confirmed" status | Full booking lifecycle works | | |
| 5.5.4 | Listing Approval Flow | 1. Owner creates room listing<br>2. Listing shows as "pending"<br>3. Admin sees listing in /admin/listings<br>4. Admin approves listing<br>5. Owner sees listing as "approved"<br>6. Listing appears on /rooms | Full approval lifecycle works | | |
| 5.5.5 | Rejection Flow — Room | 1. Student books a room<br>2. Owner rejects booking with reason<br>3. Student sees "Rejected" status<br>4. Student can see rejection reason (if displayed) | Rejection flow works | | |
| 5.5.6 | Cancellation Flow | 1. Student has a pending booking<br>2. Student cancels booking<br>3. Owner sees "Cancelled" status | Cancellation flow works | | |
| 5.5.7 | Profile Update Flow | 1. Student completes profile<br>2. Goes to /settings<br>3. Updates personal info<br>4. Saves changes<br>5. Goes to /profile/view<br>6. Verifies updated info | Profile update flow works | | |
| 5.5.8 | Multi-Role Switching | 1. Login as student<br>2. Logout<br>3. Login as owner<br>4. Verify different sidebar/header<br>5. Logout<br>6. Login as admin<br>7. Verify admin access | Role switching works correctly | | |
| 5.5.9 | Session Persistence | 1. Login as any user<br>2. Close browser tab<br>3. Reopen browser<br>4. Go to app URL | User still logged in (session persists) | | |
| 5.5.10 | Logout Clears Session | 1. Login<br>2. Logout<br>3. Go back button in browser | Should not restore logged-in state | | |

---

## Test Group 5.6: Browser Compatibility

| # | Test Case | Steps | Expected Result | Pass/Fail | Notes |
|---|-----------|-------|-----------------|-----------|-------|
| 5.6.1 | Chrome — Full Test | 1. Open app in latest Chrome<br>2. Test critical flows (login, browse, book) | All features work correctly | | |
| 5.6.2 | Firefox — Full Test | 1. Open app in latest Firefox<br>2. Test critical flows | All features work correctly | | |
| 5.6.3 | Edge — Full Test | 1. Open app in latest Edge<br>2. Test critical flows | All features work correctly | | |
| 5.6.4 | Safari — Full Test (if available) | 1. Open app in Safari<br>2. Test critical flows | All features work correctly | | |
| 5.6.5 | Mobile Chrome — Android | 1. Open app in Chrome on Android<br>2. Test responsive layout | Mobile layout works, touch interactions functional | | |
| 5.6.6 | Mobile Safari — iOS (if available) | 1. Open app in Safari on iOS<br>2. Test responsive layout | Mobile layout works, touch interactions functional | | |

---

## Test Group 5.7: Performance & UX

| # | Test Case | Steps | Expected Result | Pass/Fail | Notes |
|---|-----------|-------|-----------------|-----------|-------|
| 5.7.1 | Page Load Time — Homepage | 1. Clear cache<br>2. Load /homepage<br>3. Measure time | Loads within 3 seconds | | |
| 5.7.2 | Page Load Time — Rooms | 1. Clear cache<br>2. Load /rooms<br>3. Measure time | Loads within 3 seconds | | |
| 5.7.3 | Search Responsiveness | 1. Type in search bar<br>2. Observe debounce | Results update after 500ms debounce, not on every keystroke | | |
| 5.7.4 | Image Loading | 1. Browse pages with images<br>2. Observe image load behavior | Images load progressively, no broken image icons | | |
| 5.7.5 | Scroll Performance | 1. Scroll through long pages (homepage, about)<br>2. Observe smoothness | Scrolling is smooth, no jank | | |
| 5.7.6 | Form Responsiveness | 1. Type in form fields<br>2. Observe input lag | No noticeable input lag | | |
| 5.7.7 | Toast Notification Timing | 1. Trigger various toasts<br>2. Observe display duration | Toasts appear and auto-dismiss after appropriate time | | |
| 5.7.8 | Loading States | 1. Trigger loading states across app<br>2. Verify all pages have loading indicators | Every data-fetching page shows loading state | | |

---

## Test Group 5.8: Accessibility Basics

| # | Test Case | Steps | Expected Result | Pass/Fail | Notes |
|---|-----------|-------|-----------------|-----------|-------|
| 5.8.1 | Keyboard Navigation — Tab Order | 1. Use Tab key to navigate through page<br>2. Verify focus order | Focus moves logically through interactive elements | | |
| 5.8.2 | Keyboard Navigation — Enter/Space | 1. Tab to buttons and links<br>2. Press Enter or Space | Buttons and links activate with keyboard | | |
| 5.8.3 | Keyboard Navigation — Escape | 1. Open a dialog/modal<br>2. Press Escape | Dialog closes | | |
| 5.8.4 | Focus Visible | 1. Tab through interactive elements<br>2. Verify focus ring visible | Focus indicator visible on all interactive elements | | |
| 5.8.5 | Color Contrast | 1. Check text on colored backgrounds<br>2. Verify readability | Text is readable against background colors | | |
| 5.8.6 | Alt Text on Images | 1. Inspect images in browser dev tools<br>2. Check for alt attributes | Important images have alt text | | |
| 5.8.7 | Form Labels | 1. Check all form inputs<br>2. Verify labels present | Every input has an associated label | | |
| 5.8.8 | Screen Reader Basics | 1. Use browser screen reader (if available)<br>2. Navigate through page | Page content is announced correctly | | |

---

# BUG LOG

**Instructions:** Each member logs bugs found during their testing here. Use the format below.

| Bug ID | Member | Test Case # | Description | Severity | Status | Fixed In | Re-test Pass |
|--------|--------|-------------|-------------|----------|--------|----------|--------------|
| B-001 | All | Various | Owner contact visible publicly (should be after booking only) | High | Open | | |
| B-002 | All | Various | MyListingsPage uses react-hot-toast (crashes) | Critical | Fixed | | |
| B-003 | All | Various | MyListingsPage delete has no API call | Critical | Fixed | | |
| B-004 | All | Various | Settings password change redirects to /change-password (404) | High | Open | | |
| B-005 | All | Various | OwnerBookings rejection dialog replaces entire page | High | Open | | |
| B-006 | All | Various | MyListingsPage navigate URL uses singular /room/ instead of /rooms/ | High | Open | | |
| B-007 | All | Various | MyListingsPage edit URL route doesn't exist | High | Open | | |
| B-008 | All | Various | OwnerRoomsPage uses window.location.href instead of navigate() | High | Open | | |
| B-009 | All | Various | OwnerMessPage uses window.location.href instead of navigate() | High | Open | | |
| B-010 | All | Various | RoomDetailPage uses item.location.long instead of .lng | High | Open | | |
| B-011 | All | Various | MessDetailPage uses item.location.long instead of .lng | High | Open | | |
| B-012 | All | Various | StudentBookings CountdownTimer has infinite re-renders | High | Open | | |
| B-013 | All | Various | Two Toaster components (duplicate toasts) | Medium | Open | | |
| B-014 | All | Various | RoomsPage mobile FaBars button has no onClick | Medium | Open | | |
| B-015 | All | Various | RoomDetailPage "Write a Review" button does nothing | Low | Open | | |
| B-016 | All | Various | MessDetailPage "Write a Review" button does nothing | Low | Open | | |
| B-017 | All | Various | Settings notification toggles not saved to backend | Low | Open | | |
| B-018 | All | Various | ContactPage form uses alert() instead of toast | Low | Open | | |
| B-019 | All | Various | HelpPage Live Chat button does nothing | Low | Open | | |
| B-020 | All | Various | HelpPage contact form has no submit handler | Low | Open | | |
| B-021 | All | Various | AboutPage "Learn More" button does nothing | Low | Open | | |
| B-022 | All | Various | AboutPage "Contact Us" button has no handler | Low | Open | | |
| B-023 | All | Various | RoomDetailPage availability check inconsistent with RoomCard | Medium | Open | | |
| B-024 | All | Various | No Footer component anywhere in the app | Medium | Open | | |
| B-025 | All | Various | /safety and /privacy routes don't exist (footer links) | Low | Open | | |
| B-026 | All | Various | HelpPage support category cards not clickable | Low | Open | | |
| B-027 | All | Various | ContactPage social links all point to "#" | Low | Open | | |
| B-028 | All | Various | ContactPage map is placeholder, no actual Google Map | Low | Open | | |
| | | | | | | | |
| | | | | | | | |
| | | | | | | | |
| | | | | | | | |
| | | | | | | | |
| | | | | | | | |
| | | | | | | | |
| | | | | | | | |
| | | | | | | | |
| | | | | | | | |

---

# TESTING CYCLE TRACKER

| Cycle | Date | Bugs Found | Bugs Fixed | Bugs Remaining | Pass Rate | Notes |
|-------|------|------------|------------|----------------|-----------|-------|
| 1 | | | | | | Initial test run |
| 2 | | | | | | After fixing cycle 1 bugs |
| 3 | | | | | | After fixing cycle 2 bugs |
| 4 | | | | | | Final verification |
| 5 | | | | | | Sign-off |

---

# SIGN-OFF

**Project is considered 100% tested when:**
- [ ] All 5 members have completed their test sections
- [ ] All Critical and High severity bugs are fixed and re-tested
- [ ] Pass rate is 95% or higher
- [ ] At least 2 full testing cycles completed
- [ ] All team members sign off below

| Member | Name | Signature | Date |
|--------|------|-----------|------|
| Member 1 | Prathamesh Lonare | | |
| Member 2 | Swapnil Kumbhare | | |
| Member 3 | Sayukta Giradkar | | |
| Member 4 | Sakshi Kaurase | | |
| Member 5 | Sanchi Borkar | | |

---

**Last Updated:** April 2, 2026  
**Total Test Cases:** ~280  
**Estimated Testing Time:** 3-4 hours per member (first cycle)
