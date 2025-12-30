// Test AI-powered transport search
require('dotenv').config();
const { searchTransportWithAI } = require('./services/aiTransportService');

async function testAITransportSearch() {
    console.log('🧪 Testing AI-Powered Transport Search\n');
    console.log('='.repeat(80));

    const testRoutes = [
        { origin: 'Bangalore', destination: 'Mumbai', date: '2024-12-21' },
        { origin: 'Delhi', destination: 'Goa', date: '2024-12-25' }
    ];

    for (const route of testRoutes) {
        console.log(`\n📍 Route: ${route.origin} → ${route.destination}`);
        console.log(`📅 Date: ${route.date}`);
        console.log('-'.repeat(80));

        try {
            const result = await searchTransportWithAI({
                origin: route.origin,
                destination: route.destination,
                date: route.date,
                passengers: 2
            });

            console.log(`\n✅ Found:`);
            console.log(`   🚂 Trains: ${result.trains?.length || 0}`);
            console.log(`   🚌 Buses: ${result.buses?.length || 0}`);
            console.log(`   ✈️  Flights: ${result.flights?.length || 0}`);
            console.log(`   📊 Source: ${result.source}`);

            if (result.trains && result.trains.length > 0) {
                console.log(`\n   Top Train:`);
                const train = result.trains[0];
                console.log(`   ${train.name} (${train.number || 'N/A'})`);
                console.log(`   ${train.departure?.time} → ${train.arrival?.time}`);
                console.log(`   Duration: ${train.duration}`);
                console.log(`   Price: ₹${train.price?.SL || train.price?.['3A'] || 'N/A'}`);
            }

            if (result.buses && result.buses.length > 0) {
                console.log(`\n   Top Bus:`);
                const bus = result.buses[0];
                console.log(`   ${bus.operator} - ${bus.name || bus.type}`);
                console.log(`   ${bus.departure?.time} → ${bus.arrival?.time}`);
                console.log(`   Duration: ${bus.duration}`);
                console.log(`   Price: ₹${bus.price}`);
            }

            if (result.flights && result.flights.length > 0) {
                console.log(`\n   Top Flight:`);
                const flight = result.flights[0];
                console.log(`   ${flight.airline} ${flight.flightNumber}`);
                console.log(`   ${flight.departure?.time} → ${flight.arrival?.time}`);
                console.log(`   Duration: ${flight.duration}`);
                console.log(`   Price: ₹${flight.price}`);
            }

        } catch (error) {
            console.error(`❌ Error:`, error.message);
        }
    }

    console.log('\n' + '='.repeat(80));
    console.log('✨ Test completed!');
    console.log('='.repeat(80));
}

testAITransportSearch()
    .then(() => process.exit(0))
    .catch(error => {
        console.error('Test failed:', error);
        process.exit(1);
    });
