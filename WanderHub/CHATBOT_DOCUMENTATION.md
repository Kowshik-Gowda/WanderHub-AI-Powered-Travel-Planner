# Google Gemini Chatbot Integration

## Overview
The WanderHub chatbot has been upgraded to use Google's Gemini API for intelligent, context-aware conversations. The chatbot can help users with trip planning, hotel bookings, transport options, and general travel queries.

## Features
- ✅ Real-time AI-powered conversations using Google Gemini
- ✅ Conversation history tracking for context-aware responses
- ✅ Quick responses for common queries
- ✅ Typing indicators and smooth animations
- ✅ Error handling with fallback messages
- ✅ Mobile-responsive design

## Architecture

### Backend Components

#### 1. Gemini Service (`services/geminiService.js`)
Handles all interactions with the Google Gemini API:
- `generateChatbotResponse(userMessage, conversationHistory)` - Generates AI responses
- `getQuickResponse(query)` - Provides instant responses for common queries

#### 2. Chatbot Routes (`routes/chatbot.js`)
API endpoints for chatbot functionality:
- `POST /api/chatbot/message` - Send a message and get a response
- `GET /api/chatbot/health` - Check chatbot service status

### Frontend Components

#### ChatbotWidget (`components/ChatbotWidget.js`)
Custom React component with:
- Message history management
- Real-time message sending/receiving
- Typing indicators
- Auto-scroll to latest messages
- Responsive design

## API Usage

### Send a Message
```javascript
POST http://localhost:5000/api/chatbot/message
Content-Type: application/json

{
  "message": "I want to plan a trip to Paris",
  "conversationHistory": [
    {
      "role": "user",
      "parts": [{ "text": "Hello" }]
    },
    {
      "role": "model",
      "parts": [{ "text": "Hi! How can I help you today?" }]
    }
  ]
}
```

### Response Format
```json
{
  "success": true,
  "response": "Great choice! Paris is a beautiful destination. I can help you create a personalized itinerary...",
  "timestamp": "2025-12-01T08:32:12.000Z"
}
```

## Environment Variables

Add to `.env` file:
```bash
GEMINI_API_KEY=your_gemini_api_key_here
```

## Testing

Run the test script:
```bash
cd backend
node test-chatbot.js
```

This will test:
1. Health check endpoint
2. Simple greetings
3. Itinerary queries
4. Hotel queries
5. Conversation history handling

## Quick Response Patterns

The chatbot provides instant responses for common queries:
- Greetings: "hello", "hi", "hey"
- Help requests: "help"
- Itinerary: "itinerary", "trip plan"
- Hotels: "hotel"
- Transport: "transport", "flight", "train"

For complex queries, the full Gemini API is used.

## Customization

### Modify System Prompt
Edit the `systemPrompt` in `services/geminiService.js` to change the chatbot's behavior and personality.

### Add Quick Responses
Add new patterns in the `getQuickResponse()` function in `services/geminiService.js`.

### Adjust Response Length
Modify `maxOutputTokens` in the generation config:
```javascript
generationConfig: {
  maxOutputTokens: 500, // Adjust this value
  temperature: 0.7,
}
```

## Styling

The chatbot uses a modern, clean design with:
- Gradient backgrounds
- Smooth animations
- Message bubbles
- Typing indicators
- Responsive layout

Customize styles in `components/ChatbotWidget.css`.

## Troubleshooting

### API Key Issues
If you see "Chatbot service is currently unavailable":
1. Check that `GEMINI_API_KEY` is set in `.env`
2. Verify the API key is valid
3. Ensure you have API quota available

### Connection Errors
If messages fail to send:
1. Check that the backend server is running on port 5000
2. Verify CORS is enabled
3. Check browser console for errors

### No Response
If the chatbot doesn't respond:
1. Check the backend logs for errors
2. Test the API directly using the test script
3. Verify the Gemini API is accessible

## Migration from react-simple-chatbot

The old static chatbot has been replaced with a dynamic Gemini-powered chatbot:

**Before:**
- Static predefined responses
- Limited conversation flow
- No AI intelligence

**After:**
- Dynamic AI-generated responses
- Natural conversation flow
- Context-aware replies
- Personalized assistance

## Future Enhancements

Potential improvements:
- [ ] Add voice input/output
- [ ] Implement chat history persistence
- [ ] Add multi-language support
- [ ] Integrate with booking systems
- [ ] Add rich media responses (images, maps)
- [ ] Implement user authentication for personalized responses

## Dependencies

### Backend
- `@google/generative-ai` - Google Gemini SDK

### Frontend
- React hooks (useState, useRef, useEffect)
- No additional dependencies required

## Performance

- Quick responses: < 100ms
- AI responses: 1-3 seconds
- Conversation history: Supports unlimited messages
- Token limit: 500 tokens per response

## Security

- API key stored in environment variables
- Input validation on all endpoints
- Error messages don't expose sensitive information
- Rate limiting recommended for production

## Support

For issues or questions:
1. Check the troubleshooting section
2. Review backend logs
3. Test with the provided test script
4. Verify environment configuration
