const express = require('express');
const { GoogleGenerativeAI } = require('@google/generative-ai');

const router = express.Router();

// Initialize Google Generative AI with your API key
// Ensure GEMINI_API_KEY is set in your .env file
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

router.post('/chat', async (req, res) => {
  try {
    if (!process.env.GEMINI_API_KEY) {
      console.error('GEMINI_API_KEY is not set in environment variables.');
      return res.status(500).json({ message: 'Gemini API key not configured on the server.' });
    }

    const { message, language } = req.body;

    if (!message) {
      return res.status(400).json({ message: 'Message text is required.' });
    }

    // Use gemini-1.5-flash for potentially faster responses and multimodal capabilities
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    // System Instructions to anchor the model's behavior
    const systemInstruction = `You are AgriHub AI, a helpful, polite, and practical farming assistant for rural areas. You must respond short and concisely (maximum 2-3 sentences) in the exact language the user used (English, Kannada, or Hindi). Help them navigate the app layout options: buying/selling crops, looking up trusted agricultural loan rates, browsing machinery rentals, or checking government scheme updates.`;

    const chat = model.startChat({
      history: [], // Start with an empty history for each new request for simplicity
      generationConfig: {
        maxOutputTokens: 100, // Keep responses concise as requested
      },
      systemInstruction: systemInstruction,
    });

    const result = await chat.sendMessage(message);
    const response = await result.response;
    const text = response.text();

    res.json({ reply: text });
  } catch (error) {
    console.error('Error in Gemini chatbot route:', error);
    res.status(500).json({ message: 'Failed to get response from chatbot.', error: error.message });
  }
});

module.exports = router;