// Simple test for chatbot
const axios = require('axios');

async function test() {
    try {
        console.log('Testing chatbot...\n');

        const response = await axios.post('http://localhost:5000/api/chatbot/message', {
            message: 'hello',
            conversationHistory: []
        });

        console.log('Success:', response.data.success);
        console.log('Response:', response.data.response);
        console.log('\nFull response:', JSON.stringify(response.data, null, 2));

    } catch (error) {
        console.error('Error:', error.message);
        if (error.response) {
            console.error('Status:', error.response.status);
            console.error('Data:', JSON.stringify(error.response.data, null, 2));
        }
    }
}

test();
