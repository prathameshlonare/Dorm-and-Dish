# Bug Fixes & Major Issues Plan

## Overview

This document lists all identified bugs, issues, and incomplete features in the Student Accommodation & Mess Service Finder project. Issues are categorized by severity and priority for systematic fixing.

**Total Issues Found:** 28
- Critical: 5
- High: 8
- Medium: 9
- Low: 6

---

## Critical Issues (Fix Immediately — Blocks Demo/Production)

### C1. MyListingsPage — Wrong Toast Import (Crashes at Runtime)
**File:** `src/pages/MyListingsPage.js` (line 5)
**Issue:** Imports `toast` from `react-hot-toast` but the app uses `sonner` everywhere else. `react-hot-toast` is not installed.
**Impact:** Page crashes on load.
**Fix:** Change `import { toast } from 'react-hot-toast'` to `import { toast } from 'sonner'`

### C2. MyListingsPage — Delete Listing Has No API Call
**File:** `src/pages/MyListingsPage.js` (lines 44-54)
**Issue:** `handleDeleteListing` shows a success toast and refreshes the list but never actually calls the delete API. The listing is not deleted from the database.
**Impact:** Users think they deleted a listing but it still exists. Data inconsistency.
**Fix:** Call `deleteRoom(id)` or `deleteMess(id)` from `listingService.js` before showing success toast.

### C3. Owner Contact Visible Without Booking Confirmation (PRD Violation)
**File:** `src/pages/RoomDetailPage.js`, `src/pages/MessDetailPage.js`
**Issue:** The `OwnerContact` component displays phone, WhatsApp, and email publicly on the detail page. The PRD explicitly states: "Contact Owners (only after booking confirmation)."
**Impact:** Privacy violation. Anyone can see owner contact info without booking.
**Fix:** Wrap `OwnerContact` in a check that verifies the current user has a confirmed booking for this listing. Show "Book to view contact info" message otherwise.

### C4. SettingsPage — Password Change Redirects to Non-Existent Route
**File:** `src/pages/SettingsPage.js` (lines 84-88)
**Issue:** `handleChangePassword` redirects to `/change-password` which is not defined in `App.js` routes. Also shows `toast.success("Password updated!")` BEFORE the redirect, which is misleading.
**Impact:** User clicks "Change Password" → gets redirected to 404 page.
**Fix:** Either implement the `/change-password` route, or use AWS Cognito's `resetPassword` API directly in the Settings page with a confirmation dialog.

### C5. OwnerBookings — Rejection Dialog Replaces Entire Page
**File:** `src/components/listings/OwnerBookings.js` (line 206)
**Issue:** When `openReject` is set, the component returns ONLY the Dialog component, replacing the entire booking list. The booking list disappears while the rejection dialog is open.
**Impact:** UX bug — user loses context of which booking they're rejecting.
**Fix:** Render the Dialog alongside the booking list, not instead of it. Use a modal overlay pattern.

---

## High Priority Issues (Fix Before Review 4)

### H1. MyListingsPage — Wrong Navigate URL (Singular vs Plural)
**File:** `src/pages/MyListingsPage.js` (line 185)
**Issue:** Navigate URL is `/${listing.itemType}/${listing.id}` which produces `/room/123` (singular) but the route is defined as `/rooms/:itemId` (plural) in `App.js`.
**Impact:** Clicking "View" on a room listing results in 404.
**Fix:** Change to `/rooms/${listing.id}` for rooms and `/mess/${listing.id}` for mess.

### H2. MyListingsPage — Edit URL Route Doesn't Exist
**File:** `src/pages/MyListingsPage.js` (line 230)
**Issue:** Edit URL is `/dashboard/edit-${listing.itemType}/${listing.id}` (e.g., `/dashboard/edit-room/123`) but this route does NOT exist in `App.js`.
**Impact:** Clicking "Edit" results in 404.
**Fix:** Change to `/dashboard/create-room?edit=${listing.id}` or `/dashboard/create-mess?edit=${listing.id}` (the existing edit flow uses query params).

### H3. OwnerRoomsPage — Uses window.location.href Instead of React Router
**File:** `src/pages/OwnerRoomsPage.js` (lines 268, 294, 298)
**Issue:** Uses `window.location.href = /room/${room.room_id}` (also wrong URL — singular) instead of `navigate()` from React Router. Causes full page reload.
**Impact:** Full page reload loses app state. Wrong URL (singular) causes 404.
**Fix:** Use `navigate(`/rooms/${room.room_id}`)` instead.

