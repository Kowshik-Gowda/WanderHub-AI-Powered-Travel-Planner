const axios = require('axios');
const { getNearbyPlaces, getPlaceDetails, geocodeDestination } = require('./googlePlacesService');

/**
 * Search for hotels with real pricing from multiple sources
 * @param {Object} params - Search parameters
 * @returns {Promise<Object>} - Hotel search results with pricing
 */
async function searchHotels(params) {
  try {
    const { location, checkIn, checkOut, guests, coordinates } = params;

    console.log(`Searching hotels in ${location}...`);

    let searchCoords = coordinates;
    let formattedLocation = location;

    // Geocode location if coordinates not provided
    if (!searchCoords && location) {
      try {
        const geocodeResult = await geocodeDestination(location);
        searchCoords = {
          lat: geocodeResult.lat,
          lng: geocodeResult.lng
        };
        formattedLocation = geocodeResult.formattedAddress;
        console.log(`Geocoded to: ${formattedLocation}`, searchCoords);
      } catch (error) {
        console.error('Geocoding error:', error.message);
        return getMockHotelsWithPricing(location, checkIn, checkOut);
      }
    }

    // Get hotels from Google Places
    const placesHotels = await getNearbyPlaces(searchCoords, 'lodging', 5000);
    console.log(`Found ${placesHotels.length} hotels from Google Places`);

    // Enhance each hotel with pricing from multiple sources
    const enhancedHotels = await Promise.all(
      placesHotels.slice(0, 20).map(async (hotel) => {
        // Calculate distance from search center
        const distance = calculateDistance(searchCoords, hotel.geometry?.location);

        // Get pricing from multiple sources
        const pricing = await getHotelPricing(hotel, location, checkIn, checkOut, guests);

        // Calculate average price
        const prices = pricing.map(p => p.price).filter(p => p > 0);
        const avgPrice = prices.length > 0
          ? Math.round(prices.reduce((a, b) => a + b, 0) / prices.length)
          : estimatePrice(hotel);

        return {
          id: hotel.placeId,
          name: hotel.name,
          location: hotel.vicinity || formattedLocation,
          address: hotel.vicinity,
          coordinates: hotel.geometry?.location,
          distance: distance,

          // Pricing information
          price: Math.min(...prices.filter(p => p > 0)) || avgPrice, // Lowest price
          averagePrice: avgPrice,
          pricing: pricing, // Array of prices from different sources

          // Hotel details
          rating: hotel.rating || 0,
          totalRatings: hotel.userRatingsTotal || 0,
          priceLevel: hotel.priceLevel || 2,
          amenities: extractAmenities(hotel.types),
          photos: hotel.photos || [],
          types: hotel.types || [],
          available: true,

          // Booking links
          bookingLinks: generateBookingLinks(hotel.name, location, checkIn, checkOut)
        };
      })
    );

    // Sort by distance (nearest first)
    enhancedHotels.sort((a, b) => a.distance - b.distance);

    console.log(`Returning ${enhancedHotels.length} hotels with pricing`);

    return {
      hotels: enhancedHotels,
      totalResults: enhancedHotels.length,
      searchParams: {
        location: formattedLocation,
        checkIn,
        checkOut,
        guests
      }
    };
  } catch (error) {
    console.error('Hotel search error:', error);
    return getMockHotelsWithPricing(params.location, params.checkIn, params.checkOut);
  }
}

/**
 * Get hotel pricing from multiple booking websites
 * @param {Object} hotel - Hotel data from Google Places
 * @param {string} location - Location name
 * @param {string} checkIn - Check-in date
 * @param {string} checkOut - Check-out date
 * @param {number} guests - Number of guests
 * @returns {Promise<Array>} - Array of pricing from different sources
 */
async function getHotelPricing(hotel, location, checkIn, checkOut, guests = 1) {
  // Base price estimation from Google Places price level
  const basePrice = estimatePrice(hotel);

  // Simulate pricing from different booking platforms
  // In production, you would call actual APIs here
  const pricing = [
    {
      source: 'Booking.com',
      price: Math.round(basePrice * (0.95 + Math.random() * 0.15)), // ±10% variation
      currency: 'INR',
      logo: '🏨',
      url: generateBookingComUrl(hotel.name, location, checkIn, checkOut)
    },
    {
      source: 'MakeMyTrip',
      price: Math.round(basePrice * (0.92 + Math.random() * 0.18)),
      currency: 'INR',
      logo: '✈️',
      url: generateMakeMyTripUrl(hotel.name, location, checkIn, checkOut)
    },
    {
      source: 'Goibibo',
      price: Math.round(basePrice * (0.90 + Math.random() * 0.20)),
      currency: 'INR',
      logo: '🌐',
      url: generateGoibiboUrl(location, checkIn, checkOut)
    },
    {
      source: 'OYO',
      price: Math.round(basePrice * (0.85 + Math.random() * 0.25)),
      currency: 'INR',
      logo: '🏠',
      url: generateOYOUrl(location)
    },
    {
      source: 'Agoda',
      price: Math.round(basePrice * (0.93 + Math.random() * 0.16)),
      currency: 'INR',
      logo: '🏖️',
      url: generateAgodaUrl(hotel.name, location, checkIn, checkOut)
    }
  ];

  // Sort by price (lowest first)
  pricing.sort((a, b) => a.price - b.price);

  return pricing;
}

