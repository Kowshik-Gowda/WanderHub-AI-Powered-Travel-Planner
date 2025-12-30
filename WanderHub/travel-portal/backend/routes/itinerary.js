const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const User = require('../models/User'); // Import User model
const { generateItinerary: generateWithOpenAI } = require('../services/openaiService');
const { generateItinerary: generateWithGroq } = require('../services/groqService');
const { geocodeDestination, getNearbyPlaces } = require('../services/googlePlacesService');
const { getForecast, getPackingSuggestions } = require('../services/weatherService');

function filterRestaurantsByDiet(restaurants, dietaryPreference) {
  if (!restaurants || restaurants.length === 0) return [];

  const vegKeywords = [
    'vegetarian', 'vegan', 'plant-based', 'salad', 'juice', 'organic',
    'health', 'green', 'garden', 'veggie', 'herbivore'
  ];

  if (dietaryPreference === 'veg') {
    return restaurants.filter(restaurant => {
      const name = (restaurant.name || '').toLowerCase();
      const types = restaurant.types || [];
      const hasVegKeyword = vegKeywords.some(keyword => name.includes(keyword));
      const isVegFriendly = types.includes('cafe') || types.includes('bakery');
      return hasVegKeyword || isVegFriendly;
    });
  } else if (dietaryPreference === 'non-veg') {
    return restaurants.filter(restaurant => {
      const name = (restaurant.name || '').toLowerCase();
      const isPurelyVeg = vegKeywords.some(keyword =>
        name.includes(keyword) &&
        (name.includes('only') || name.includes('pure') || name.includes('100%'))
      );
      return !isPurelyVeg;
    });
  }

  return restaurants;
}

router.post('/generate-itinerary', auth, async (req, res) => {
  try {
    const { origin, destination, startDate, endDate, budget, preferences, days, dietaryPreference } = req.body || {};

    if (!destination) {
      return res.status(400).json({ message: 'Destination is required' });
    }

    let tripDays = days || 3;
    if (startDate && endDate) {
      const start = new Date(startDate);
      const end = new Date(endDate);
      const diffTime = Math.abs(end - start);
      // Calculate inclusive days: (end - start) + 1 day
      tripDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;

      // Ensure reasonable limits for AI context
      if (tripDays > 10) tripDays = 10;
      if (tripDays < 1) tripDays = 1;
    }

    console.log(`Generating itinerary for ${destination}, ${tripDays} days`);
    console.log(`Dietary preference: ${dietaryPreference || 'not specified'}`);

    let destinationCoords = null;
    let formattedAddress = destination;

    try {
      const geocodeResult = await geocodeDestination(destination);
      destinationCoords = {
        lat: geocodeResult.lat,
        lng: geocodeResult.lng
      };
      formattedAddress = geocodeResult.formattedAddress;
      console.log(`Geocoded ${destination} to:`, destinationCoords);
    } catch (geocodeError) {
      console.error('Geocoding error:', geocodeError.message);
    }

    let weatherData = null;
    let packingSuggestions = [];

    if (destinationCoords) {
      try {
        weatherData = await getForecast(destinationCoords.lat, destinationCoords.lng, tripDays);
        console.log(`Retrieved ${weatherData.length} days of weather forecast`);

        if (weatherData.length > 0) {
          packingSuggestions = getPackingSuggestions(weatherData[0]);
        }
      } catch (weatherError) {
        console.error('Weather API error:', weatherError.message);
      }
    }

    let placesData = null;
    let restaurantData = null;

    if (destinationCoords) {
      try {
        placesData = await getNearbyPlaces(destinationCoords, 'tourist_attraction', 10000);
        console.log(`Found ${placesData.length} nearby attractions`);

        const isFoodFocused = preferences && /food|restaurant|dining|cuisine|culinary|eat|cafe|coffee/i.test(preferences);

        if (isFoodFocused || dietaryPreference) {
          try {
            restaurantData = await getNearbyPlaces(destinationCoords, 'restaurant', 5000);
            console.log(`Found ${restaurantData.length} nearby restaurants`);

            if (dietaryPreference && dietaryPreference !== 'both') {
              const originalCount = restaurantData.length;
              restaurantData = filterRestaurantsByDiet(restaurantData, dietaryPreference);
              console.log(`Filtered to ${restaurantData.length} ${dietaryPreference} restaurants (from ${originalCount})`);
            }
          } catch (restaurantError) {
            console.error('Restaurant API error:', restaurantError.message);
          }
        }
      } catch (placesError) {
        console.error('Places API error:', placesError.message);
      }
    }

    let itineraryContent;
    let aiService = 'OpenAI';

    try {
      console.log('Attempting to generate itinerary with OpenAI...');
      itineraryContent = await generateWithOpenAI({
        destination,
        days: tripDays,
        preferences: preferences || 'general travel',
        budget: budget || 'moderate',
        weatherData,
        placesData,
        restaurantData,
        origin,
        dietaryPreference: dietaryPreference || 'both'
      });
      console.log('✅ Successfully generated itinerary with OpenAI');
    } catch (openaiError) {
      console.warn('⚠️ OpenAI failed:', openaiError.message);
      console.log('🔄 Falling back to Groq...');

      try {
        itineraryContent = await generateWithGroq({
          destination,
          days: tripDays,
          preferences: preferences || 'general travel',
          budget: budget || 'moderate',
          weatherData,
          placesData,
          restaurantData,
          origin,
          dietaryPreference: dietaryPreference || 'both'
        });
        aiService = 'Groq';
        console.log('✅ Successfully generated itinerary with Groq (fallback)');
      } catch (groqError) {
        console.error('❌ Both OpenAI and Groq failed');
        console.error('OpenAI error:', openaiError.message);
        console.error('Groq error:', groqError.message);

        itineraryContent = {
          destination: destination,
          overview: `A ${tripDays}-day trip to ${destination}`,
          days: [],
          totalEstimatedCost: 'N/A',
          packingList: packingSuggestions.length > 0 ? packingSuggestions : ['Comfortable clothing', 'Travel documents'],
          travelTips: ['Plan ahead', 'Check weather', 'Book accommodations']
        };
        aiService = 'Fallback';
      }
    }

    console.log(`📊 Itinerary generated using: ${aiService}`);

    // Attach weather data to each day in the itinerary
    if (itineraryContent && itineraryContent.days && weatherData && weatherData.length > 0) {
      itineraryContent.days.forEach((day, index) => {
        if (weatherData[index]) {
          day.weather = {
            tempMax: weatherData[index].tempMax,
            tempMin: weatherData[index].tempMin,
            description: weatherData[index].description
          };
        }
      });
      console.log('✅ Weather data attached to itinerary days');
    }

    const result = {
      destination: formattedAddress,
      origin: origin || 'Not specified',
      startDate: startDate || 'Not specified',
      endDate: endDate || 'Not specified',
      days: tripDays,
      budget: budget || 'Not specified',
      preferences: preferences || 'Not specified',
      dietaryPreference: dietaryPreference || 'both',
      coordinates: destinationCoords,

      itinerary: itineraryContent,
      aiService: aiService,

      weather: weatherData || [],
      packingSuggestions: packingSuggestions,

      generatedAt: new Date().toISOString(),
      dataQuality: {
        hasWeather: Boolean(weatherData && weatherData.length > 0),
        hasPlaces: Boolean(placesData && placesData.length > 0),
        hasAI: Boolean(itineraryContent && aiService !== 'Fallback'),
        hasCoordinates: Boolean(destinationCoords)
      }
    };

    res.json(result);
  } catch (err) {
    console.error('Itinerary generation error:', err);
    res.status(500).json({
      message: 'Itinerary generation failed',
      error: err.message,
      details: 'Please check server logs for more information'
    });
  }
});

