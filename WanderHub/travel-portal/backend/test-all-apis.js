// Comprehensive API Test Script
require('dotenv').config();
const axios = require('axios');

console.log('\n╔════════════════════════════════════════════════════════════╗');
console.log('║         WanderHub API Connection Test                     ║');
console.log('╚════════════════════════════════════════════════════════════╝\n');

const results = {
    openai: { status: 'unknown', message: '' },
    googlePlaces: { status: 'unknown', message: '' },
    openWeather: { status: 'unknown', message: '' }
};

// Test 1: Check Environment Variables
console.log('📋 STEP 1: Checking Environment Variables\n');
console.log('   OPENAI_API_KEY:', process.env.OPENAI_API_KEY ?
    `✅ Set (${process.env.OPENAI_API_KEY.substring(0, 15)}...)` : '❌ NOT SET');
console.log('   GOOGLE_PLACES_API_KEY:', process.env.GOOGLE_PLACES_API_KEY ?
    (process.env.GOOGLE_PLACES_API_KEY === 'your_google_places_api_key_here' ?
        '⚠️  PLACEHOLDER (needs real key)' : `✅ Set (${process.env.GOOGLE_PLACES_API_KEY.substring(0, 15)}...)`) :
    '❌ NOT SET');
console.log('   OPENWEATHER_API_KEY:', process.env.OPENWEATHER_API_KEY ?
    `✅ Set (${process.env.OPENWEATHER_API_KEY.substring(0, 10)}...)` : '❌ NOT SET');

// Test 2: OpenWeatherMap API
console.log('\n🌤️  STEP 2: Testing OpenWeatherMap API\n');
axios.get('https://api.openweathermap.org/data/2.5/weather', {
    params: {
        lat: 35.6762,
        lon: 139.6503,
        appid: process.env.OPENWEATHER_API_KEY,
        units: 'metric'
    }
})
    .then(response => {
        console.log('   ✅ OpenWeatherMap API: WORKING');
        console.log(`   → Weather in Tokyo: ${response.data.weather[0].description}, ${response.data.main.temp}°C`);
        results.openWeather.status = 'working';
        results.openWeather.message = 'API is working correctly';
    })
    .catch(error => {
        console.log('   ❌ OpenWeatherMap API: FAILED');
        if (error.response) {
            console.log(`   → Error: ${error.response.data.message}`);
            if (error.response.status === 401) {
                console.log('   → FIX: Invalid API key - check your OPENWEATHER_API_KEY in .env');
                results.openWeather.status = 'invalid_key';
                results.openWeather.message = 'Invalid API key';
            }
        } else {
            console.log(`   → Error: ${error.message}`);
            results.openWeather.status = 'error';
            results.openWeather.message = error.message;
        }
    })
    .finally(() => {
        // Test 3: Google Places API
        testGooglePlaces();
    });

function testGooglePlaces() {
    console.log('\n📍 STEP 3: Testing Google Places API\n');

    const apiKey = process.env.GOOGLE_PLACES_API_KEY;

    if (!apiKey || apiKey === 'your_google_places_api_key_here') {
        console.log('   ⚠️  Google Places API: PLACEHOLDER KEY');
        console.log('   → Currently using mock data (this is OK for testing)');
        console.log('   → To get real data: Add actual Google Places API key to .env');
        results.googlePlaces.status = 'placeholder';
        results.googlePlaces.message = 'Using mock data - add real key for production';
        testOpenAI();
        return;
    }

    axios.get('https://maps.googleapis.com/maps/api/geocode/json', {
        params: {
            address: 'Tokyo',
            key: apiKey
        }
    })
        .then(response => {
            if (response.data.status === 'OK') {
                console.log('   ✅ Google Places API: WORKING');
                const location = response.data.results[0].geometry.location;
                console.log(`   → Geocoded Tokyo to: ${location.lat}, ${location.lng}`);
                results.googlePlaces.status = 'working';
                results.googlePlaces.message = 'API is working correctly';
            } else if (response.data.status === 'REQUEST_DENIED') {
                console.log('   ❌ Google Places API: REQUEST DENIED');
                console.log('   → FIX: Enable Places API and Geocoding API in Google Cloud Console');
                results.googlePlaces.status = 'denied';
                results.googlePlaces.message = 'APIs not enabled in Google Cloud';
            } else {
                console.log(`   ⚠️  Google Places API: ${response.data.status}`);
                console.log(`   → Message: ${response.data.error_message || 'Unknown error'}`);
                results.googlePlaces.status = 'error';
                results.googlePlaces.message = response.data.status;
            }
        })
        .catch(error => {
            console.log('   ❌ Google Places API: FAILED');
            console.log(`   → Error: ${error.message}`);
            results.googlePlaces.status = 'error';
            results.googlePlaces.message = error.message;
        })
        .finally(() => {
            testOpenAI();
        });
}

