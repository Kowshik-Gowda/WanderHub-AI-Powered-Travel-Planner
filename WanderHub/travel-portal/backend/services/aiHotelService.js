const Groq = require('groq-sdk');

const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY || process.env.OPENAI_API_KEY
});

/**
 * Use AI to generate realistic hotel recommendations for a location
 * @param {Object} params - Search parameters
 * @returns {Promise<Object>} - Hotel search results
 */
async function searchHotelsWithAI(params) {
    try {
        const { location, checkIn, checkOut, guests = 2 } = params;

        console.log(`🤖 Using AI to search hotels in ${location}...`);

        // Check if we have an API key
        if (!process.env.GROQ_API_KEY && !process.env.OPENAI_API_KEY) {
            console.warn('⚠️  No AI API key found. Using fallback mock data.');
            return generateFallbackHotels(location, checkIn, checkOut, guests);
        }

        const prompt = `You are a hotel recommendation expert. Generate a JSON array of 8-12 realistic hotels in ${location}, India.

For each hotel, provide:
- name: Real or realistic hotel name (include ${location} in some names)
- location: Specific area/neighborhood in ${location}
- rating: 3.5 to 5.0 (realistic distribution)
- totalRatings: 50 to 800
- pricePerNight: Price in INR (₹800 to ₹12000, varied)
- priceLevel: 1-4 (budget to luxury)
- amenities: Array of 3-6 amenities (WiFi, Pool, Spa, Gym, Restaurant, Bar, Parking, etc.)
- distance: Distance from city center in km (0.5 to 8.0)
- description: Brief 1-sentence description
- address: Realistic address in ${location}

Make the hotels diverse (budget, mid-range, luxury). Use real hotel chains where appropriate (Taj, ITC, Marriott, Hyatt, Radisson, etc.) mixed with local boutique hotels.

Return ONLY valid JSON array, no markdown, no explanation.`;

        const completion = await groq.chat.completions.create({
            messages: [
                {
                    role: 'system',
                    content: 'You are a hotel recommendation API. Return only valid JSON arrays with no markdown formatting.'
                },
                {
                    role: 'user',
                    content: prompt
                }
            ],
            model: 'llama-3.3-70b-versatile',
            temperature: 0.8,
            max_tokens: 3000
        });

        const responseText = completion.choices[0]?.message?.content || '[]';

        // Clean up the response - remove markdown code blocks if present
        let cleanedResponse = responseText.trim();
        if (cleanedResponse.startsWith('```json')) {
            cleanedResponse = cleanedResponse.replace(/```json\n?/g, '').replace(/```\n?/g, '');
        } else if (cleanedResponse.startsWith('```')) {
            cleanedResponse = cleanedResponse.replace(/```\n?/g, '');
        }

        const aiHotels = JSON.parse(cleanedResponse);

        console.log(`✅ AI generated ${aiHotels.length} hotels for ${location}`);

        // Transform AI hotels to our format with pricing
        const enhancedHotels = aiHotels.map((hotel, index) => {
            const basePrice = hotel.pricePerNight || estimatePriceFromLevel(hotel.priceLevel || 2);
            const pricing = generatePricingOptions(basePrice, hotel.name, location, checkIn, checkOut);

            return {
                id: `ai_hotel_${location.toLowerCase()}_${index}`,
                name: hotel.name,
                location: hotel.location || `${location} City Center`,
                address: hotel.address || hotel.location || location,
                coordinates: generateCoordinatesForLocation(location, index),
                distance: hotel.distance || (Math.random() * 7 + 0.5).toFixed(1),

                // Pricing
                price: Math.min(...pricing.map(p => p.price)),
                averagePrice: basePrice,
                pricing: pricing,

                // Hotel details
                rating: hotel.rating || (3.5 + Math.random() * 1.5),
                totalRatings: hotel.totalRatings || Math.floor(Math.random() * 500 + 50),
                priceLevel: hotel.priceLevel || 2,
                amenities: hotel.amenities || ['WiFi', 'Parking', 'Restaurant'],
                description: hotel.description || `Comfortable stay in ${location}`,
                photos: [],
                types: ['lodging', 'point_of_interest'],
                available: true,

                // Booking links
                bookingLinks: generateBookingLinks(hotel.name, location, checkIn, checkOut),

                // AI generated flag
                aiGenerated: true
            };
        });

        // Sort by rating and price
        enhancedHotels.sort((a, b) => {
            // Prioritize highly rated hotels
            if (Math.abs(a.rating - b.rating) > 0.3) {
                return b.rating - a.rating;
            }
            // Then by distance
            return parseFloat(a.distance) - parseFloat(b.distance);
        });

        return {
            hotels: enhancedHotels,
            totalResults: enhancedHotels.length,
            searchParams: {
                location,
                checkIn,
                checkOut,
                guests
            },
            source: 'AI-Generated'
        };

    } catch (error) {
        console.error('❌ AI hotel search error:', error.message);
        console.log('Falling back to generated mock data...');
        return generateFallbackHotels(params.location, params.checkIn, params.checkOut, params.guests);
    }
}

/**
 * Generate pricing options from different booking platforms
 */
function generatePricingOptions(basePrice, hotelName, location, checkIn, checkOut) {
    return [
        {
            source: 'Goibibo',
            price: Math.round(basePrice * (0.90 + Math.random() * 0.10)),
            currency: 'INR',
            logo: '🌐',
            url: generateGoibiboUrl(location, checkIn, checkOut)
        },
        {
            source: 'MakeMyTrip',
            price: Math.round(basePrice * (0.92 + Math.random() * 0.12)),
            currency: 'INR',
            logo: '✈️',
            url: generateMakeMyTripUrl(hotelName, location, checkIn, checkOut)
        },
        {
            source: 'Booking.com',
            price: Math.round(basePrice * (0.95 + Math.random() * 0.15)),
            currency: 'INR',
            logo: '🏨',
            url: generateBookingComUrl(hotelName, location, checkIn, checkOut)
        },
        {
            source: 'Agoda',
            price: Math.round(basePrice * (0.93 + Math.random() * 0.14)),
            currency: 'INR',
            logo: '🏖️',
            url: generateAgodaUrl(hotelName, location, checkIn, checkOut)
        },
        {
            source: 'OYO',
            price: Math.round(basePrice * (0.85 + Math.random() * 0.20)),
            currency: 'INR',
            logo: '🏠',
            url: generateOYOUrl(location, checkIn, checkOut)
        }
    ].sort((a, b) => a.price - b.price);
}

/**
 * Estimate price from price level
 */
function estimatePriceFromLevel(priceLevel) {
    const basePrices = {
        1: 1200,
        2: 2500,
        3: 5000,
        4: 9000
    };
    return basePrices[priceLevel] || 2500;
}

/**
 * Generate realistic coordinates for a location
 */
function generateCoordinatesForLocation(location, index) {
    const cityCoords = {
        'mumbai': { lat: 19.0760, lng: 72.8777 },
        'delhi': { lat: 28.7041, lng: 77.1025 },
        'bangalore': { lat: 12.9716, lng: 77.5946 },
        'bengaluru': { lat: 12.9716, lng: 77.5946 },
        'chennai': { lat: 13.0827, lng: 80.2707 },
        'kolkata': { lat: 22.5726, lng: 88.3639 },
        'hyderabad': { lat: 17.3850, lng: 78.4867 },
        'pune': { lat: 18.5204, lng: 73.8567 },
        'jaipur': { lat: 26.9124, lng: 75.7873 },
        'goa': { lat: 15.2993, lng: 74.1240 },
        'mysore': { lat: 12.2958, lng: 76.6394 },
        'agra': { lat: 27.1767, lng: 78.0081 }
    };

    const baseCoords = cityCoords[location.toLowerCase()] || { lat: 20.5937, lng: 78.9629 };

    // Add small random offset for each hotel
    return {
        lat: baseCoords.lat + (Math.random() - 0.5) * 0.05,
        lng: baseCoords.lng + (Math.random() - 0.5) * 0.05
    };
}

/**
 * Fallback: Generate hotels without AI
 */
function generateFallbackHotels(location, checkIn, checkOut, guests) {
    const hotelPrefixes = ['Grand', 'Royal', 'Palace', 'Heritage', 'Luxury', 'Comfort', 'Premium', 'Elite', 'Imperial', 'Majestic', 'The', 'Hotel'];
    const hotelTypes = ['Hotel', 'Resort', 'Inn', 'Suites', 'Lodge', 'Residency', 'Plaza', 'Towers', 'Retreat', 'Paradise'];
    const suffixes = ['& Spa', '& Resort', 'Boutique', 'Grand', 'Deluxe', ''];

    const hotels = [];
    const numHotels = 8 + Math.floor(Math.random() * 4);

    for (let i = 0; i < numHotels; i++) {
        const prefix = hotelPrefixes[i % hotelPrefixes.length];
        const type = hotelTypes[i % hotelTypes.length];
        const suffix = suffixes[i % suffixes.length];
        const name = `${prefix} ${location} ${type} ${suffix}`.trim();

        const priceLevel = (i % 4) + 1;
        const basePrice = estimatePriceFromLevel(priceLevel);
        const pricing = generatePricingOptions(basePrice, name, location, checkIn, checkOut);

        hotels.push({
            id: `fallback_${location.toLowerCase()}_${i}`,
            name: name,
            location: `${location} - Zone ${String.fromCharCode(65 + (i % 5))}`,
            address: `${i + 1}, Main Road, ${location}`,
            coordinates: generateCoordinatesForLocation(location, i),
            distance: (Math.random() * 7 + 0.5).toFixed(1),
            price: Math.min(...pricing.map(p => p.price)),
            averagePrice: basePrice,
            pricing: pricing,
            rating: (3.5 + Math.random() * 1.5).toFixed(1),
            totalRatings: Math.floor(Math.random() * 500 + 50),
            priceLevel: priceLevel,
            amenities: ['WiFi', 'Parking', 'Restaurant', 'Room Service'].slice(0, 2 + (i % 3)),
            description: `Comfortable accommodation in ${location}`,
            photos: [],
            types: ['lodging'],
            available: true,
            bookingLinks: generateBookingLinks(name, location, checkIn, checkOut),
            aiGenerated: false
        });
    }

    return {
        hotels: hotels,
        totalResults: hotels.length,
        searchParams: { location, checkIn, checkOut, guests },
        source: 'Fallback'
    };
}

// Booking URL generators
function generateBookingLinks(hotelName, location, checkIn, checkOut) {
    return [
        { name: 'Booking.com', url: generateBookingComUrl(hotelName, location, checkIn, checkOut), logo: '🏨' },
        { name: 'MakeMyTrip', url: generateMakeMyTripUrl(hotelName, location, checkIn, checkOut), logo: '✈️' },
        { name: 'Goibibo', url: generateGoibiboUrl(location, checkIn, checkOut), logo: '🌐' },
        { name: 'OYO', url: generateOYOUrl(location, checkIn, checkOut), logo: '🏠' },
        { name: 'Agoda', url: generateAgodaUrl(hotelName, location, checkIn, checkOut), logo: '🏖️' }
    ];
}

function generateBookingComUrl(hotelName, location, checkIn, checkOut) {
    // Format dates for Booking.com (YYYY-MM-DD format)
    const formattedCheckIn = formatDateForBooking(checkIn);
    const formattedCheckOut = formatDateForBooking(checkOut);

    const params = new URLSearchParams({
        ss: `${hotelName}, ${location}, India`,
        checkin: formattedCheckIn,
        checkout: formattedCheckOut,
        group_adults: '2',
        no_rooms: '1',
        group_children: '0'
    });
    return `https://www.booking.com/searchresults.html?${params.toString()}`;
}

function generateMakeMyTripUrl(hotelName, location, checkIn, checkOut) {
    // MakeMyTrip uses DD-MM-YYYY format
    const formattedCheckIn = formatDateForMakeMyTrip(checkIn);
    const formattedCheckOut = formatDateForMakeMyTrip(checkOut);
    const encodedLocation = encodeURIComponent(location);
    const encodedHotel = encodeURIComponent(hotelName);

    return `https://www.makemytrip.com/hotels/hotel-listing/?checkin=${formattedCheckIn}&checkout=${formattedCheckOut}&city=${encodedLocation}&country=IN&searchText=${encodedHotel}&roomStayQualifier=2e0e`;
}

function generateGoibiboUrl(location, checkIn, checkOut) {
    // Goibibo uses YYYYMMDD format
    const formattedCheckIn = formatDateForGoibibo(checkIn);
    const formattedCheckOut = formatDateForGoibibo(checkOut);
    const encodedLocation = encodeURIComponent(location.toLowerCase().replace(/\s+/g, '-'));

    return `https://www.goibibo.com/hotels/${encodedLocation}-hotels/?ci=${formattedCheckIn}&co=${formattedCheckOut}&cc=IN&roomGuest=2-0-0`;
}

function generateOYOUrl(location, checkIn, checkOut) {
    // OYO uses YYYY-MM-DD format
    const formattedCheckIn = formatDateForBooking(checkIn);
    const formattedCheckOut = formatDateForBooking(checkOut);
    const encodedLocation = encodeURIComponent(location);

    return `https://www.oyorooms.com/search/?location=${encodedLocation}&checkin=${formattedCheckIn}&checkout=${formattedCheckOut}&guests=2&rooms=1`;
}

function generateAgodaUrl(hotelName, location, checkIn, checkOut) {
    // Agoda uses YYYY-MM-DD format
    const formattedCheckIn = formatDateForBooking(checkIn);
    const formattedCheckOut = formatDateForBooking(checkOut);
    const encodedLocation = encodeURIComponent(location);
    const encodedHotel = encodeURIComponent(hotelName);

    return `https://www.agoda.com/search?city=${encodedLocation}&checkIn=${formattedCheckIn}&checkOut=${formattedCheckOut}&rooms=1&adults=2&children=0&searchText=${encodedHotel}`;
}

// Date formatting helper functions
function formatDateForBooking(dateString) {
    if (!dateString) {
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        return tomorrow.toISOString().split('T')[0]; // YYYY-MM-DD
    }

    // If already in YYYY-MM-DD format, return as is
    if (/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
        return dateString;
    }

    // Try to parse and format
    const date = new Date(dateString);
    if (!isNaN(date.getTime())) {
        return date.toISOString().split('T')[0];
    }

    return dateString;
}

function formatDateForMakeMyTrip(dateString) {
    if (!dateString) {
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        const day = String(tomorrow.getDate()).padStart(2, '0');
        const month = String(tomorrow.getMonth() + 1).padStart(2, '0');
        const year = tomorrow.getFullYear();
        return `${month}${day}${year}`; // MMDDYYYY
    }

    const date = new Date(dateString);
    if (!isNaN(date.getTime())) {
        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const year = date.getFullYear();
        return `${month}${day}${year}`; // MMDDYYYY
    }

    return dateString;
}

function formatDateForGoibibo(dateString) {
    if (!dateString) {
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        const day = String(tomorrow.getDate()).padStart(2, '0');
        const month = String(tomorrow.getMonth() + 1).padStart(2, '0');
        const year = tomorrow.getFullYear();
        return `${year}${month}${day}`; // YYYYMMDD
    }

    const date = new Date(dateString);
    if (!isNaN(date.getTime())) {
        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const year = date.getFullYear();
        return `${year}${month}${day}`; // YYYYMMDD
    }

    return dateString;
}

module.exports = {
    searchHotelsWithAI,
    generateFallbackHotels
};
