# 🐛 Bug Fixes: Trip Planner

## 1. Budget Input Error
*   **Issue**: The budget input field appeared broken or misaligned (invisible input box, weird circle focus).
*   **Cause**: Conflict between Bootstrap's `input-group` styles and our custom `.form-control` styles (specifically `border-radius`).
*   **Fix**: Replaced the `input-group` structure with a simpler **wrapper div** and an **absolute positioned icon**. This is cleaner and more robust.
    *   Removed `border-start-0` and `input-group-text` hacks.
    *   Added `ps-5` (padding-start) to the input to make room for the "₹" icon.

## 2. Failed to Save Trip
*   **Issue**: Users saw a "Failed to save trip" error when clicking the Save button.
*   **Cause**: Incorrect API endpoint. The frontend was calling `/api/itinerary/save`, but the backend route was mounted at `/api` and defined as `/save` (resulting in `/api/save`).
*   **Fix**: Updated `tripPlanner.js` to POST to `/api/save`.
*   **Bonus Fix**: Increased the backend JSON body size limit to **10MB** (from default 100KB) to ensure that large itineraries with many places/images can be saved without hitting payload limits.

## 🧪 How to Verify
1.  **Budget Input**:
    *   Go to Trip Planner.
    *   Check the "Budget per person (INR)" field. It should now look like a clean box with a "₹" symbol safely inside on the left.
2.  **Saving**:
    *   Generate a trip.
    *   Click "Save".
    *   You should see a green "Trip saved successfully!" toast.
