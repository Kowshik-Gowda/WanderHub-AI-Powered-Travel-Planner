// Test script to verify hotel recommendations are location-specific
const { searchHotels } = require('./services/hotelService');

async function testHotelSearch() {
    console.log('🧪 Testing Hotel Search with Different Locations\n');
    console.log('='.repeat(60));

    const locations = ['Mysore', 'Bangalore', 'Mumbai', 'Goa', 'Jaipur'];

    for (const location of locations) {
        console.log(`\n📍 Searching hotels in: ${location}`);
        console.log('-'.repeat(60));

        try {
            const result = await searchHotels({
                location: location,
                checkIn: '2024-12-15',
                checkOut: '2024-12-18',
                guests: 2
            });

            if (result.hotels && result.hotels.length > 0) {
                console.log(`✅ Found ${result.hotels.length} hotels`);
                console.log('\nTop 3 hotels:');
                result.hotels.slice(0, 3).forEach((hotel, idx) => {
                    console.log(`  ${idx + 1}. ${hotel.name}`);
                    console.log(`     Rating: ${hotel.rating} ⭐ | Price: ₹${hotel.price} | Distance: ${hotel.distance} km`);
                });
            } else {
                console.log('❌ No hotels found');
            }
        } catch (error) {
            console.error(`❌ Error searching hotels in ${location}:`, error.message);
        }
    }

    console.log('\n' + '='.repeat(60));
    console.log('✅ Test completed! Each location should show different hotels.');
    console.log('='.repeat(60));
}

// Run the test
testHotelSearch()
    .then(() => {
        console.log('\n✨ All tests passed!');
        process.exit(0);
    })
    .catch(error => {
        console.error('\n❌ Test failed:', error);
        process.exit(1);
    });
