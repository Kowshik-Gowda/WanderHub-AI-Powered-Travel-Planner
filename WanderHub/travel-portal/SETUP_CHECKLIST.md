# ✅ Setup Checklist - Travel Portal

Follow this checklist to get your Travel Portal running with all APIs connected.

## 📦 Step 1: Install Dependencies

- [ ] **Backend**: `cd travel-portal/backend && npm install`
- [ ] **Frontend**: `cd travel-portal/frontend && npm install`

## 🔑 Step 2: Get API Keys

### Required APIs:
- [ ] **MongoDB Atlas** - Get free connection string
  - Sign up: https://www.mongodb.com/cloud/atlas
  - Create cluster → Connect → Copy connection string

- [ ] **OpenAI API Key** - Required for itinerary generation
  - Sign up: https://platform.openai.com/
  - Go to API Keys → Create new key
  - Copy key (starts with `sk-`)

### Optional APIs:
- [ ] **Google Places API** - For location search
  - Sign up: https://console.cloud.google.com/
  - Enable Places API → Create API Key

- [ ] **Razorpay** - For payments
  - Sign up: https://razorpay.com/
  - Get Test/Live keys from Dashboard

## ⚙️ Step 3: Configure Environment

- [ ] Copy `.env.example` to `.env`:
  ```bash
  cd travel-portal/backend
  copy .env.example .env
  ```

- [ ] Fill in `.env` file with your values:
  - [ ] `MONGO_URI` - Your MongoDB connection string
  - [ ] `JWT_SECRET` - Generate random string (see below)
  - [ ] `OPENAI_API_KEY` - Your OpenAI key
  - [ ] `GOOGLE_PLACES_API_KEY` - (Optional)
  - [ ] `RAZORPAY_KEY_ID` - (Optional)
  - [ ] `RAZORPAY_KEY_SECRET` - (Optional)
  - [ ] `DEV_MOCK_PAYMENTS=true` - For testing without real payments

**Generate JWT Secret:**
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

## 🚀 Step 4: Start the Application

- [ ] **Start Backend** (Terminal 1):
  ```bash
  cd travel-portal/backend
  npm start
  ```
  ✅ Should see: "Server running on http://localhost:5000"

- [ ] **Start Frontend** (Terminal 2):
  ```bash
  cd travel-portal/frontend
  npm start
  ```
  ✅ Should open: http://localhost:3000

## ✅ Step 5: Verify Setup

- [ ] Check backend status: http://localhost:5000/api/status
  - Should show `dbConnected: true`
  - Should show `hasOpenAIKey: true`

- [ ] Test the app:
  - [ ] Register a new user
  - [ ] Login
  - [ ] Generate an itinerary
  - [ ] Search hotels
  - [ ] Search transport
  - [ ] Test payment (mock mode)

## 🎯 Minimum Setup (Quick Test)

If you just want to test quickly, you only need:

1. ✅ MongoDB connection string
2. ✅ OpenAI API key
3. ✅ Set `DEV_MOCK_PAYMENTS=true` in `.env`

Everything else is optional!

## 📝 Quick Reference

| What | Where to Get | Required? |
|------|--------------|-----------|
| MongoDB | https://www.mongodb.com/cloud/atlas | ✅ Yes |
| OpenAI | https://platform.openai.com/api-keys | ✅ Yes |
| Google Places | https://console.cloud.google.com/ | ⚠️ Optional |
| Razorpay | https://razorpay.com/dashboard | ⚠️ Optional |

## 🆘 Troubleshooting

**Backend won't start?**
- Check if port 5000 is in use
- Verify `.env` file exists
- Check all dependencies installed

**MongoDB connection fails?**
- Verify connection string is correct
- Check IP whitelist in MongoDB Atlas
- URL encode special characters in password

**OpenAI errors?**
- Verify API key is correct
- Check you have credits in OpenAI account
- Try using `gpt-3.5-turbo` model

**Frontend can't connect?**
- Make sure backend is running
- Check `baseURL` in `frontend/src/utils/api.js`

---

**Need detailed instructions?** See [SETUP_GUIDE.md](./SETUP_GUIDE.md)

