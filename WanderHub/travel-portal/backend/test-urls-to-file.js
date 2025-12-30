// Test URL generation and save to file
require('dotenv').config();
const fs = require('fs');
const { searchHotelsWithAI } = require('./services/aiHotelService');

async function testAndSaveURLs() {
    const result = await searchHotelsWithAI({
        location: 'Mumbai',
        checkIn: '2024-12-20',
        checkOut: '2024-12-23',
        guests: 2
    });

    let output = '=== HOTEL BOOKING URLs TEST ===\n\n';

    if (result.hotels && result.hotels.length > 0) {
        const hotel = result.hotels[0];
        output += `Hotel: ${hotel.name}\n`;
        output += `Location: ${hotel.location}\n\n`;
        output += 'Generated URLs:\n';
        output += '='.repeat(100) + '\n\n';

        hotel.pricing.forEach((price, idx) => {
            output += `${idx + 1}. ${price.source} (₹${price.price})\n`;
            output += `   URL: ${price.url}\n`;
            output += `   Contains "mumbai": ${price.url.toLowerCase().includes('mumbai') ? 'YES ✓' : 'NO ✗'}\n`;
            output += `   Contains dates: ${(price.url.includes('2024') || price.url.includes('1220') || price.url.includes('20241220')) ? 'YES ✓' : 'NO ✗'}\n\n`;
        });
    } else {
        output += 'No hotels found!\n';
    }

    fs.writeFileSync('url-test-results.txt', output);
    console.log('✅ Results saved to url-test-results.txt');
    console.log('\nFirst URL:', result.hotels[0]?.pricing[0]?.url || 'N/A');
}

testAndSaveURLs().catch(err => {
    fs.writeFileSync('url-test-results.txt', `ERROR: ${err.message}\n${err.stack}`);
    console.error(err);
});
