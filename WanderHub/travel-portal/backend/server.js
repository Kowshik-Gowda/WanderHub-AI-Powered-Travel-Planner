// server.js
require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const authRoutes = require('./routes/auth');
const itineraryRoutes = require('./routes/itinerary');
const paymentRoutes = require('./routes/payments');
const chatbotRoutes = require('./routes/chatbot');

const app = express();
const BASE_PORT = parseInt(process.env.PORT, 10) || 5000;
const MAX_PORT_RETRIES = 5;

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Validate required environment variables (warn only)
const requiredEnvVars = [
  'MONGO_URI',
  'JWT_SECRET',
  'OPENAI_API_KEY',
  'GOOGLE_PLACES_API_KEY',
  'RAZORPAY_KEY_ID',
  'RAZORPAY_KEY_SECRET'
];

requiredEnvVars.forEach(envVar => {
  if (!process.env[envVar]) {
    console.warn(`Warning: ${envVar} is not set in environment variables`);
  }
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api', itineraryRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/bookings', require('./routes/bookings'));
app.use('/api/chatbot', chatbotRoutes);

app.get('/', (req, res) => res.send({ status: 'ok', message: 'Travel Portal API' }));

// Status endpoint to help frontend/devs see whether external integrations are configured
app.get('/api/status', (req, res) => {
  const dbConnected = mongoose && mongoose.connection && mongoose.connection.readyState === 1;
  let hasRazorpayKeys = false;
  try {
    const razorpayService = require('./services/razorpayService');
    hasRazorpayKeys = razorpayService.hasRazorpayKeys && razorpayService.hasRazorpayKeys();
  } catch (e) {
    // ignore
  }

  res.json({
    api: 'travel-portal',
    dbConnected,
    hasRazorpayKeys,
    hasOpenAIKey: Boolean(process.env.OPENAI_API_KEY),
    hasGooglePlacesKey: Boolean(process.env.GOOGLE_PLACES_API_KEY),
    devMockPayments: Boolean(process.env.DEV_MOCK_PAYMENTS && process.env.DEV_MOCK_PAYMENTS.toLowerCase() === 'true')
  });
});

// Helper to attempt listening and handle EADDRINUSE by retrying on next port
function tryListen(startPort = BASE_PORT, attemptsLeft = MAX_PORT_RETRIES) {
  const port = startPort;
  const server = app.listen(port, () => {
    console.log(`\n✅ Server running on http://localhost:${port}`);
    if (port !== BASE_PORT) {
      console.log(`⚠️  Note: Port ${BASE_PORT} was in use, using port ${port} instead.`);
      console.log(`⚠️  Update your frontend .env file: REACT_APP_API_URL=http://localhost:${port}\n`);
    }
  });

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.error(`Port ${port} is in use.`);
      server.close(); // ensure we free resources for the next attempt
      if (attemptsLeft > 0) {
        const nextPort = port + 1;
        console.log(`Attempting to listen on port ${nextPort} (attempts left: ${attemptsLeft - 1})`);
        // small delay to allow OS to release sockets
        setTimeout(() => tryListen(nextPort, attemptsLeft - 1), 250);
      } else {
        console.error(`No available ports found after ${MAX_PORT_RETRIES} retries. Exiting.`);
        process.exit(1);
      }
    } else {
      console.error('Server error:', err);
      process.exit(1);
    }
  });

  return server;
}

// Start server helper which will be called after DB connect or on DB failure/no URI
function startServer() {
  // Start trying from BASE_PORT
  tryListen(BASE_PORT, MAX_PORT_RETRIES);
}

// Connect to MongoDB if MONGO_URI is provided
if (process.env.MONGO_URI) {
  mongoose
    .connect(process.env.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
    .then(() => {
      console.log('Connected to MongoDB');
      startServer();
    })
    .catch((err) => {
      console.error('MongoDB connection error:', err.message);
      console.warn('Starting server without DB connection for development/testing.');
      startServer();
    });
} else {
  console.warn('MONGO_URI not set — starting server without DB connection');
  startServer();
}

// Graceful shutdown
function shutdown(signal) {
  console.log(`\nReceived ${signal}. Shutting down gracefully...`);
  try {
    mongoose.connection && mongoose.connection.close(false, () => {
      console.log('MongoDB connection closed.');
    });
  } catch (e) {
    // ignore
  }
  // give a short time for connections to close, then exit
  setTimeout(() => process.exit(0), 500);
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

// Export app for testing if needed
module.exports = app;
