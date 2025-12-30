// backend/services/googlePlacesService.js
const axios = require('axios');

const GOOGLE_PLACES_API_KEY = process.env.GOOGLE_PLACES_API_KEY || null;
const PLACES_API_URL = 'https://maps.googleapis.com/maps/api/place';
const GEOCODING_API_URL = 'https://maps.googleapis.com/maps/api/geocode';

/**
 * Geocode a destination name to get coordinates
 * @param {string} destination - Destination name
 * @returns {Promise<Object>} Coordinates and formatted address
 */
async function geocodeDestination(destination) {
  if (!GOOGLE_PLACES_API_KEY) {
    console.warn('⚠️  Google Places API key not configured. Using location-specific mock data.');
    console.warn('   To use real data: Enable billing on your Google Cloud Project and add a valid API key to .env');
    return getMockGeocode(destination);
  }

  try {
    const response = await axios.get(`${GEOCODING_API_URL}/json`, {
      params: {
        address: destination,
        key: GOOGLE_PLACES_API_KEY
      }
    });

    if (response.data.status === 'OK' && response.data.results.length > 0) {
      const result = response.data.results[0];
      return {
        lat: result.geometry.location.lat,
        lng: result.geometry.location.lng,
        formattedAddress: result.formatted_address,
        placeId: result.place_id
      };
    } else {
      if (response.data.status === 'REQUEST_DENIED') {
        console.warn('⚠️  Google Places API request denied. Likely billing not enabled. Using mock data.');
        console.warn('   Error:', response.data.error_message);
      } else {
        console.warn('Geocoding failed:', response.data.status);
      }
      return getMockGeocode(destination);
    }
  } catch (error) {
    console.error('Geocoding API Error:', error.message);
    return getMockGeocode(destination);
  }
}

/**
 * Search for places using text query
 * @param {string} query - Search query
 * @param {Object} location - Optional location {lat, lng}
 * @returns {Promise<Array>} Array of places
 */
async function searchPlaces(query, location = null) {
  if (!GOOGLE_PLACES_API_KEY) {
    console.warn('Google Places API key not configured, using mock data');
    return getMockPlaces(query);
  }

  try {
    const params = {
      query,
      key: GOOGLE_PLACES_API_KEY
    };

    if (location) {
      params.location = `${location.lat},${location.lng}`;
      params.radius = 5000;
    }

    const response = await axios.get(`${PLACES_API_URL}/textsearch/json`, { params });

    if (response.data.status === 'OK') {
      return response.data.results.map(place => ({
        placeId: place.place_id,
        name: place.name,
        address: place.formatted_address,
        rating: place.rating,
        userRatingsTotal: place.user_ratings_total,
        location: place.geometry.location,
        types: place.types,
        photos: place.photos ? place.photos.map(p => p.photo_reference) : [],
        priceLevel: place.price_level
      }));
    } else {
      console.warn('Places search failed:', response.data.status);
      return getMockPlaces(query);
    }
  } catch (error) {
    console.error('Google Places API Error:', error.message);
    return getMockPlaces(query);
  }
}

/**
 * Get detailed information about a specific place
 * @param {string} placeId - Google Place ID
 * @returns {Promise<Object>} Place details
 */
async function getPlaceDetails(placeId) {
  if (!GOOGLE_PLACES_API_KEY) {
    console.warn('Google Places API key not configured');
    return null;
  }

  try {
    const response = await axios.get(`${PLACES_API_URL}/details/json`, {
      params: {
        place_id: placeId,
        fields: 'name,formatted_address,rating,reviews,photos,opening_hours,price_level,website,formatted_phone_number',
        key: GOOGLE_PLACES_API_KEY
      }
    });

    if (response.data.status === 'OK') {
      return response.data.result;
    } else {
      console.warn('Place details failed:', response.data.status);
      return null;
    }
  } catch (error) {
    console.error('Google Places API Error:', error.message);
    return null;
  }
}

/**
 * Get nearby places of a specific type
 * @param {Object} location - {lat, lng}
 * @param {string} type - Place type (e.g., 'restaurant', 'tourist_attraction')
 * @param {number} radius - Search radius in meters
 * @returns {Promise<Array>} Array of nearby places
 */
