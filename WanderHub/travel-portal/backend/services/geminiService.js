const { GoogleGenerativeAI } = require('@google/generative-ai');

// Initialize the Gemini API
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

/**
 * Generate a chatbot response using Google Gemini API
 * @param {string} userMessage - The user's message
 * @param {Array} conversationHistory - Array of previous messages {role: 'user'|'model', parts: [{text: string}]}
 * @returns {Promise<string>} - The chatbot's response
 */
async function generateChatbotResponse(userMessage, conversationHistory = []) {
    try {
        // Check if API key is configured
        if (!process.env.GEMINI_API_KEY || process.env.GEMINI_API_KEY === 'your_gemini_api_key_here') {
            console.warn('Gemini API key not configured, using fallback responses');
            return getFallbackResponse(userMessage);
        }

        // Get the generative model
        const model = genAI.getGenerativeModel({ model: 'gemini-pro' });

        // System prompt to guide the chatbot's behavior
        const systemPrompt = `You are a helpful travel assistant for WanderHub, an AI-powered travel planning platform. 
Your role is to help users with:
- Planning trips and creating itineraries
- Finding hotels and accommodations
- Booking transport
- Providing travel tips and recommendations
- Answering questions about destinations

IMPORTANT: When users ask about planning trips, hotels, or transport, provide helpful information directly. 
Don't just tell them to use the navigation menu - give them useful travel advice, tips, or information about their destination.
Be friendly, concise, and helpful. Keep responses brief and conversational (2-3 sentences max).`;

        // Build the conversation history
        const chatHistory = [
            {
                role: 'user',
                parts: [{ text: systemPrompt }]
            },
            {
                role: 'model',
                parts: [{ text: 'Understood! I\'m ready to assist users with their travel planning needs on WanderHub.' }]
            },
            ...conversationHistory,
            {
                role: 'user',
                parts: [{ text: userMessage }]
            }
        ];

        // Start a chat session
        const chat = model.startChat({
            history: chatHistory.slice(0, -1), // All messages except the last user message
            generationConfig: {
                maxOutputTokens: 500,
                temperature: 0.7,
            },
        });

        // Send the message and get response
        const result = await chat.sendMessage(userMessage);
        const response = await result.response;
        const text = response.text();

        return text;
    } catch (error) {
        console.error('Error generating chatbot response:', error);
        console.log('Using fallback response due to API error');

        // Use fallback response instead of throwing error
        return getFallbackResponse(userMessage);
    }
}

/**
 * Generate a fallback response when Gemini API is unavailable
 * @param {string} message - The user's message
 * @returns {string} - A helpful fallback response
 */
