// Test Google Places API
const axios = require('axios');

const API_KEY = 'AIzaSyBN7FjaOFHHfKZ6RzuXIfUokpX5UicVPNk';
const PLACES_API_URL = 'https://maps.googleapis.com/maps/api/place';

async function testPlacesAPI() {
    try {
        // Test coordinates for Kochi, Kerala
        const location = { lat: 9.9312, lng: 76.2673 };

        console.log('Testing Google Places API...');
        console.log(`Location: ${location.lat},${location.lng}`);

        const response = await axios.get(`${PLACES_API_URL}/nearbysearch/json`, {
            params: {
                location: `${location.lat},${location.lng}`,
                radius: 10000,
                type: 'tourist_attraction',
                key: API_KEY
            }
        });

        console.log('\nAPI Response Status:', response.data.status);

        if (response.data.status === 'OK') {
            console.log(`\nFound ${response.data.results.length} places:`);
            response.data.results.slice(0, 5).forEach((place, index) => {
                console.log(`${index + 1}. ${place.name} (${place.rating}★)`);
            });
        } else {
            console.log('\nError Message:', response.data.error_message || 'No error message');
            console.log('Full Response:', JSON.stringify(response.data, null, 2));
        }
    } catch (error) {
        console.error('\nError:', error.message);
        if (error.response) {
            console.error('Response data:', error.response.data);
        }
    }
}

testPlacesAPI();