async function getNearbyPlaces(location, type = 'tourist_attraction', radius = 5000) {
  if (!GOOGLE_PLACES_API_KEY) {
    console.warn('⚠️  Google Places API key not configured. Using location-specific mock data.');
    return getMockPlaces(`${type} nearby`);
  }

  try {
    const response = await axios.get(`${PLACES_API_URL}/nearbysearch/json`, {
      params: {
        location: `${location.lat},${location.lng}`,
        radius,
        type,
        key: GOOGLE_PLACES_API_KEY
      }
    });

    if (response.data.status === 'OK') {
      return response.data.results.map(place => ({
        placeId: place.place_id,
        name: place.name,
        vicinity: place.vicinity,
        rating: place.rating,
        userRatingsTotal: place.user_ratings_total,
        geometry: {
          location: place.geometry.location
        },
        types: place.types,
        photos: place.photos ? place.photos.map(p => p.photo_reference) : [],
        priceLevel: place.price_level,
        openNow: place.opening_hours?.open_now
      }));
    } else {
      if (response.data.status === 'REQUEST_DENIED') {
        console.warn('⚠️  Google Places API request denied. Billing not enabled on Google Cloud Project.');
        console.warn('   Using location-specific mock hotel data instead.');
        console.warn('   Error:', response.data.error_message);
      } else {
        console.warn('Nearby places search failed:', response.data.status);
      }
      return getMockPlaces(`${type} nearby`);
    }
  } catch (error) {
    console.error('Google Places API Error:', error.message);
    return getMockPlaces(`${type} nearby`);
  }
}

/**
 * Mock geocoding data for when API is not available
 */
function getMockGeocode(destination) {
  // Comprehensive mock coordinates for common destinations (especially Indian cities)
  const mockCoordinates = {
    // International
    'paris': { lat: 48.8566, lng: 2.3522 },
    'london': { lat: 51.5074, lng: -0.1278 },
    'tokyo': { lat: 35.6762, lng: 139.6503 },
    'new york': { lat: 40.7128, lng: -74.0060 },
    'dubai': { lat: 25.2048, lng: 55.2708 },
    'rome': { lat: 41.9028, lng: 12.4964 },
    'barcelona': { lat: 41.3851, lng: 2.1734 },
    'sydney': { lat: -33.8688, lng: 151.2093 },

    // Indian Cities
    'mysore': { lat: 12.2958, lng: 76.6394 },
    'bangalore': { lat: 12.9716, lng: 77.5946 },
    'bengaluru': { lat: 12.9716, lng: 77.5946 },
    'mumbai': { lat: 19.0760, lng: 72.8777 },
    'delhi': { lat: 28.7041, lng: 77.1025 },
    'new delhi': { lat: 28.6139, lng: 77.2090 },
    'kolkata': { lat: 22.5726, lng: 88.3639 },
    'chennai': { lat: 13.0827, lng: 80.2707 },
    'hyderabad': { lat: 17.3850, lng: 78.4867 },
    'pune': { lat: 18.5204, lng: 73.8567 },
    'ahmedabad': { lat: 23.0225, lng: 72.5714 },
    'jaipur': { lat: 26.9124, lng: 75.7873 },
    'surat': { lat: 21.1702, lng: 72.8311 },
    'lucknow': { lat: 26.8467, lng: 80.9462 },
    'kanpur': { lat: 26.4499, lng: 80.3319 },
    'nagpur': { lat: 21.1458, lng: 79.0882 },
    'indore': { lat: 22.7196, lng: 75.8577 },
    'thane': { lat: 19.2183, lng: 72.9781 },
    'bhopal': { lat: 23.2599, lng: 77.4126 },
    'visakhapatnam': { lat: 17.6868, lng: 83.2185 },
    'pimpri-chinchwad': { lat: 18.6298, lng: 73.7997 },
    'patna': { lat: 25.5941, lng: 85.1376 },
    'vadodara': { lat: 22.3072, lng: 73.1812 },
    'ghaziabad': { lat: 28.6692, lng: 77.4538 },
    'ludhiana': { lat: 30.9010, lng: 75.8573 },
    'agra': { lat: 27.1767, lng: 78.0081 },
    'nashik': { lat: 19.9975, lng: 73.7898 },
    'faridabad': { lat: 28.4089, lng: 77.3178 },
    'meerut': { lat: 28.9845, lng: 77.7064 },
    'rajkot': { lat: 22.3039, lng: 70.8022 },
    'varanasi': { lat: 25.3176, lng: 82.9739 },
    'srinagar': { lat: 34.0837, lng: 74.7973 },
    'amritsar': { lat: 31.6340, lng: 74.8723 },
    'allahabad': { lat: 25.4358, lng: 81.8463 },
    'prayagraj': { lat: 25.4358, lng: 81.8463 },
    'ranchi': { lat: 23.3441, lng: 85.3096 },
    'howrah': { lat: 22.5958, lng: 88.2636 },
    'coimbatore': { lat: 11.0168, lng: 76.9558 },
    'jabalpur': { lat: 23.1815, lng: 79.9864 },
    'gwalior': { lat: 26.2183, lng: 78.1828 },
    'vijayawada': { lat: 16.5062, lng: 80.6480 },
    'jodhpur': { lat: 26.2389, lng: 73.0243 },
    'madurai': { lat: 9.9252, lng: 78.1198 },
    'raipur': { lat: 21.2514, lng: 81.6296 },
    'kota': { lat: 25.2138, lng: 75.8648 },
    'chandigarh': { lat: 30.7333, lng: 76.7794 },
    'guwahati': { lat: 26.1445, lng: 91.7362 },
    'thiruvananthapuram': { lat: 8.5241, lng: 76.9366 },
    'trivandrum': { lat: 8.5241, lng: 76.9366 },
    'kochi': { lat: 9.9312, lng: 76.2673 },
    'cochin': { lat: 9.9312, lng: 76.2673 },
    'mangalore': { lat: 12.9141, lng: 74.8560 },
    'pondicherry': { lat: 11.9416, lng: 79.8083 },
    'puducherry': { lat: 11.9416, lng: 79.8083 },
    'goa': { lat: 15.2993, lng: 74.1240 },
    'shimla': { lat: 31.1048, lng: 77.1734 },
    'manali': { lat: 32.2396, lng: 77.1887 },
    'darjeeling': { lat: 27.0410, lng: 88.2663 },
    'ooty': { lat: 11.4102, lng: 76.6950 },
    'udaipur': { lat: 24.5854, lng: 73.7125 },
    'mount abu': { lat: 24.5926, lng: 72.7156 }
  };

  const destLower = destination.toLowerCase();
  const coords = mockCoordinates[destLower];

  // If not found in predefined list, generate coordinates based on name hash
  if (!coords) {
    // Generate a seed from the destination name
    const seed = destination.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);

    // Generate pseudo-random but consistent coordinates for India (roughly)
    // India spans: Lat 8°N to 35°N, Lng 68°E to 97°E
    const lat = 8 + ((seed % 270) / 10); // 8 to 35
    const lng = 68 + (((seed * 7) % 290) / 10); // 68 to 97

    return {
      lat: Math.round(lat * 10000) / 10000,
      lng: Math.round(lng * 10000) / 10000,
      formattedAddress: destination,
      placeId: 'mock_place_id',
      isMock: true
    };
  }

  return {
    lat: coords.lat,
    lng: coords.lng,
    formattedAddress: destination,
    placeId: 'mock_place_id',
    isMock: true
  };
}