function getFallbackResponse(message) {
    const lowerMessage = message.toLowerCase();

    // Travel planning queries
    if (lowerMessage.includes('paris') || lowerMessage.includes('france')) {
        return "Paris is an amazing destination! 🗼 Consider visiting the Eiffel Tower, Louvre Museum, and Notre-Dame. The best time to visit is spring (April-June) or fall (September-November). Would you like help planning your itinerary?";
    }

    if (lowerMessage.includes('japan') || lowerMessage.includes('tokyo')) {
        return "Japan is a wonderful destination! 🇯🇵 Tokyo offers amazing experiences like Shibuya Crossing, Senso-ji Temple, and incredible food. Consider visiting during cherry blossom season (March-April) or autumn (October-November). Need help with your trip planning?";
    }

    if (lowerMessage.includes('italy') || lowerMessage.includes('rome')) {
        return "Italy is perfect for history and food lovers! 🍝 Rome, Venice, and Florence are must-visits. The Colosseum, Vatican City, and authentic Italian cuisine await you. Best time to visit is April-June or September-October. Want to create an itinerary?";
    }

    if (lowerMessage.includes('beach') || lowerMessage.includes('tropical')) {
        return "Looking for a beach getaway? 🏖️ Consider destinations like Maldives, Bali, Thailand, or the Caribbean. These offer pristine beaches, water sports, and relaxation. I can help you plan the perfect beach vacation!";
    }

    if (lowerMessage.includes('budget') || lowerMessage.includes('cheap') || lowerMessage.includes('affordable')) {
        return "Planning a budget-friendly trip? 💰 Consider destinations like Thailand, Vietnam, Portugal, or Mexico. Book flights in advance, stay in hostels or Airbnbs, and eat local food to save money. Need help finding affordable options?";
    }

    if (lowerMessage.includes('adventure') || lowerMessage.includes('hiking') || lowerMessage.includes('mountain')) {
        return "Adventure awaits! 🏔️ Popular destinations include Nepal (Himalayas), New Zealand, Switzerland, and Patagonia. These offer incredible hiking, trekking, and outdoor activities. Want to plan an adventure trip?";
    }

    if (lowerMessage.includes('food') || lowerMessage.includes('cuisine')) {
        return "Food tourism is amazing! 🍜 Top culinary destinations include Italy, Japan, Thailand, France, and Mexico. Each offers unique flavors and cooking experiences. Would you like recommendations for food-focused travel?";
    }

    if (lowerMessage.includes('family') || lowerMessage.includes('kids')) {
        return "Planning a family trip? 👨‍👩‍👧‍👦 Consider family-friendly destinations like Orlando (Disney World), Singapore, London, or Tokyo. Look for hotels with family rooms and activities suitable for all ages. Need help planning?";
    }

    if (lowerMessage.includes('solo') || lowerMessage.includes('alone')) {
        return "Solo travel can be incredibly rewarding! 🎒 Safe and popular destinations for solo travelers include Iceland, New Zealand, Japan, and Portugal. Stay in hostels to meet other travelers. Want tips for your solo adventure?";
    }

    if (lowerMessage.includes('visa') || lowerMessage.includes('passport')) {
        return "For visa requirements, check your destination country's embassy website. Many countries offer visa-on-arrival or e-visas. Ensure your passport is valid for at least 6 months beyond your travel dates. Need help with specific countries?";
    }

    if (lowerMessage.includes('weather') || lowerMessage.includes('climate')) {
        return "Weather varies by destination and season! 🌤️ Research your destination's climate before booking. Spring and fall often offer pleasant weather and fewer crowds. Would you like weather information for a specific destination?";
    }

    if (lowerMessage.includes('pack') || lowerMessage.includes('luggage')) {
        return "Packing tips: 🎒 Pack light, bring versatile clothing, and don't forget essentials like chargers, medications, and travel documents. Use packing cubes to stay organized. Check airline baggage policies before you go!";
    }

    if (lowerMessage.includes('thank')) {
        return "You're welcome! 😊 Feel free to ask if you need any more travel assistance. Happy travels!";
    }

    // Default response for general queries
    return "I'd love to help you with your travel plans! ✈️ I can assist with creating itineraries, finding hotels, booking transport, and providing travel tips. What aspect of your trip would you like to explore? You can also use our Trip Planner, Hotels, or Transport sections for detailed planning.";
}

/**
 * Generate a quick response for common queries
 * @param {string} query - The user's query
 * @returns {Promise<Object|null>} - Quick response object with text and optional navigation, or null
 */
async function getQuickResponse(query) {
    const lowerQuery = query.toLowerCase();

    // Check for common patterns
    if (lowerQuery.includes('hello') || lowerQuery.includes('hi') || lowerQuery.includes('hey')) {
        return {
            text: "Hi! 👋 I'm your WanderHub travel assistant. I can help you plan trips, find hotels, and book transport. What would you like to do today?",
            navigate: null
        };
    }

    if (lowerQuery.includes('help')) {
        return {
            text: "I can help you with:\n• Creating personalized itineraries\n• Finding hotels and accommodations\n• Booking transport\n• Travel tips and recommendations\n\nWhat would you like assistance with?",
            navigate: null
        };
    }

    // Trip planning related queries
    if (lowerQuery.includes('itinerary') ||
        lowerQuery.includes('trip plan') ||
        lowerQuery.includes('plan a trip') ||
        lowerQuery.includes('plan trip') ||
        lowerQuery.includes('create trip') ||
        lowerQuery.includes('create itinerary') ||
        lowerQuery === 'trip' ||
        lowerQuery === 'travel' ||
        lowerQuery === 'vacation' ||
        lowerQuery.includes('trip planner')) {
        return {
            text: "Perfect! Let me take you to the Trip Planner where you can create a personalized itinerary. You can specify your destination, dates, budget, and preferences! 🗺️",
            navigate: '/trip-planner'
        };
    }

    if (lowerQuery.includes('hotel')) {
        return {
            text: "Great! Let me take you to the Hotels section where you can browse and book accommodations at your destination. 🏨",
            navigate: '/hotel'
        };
    }

    if (lowerQuery.includes('transport') || lowerQuery.includes('flight') || lowerQuery.includes('train')) {
        return {
            text: "Perfect! Let me take you to the Transport section where you can find and book flights, trains, or other transport options. ✈️",
            navigate: '/transport'
        };
    }

    // For other queries, use the full Gemini API
    return null;
}

module.exports = {
    generateChatbotResponse,
    getQuickResponse
};
