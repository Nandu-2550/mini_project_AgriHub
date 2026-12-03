import { GoogleGenAI } from '@google/genai';

// The SDK automatically loads process.env.GEMINI_API_KEY
const ai = new GoogleGenAI({});

export const handleAIChat = async (req, res) => {
  try {
    const { message } = req.body;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: message,
    });

    return res.json({ success: true, reply: response.text });
  } catch (error) {
    console.error('[Gemini API Error]:', error);
    return res.status(500).json({
      success: false,
      reply: "I'm having trouble analyzing that request right now. Please try again.",
    });
  }
};