### H4. OwnerMessPage — Same window.location.href Issues
**File:** `src/pages/OwnerMessPage.js` (lines 269, 296, 300)
**Issue:** Same as H3 — uses `window.location.href` instead of `navigate()`.
**Impact:** Full page reload, loses app state.
**Fix:** Use `navigate()` from React Router.

### H5. RoomDetailPage — Wrong Location Field Name
**File:** `src/pages/RoomDetailPage.js` (line 327)
**Issue:** Uses `item.location.long` but the Rooms table stores `lng` (not `long`). The fallback `item.location.long || item.location.lng` handles this but is fragile.
**Impact:** Google Map marker may not render if `long` is undefined and fallback fails.
**Fix:** Change to `item.location.lng` directly. Remove the `long` fallback.

### H6. MessDetailPage — Same Location Field Issue
**File:** `src/pages/MessDetailPage.js` (line 433)
**Issue:** Same as H5 — `item.location.long || item.location.lng`.
**Impact:** Same as H5.
**Fix:** Change to `item.location.lng` directly.

### H7. StudentBookings — Countdown Timer Infinite Re-renders
**File:** `src/components/listings/StudentBookings.js` (line 141)
**Issue:** The `CountdownTimer` component has `calculateTimeLeft` in the `useEffect` dependency array. Since `calculateTimeLeft` is recreated on every render, this causes a new timer to be set every render, leading to infinite re-renders and memory leaks.
**Impact:** Performance degradation, potential browser crash with many bookings.
**Fix:** Move `calculateTimeLeft` inside the `useEffect` or wrap it in `useCallback`.

### H8. Two Toaster Components (Duplicate Toasts)
**File:** `src/App.js` (line 52) and `src/components/common/Layout.js` (line 237)
**Issue:** Two `<Toaster />` components exist — one in App.js and one in Layout.js. Toasts may appear twice.
**Impact:** Duplicate toast notifications confuse users.
**Fix:** Remove one `<Toaster />`. Keep it in `Layout.js` (where most toasts are triggered) and remove from `App.js`.

---

## Medium Priority Issues (Fix Before Thesis)

### M1. RoomsPage — Mobile Menu Button Has No Handler
**File:** `src/pages/RoomsPage.js` (line 269)
**Issue:** The `<FaBars>` button on mobile has no `onClick` handler. It does nothing when clicked.
**Impact:** Mobile users can't open the filter menu.
**Fix:** Add `onClick={() => setShowMobileFilters(true)}` or similar.

### M2. RoomDetailPage — "Write a Review" Button Does Nothing
**File:** `src/pages/RoomDetailPage.js` (line 398)
**Issue:** Button exists but has no `onClick` handler.
**Impact:** Dead UI element. User clicks and nothing happens.
**Fix:** Either implement review functionality or remove the button. For MVP, remove it or show "Coming Soon" toast.

### M3. MessDetailPage — "Write a Review" Button Does Nothing
**File:** `src/pages/MessDetailPage.js` (line 507)
**Issue:** Same as M2.
**Impact:** Same as M2.
**Fix:** Same as M2.

### M4. SettingsPage — Notification Toggles Not Saved
**File:** `src/pages/SettingsPage.js`
**Issue:** Notification toggles (bookingUpdates, newListingAlerts, menuUpdates) are purely UI state — they are never saved to the backend.
**Impact:** User changes settings but they're lost on page refresh.
**Fix:** Either save to backend via API call, or remove the toggles. For MVP, add a "Coming Soon" label or remove them.

### M5. ContactPage — Form Uses alert() Instead of Backend
**File:** `src/pages/ContactPage.js` (line 26)
**Issue:** Contact form `handleSubmit` just shows an `alert()` and resets form. No actual API call or email sending.
**Impact:** Dead functionality.
**Fix:** For MVP, show a toast "Message sent! We'll get back to you soon." without actual backend. Or implement a simple email API.

### M6. HelpPage — Live Chat and Contact Form Non-Functional
**File:** `src/pages/HelpPage.js`
**Issue:** "Live Chat" button and contact form have no actual functionality. UI-only placeholders.
**Impact:** Dead UI elements.
**Fix:** For MVP, show "Coming Soon" toast or remove the buttons.

### M7. AboutPage — "Learn More" and "Contact Us" Buttons Non-Functional
**File:** `src/pages/AboutPage.js`
**Issue:** "Learn More" button does nothing. "Contact Us" has no handler.
**Impact:** Dead UI elements.
**Fix:** Link "Learn More" to a relevant section or remove. Link "Contact Us" to `/contact`.

