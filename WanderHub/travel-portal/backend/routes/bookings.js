const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const mongoose = require('mongoose');
const { searchHotelsWithAI } = require('../services/aiHotelService');
const { searchHotels, searchNearbyHotels, bookHotel } = require('../services/hotelService');
const { searchTransportWithAI } = require('../services/aiTransportService');
const { bookTransport } = require('../services/transportService');
const Booking = require('../models/Booking');

// GET /api/bookings/hotels/search - AI-Powered Hotel Search
router.get('/hotels/search', auth, async (req, res) => {
  try {
    console.log('🔍 Hotel search request:', req.query);

    // Use AI-powered hotel search
    const hotels = await searchHotelsWithAI(req.query);

    console.log(`✅ Returning ${hotels.hotels?.length || 0} hotels`);
    res.json(hotels);
  } catch (error) {
    console.error('❌ Hotel search error:', error);
    res.status(500).json({ message: 'Failed to search hotels', error: error.message });
  }
});

// GET /api/bookings/hotels/nearby - Search hotels near specific coordinates
router.get('/hotels/nearby', auth, async (req, res) => {
  try {
    const { lat, lng, radius } = req.query;
    if (!lat || !lng) {
      return res.status(400).json({ message: 'Latitude and longitude are required' });
    }

    const hotels = await searchNearbyHotels(
      { lat: parseFloat(lat), lng: parseFloat(lng) },
      parseInt(radius) || 2000
    );
    res.json({ hotels });
  } catch (error) {
    console.error('Nearby hotels search error:', error);
    res.status(500).json({ message: 'Failed to search nearby hotels' });
  }
});

// POST /api/bookings/hotels/book
router.post('/hotels/book', auth, async (req, res) => {
  try {
    // Save to DB
    const newBooking = new Booking({
      user: req.user.id,
      type: 'hotel',
      details: req.body,
      amount: req.body.totalPrice || req.body.price || 0,
      status: 'confirmed',
      referenceId: 'BK' + Date.now()
    });

    await newBooking.save();

    res.json({
      bookingId: newBooking.referenceId,
      dbId: newBooking._id,
      hotelId: req.body.hotelId,
      status: 'confirmed',
      checkIn: req.body.checkIn,
      checkOut: req.body.checkOut,
      totalPrice: newBooking.amount,
      guests: req.body.guests,
      confirmationNumber: 'CONF' + Math.random().toString(36).substr(2, 9).toUpperCase()
    });
  } catch (error) {
    console.error('Hotel booking error:', error);
    res.status(500).json({ message: 'Failed to book hotel' });
  }
});

// GET /api/bookings/transport/search - AI-Powered Transport Search (Trains, Buses, Flights)
router.get('/transport/search', auth, async (req, res) => {
  try {
    console.log('🔍 Transport search request:', req.query);

    // Use AI-powered transport search
    const transport = await searchTransportWithAI(req.query);

    console.log(`✅ Returning ${transport.trains?.length || 0} trains, ${transport.buses?.length || 0} buses, ${transport.flights?.length || 0} flights`);
    res.json(transport);
  } catch (error) {
    console.error('❌ Transport search error:', error);
    res.status(500).json({ message: 'Failed to search transport', error: error.message });
  }
});

// GET /api/bookings/trains/search - Legacy endpoint (redirects to unified transport search)
router.get('/trains/search', auth, async (req, res) => {
  try {
    console.log('🔍 Train search request:', req.query);
    const transport = await searchTransportWithAI({ ...req.query, transportType: 'trains' });
    res.json({ trains: transport.trains || [] });
  } catch (error) {
    console.error('❌ Train search error:', error);
    res.status(500).json({ message: 'Failed to search trains', error: error.message });
  }
});

// GET /api/bookings/buses/search - Legacy endpoint (redirects to unified transport search)
router.get('/buses/search', auth, async (req, res) => {
  try {
    console.log('🔍 Bus search request:', req.query);
    const transport = await searchTransportWithAI({ ...req.query, transportType: 'buses' });
    res.json({ buses: transport.buses || [] });
  } catch (error) {
    console.error('❌ Bus search error:', error);
    res.status(500).json({ message: 'Failed to search buses', error: error.message });
  }
});

// GET /api/bookings/flights/search - New endpoint for flights
router.get('/flights/search', auth, async (req, res) => {
  try {
    console.log('🔍 Flight search request:', req.query);
    const transport = await searchTransportWithAI({ ...req.query, transportType: 'flights' });
    res.json({ flights: transport.flights || [] });
  } catch (error) {
    console.error('❌ Flight search error:', error);
    res.status(500).json({ message: 'Failed to search flights', error: error.message });
  }
});

// POST /api/bookings/transport/book
router.post('/transport/book', auth, async (req, res) => {
  try {
    // Save to DB
    const newBooking = new Booking({
      user: req.user.id,
      type: 'transport',
      details: req.body,
      amount: req.body.totalPrice || req.body.price || 0,
      status: 'confirmed',
      referenceId: 'TB' + Date.now()
    });

    await newBooking.save();

    res.json({
      bookingId: newBooking.referenceId,
      dbId: newBooking._id,
      transportId: req.body.transportId,
      type: req.body.type,
      status: 'confirmed',
      departure: req.body.departure,
      arrival: req.body.arrival,
      passengers: req.body.passengers,
      totalPrice: newBooking.amount
    });
  } catch (error) {
    console.error('Transport booking error:', error);
    res.status(500).json({ message: 'Failed to book transport' });
  }
});

// GET /api/bookings/history - Get user's booking history
router.get('/history', auth, async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user.id }).sort({ bookingDate: -1 });
    res.json(bookings);
  } catch (error) {
    console.error('Fetch history error:', error);
    res.status(500).json({ message: 'Failed to fetch booking history' });
  }
});

module.exports = router;