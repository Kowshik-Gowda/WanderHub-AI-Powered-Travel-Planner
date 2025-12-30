// Test script to verify OpenAI and Google Places APIs
require('dotenv').config();
const OpenAI = require('openai');
const axios = require('axios');

console.log('\n=== API Configuration Check ===\n');

// Check environment variables
console.log('1. Environment Variables:');
console.log('   OPENAI_API_KEY:', process.env.OPENAI_API_KEY ? '✅ Set (' + process.env.OPENAI_API_KEY.substring(0, 20) + '...)' : '❌ Not set');
console.log('   GOOGLE_PLACES_API_KEY:', process.env.GOOGLE_PLACES_API_KEY ? '✅ Set (' + process.env.GOOGLE_PLACES_API_KEY + ')' : '❌ Not set');
console.log('   OPENWEATHER_API_KEY:', process.env.OPENWEATHER_API_KEY ? '✅ Set' : '❌ Not set');

// Test OpenAI
console.log('\n2. Testing OpenAI API:');
if (process.env.OPENAI_API_KEY) {
    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

    client.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: [{ role: 'user', content: 'Say "API test successful" in exactly 3 words' }],
        max_tokens: 20
    })
        .then(response => {
            console.log('   ✅ OpenAI API is WORKING');
            console.log('   Response:', response.choices[0].message.content);
            console.log('   Model:', response.model);

            // Test Google Places after OpenAI
            testGooglePlaces();
        })
        .catch(error => {
            console.error('   ❌ OpenAI API ERROR:', error.message);
            if (error.status === 401) {
                console.error('   → Invalid API key');
            } else if (error.status === 429) {
                console.error('   → Rate limit exceeded or quota exhausted');
            }

            // Test Google Places anyway
            testGooglePlaces();
        });
} else {
    console.log('   ⚠️  OpenAI API key not configured');
    testGooglePlaces();
}

// Test Google Places
function testGooglePlaces() {
    console.log('\n3. Testing Google Places API:');

    const apiKey = process.env.GOOGLE_PLACES_API_KEY;

    if (!apiKey || apiKey === 'your_google_places_api_key_here') {
        console.log('   ⚠️  Google Places API key is placeholder');
        console.log('   → Using mock data fallback (this is expected)');
        console.log('   → To get real data, add a valid Google Places API key to .env');
        showSummary();
        return;
    }

    // Test geocoding
    axios.get('https://maps.googleapis.com/maps/api/geocode/json', {
        params: {
            address: 'Tokyo',
            key: apiKey
        }
    })
        .then(response => {
            if (response.data.status === 'OK') {
                console.log('   ✅ Google Places API is WORKING');
                const location = response.data.results[0].geometry.location;
                console.log('   Test: Geocoded "Tokyo" to', location.lat + ',', location.lng);
            } else if (response.data.status === 'REQUEST_DENIED') {
                console.log('   ❌ Google Places API ERROR: Request denied');
                console.log('   → Check if API key is valid and APIs are enabled');
            } else {
                console.log('   ⚠️  Google Places API returned:', response.data.status);
            }
            showSummary();
        })
        .catch(error => {
            console.error('   ❌ Google Places API ERROR:', error.message);
            showSummary();
        });
}

function showSummary() {
    console.log('\n=== Summary ===');
    console.log('Backend server is using these APIs for itinerary generation.');
    console.log('Check http://localhost:5000/api/status for live status.\n');
}
