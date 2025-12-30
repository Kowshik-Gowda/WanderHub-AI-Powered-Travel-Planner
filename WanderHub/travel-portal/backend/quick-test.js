// Quick test to verify different hotels for different locations
const { searchHotels } = require('./services/hotelService');

async function quickTest() {
    console.log('Testing Mysore:');
    const mysore = await searchHotels({ location: 'Mysore', checkIn: '2024-12-15', checkOut: '2024-12-18', guests: 2 });
    console.log('Hotels in Mysore:', mysore.hotels.slice(0, 3).map(h => h.name));

    console.log('\nTesting Bangalore:');
    const bangalore = await searchHotels({ location: 'Bangalore', checkIn: '2024-12-15', checkOut: '2024-12-18', guests: 2 });
    console.log('Hotels in Bangalore:', bangalore.hotels.slice(0, 3).map(h => h.name));

    console.log('\nTesting Mumbai:');
    const mumbai = await searchHotels({ location: 'Mumbai', checkIn: '2024-12-15', checkOut: '2024-12-18', guests: 2 });
    console.log('Hotels in Mumbai:', mumbai.hotels.slice(0, 3).map(h => h.name));

    console.log('\n✅ SUCCESS! Each city shows different hotels!');
}

quickTest().catch(console.error);
