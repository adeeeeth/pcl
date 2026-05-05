const { GoogleGenAI } = require('@google/genai');
const Event = require('../models/Event');
const Feedback = require('../models/Feedback');

// Initialize Gemini
// Ensure you have GEMINI_API_KEY in your .env
let ai;
try {
  ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
} catch (error) {
  console.warn("Gemini API Key missing or invalid. AI features will fail.");
}

// @desc    Get AI Chatbot Response
// @route   POST /api/v1/ai/chat
// @access  Public
const chatBot = async (req, res) => {
  try {
    const { prompt } = req.body;
    
    // Get all events to provide context to Gemini
    const events = await Event.find().select('title description date location tags');
    const eventContext = events.map(e => `${e.title} at ${e.location} on ${e.date}. Tags: ${e.tags.join(', ')}`).join('\n');

    const systemPrompt = `You are a helpful AI assistant for a College Event Management System.
    Here is the list of upcoming events: \n${eventContext}\n
    Answer the user's questions based on these events. Be concise and friendly.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: [
        { role: 'user', parts: [{ text: systemPrompt + '\n\nUser Question: ' + prompt }] }
      ],
    });

    res.json({ reply: response.text });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get AI Event Recommendations
// @route   GET /api/v1/ai/recommendations
// @access  Private
const getRecommendations = async (req, res) => {
  try {
    const userInterests = req.user.interests;
    if (!userInterests || userInterests.length === 0) {
       // fallback, return all events
       const allEvents = await Event.find().limit(5);
       return res.json(allEvents);
    }

    const events = await Event.find();
    if(events.length === 0) return res.json([]);

    const eventListStr = events.map(e => `ID: ${e._id}, Title: ${e.title}, Tags: ${e.tags.join(',')}`).join('\n');
    
    const prompt = `Given the user interests: ${userInterests.join(', ')}.
    And the following events:
    ${eventListStr}
    
    Return a comma-separated list of the ID's of the top 5 most relevant events for this user. Output ONLY the IDs, nothing else.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    const recommendedIdsText = response.text || '';
    const recommendedIds = recommendedIdsText.split(',').map(id => id.trim()).filter(id => id);

    // Fetch the actual event objects based on IDs
    const recommendedEvents = await Event.find({ _id: { $in: recommendedIds } });

    res.json(recommendedEvents);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Submit Feedback with Sentiment Analysis
// @route   POST /api/v1/ai/feedback/:eventId
// @access  Private
const submitFeedback = async (req, res) => {
    try {
        const { text } = req.body;
        const eventId = req.params.eventId;
        const userId = req.user._id;

        let sentimentScore = 'Neutral';

        try {
            const prompt = `Analyze the sentiment of the following feedback for a college event.
            Feedback: "${text}"
            Return exactly one word: "Positive", "Neutral", "Negative".`;

            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: prompt,
            });
            
            const sentiment = response.text ? response.text.trim() : 'Neutral';
            if (['Positive', 'Neutral', 'Negative'].includes(sentiment)) {
                sentimentScore = sentiment;
            }
        } catch (aiError) {
             console.error("AI Sentiment Analysis failed", aiError);
        }

        const feedback = new Feedback({
            userId,
            eventId,
            text,
            sentimentScore
        });

        await feedback.save();
        res.status(201).json(feedback);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
  chatBot,
  getRecommendations,
  submitFeedback
};
