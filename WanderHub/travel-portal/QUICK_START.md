# Quick Start Guide - Travel Portal

## 🚀 Get Running in 5 Minutes

### 1. Install Dependencies
```bash
# Backend
cd travel-portal/backend
npm install

# Frontend (new terminal)
cd travel-portal/frontend
npm install
```

### 2. Create Environment File
```bash
cd travel-portal/backend
copy .env.example .env
```

### 3. Fill in .env (Minimum Required)
```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=any_random_string_here
OPENAI_API_KEY=sk-your_openai_key
DEV_MOCK_PAYMENTS=true
```

### 4. Start Servers
```bash
# Terminal 1 - Backend
cd travel-portal/backend
npm start

# Terminal 2 - Frontend
cd travel-portal/frontend
npm start
```

### 5. Open Browser
Visit: `http://localhost:3000`

---

## 📋 What You Need

1. **MongoDB Atlas** (Free) - [Get connection string](https://www.mongodb.com/cloud/atlas)
2. **OpenAI API Key** (Required) - [Get key](https://platform.openai.com/api-keys)

That's it! Everything else is optional.

---

## ✅ Verify Setup

Visit: `http://localhost:5000/api/status`

Should show:
```json
{
  "dbConnected": true,
  "hasOpenAIKey": true,
  "devMockPayments": true
}
```

---

For detailed setup, see [SETUP_GUIDE.md](./SETUP_GUIDE.md)





