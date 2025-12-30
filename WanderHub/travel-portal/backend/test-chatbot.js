// Test script for Gemini chatbot API
const axios = require('axios');

const API_URL = 'http://localhost:5000/api/chatbot';

async function testChatbot() {
    console.log('🤖 Testing Gemini Chatbot API...\n');

    try {
        // Test 1: Health check
        console.log('1️⃣ Testing health endpoint...');
        const healthResponse = await axios.get(`${API_URL}/health`);
        console.log('✅ Health check:', healthResponse.data);
        console.log('');

        // Test 2: Simple greeting
        console.log('2️⃣ Testing simple greeting...');
        const greetingResponse = await axios.post(`${API_URL}/message`, {
            message: 'Hello!',
            conversationHistory: []
        });
        console.log('✅ Response:', greetingResponse.data.response);
        console.log('');

        // Test 3: Ask about itinerary
        console.log('3️⃣ Testing itinerary query...');
        const itineraryResponse = await axios.post(`${API_URL}/message`, {
            message: 'I want to plan a trip to Paris',
            conversationHistory: []
        });
        console.log('✅ Response:', itineraryResponse.data.response);
        console.log('');

        // Test 4: Ask about hotels
        console.log('4️⃣ Testing hotel query...');
        const hotelResponse = await axios.post(`${API_URL}/message`, {
            message: 'Can you help me find a hotel?',
            conversationHistory: []
        });
        console.log('✅ Response:', hotelResponse.data.response);
        console.log('');

        // Test 5: Complex query with conversation history
        console.log('5️⃣ Testing with conversation history...');
        const conversationHistory = [
            {
                role: 'user',
                parts: [{ text: 'I want to visit Japan' }]
            },
            {
                role: 'model',
                parts: [{ text: 'Japan is a wonderful destination! What would you like to know about planning your trip?' }]
            }
        ];
        const followUpResponse = await axios.post(`${API_URL}/message`, {
            message: 'What are the best places to visit in Tokyo?',
            conversationHistory: conversationHistory
        });
        console.log('✅ Response:', followUpResponse.data.response);
        console.log('');

        console.log('🎉 All tests passed successfully!');

    } catch (error) {
        console.error('❌ Error:', error.response?.data || error.message);
        if (error.response?.data) {
            console.error('Error details:', JSON.stringify(error.response.data, null, 2));
        }
    }
}

// Run the tests
testChatbot();
