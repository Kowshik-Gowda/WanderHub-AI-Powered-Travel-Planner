// Test chatbot with various queries
const axios = require('axios');

async function test() {
    const queries = [
        'hello',
        'I want to visit Paris',
        'Tell me about Japan',
        'I need a budget trip',
        'What should I pack?'
    ];

    for (const query of queries) {
        try {
            console.log(`\n📝 Query: "${query}"`);

            const response = await axios.post('http://localhost:5000/api/chatbot/message', {
                message: query,
                conversationHistory: []
            });

            console.log(`✅ Response: ${response.data.response}\n`);

        } catch (error) {
            console.error(`❌ Error for "${query}":`, error.message);
        }
    }
}

test();