router.get('/weather', auth, async (req, res) => {
  try {
    const { lat, lng, days } = req.query;

    if (!lat || !lng) {
      return res.status(400).json({ message: 'Latitude and longitude are required' });
    }

    const forecast = await getForecast(parseFloat(lat), parseFloat(lng), parseInt(days) || 5);
    res.json({ forecast });
  } catch (error) {
    console.error('Weather endpoint error:', error);
    res.status(500).json({ message: 'Failed to fetch weather data', error: error.message });
  }
});

router.get('/places/search', auth, async (req, res) => {
  try {
    const { query, lat, lng } = req.query;

    if (!query) {
      return res.status(400).json({ message: 'Search query is required' });
    }

    const { searchPlaces } = require('../services/googlePlacesService');
    const location = (lat && lng) ? { lat: parseFloat(lat), lng: parseFloat(lng) } : null;
    const places = await searchPlaces(query, location);

    res.json({ places });
  } catch (error) {
    console.error('Places search endpoint error:', error);
    res.status(500).json({ message: 'Failed to search places', error: error.message });
  }
});

// POST /api/itinerary/save - Save a generated trip
router.post('/save', auth, async (req, res) => {
  try {
    const { name, data } = req.body;

    if (!data) {
      return res.status(400).json({ message: 'Trip data is required' });
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    user.savedTrips.push({
      name: name || data.destination || 'Untitled Trip',
      data: data,
      createdAt: new Date()
    });

    await user.save();
    res.json({ message: 'Trip saved successfully', tripId: user.savedTrips[user.savedTrips.length - 1]._id });
  } catch (error) {
    console.error('Save trip error:', error);
    res.status(500).json({ message: 'Failed to save trip' });
  }
});

// GET /api/itinerary/saved - Get all saved trips
router.get('/saved', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json(user.savedTrips.reverse()); // Newest first
  } catch (error) {
    console.error('Fetch saved trips error:', error);
    res.status(500).json({ message: 'Failed to fetch saved trips' });
  }
});

module.exports = router;
