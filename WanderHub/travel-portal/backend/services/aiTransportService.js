const Groq = require('groq-sdk');

const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY || process.env.OPENAI_API_KEY
});

/**
 * AI-powered transport search for trains, buses, and flights
 * @param {Object} params - Search parameters
 * @returns {Promise<Object>} - Transport search results
 */
async function searchTransportWithAI(params) {
    try {
        const { origin, destination, date, passengers = 2, transportType = 'all' } = params;

        console.log(`🤖 Using AI to search transport from ${origin} to ${destination}...`);

        // Check if we have an API key
        if (!process.env.GROQ_API_KEY && !process.env.OPENAI_API_KEY) {
            console.warn('⚠️  No AI API key found. Using fallback mock data.');
            return generateFallbackTransport(origin, destination, date, passengers, transportType);
        }

        const prompt = `You are a transport booking expert for India. Generate realistic transport options from ${origin} to ${destination} for ${date}.

CRITICAL INSTRUCTION:
1. Analyze geographical feasibility.
2. If the destination is INTERNATIONAL (outside India) or requires crossing an ocean (e.g. India to USA, India to France, India to Sri Lanka), you MUST return empty arrays [] for "trains" and "buses".
3. ONLY provide flights for international or intercontinental routes.
4. Do NOT hallucinate trains/buses for impossible routes (e.g. "Bangalore to Paris Express" is INVALID).

Generate JSON with these transport types:

**TRAINS** (5-7 options, ONLY if feasible):
- name: Real Indian train names (Rajdhani, Shatabdi, Duronto, Express, Superfast, etc.)
- number: Realistic train numbers (12345, 22456, etc.)
- departure: { station: "${origin}", time: "HH:MM AM/PM" }
- arrival: { station: "${destination}", time: "HH:MM AM/PM" }
- duration: "Xh YYm" (realistic travel time)
- price: Price in INR for different classes
- classes: Array of available classes (1A, 2A, 3A, SL, etc.)
- available: true/false
- type: "Express", "Superfast", "Mail", etc.

**BUSES** (5-7 options, ONLY if feasible):
- operator: Real bus operators (RedBus, VRL, SRS, Orange, etc.)
- name: Service name
- departure: { station: "${origin}", time: "HH:MM AM/PM" }
- arrival: { station: "${destination}", time: "HH:MM AM/PM" }
- duration: "Xh YYm"
- price: Price in INR (₹400-₹2000)
- type: "AC Sleeper", "Non-AC Seater", "Volvo AC", etc.
- available: true/false
- amenities: ["WiFi", "Charging Point", "Water Bottle", etc.]

**FLIGHTS** (3-5 options):
- airline: Real airlines (IndiGo, Air India, SpiceJet, Vistara, Emirates, Lufthansa, etc.)
- flightNumber: Realistic flight numbers (6E-123, AI-456, etc.)
- departure: { airport: "${origin} Airport", time: "HH:MM AM/PM" }
- arrival: { airport: "${destination} Airport", time: "HH:MM AM/PM" }
- duration: "Xh YYm" (realistic flight time)
- price: Price in INR (₹3000-₹150000)
- class: "Economy", "Business"
- stops: 0 or 1
- available: true/false

Make travel times realistic based on actual distances. Return ONLY valid JSON, no markdown.

Format:
{
  "trains": [...],
  "buses": [...],
  "flights": [...]
}`;

        const completion = await groq.chat.completions.create({
            messages: [
                {
                    role: 'system',
                    content: 'You are a transport booking API for India. Return only valid JSON with no markdown formatting.'
                },
                {
                    role: 'user',
                    content: prompt
                }
            ],
            model: 'llama-3.3-70b-versatile',
            temperature: 0.8,
            max_tokens: 4000
        });

        const responseText = completion.choices[0]?.message?.content || '{}';

        // Clean up the response
        let cleanedResponse = responseText.trim();
        if (cleanedResponse.startsWith('```json')) {
            cleanedResponse = cleanedResponse.replace(/```json\n?/g, '').replace(/```\n?/g, '');
        } else if (cleanedResponse.startsWith('```')) {
            cleanedResponse = cleanedResponse.replace(/```\n?/g, '');
        }

        const aiTransport = JSON.parse(cleanedResponse);

        // EXTRA SAFETY CHECK: Prevent hallucinated trains/buses for international destinations
        const internationalPlaces = [
            'Paris', 'London', 'New York', 'Dubai', 'Singapore', 'Bangkok',
            'USA', 'UK', 'France', 'Germany', 'Australia', 'Canada', 'Europe',
            'Colombo', 'Sri Lanka', 'Nepal', 'Bhutan', 'Maldives', 'Thailand', 'Bali', 'Tokyo', 'Japan'
        ];

        const isInternational = internationalPlaces.some(place =>
            destination.toLowerCase().includes(place.toLowerCase())
        );

        if (isInternational) {
            console.log('🌍 Detected International destination. Forcing empty trains/buses to prevent hallucination.');
            aiTransport.trains = [];
            aiTransport.buses = [];
        }

        console.log(`✅ AI generated ${aiTransport.trains?.length || 0} trains, ${aiTransport.buses?.length || 0} buses, ${aiTransport.flights?.length || 0} flights`);

        // Enhance with booking links
        const result = {
            trains: (aiTransport.trains || []).map((train, idx) => ({
                ...train,
                id: `train_${origin}_${destination}_${idx}`,
                bookingLinks: generateTrainBookingLinks(train.name, origin, destination, date, passengers),
                aiGenerated: true
            })),
            buses: (aiTransport.buses || []).map((bus, idx) => ({
                ...bus,
                id: `bus_${origin}_${destination}_${idx}`,
                bookingLinks: generateBusBookingLinks(origin, destination, date, passengers),
                aiGenerated: true
            })),
            flights: (aiTransport.flights || []).map((flight, idx) => ({
                ...flight,
                id: `flight_${origin}_${destination}_${idx}`,
                bookingLinks: generateFlightBookingLinks(origin, destination, date, passengers),
                aiGenerated: true
            })),
            searchParams: { origin, destination, date, passengers },
            source: 'AI-Generated'
        };

        return result;

    } catch (error) {
        console.error('❌ AI transport search error:', error.message);
        console.log('Falling back to generated mock data...');
        return generateFallbackTransport(params.origin, params.destination, params.date, params.passengers, params.transportType);
    }
}

/**
 * Generate fallback transport data without AI
 */
function generateFallbackTransport(origin, destination, date, passengers, transportType = 'all') {
    // Basic check for international destinations to avoid silly fallback data
    const internationalPlaces = [
        'Paris', 'London', 'New York', 'Dubai', 'Singapore', 'Bangkok',
        'USA', 'UK', 'France', 'Germany', 'Australia', 'Canada', 'Europe',
        'Colombo', 'Sri Lanka', 'Nepal', 'Bhutan', 'Maldives', 'Thailand', 'Bali', 'Tokyo', 'Japan'
    ];

    const isInternational = internationalPlaces.some(place =>
        destination.toLowerCase().includes(place.toLowerCase())
    );

    let trains = [];
    let buses = [];

    // Only generate trains and buses if NOT international
    if (!isInternational) {
        trains = [
            {
                id: 'train_1',
                name: `${origin}-${destination} Express`,
                number: '12345',
                departure: { station: origin, time: '06:00 AM' },
                arrival: { station: destination, time: '02:00 PM' },
                duration: '8h 00m',
                price: { '1A': 2500, '2A': 1800, '3A': 1200, 'SL': 400 },
                classes: ['1A', '2A', '3A', 'SL'],
                available: true,
                type: 'Express',
                bookingLinks: generateTrainBookingLinks(`${origin}-${destination} Express`, origin, destination, date, passengers)
            },
            {
                id: 'train_2',
                name: `${origin}-${destination} Superfast`,
                number: '22456',
                departure: { station: origin, time: '10:00 AM' },
                arrival: { station: destination, time: '04:00 PM' },
                duration: '6h 00m',
                price: { '1A': 3000, '2A': 2200, '3A': 1500, 'SL': 500 },
                classes: ['1A', '2A', '3A', 'SL'],
                available: true,
                type: 'Superfast',
                bookingLinks: generateTrainBookingLinks(`${origin}-${destination} Superfast`, origin, destination, date, passengers)
            },
            {
                id: 'train_3',
                name: `${origin}-${destination} Mail`,
                number: '11234',
                departure: { station: origin, time: '08:30 PM' },
                arrival: { station: destination, time: '06:30 AM' },
                duration: '10h 00m',
                price: { '2A': 1500, '3A': 1000, 'SL': 350 },
                classes: ['2A', '3A', 'SL'],
                available: true,
                type: 'Mail',
                bookingLinks: generateTrainBookingLinks(`${origin}-${destination} Mail`, origin, destination, date, passengers)
            }
        ];

        buses = [
            {
                id: 'bus_1',
                operator: 'VRL Travels',
                name: 'VRL AC Sleeper',
                departure: { station: origin, time: '09:00 PM' },
                arrival: { station: destination, time: '06:00 AM' },
                duration: '9h 00m',
                price: 1200,
                type: 'AC Sleeper',
                available: true,
                amenities: ['WiFi', 'Charging Point', 'Water Bottle', 'Blanket'],
                bookingLinks: generateBusBookingLinks(origin, destination, date, passengers)
            },
            {
                id: 'bus_2',
                operator: 'SRS Travels',
                name: 'SRS Volvo AC',
                departure: { station: origin, time: '10:30 PM' },
                arrival: { station: destination, time: '07:00 AM' },
                duration: '8h 30m',
                price: 1500,
                type: 'Volvo AC',
                available: true,
                amenities: ['WiFi', 'Charging Point', 'Water Bottle', 'Snacks'],
                bookingLinks: generateBusBookingLinks(origin, destination, date, passengers)
            },
            {
                id: 'bus_3',
                operator: 'Orange Travels',
                name: 'Orange Non-AC Seater',
                departure: { station: origin, time: '07:00 AM' },
                arrival: { station: destination, time: '05:00 PM' },
                duration: '10h 00m',
                price: 600,
                type: 'Non-AC Seater',
                available: true,
                amenities: ['Water Bottle'],
                bookingLinks: generateBusBookingLinks(origin, destination, date, passengers)
            }
        ];
    }

    const flights = [
        {
            id: 'flight_1',
            airline: 'IndiGo',
            flightNumber: '6E-123',
            departure: { airport: `${origin} Airport`, time: '07:00 AM' },
            arrival: { airport: `${destination} Airport`, time: '09:30 AM' },
            duration: '2h 30m',
            price: 4500,
            class: 'Economy',
            stops: 0,
            available: true,
            bookingLinks: generateFlightBookingLinks(origin, destination, date, passengers)
        },
        {
            id: 'flight_2',
            airline: 'Air India',
            flightNumber: 'AI-456',
            departure: { airport: `${origin} Airport`, time: '02:00 PM' },
            arrival: { airport: `${destination} Airport`, time: '04:45 PM' },
            duration: '2h 45m',
            price: 6500,
            class: 'Economy',
            stops: 0,
            available: true,
            bookingLinks: generateFlightBookingLinks(origin, destination, date, passengers)
        },
        {
            id: 'flight_3',
            airline: 'SpiceJet',
            flightNumber: 'SG-789',
            departure: { airport: `${origin} Airport`, time: '06:30 PM' },
            arrival: { airport: `${destination} Airport`, time: '09:00 PM' },
            duration: '2h 30m',
            price: 3800,
            class: 'Economy',
            stops: 0,
            available: true,
            bookingLinks: generateFlightBookingLinks(origin, destination, date, passengers)
        }
    ];

    return {
        trains,
        buses,
        flights,
        searchParams: { origin, destination, date, passengers },
        source: 'Fallback'
    };
}

// Booking link generators
function generateTrainBookingLinks(trainName, origin, destination, date, passengers = 1) {
    const ddmmyyyy = formatDateDDMMYYYY(date); // 21122024
    const yyyymmdd = formatDateYYYYMMDD(date); // 2024-12-21

    return [
        {
            name: 'Ixigo',
            url: `https://www.ixigo.com/trains/search?from=${encodeURIComponent(origin)}&to=${encodeURIComponent(destination)}&date=${ddmmyyyy}`,
            logo: '🚆'
        },
        {
            name: 'MakeMyTrip',
            url: `https://www.makemytrip.com/railways/listing?classCode=&className=All+Classes&date=${yyyymmdd.replace(/-/g, '')}&destStn=${encodeURIComponent(destination)}&srcStn=${encodeURIComponent(origin)}`,
            logo: '✈️'
        },
        {
            name: 'EaseMyTrip',
            url: `https://www.easemytrip.com/railways/trains-between-stations?from=${encodeURIComponent(origin)}&to=${encodeURIComponent(destination)}&date=${ddmmyyyy}`,
            logo: '🎫'
        }
    ];
}

function generateBusBookingLinks(origin, destination, date, passengers = 1) {
    const ddmmyyyy_dashed = formatDateDD_MM_YYYY(date); // 21-12-2024

    return [
        {
            name: 'RedBus',
            url: `https://www.redbus.in/bus-tickets/${origin.toLowerCase()}-to-${destination.toLowerCase()}?fromCityName=${encodeURIComponent(origin)}&toCityName=${encodeURIComponent(destination)}&onward=${ddmmyyyy_dashed}&busType=Any`,
            logo: '🚌'
        },
        {
            name: 'AbhiBus',
            url: `https://www.abhibus.com/bus_search/${encodeURIComponent(origin)}/${encodeURIComponent(destination)}/${ddmmyyyy_dashed}`,
            logo: '🚍'
        },
        {
            name: 'MakeMyTrip',
            url: `https://www.makemytrip.com/bus/search/${encodeURIComponent(origin)}/${encodeURIComponent(destination)}/${ddmmyyyy_dashed}`,
            logo: '✈️'
        }
    ];
}

function generateFlightBookingLinks(origin, destination, date, passengers = 1) {
    const yyyymmdd = formatDateYYYYMMDD(date); // 2024-12-21

    return [
        {
            name: 'Skyscanner',
            url: `https://www.skyscanner.co.in/transport/flights/${origin}/${destination}/${yyyymmdd.replace(/-/g, '').slice(2)}/?adults=${passengers}`,
            logo: '✈️'
        },
        {
            name: 'Kayak',
            url: `https://www.kayak.co.in/flights/${origin}-${destination}/${yyyymmdd}/${passengers}adults`,
            logo: '🚣'
        },
        {
            name: 'Cleartrip',
            url: `https://www.cleartrip.com/flights/results?from=${encodeURIComponent(origin)}&to=${encodeURIComponent(destination)}&depart_date=${formatDateDD_MM_YYYY(date).replace(/-/g, '/')}&adults=${passengers}&childs=0&infants=0`,
            logo: '🛫'
        },
        {
            name: 'Google Flights',
            url: `https://www.google.com/travel/flights?q=Flights%20to%20${encodeURIComponent(destination)}%20from%20${encodeURIComponent(origin)}%20on%20${yyyymmdd}%20with%20${passengers}%20passengers`,
            logo: '🔍'
        }
    ];
}

// Date formatting functions
function formatDateDD_MM_YYYY(dateString) {
    // Returns: 21-12-2024
    const yyyymmdd = formatDateYYYYMMDD(dateString);
    const [year, month, day] = yyyymmdd.split('-');
    return `${day}-${month}-${year}`;
}

// Date formatting functions
function formatDateYYYYMMDD(dateString) {
    // Returns: 2024-12-21
    if (!dateString) {
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        return tomorrow.toISOString().split('T')[0];
    }

    if (/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
        return dateString;
    }

    const date = new Date(dateString);
    if (!isNaN(date.getTime())) {
        return date.toISOString().split('T')[0];
    }

    return dateString;
}

function formatDateDDMMYYYY(dateString) {
    // Returns: 21122024
    const yyyymmdd = formatDateYYYYMMDD(dateString);
    const [year, month, day] = yyyymmdd.split('-');
    return `${day}${month}${year}`;
}

function formatDateForBooking(dateString) {
    // Default to YYYY-MM-DD format
    return formatDateYYYYMMDD(dateString);
}

module.exports = {
    searchTransportWithAI,
    generateFallbackTransport
};