### M8. RoomDetailPage — Availability Check Inconsistent
**File:** `src/pages/RoomDetailPage.js` (line 440)
**Issue:** Checks `item.availability === false` but `RoomCard.js` uses `availability !== false && availability !== 'false'`. The availability check logic is inconsistent between detail page and card.
**Impact:** A room might show as available on the card but unavailable on the detail page (or vice versa).
**Fix:** Standardize to `item.availability !== false && item.availability !== 'false'` in both places.

### M9. No Footer Component
**File:** N/A (missing)
**Issue:** There is NO footer component anywhere in the project. `Layout.js` only has header, sidebar, and main content.
**Impact:** Missing standard UI element. Pages end abruptly.
**Fix:** Create a `Footer` component with links to About, Help, Contact, Privacy, Terms, and copyright info. Add to `Layout.js`.

---

## Low Priority Issues (Nice to Have)

### L1. Dead Code: Authenticator.js
**File:** `src/components/auth/Authenticator.js`
**Issue:** AWS Amplify `Authenticator` component is defined but never used. App uses custom login/signup pages.
**Impact:** None (unused code).
**Fix:** Delete the file or add a comment explaining why it exists.

### L2. Dead Code: AuthLayout.js
**File:** `src/components/auth/AuthLayout.js`
**Issue:** Defined but never imported or used anywhere.
**Impact:** None.
**Fix:** Delete the file.

### L3. Dead Code: FilterControls.js (Standalone)
**File:** `src/components/listings/FilterControls.js`
**Issue:** Defined but never imported. `RoomsPage.js` and `MessPage.js` have their own inline filter components.
**Impact:** None.
**Fix:** Delete the file or integrate it into the pages.

### L4. Dead Code: ImageGallery.js
**File:** `src/components/listings/ImageGallery.js`
**Issue:** Defined but never imported. Detail pages use shadcn `Carousel` instead.
**Impact:** None.
**Fix:** Delete the file.

### L5. Dead Code: DashboardPage.js
**File:** `src/pages/DashboardPage.js`
**Issue:** The `/dashboard` route uses `DashboardRedirect` instead. `DashboardPage` component is never rendered by any route.
**Impact:** None.
**Fix:** Delete the file or use it as the actual dashboard page.

### L6. Dead Code: reportWebVitals.js
**File:** `src/reportWebVitals.js`
**Issue:** Imported nowhere. `index.js` doesn't call it.
**Impact:** None.
**Fix:** Delete the file or integrate into `index.js`.

---

## Fix Priority Order

### Phase 1: Critical Fixes (Day 1-2)
| # | Issue | File | Effort |
|---|-------|------|--------|
| 1 | C1: MyListingsPage toast import | `MyListingsPage.js` | 2 min |
| 2 | C2: MyListingsPage delete API call | `MyListingsPage.js` | 30 min |
| 3 | C3: Owner contact visibility | `RoomDetailPage.js`, `MessDetailPage.js` | 1 hour |
| 4 | C4: Settings password redirect | `SettingsPage.js` | 30 min |
| 5 | C5: OwnerBookings dialog layout | `OwnerBookings.js` | 30 min |

### Phase 2: High Priority Fixes (Day 2-3)
| # | Issue | File | Effort |
|---|-------|------|--------|
| 6 | H1: MyListingsPage navigate URL | `MyListingsPage.js` | 5 min |
| 7 | H2: MyListingsPage edit URL | `MyListingsPage.js` | 5 min |
| 8 | H3: OwnerRoomsPage navigation | `OwnerRoomsPage.js` | 15 min |
| 9 | H4: OwnerMessPage navigation | `OwnerMessPage.js` | 15 min |
| 10 | H5: RoomDetailPage location field | `RoomDetailPage.js` | 5 min |
| 11 | H6: MessDetailPage location field | `MessDetailPage.js` | 5 min |
| 12 | H7: CountdownTimer re-renders | `StudentBookings.js` | 15 min |
| 13 | H8: Duplicate Toaster | `App.js` | 2 min |

### Phase 3: Medium Priority Fixes (Day 3-4)
| # | Issue | File | Effort |
|---|-------|------|--------|
| 14 | M1: Mobile menu button | `RoomsPage.js` | 10 min |
| 15 | M2: Room review button | `RoomDetailPage.js` | 5 min |
| 16 | M3: Mess review button | `MessDetailPage.js` | 5 min |
| 17 | M4: Notification toggles | `SettingsPage.js` | 15 min |
| 18 | M5: Contact form | `ContactPage.js` | 15 min |
| 19 | M6: HelpPage buttons | `HelpPage.js` | 15 min |
| 20 | M7: AboutPage buttons | `AboutPage.js` | 10 min |
| 21 | M8: Availability check | `RoomDetailPage.js` | 5 min |
| 22 | M9: Footer component | NEW + `Layout.js` | 1 hour |

