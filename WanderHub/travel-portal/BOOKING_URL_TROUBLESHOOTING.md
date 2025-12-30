# 🔧 BOOKING URLs - TROUBLESHOOTING GUIDE

## ⚠️ Issue

The "View Deal" button is not passing location and dates to the booking websites.

## ✅ Solution

The code has been updated, but you need to **restart the backend server** and **refresh your browser** to see the changes.

---

## 🚀 Step-by-Step Fix

### 1. **Restart Backend Server**

The backend server is already restarting. Wait for it to show:
```
Connected to MongoDB
Server running on http://localhost:5000
```

### 2. **Refresh Your Browser**

In your browser at `http://localhost:3000`:
- Press **Ctrl + Shift + R** (hard refresh to clear cache)
- Or press **F5** to refresh

### 3. **Test the Hotel Search Again**

1. Go to "Hotels" page
2. Search for: **Mumbai**
3. Check-in: **Dec 20, 2024**
4. Check-out: **Dec 23, 2024**
5. Guests: **2**
6. Click "Search Hotels"
7. Wait for AI to generate hotels (5-10 seconds)
8. Click "View Deal" on any hotel

### 4. **Verify the URL**

When the booking website opens, check the URL in the address bar. It should contain:
- ✅ Location (Mumbai)
- ✅ Check-in date (2024-12-20 or 12202024 or 20241220)
- ✅ Check-out date (2024-12-23 or 12232024 or 20241223)
- ✅ Guests (2)

---

## 📋 Example URLs You Should See

### **Goibibo** (from your screenshot):
```
https://www.goibibo.com/hotels/mumbai-hotels/?ci=20241220&co=20241223&cc=IN&roomGuest=2-0-0
```

**Check for:**
- `mumbai-hotels` ✅
- `ci=20241220` (check-in: Dec 20, 2024) ✅
- `co=20241223` (check-out: Dec 23, 2024) ✅
- `roomGuest=2-0-0` (2 guests) ✅

### **Booking.com**:
```
https://www.booking.com/searchresults.html?ss=Hotel+Name%2C+Mumbai%2C+India&checkin=2024-12-20&checkout=2024-12-23&group_adults=2&no_rooms=1&group_children=0
```

**Check for:**
- `ss=...Mumbai...` ✅
- `checkin=2024-12-20` ✅
- `checkout=2024-12-23` ✅
- `group_adults=2` ✅

### **MakeMyTrip**:
```
https://www.makemytrip.com/hotels/hotel-listing/?checkin=12202024&checkout=12232024&city=Mumbai&country=IN&searchText=Hotel+Name&roomStayQualifier=2e0e
```

**Check for:**
- `city=Mumbai` ✅
- `checkin=12202024` (MMDDYYYY format) ✅
- `checkout=12232024` ✅
- `searchText=Hotel+Name` ✅

---

## 🧪 Test the URLs Directly

Run this command to see the exact URLs being generated:

```bash
cd travel-portal/backend
node test-actual-urls.js
```

This will show you all 5 URLs with verification that they contain location and dates.

---

## ❓ If URLs Still Don't Have Parameters

### Check 1: Backend Code
Make sure `aiHotelService.js` has the updated URL generation functions:

```bash
cd travel-portal/backend/services
# Check if the file has formatDateForBooking, formatDateForMakeMyTrip, formatDateForGoibibo functions
```

### Check 2: Backend Server Logs
Look at the backend terminal. When you search for hotels, you should see:
```
🔍 Hotel search request: { location: 'Mumbai', checkIn: '2024-12-20', checkOut: '2024-12-23', guests: 2 }
🤖 Using AI to search hotels in Mumbai...
✅ AI generated 10 hotels for Mumbai
✅ Returning 10 hotels
```

### Check 3: Browser Console
Open browser DevTools (F12) → Console tab. Look for any errors when clicking "View Deal".

### Check 4: Network Tab
Open browser DevTools (F12) → Network tab:
1. Search for hotels
2. Look for the request to `/api/bookings/hotels/search`
3. Click on it
4. Check the "Response" tab
5. Look at the first hotel's `pricing` array
6. Verify each pricing object has a `url` field with parameters

---

## 🔍 Debug: Check What URLs Are Being Sent

Add this to your browser console after searching for hotels:

```javascript
// In browser console (F12)
// After hotels load, run this:
const hotels = document.querySelectorAll('.hotel-card');
hotels.forEach((card, i) => {
  const link = card.querySelector('.view-deal-btn');
  if (link) {
    console.log(`Hotel ${i + 1}:`, link.href);
  }
});
```

This will show you the actual URLs in the browser.

---

## ✅ Expected Behavior

**Before clicking "View Deal":**
- You see hotel results
- Each hotel shows pricing from 5 platforms
- "View Deal" button is visible

**After clicking "View Deal":**
- New tab opens
- Booking website loads
- URL contains your search parameters
- Booking site shows hotels for your location and dates

---

## 🎯 Quick Checklist

- [ ] Backend server restarted
- [ ] Frontend refreshed (Ctrl + Shift + R)
- [ ] Searched for hotels again
- [ ] Clicked "View Deal"
- [ ] Checked URL in address bar
- [ ] URL contains location (Mumbai)
- [ ] URL contains check-in date
- [ ] URL contains check-out date
- [ ] URL contains guests (2)

---

## 📞 Still Not Working?

If after following all steps above the URLs still don't have parameters:

1. **Check backend logs** - Look for any errors
2. **Run test script** - `node test-actual-urls.js`
3. **Check browser console** - Look for JavaScript errors
4. **Verify API response** - Check Network tab in DevTools

---

## 🎉 Success Indicators

You'll know it's working when:
- ✅ Goibibo URL has `ci=20241220&co=20241223`
- ✅ Booking.com URL has `checkin=2024-12-20&checkout=2024-12-23`
- ✅ MakeMyTrip URL has `checkin=12202024&checkout=12232024`
- ✅ OYO URL has `checkin=2024-12-20&checkout=2024-12-23`
- ✅ Agoda URL has `checkIn=2024-12-20&checkOut=2024-12-23`

---

**The backend is restarting now. Once it's ready, refresh your browser and try again!** 🚀