/**
 * Mock places data - generates location-specific data
 */
function getMockPlaces(query) {
  // Extract location name from query (remove 'lodging nearby', 'hotel', etc.)
  const locationName = query.replace(/lodging|nearby|hotel|hotels/gi, '').trim();

  // Generate a seed from the location name for consistent but unique data
  const seed = locationName.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);

  // Location-specific hotel name prefixes and suffixes
  const prefixes = ['Grand', 'Royal', 'Palace', 'Heritage', 'Luxury', 'Comfort', 'Premium', 'Elite', 'Imperial', 'Majestic'];
  const types = ['Hotel', 'Resort', 'Inn', 'Suites', 'Lodge', 'Residency', 'Plaza', 'Towers'];
  const suffixes = ['& Spa', 'Retreat', 'Paradise', 'Haven', 'Oasis', 'Sanctuary'];

  // Generate 5-10 unique hotels for this location
  const numHotels = 5 + (seed % 6);
  const hotels = [];

  for (let i = 0; i < numHotels; i++) {
    const hotelSeed = seed + i * 137; // Use prime number for better distribution
    const prefix = prefixes[hotelSeed % prefixes.length];
    const type = types[(hotelSeed * 7) % types.length];
    const useSuffix = (hotelSeed % 3) === 0;
    const suffix = useSuffix ? ` ${suffixes[(hotelSeed * 11) % suffixes.length]}` : '';

    // Generate location-specific name
    const hotelName = `${prefix} ${locationName} ${type}${suffix}`;

    // Generate consistent but varied ratings
    const rating = 3.5 + ((hotelSeed % 25) / 10); // 3.5 to 6.0, then capped at 5.0
    const cappedRating = Math.min(5.0, rating);

    // Generate price level (0-4)
    const priceLevel = (hotelSeed % 5);

    // Generate user ratings total
    const userRatingsTotal = 50 + (hotelSeed % 500);

    // Generate varied coordinates based on location
    const latOffset = ((hotelSeed % 100) - 50) / 1000; // ±0.05 degrees
    const lngOffset = (((hotelSeed * 13) % 100) - 50) / 1000;

    hotels.push({
      placeId: `mock_${locationName}_${i}`,
      name: hotelName,
      vicinity: `${locationName} - ${i + 1} km from center`,
      rating: Math.round(cappedRating * 10) / 10,
      userRatingsTotal: userRatingsTotal,
      geometry: {
        location: {
          lat: latOffset,
          lng: lngOffset
        }
      },
      types: ['lodging', 'point_of_interest'],
      photos: [],
      priceLevel: priceLevel,
      openNow: (hotelSeed % 2) === 0,
      isMock: true
    });
  }

  return hotels;
}

module.exports = {
  geocodeDestination,
  searchPlaces,
  getPlaceDetails,
  getNearbyPlaces
};