### Phase 4: Low Priority Cleanup (Day 4-5)
| # | Issue | File | Effort |
|---|-------|------|--------|
| 23 | L1: Delete Authenticator.js | `components/auth/` | 2 min |
| 24 | L2: Delete AuthLayout.js | `components/auth/` | 2 min |
| 25 | L3: Delete FilterControls.js | `components/listings/` | 2 min |
| 26 | L4: Delete ImageGallery.js | `components/listings/` | 2 min |
| 27 | L5: Delete DashboardPage.js | `pages/` | 2 min |
| 28 | L6: Delete reportWebVitals.js | `src/` | 2 min |

---

## Total Estimated Effort

| Phase | Issues | Time |
|-------|--------|------|
| Phase 1: Critical | 5 | ~2.5 hours |
| Phase 2: High | 8 | ~1.5 hours |
| Phase 3: Medium | 9 | ~2.5 hours |
| Phase 4: Low | 6 | ~15 min |
| **Total** | **28** | **~7 hours** |

---

## Files to Modify

| File | Issues | Changes |
|------|--------|---------|
| `src/pages/MyListingsPage.js` | C1, C2, H1, H2 | Toast import, delete API, navigate URLs |
| `src/pages/RoomDetailPage.js` | C3, H5, M2, M8 | Owner contact gate, location field, review button, availability |
| `src/pages/MessDetailPage.js` | C3, H6, M3 | Owner contact gate, location field, review button |
| `src/pages/SettingsPage.js` | C4, M4 | Password change, notification toggles |
| `src/components/listings/OwnerBookings.js` | C5 | Dialog layout fix |
| `src/pages/OwnerRoomsPage.js` | H3 | Navigation fix |
| `src/pages/OwnerMessPage.js` | H4 | Navigation fix |
| `src/components/listings/StudentBookings.js` | H7 | Timer fix |
| `src/App.js` | H8 | Remove duplicate Toaster |
| `src/pages/RoomsPage.js` | M1 | Mobile menu handler |
| `src/pages/ContactPage.js` | M5 | Form handler |
| `src/pages/HelpPage.js` | M6 | Button handlers |
| `src/pages/AboutPage.js` | M7 | Button handlers |
| `src/components/common/Layout.js` | M9 | Add Footer |
| `src/components/common/Footer.js` | M9 | NEW file |
| `src/components/auth/Authenticator.js` | L1 | DELETE |
| `src/components/auth/AuthLayout.js` | L2 | DELETE |
| `src/components/listings/FilterControls.js` | L3 | DELETE |
| `src/components/listings/ImageGallery.js` | L4 | DELETE |
| `src/pages/DashboardPage.js` | L5 | DELETE |
| `src/reportWebVitals.js` | L6 | DELETE |

---

## Testing After Fixes

### Critical Tests
- [ ] MyListingsPage loads without crash
- [ ] Delete listing actually removes from database
- [ ] Owner contact is hidden until booking is confirmed
- [ ] Password change works (or shows proper message)
- [ ] Owner can reject booking without losing booking list

### High Priority Tests
- [ ] MyListingsPage "View" navigates to correct URL
- [ ] MyListingsPage "Edit" navigates to correct URL
- [ ] OwnerRoomsPage "View" navigates without page reload
- [ ] OwnerMessPage "View" navigates without page reload
- [ ] Google Map renders on RoomDetailPage
- [ ] Google Map renders on MessDetailPage
- [ ] Countdown timer doesn't cause infinite re-renders
- [ ] Toasts appear only once (not duplicated)

### Medium Priority Tests
- [ ] Mobile filter menu opens on RoomsPage
- [ ] Review buttons show "Coming Soon" or are removed
- [ ] Notification toggles show "Coming Soon" or are removed
- [ ] Contact form shows success message
- [ ] HelpPage buttons work or show "Coming Soon"
- [ ] AboutPage buttons navigate correctly
- [ ] Availability status is consistent between card and detail page
- [ ] Footer appears on all pages

### Cleanup Tests
- [ ] App still builds and runs after deleting dead code files
- [ ] No import errors from deleted files