function testOpenAI() {
    console.log('\n🤖 STEP 4: Testing OpenAI API\n');

    if (!process.env.OPENAI_API_KEY) {
        console.log('   ❌ OpenAI API: NO API KEY');
        console.log('   → FIX: Add OPENAI_API_KEY to .env file');
        results.openai.status = 'no_key';
        results.openai.message = 'API key not configured';
        showSummary();
        return;
    }

    const OpenAI = require('openai');
    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

    client.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: [{ role: 'user', content: 'Say "test successful" in exactly 2 words' }],
        max_tokens: 10
    })
        .then(response => {
            console.log('   ✅ OpenAI API: WORKING');
            console.log(`   → Response: "${response.choices[0].message.content}"`);
            console.log(`   → Model: ${response.model}`);
            results.openai.status = 'working';
            results.openai.message = 'API is working correctly';
        })
        .catch(error => {
            console.log('   ❌ OpenAI API: FAILED');
            if (error.status === 401) {
                console.log('   → Error: Invalid API key');
                console.log('   → FIX: Check your OPENAI_API_KEY in .env file');
                results.openai.status = 'invalid_key';
                results.openai.message = 'Invalid API key';
            } else if (error.status === 429) {
                console.log('   → Error: Rate limit exceeded or quota exhausted');
                console.log('   → FIX: Wait a few minutes OR add billing at https://platform.openai.com/account/billing');
                results.openai.status = 'quota_exceeded';
                results.openai.message = 'Rate limit or quota exceeded';
            } else if (error.status === 403) {
                console.log('   → Error: Forbidden - check billing');
                console.log('   → FIX: Add payment method at https://platform.openai.com/account/billing');
                results.openai.status = 'billing_required';
                results.openai.message = 'Billing required';
            } else {
                console.log(`   → Error: ${error.message}`);
                results.openai.status = 'error';
                results.openai.message = error.message;
            }
        })
        .finally(() => {
            showSummary();
        });
}

function showSummary() {
    console.log('\n╔════════════════════════════════════════════════════════════╗');
    console.log('║                    TEST SUMMARY                            ║');
    console.log('╚════════════════════════════════════════════════════════════╝\n');

    // OpenWeatherMap
    const weatherIcon = results.openWeather.status === 'working' ? '✅' : '❌';
    console.log(`${weatherIcon} OpenWeatherMap: ${results.openWeather.status.toUpperCase()}`);
    console.log(`   ${results.openWeather.message}\n`);

    // Google Places
    const placesIcon = results.googlePlaces.status === 'working' ? '✅' :
        results.googlePlaces.status === 'placeholder' ? '⚠️' : '❌';
    console.log(`${placesIcon} Google Places: ${results.googlePlaces.status.toUpperCase()}`);
    console.log(`   ${results.googlePlaces.message}\n`);

    // OpenAI
    const openaiIcon = results.openai.status === 'working' ? '✅' : '❌';
    console.log(`${openaiIcon} OpenAI: ${results.openai.status.toUpperCase()}`);
    console.log(`   ${results.openai.message}\n`);

    // Overall Status
    const allWorking = results.openWeather.status === 'working' &&
        results.openai.status === 'working' &&
        (results.googlePlaces.status === 'working' || results.googlePlaces.status === 'placeholder');

    console.log('═══════════════════════════════════════════════════════════\n');

    if (allWorking) {
        console.log('🎉 ALL SYSTEMS GO! Your app is ready to generate itineraries!\n');
        if (results.googlePlaces.status === 'placeholder') {
            console.log('💡 TIP: Add a real Google Places API key for production use.\n');
        }
    } else {
        console.log('⚠️  SOME APIS NEED ATTENTION - See fixes above\n');
    }

    console.log('Check detailed instructions in the generated report.\n');
}
