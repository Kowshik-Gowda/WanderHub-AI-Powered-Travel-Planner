// Test the AI-powered hotel search
require('dotenv').config();
const { searchHotelsWithAI } = require('./services/aiHotelService');

async function testAIHotelSearch() {
    console.log('🧪 Testing AI-Powered Hotel Search\n');
    console.log('='.repeat(70));

    const testLocations = ['Mumbai', 'Bangalore', 'Goa'];

    for (const location of testLocations) {
        console.log(`\n📍 Searching hotels in: ${location}`);
        console.log('-'.repeat(70));

        try {
            const result = await searchHotelsWithAI({
                location: location,
                checkIn: '2024-12-20',
                checkOut: '2024-12-23',
                guests: 2
            });

            console.log(`✅ Found ${result.hotels.length} hotels (Source: ${result.source})`);
            console.log('\nTop 3 hotels:');

            result.hotels.slice(0, 3).forEach((hotel, idx) => {
                console.log(`\n  ${idx + 1}. ${hotel.name}`);
                console.log(`     📍 Location: ${hotel.location}`);
                console.log(`     ⭐ Rating: ${hotel.rating} (${hotel.totalRatings} reviews)`);
                console.log(`     💰 Price: ₹${hotel.price} - ₹${hotel.averagePrice}`);
                console.log(`     📏 Distance: ${hotel.distance} km from center`);
                console.log(`     🏷️  Amenities: ${hotel.amenities.join(', ')}`);
            });

        } catch (error) {
            console.error(`❌ Error:`, error.message);
        }
    }

    console.log('\n' + '='.repeat(70));
    console.log('✨ Test completed!');
    console.log('='.repeat(70));
}

testAIHotelSearch()
    .then(() => process.exit(0))
    .catch(error => {
        console.error('Test failed:', error);
        process.exit(1);
    });
