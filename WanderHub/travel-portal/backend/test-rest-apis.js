// Comprehensive API Test Script
require('dotenv').config();
const axios = require('axios');

const BASE_URL = 'http://localhost:5000';

console.log('\n╔════════════════════════════════════════════════════════════╗');
console.log('║         WanderHub REST API Comprehensive Test             ║');
console.log('╚════════════════════════════════════════════════════════════╝\n');

async function testAllAPIs() {
    const results = {
        status: null,
        weather: null,
        itinerary: null
    };

    // Test 1: Status API
    console.log('1️⃣  Testing /api/status...\n');
    try {
        const response = await axios.get(`${BASE_URL}/api/status`);
        console.log('   ✅ Status API: WORKING');
        console.log('   Response:', JSON.stringify(response.data, null, 2));
        results.status = 'working';
    } catch (error) {
        console.log('   ❌ Status API: FAILED');
        console.log('   Error:', error.message);
        results.status = 'failed';
    }

    // Test 2: Weather API
    console.log('\n2️⃣  Testing /api/weather...\n');
    try {
        const response = await axios.get(`${BASE_URL}/api/weather`, {
            params: {
                lat: 35.6762,
                lng: 139.6503,
                days: 3
            }
        });
        console.log('   ✅ Weather API: WORKING');
        console.log(`   → Got ${response.data.forecast.length} days of forecast`);
        console.log(`   → First day: ${response.data.forecast[0].description}, ${response.data.forecast[0].tempMax}°C`);
        results.weather = 'working';
    } catch (error) {
        console.log('   ❌ Weather API: FAILED');
        console.log('   Error:', error.message);
        results.weather = 'failed';
    }

    // Test 3: Itinerary Generation API
    console.log('\n3️⃣  Testing /api/generate-itinerary...\n');
    try {
        const response = await axios.post(`${BASE_URL}/api/generate-itinerary`, {
            destination: 'Paris',
            days: 2,
            budget: 'moderate',
            preferences: 'culture',
            startDate: '2025-12-01',
            endDate: '2025-12-02'
        });

        console.log('   ✅ Itinerary API: WORKING');
        console.log(`   → Destination: ${response.data.destination}`);
        console.log(`   → Days: ${response.data.itinerary.days.length}`);
        console.log(`   → Data Quality: ${JSON.stringify(response.data.dataQuality)}`);

        // Check if using AI or fallback
        const firstActivity = response.data.itinerary.days[0].activities[0];
        if (firstActivity.activity === 'Morning sightseeing') {
            console.log('   ⚠️  Using FALLBACK itinerary (not AI-generated)');
            results.itinerary = 'fallback';
        } else {
            console.log('   🎉 Using AI-GENERATED itinerary!');
            console.log(`   → First activity: ${firstActivity.activity}`);
            results.itinerary = 'ai-generated';
        }

    } catch (error) {
        console.log('   ❌ Itinerary API: FAILED');
        console.log('   Error:', error.message);
        if (error.response) {
            console.log('   Response:', error.response.data);
        }
        results.itinerary = 'failed';
    }

    // Summary
    console.log('\n╔════════════════════════════════════════════════════════════╗');
    console.log('║                    TEST SUMMARY                            ║');
    console.log('╚════════════════════════════════════════════════════════════╝\n');

    console.log(`Status API:     ${results.status === 'working' ? '✅ WORKING' : '❌ FAILED'}`);
    console.log(`Weather API:    ${results.weather === 'working' ? '✅ WORKING' : '❌ FAILED'}`);
    console.log(`Itinerary API:  ${results.itinerary === 'working' || results.itinerary === 'fallback' || results.itinerary === 'ai-generated' ? '✅ WORKING' : '❌ FAILED'}`);

    if (results.itinerary === 'fallback') {
        console.log('\n⚠️  ISSUE FOUND: Groq AI not being used in itinerary generation');
        console.log('   The API works but is using fallback instead of AI');
        console.log('   This needs investigation...\n');
    } else if (results.itinerary === 'ai-generated') {
        console.log('\n🎉 ALL SYSTEMS GO! Groq AI is working!\n');
    }
}

testAllAPIs().catch(error => {
    console.error('Test suite error:', error);
    process.exit(1);
});
