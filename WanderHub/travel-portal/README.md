# Travel Portal (scaffold)

This repository contains a starter scaffold for a travel planning and booking portal.

Folder structure (strict):

- travel-portal/
  - frontend/  (React app)
    - package.json
    - src/
      - index.js
      - App.js
      - components/
        - HomePage.js
        - TripPlanner.js
        - HotelBooking.js
        - Chatbot.js
        - ItineraryGenerator.js
  - backend/   (Node/Express server)
    - package.json
    - server.js
    - models/
      - User.js
    - routes/
      - auth.js
      - itinerary.js
    - .env.sample

Quick start (local development):

1. Backend
   - cd backend
   - npm install
   - copy `.env.sample` to `.env` and fill values (MONGO_URI, JWT_SECRET, API keys)
   - npm run dev  # or npm start
   - **Note:** Check the console output for the port number (default: 5000, may use 5001, 5002, etc. if port is in use)

2. Frontend
   - cd frontend
   - npm install
   - **Important:** If backend is running on a port other than 5000, create a `.env` file with:
     ```
     REACT_APP_API_URL=http://localhost:PORT_NUMBER
     ```
     (Replace PORT_NUMBER with the actual backend port from step 1)
   - npm start

**Port Configuration:** See [PORT_CONFIGURATION.md](./PORT_CONFIGURATION.md) for detailed port configuration instructions.

Notes and next steps:
- The frontend package.json here is a minimal list of dependencies to avoid relying on CRA bootstrapping; you can instead run `npx create-react-app .` in `frontend` if you prefer a full setup.
- The backend has stubbed routes for auth and itinerary generation. Replace the itinerary stub with real OpenAI + Google Places + events + weather integrations.
- Add secure payment routes (Stripe) and provider integrations for hotels/transportation.
- Implement Dialogflow or connect OpenAI chat for a richer chatbot experience.

This scaffold focuses on correct folder placement and working import paths; it intentionally leaves external API integration and secrets to be configured separately.