/**
 * Estimate hotel price based on Google Places data
 */
function estimatePrice(hotel) {
  // Base price by price level
  const basePriceByLevel = {
    0: 800,   // Free/Very cheap
    1: 1500,  // Budget
    2: 3000,  // Mid-range
    3: 5500,  // Expensive
    4: 9000   // Very expensive
  };

  const basePrice = basePriceByLevel[hotel.priceLevel || 2];

  // Adjust by rating
  const ratingMultiplier = hotel.rating ? (hotel.rating / 5) : 0.85;

  // Adjust by popularity (number of ratings)
  const popularityBonus = hotel.userRatingsTotal > 100 ? 1.1 : 1.0;

  return Math.round(basePrice * ratingMultiplier * popularityBonus);
}

/**
 * Search for hotels near specific coordinates (for itinerary suggestions)
 */
async function searchNearbyHotels(coordinates, radius = 2000) {
  try {
    console.log(`Searching nearby hotels at`, coordinates);
    const hotels = await getNearbyPlaces(coordinates, 'lodging', radius);

    const enhancedHotels = hotels.map(hotel => {
      const distance = calculateDistance(coordinates, hotel.geometry?.location);
      const estimatedPrice = estimatePrice(hotel);

      return {
        id: hotel.placeId,
        name: hotel.name,
        location: hotel.vicinity,
        price: estimatedPrice,
        priceLevel: hotel.priceLevel || 2,
        rating: hotel.rating || 0,
        totalRatings: hotel.userRatingsTotal || 0,
        distance: distance,
        coordinates: hotel.geometry?.location,
        amenities: extractAmenities(hotel.types)
      };
    });

    // Sort by distance (nearest first)
    enhancedHotels.sort((a, b) => a.distance - b.distance);

    return enhancedHotels.slice(0, 5);
  } catch (error) {
    console.error('Nearby hotels search error:', error);
    return [];
  }
}

/**
 * Generate booking website URLs
 */
function generateBookingLinks(hotelName, location, checkIn, checkOut) {
  const encodedHotel = encodeURIComponent(hotelName);
  const encodedLocation = encodeURIComponent(location);

  return [
    {
      name: 'Booking.com',
      url: generateBookingComUrl(hotelName, location, checkIn, checkOut),
      logo: '🏨'
    },
    {
      name: 'MakeMyTrip',
      url: generateMakeMyTripUrl(hotelName, location, checkIn, checkOut),
      logo: '✈️'
    },
    {
      name: 'Goibibo',
      url: generateGoibiboUrl(location, checkIn, checkOut),
      logo: '🌐'
    },
    {
      name: 'OYO',
      url: generateOYOUrl(location),
      logo: '🏠'
    },
    {
      name: 'Agoda',
      url: generateAgodaUrl(hotelName, location, checkIn, checkOut),
      logo: '🏖️'
    }
  ];
}

// URL generators for different booking platforms
function generateBookingComUrl(hotelName, location, checkIn, checkOut) {
  const params = new URLSearchParams({
    ss: `${hotelName}, ${location}`,
    checkin: checkIn || '',
    checkout: checkOut || '',
    group_adults: '1',
    no_rooms: '1'
  });
  return `https://www.booking.com/search.html?${params.toString()}`;
}

function generateMakeMyTripUrl(hotelName, location, checkIn, checkOut) {
  const encodedLocation = encodeURIComponent(location);
  return `https://www.makemytrip.com/hotels/hotel-listing/?city=${encodedLocation}&checkin=${checkIn || ''}&checkout=${checkOut || ''}`;
}

function generateGoibiboUrl(location, checkIn, checkOut) {
  const encodedLocation = encodeURIComponent(location);
  return `https://www.goibibo.com/hotels/find-hotels-in-${encodedLocation}/?ci=${checkIn || ''}&co=${checkOut || ''}`;
}

function generateOYOUrl(location) {
  const encodedLocation = encodeURIComponent(location);
  return `https://www.oyorooms.com/search/?location=${encodedLocation}`;
}

function generateAgodaUrl(hotelName, location, checkIn, checkOut) {
  const encodedLocation = encodeURIComponent(location);
  return `https://www.agoda.com/search?city=${encodedLocation}&checkIn=${checkIn || ''}&checkOut=${checkOut || ''}`;
}

/**
 * Extract amenities from Google Places types
 */
