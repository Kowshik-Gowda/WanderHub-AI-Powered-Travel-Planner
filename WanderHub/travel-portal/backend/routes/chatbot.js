const express = require('express');
const router = express.Router();
const { generateChatbotResponse, getQuickResponse } = require('../services/geminiService');

/**
 * POST /api/chatbot/message
 * Send a message to the chatbot and get a response
 * 
 * Request body:
 * {
 *   message: string,
 *   conversationHistory: Array<{role: 'user'|'model', parts: [{text: string}]}>
 * }
 */
router.post('/message', async (req, res) => {
    try {
        const { message, conversationHistory = [] } = req.body;

        if (!message || typeof message !== 'string' || message.trim() === '') {
            return res.status(400).json({
                success: false,
                error: 'Message is required and must be a non-empty string'
            });
        }

        // Validate conversation history format
        if (!Array.isArray(conversationHistory)) {
            return res.status(400).json({
                success: false,
                error: 'Conversation history must be an array'
            });
        }

        // Try to get a quick response first
        const quickResponse = await getQuickResponse(message);

        let response;
        let navigate = null;

        if (quickResponse) {
            response = quickResponse.text;
            navigate = quickResponse.navigate;
        } else {
            // Use full Gemini API for complex queries
            response = await generateChatbotResponse(message, conversationHistory);
        }

        res.json({
            success: true,
            response: response,
            navigate: navigate, // Include navigation route if available
            timestamp: new Date().toISOString()
        });

    } catch (error) {
        console.error('Chatbot error:', error);

        res.status(500).json({
            success: false,
            error: error.message || 'Failed to generate response',
            fallbackResponse: "I'm having trouble connecting right now. Please try again in a moment, or use the navigation menu to access our features directly."
        });
    }
});

/**
 * GET /api/chatbot/health
 * Check if the chatbot service is available
 */
router.get('/health', async (req, res) => {
    try {
        // Test with a simple message
        const testResponse = await getQuickResponse('hello');

        res.json({
            success: true,
            status: 'operational',
            message: 'Chatbot service is running'
        });
    } catch (error) {
        res.status(503).json({
            success: false,
            status: 'unavailable',
            error: error.message
        });
    }
});

module.exports = router;
