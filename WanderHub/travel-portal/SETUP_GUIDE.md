# Travel Portal - Complete Setup Guide

This guide will help you set up and run the Travel Portal with all APIs connected.

## 📋 Prerequisites

- Node.js (v14 or higher) - [Download](https://nodejs.org/)
- npm (comes with Node.js)
- MongoDB Atlas account (free) - [Sign up](https://www.mongodb.com/cloud/atlas)
- OpenAI API key (for itinerary generation) - [Get key](https://platform.openai.com/api-keys)
- Google Places API key (optional) - [Get key](https://console.cloud.google.com/)
- Razorpay account (optional, for payments) - [Sign up](https://razorpay.com/)

---

## 🚀 Step-by-Step Setup

### Step 1: Install Dependencies

#### Backend
```bash
cd travel-portal/backend
npm install
```

#### Frontend
```bash
cd travel-portal/frontend
npm install
```

---

### Step 2: Set Up MongoDB

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a free account
3. Create a new cluster (free tier is fine)
4. Click "Connect" → "Connect your application"
5. Copy the connection string (looks like: `mongodb+srv://username:password@cluster.mongodb.net/database_name`)
6. Replace `<password>` with your actual password

---

### Step 3: Get API Keys

#### OpenAI API Key (Required)
1. Go to [OpenAI Platform](https://platform.openai.com/)
2. Sign up/Login
3. Go to API Keys section
4. Create a new secret key
5. Copy the key (starts with `sk-`)

#### Google Places API Key (Optional)
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing
3. Enable "Places API"
4. Go to Credentials → Create Credentials → API Key
5. Copy the key

#### Razorpay Keys (Optional - for payments)
1. Go to [Razorpay Dashboard](https://razorpay.com/dashboard)
2. Sign up/Login
3. Go to Settings → API Keys
4. Generate Test/Live keys
5. Copy Key ID and Key Secret

---

### Step 4: Configure Environment Variables

1. Navigate to `travel-portal/backend/`
2. Copy the example file:
   ```bash
   copy .env.example .env
   ```
   (On Linux/Mac: `cp .env.example .env`)

3. Open `.env` file and fill in your values:

```env
PORT=5000

# MongoDB - Replace with your connection string
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/travel_portal

# JWT Secret - Generate a random string
JWT_SECRET=your_super_secret_jwt_key_here

# OpenAI - Required for itinerary generation
OPENAI_API_KEY=sk-your_actual_openai_key_here

# Google Places - Optional
GOOGLE_PLACES_API_KEY=your_google_places_key_here

# Razorpay - Optional (use mock mode for testing)
RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret

# Use mock payments in development (no real payment processing)
DEV_MOCK_PAYMENTS=true
```

**Generate JWT Secret:**
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

---

### Step 5: Start the Backend Server

```bash
cd travel-portal/backend
npm start
```

You should see:
```
Server running on http://localhost:5000
Connected to MongoDB
```

**If you see warnings about missing API keys**, that's okay - the server will still run, but those features won't work.

---

### Step 6: Start the Frontend

Open a **new terminal window**:

```bash
cd travel-portal/frontend
npm start
```

The frontend will open automatically at `http://localhost:3000`

---

## ✅ Verify Everything is Working

### Check Backend Status
Visit: `http://localhost:5000/api/status`

You should see a JSON response showing which APIs are configured:
```json
{
  "api": "travel-portal",
  "dbConnected": true,
  "hasRazorpayKeys": false,
  "hasOpenAIKey": true,
  "hasGooglePlacesKey": false,
  "devMockPayments": true
}
```

### Test the Application

1. **Register/Login**: Create an account at `http://localhost:3000/register`
2. **Generate Itinerary**: Go to Itinerary page and generate a trip
3. **Search Hotels**: Try searching for hotels
4. **Book Transport**: Search for trains/buses
5. **Test Payment**: Try booking (will use mock mode if `DEV_MOCK_PAYMENTS=true`)

---

## 🔧 Troubleshooting

### Backend won't start
- Check if port 5000 is already in use
- Verify all dependencies are installed: `npm install`
- Check `.env` file exists and has correct values

### MongoDB connection fails
- Verify your connection string is correct
- Check if your IP is whitelisted in MongoDB Atlas
- Make sure password doesn't have special characters (URL encode if needed)

### OpenAI API errors
- Verify your API key is correct
- Check if you have credits in your OpenAI account
- Try using `gpt-3.5-turbo` instead of `gpt-4` (cheaper)

### Frontend can't connect to backend
- Make sure backend is running on port 5000
- Check `frontend/src/utils/api.js` has correct `baseURL`
- Verify CORS is enabled in backend (it should be)

### Payment not working
- Set `DEV_MOCK_PAYMENTS=true` for testing without real payments
- For real payments, add Razorpay keys to `.env`

---

## 📝 API Configuration Summary

| Service | Required | Purpose | Get Key At |
|---------|----------|---------|------------|
| MongoDB | ✅ Yes | Database | [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) |
| OpenAI | ✅ Yes | Itinerary Generation | [OpenAI Platform](https://platform.openai.com/) |
| Google Places | ⚠️ Optional | Location Search | [Google Cloud](https://console.cloud.google.com/) |
| Razorpay | ⚠️ Optional | Payments | [Razorpay](https://razorpay.com/) |

---

## 🎯 Quick Start (Minimal Setup)

If you just want to test the app quickly:

1. **Install dependencies** (both frontend and backend)
2. **Set up MongoDB** (get free connection string)
3. **Get OpenAI key** (required for itinerary)
4. **Create `.env` file** with:
   - `MONGO_URI` (your MongoDB connection)
   - `JWT_SECRET` (any random string)
   - `OPENAI_API_KEY` (your OpenAI key)
   - `DEV_MOCK_PAYMENTS=true` (for testing payments without Razorpay)

5. **Start backend**: `cd backend && npm start`
6. **Start frontend**: `cd frontend && npm start`

That's it! The app will work with mock payments and without Google Places.

---

## 📚 Additional Resources

- [MongoDB Atlas Setup Guide](https://docs.atlas.mongodb.com/getting-started/)
- [OpenAI API Documentation](https://platform.openai.com/docs)
- [Razorpay Integration Guide](https://razorpay.com/docs/payments/server-integration/nodejs/)

---

## 🆘 Need Help?

If you encounter any issues:
1. Check the console logs (both backend and frontend)
2. Verify all environment variables are set correctly
3. Make sure all dependencies are installed
4. Check the `/api/status` endpoint to see what's configured

Happy coding! 🚀