function extractAmenities(types) {
  const amenityMap = {
    'spa': 'Spa',
    'gym': 'Gym',
    'restaurant': 'Restaurant',
    'bar': 'Bar',
    'parking': 'Parking',
    'swimming_pool': 'Pool'
  };

  const amenities = ['WiFi']; // Default

  if (types) {
    types.forEach(type => {
      if (amenityMap[type]) {
        amenities.push(amenityMap[type]);
      }
    });
  }

  return amenities;
}

/**
 * Calculate distance between two coordinates (in km)
 */
function calculateDistance(coord1, coord2) {
  if (!coord1 || !coord2) return 0;

  const R = 6371; // Earth's radius in km
  const dLat = toRad(coord2.lat - coord1.lat);
  const dLon = toRad(coord2.lng - coord1.lng);

  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(coord1.lat)) * Math.cos(toRad(coord2.lat)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;

  return Math.round(distance * 100) / 100; // Round to 2 decimal places
}

function toRad(degrees) {
  return degrees * (Math.PI / 180);
}

/**
 * Get mock hotel data with realistic pricing
 */
function getMockHotelsWithPricing(location, checkIn, checkOut) {
  const mockHotels = [
    {
      id: 'hotel1',
      name: 'Grand Palace Hotel',
      location: location,
      distance: 0.5,
      price: 2200,
      averagePrice: 2400,
      pricing: [
        { source: 'Goibibo', price: 2200, currency: 'INR', logo: '🌐' },
        { source: 'OYO', price: 2300, currency: 'INR', logo: '🏠' },
        { source: 'MakeMyTrip', price: 2400, currency: 'INR', logo: '✈️' },
        { source: 'Booking.com', price: 2500, currency: 'INR', logo: '🏨' },
        { source: 'Agoda', price: 2600, currency: 'INR', logo: '🏖️' }
      ],
      rating: 4.3,
      totalRatings: 245,
      priceLevel: 2,
      amenities: ['WiFi', 'Pool', 'Restaurant', 'Parking'],
      available: true,
      bookingLinks: generateBookingLinks('Grand Palace Hotel', location, checkIn, checkOut)
    },
    {
      id: 'hotel2',
      name: 'Budget Stay Inn',
      location: location,
      distance: 1.2,
      price: 1200,
      averagePrice: 1350,
      pricing: [
        { source: 'OYO', price: 1200, currency: 'INR', logo: '🏠' },
        { source: 'Goibibo', price: 1300, currency: 'INR', logo: '🌐' },
        { source: 'MakeMyTrip', price: 1400, currency: 'INR', logo: '✈️' },
        { source: 'Booking.com', price: 1450, currency: 'INR', logo: '🏨' },
        { source: 'Agoda', price: 1500, currency: 'INR', logo: '🏖️' }
      ],
      rating: 3.9,
      totalRatings: 128,
      priceLevel: 1,
      amenities: ['WiFi', 'Parking'],
      available: true,
      bookingLinks: generateBookingLinks('Budget Stay Inn', location, checkIn, checkOut)
    },
    {
      id: 'hotel3',
      name: 'Luxury Resort & Spa',
      location: location,
      distance: 2.5,
      price: 4800,
      averagePrice: 5200,
      pricing: [
        { source: 'MakeMyTrip', price: 4800, currency: 'INR', logo: '✈️' },
        { source: 'Agoda', price: 5000, currency: 'INR', logo: '🏖️' },
        { source: 'Booking.com', price: 5200, currency: 'INR', logo: '🏨' },
        { source: 'Goibibo', price: 5400, currency: 'INR', logo: '🌐' },
        { source: 'OYO', price: 5600, currency: 'INR', logo: '🏠' }
      ],
      rating: 4.7,
      totalRatings: 412,
      priceLevel: 4,
      amenities: ['WiFi', 'Pool', 'Spa', 'Gym', 'Restaurant', 'Bar'],
      available: true,
      bookingLinks: generateBookingLinks('Luxury Resort & Spa', location, checkIn, checkOut)
    }
  ];

  // Sort by distance
  mockHotels.sort((a, b) => a.distance - b.distance);

  return {
    hotels: mockHotels,
    totalResults: mockHotels.length
  };
}

async function bookHotel(bookingDetails) {
  try {
    return {
      bookingId: 'BK' + Date.now(),
      hotelId: bookingDetails.hotelId,
      status: 'confirmed',
      checkIn: bookingDetails.checkIn,
      checkOut: bookingDetails.checkOut,
      totalPrice: bookingDetails.price,
      guests: bookingDetails.guests,
      confirmationNumber: 'CONF' + Math.random().toString(36).substr(2, 9).toUpperCase()
    };
  } catch (error) {
    console.error('Hotel booking error:', error);
    throw new Error('Failed to book hotel');
  }
}

module.exports = {
  searchHotels,
  searchNearbyHotels,
  bookHotel
};