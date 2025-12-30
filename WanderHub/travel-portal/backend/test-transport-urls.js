require('dotenv').config();
const { searchTransportWithAI } = require('./services/aiTransportService');

async function testTransportURLs() {
    console.log('🧪 Testing Transport Booking URLs...\n');

    const params = {
        origin: 'Bangalore',
        destination: 'Mumbai',
        date: '2024-12-25',
        passengers: 2
    };

    console.log(`Input Date: ${params.date}`);
    console.log('='.repeat(80));

    try {
        const result = await searchTransportWithAI(params);

        if (result.trains && result.trains.length > 0) {
            console.log('\nTRAINS:');
            const train = result.trains[0];
            train.bookingLinks.forEach(link => {
                console.log(`[${link.name}] ${link.url}`);
            });
        }

        if (result.buses && result.buses.length > 0) {
            console.log('\nBUSES:');
            const bus = result.buses[0];
            bus.bookingLinks.forEach(link => {
                console.log(`[${link.name}] ${link.url}`);
            });
        }

        if (result.flights && result.flights.length > 0) {
            console.log('\nFLIGHTS:');
            const flight = result.flights[0];
            flight.bookingLinks.forEach(link => {
                console.log(`[${link.name}] ${link.url}`);
            });
        }

    } catch (error) {
        console.error('Error:', error);
    }
}

testTransportURLs();
