// Test Groq API key
require('dotenv').config();
const Groq = require('groq-sdk');

console.log('\n🔍 Testing Groq API Key...\n');

const apiKey = process.env.GROQ_API_KEY;

if (!apiKey || apiKey === 'your_groq_api_key_here') {
    console.log('❌ No API key found or placeholder detected');
    console.log('   Current value:', apiKey);
    process.exit(1);
}

console.log('✅ API key found:', apiKey.substring(0, 20) + '...');

const groq = new Groq({ apiKey });

async function testGroq() {
    try {
        console.log('\n📡 Sending test request to Groq...\n');

        const chatCompletion = await groq.chat.completions.create({
            messages: [
                {
                    role: 'user',
                    content: 'Say "Hello from Groq!" in exactly 3 words'
                }
            ],
            model: 'llama-3.3-70b-versatile',
            temperature: 0.5,
            max_tokens: 20,
        });

        const response = chatCompletion.choices[0]?.message?.content || '';

        console.log('✅ SUCCESS! Groq API is working!');
        console.log('📝 Response:', response);
        console.log('🤖 Model:', chatCompletion.model);
        console.log('\n🎉 Your Groq integration is ready to use!\n');

    } catch (error) {
        console.log('❌ ERROR: Groq API failed');
        console.log('   Error message:', error.message);

        if (error.message.includes('API key')) {
            console.log('\n💡 FIX: Your API key is invalid');
            console.log('   1. Go to: https://console.groq.com/keys');
            console.log('   2. Create a new API key');
            console.log('   3. Replace in .env file');
        } else if (error.message.includes('quota') || error.message.includes('rate limit')) {
            console.log('\n💡 FIX: Rate limit exceeded (unlikely for free tier)');
        } else {
            console.log('\n💡 FIX: Check error message above');
        }

        process.exit(1);
    }
}

testGroq();
