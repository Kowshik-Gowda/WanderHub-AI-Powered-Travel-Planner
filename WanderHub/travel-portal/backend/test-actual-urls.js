// Quick test to see actual URLs being generated
require('dotenv').config();
const { searchHotelsWithAI } = require('./services/aiHotelService');

async function testActualURLs() {
    console.log('🧪 Testing Actual Hotel Search URLs\n');

    const result = await searchHotelsWithAI({
        location: 'Mumbai',
        checkIn: '2024-12-20',
        checkOut: '2024-12-23',
        guests: 2
    });

    if (result.hotels && result.hotels.length > 0) {
        const hotel = result.hotels[0];
        console.log(`Hotel: ${hotel.name}`);
        console.log(`Location: ${hotel.location}\n`);

        console.log('Pricing URLs:');
        console.log('='.repeat(100));

        hotel.pricing.forEach((price, idx) => {
            console.log(`\n${idx + 1}. ${price.source} (₹${price.price})`);
            console.log(`   URL: ${price.url}`);
            console.log(`   Length: ${price.url.length} characters`);

            // Check if URL contains the search parameters
            const hasLocation = price.url.toLowerCase().includes('mumbai');
            const hasDate = price.url.includes('2024') || price.url.includes('12') || price.url.includes('20');

            console.log(`   ✓ Contains location: ${hasLocation ? '✅' : '❌'}`);
            console.log(`   ✓ Contains dates: ${hasDate ? '✅' : '❌'}`);
        });

        console.log('\n' + '='.repeat(100));
        console.log('\n✅ Test complete! Check if URLs contain location and dates above.');
    } else {
        console.log('❌ No hotels found');
    }
}

testActualURLs().catch(console.error);
