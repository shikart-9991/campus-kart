// REPLACE: server/controllers/aiController.js
// Converted from Anthropic Claude → Google Gemini API
// Model: gemini-1.5-flash (free tier available)

const { GoogleGenerativeAI } = require('@google/generative-ai');

const getClient = () => {
  if (!process.env.GEMINI_API_KEY) {
    throw new Error('GEMINI_API_KEY is not set in .env');
  }
  return new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
};

const getModel = () =>
  getClient().getGenerativeModel({ model: 'gemini-2.5-flash' });

// Helper — send a single prompt and get text back
const generate = async (prompt) => {
  const model  = getModel();
  const result = await model.generateContent(prompt);
  return result.response.text().trim();
};

// ─────────────────────────────────────────────────────────────
// POST /api/ai/generate-description
// ─────────────────────────────────────────────────────────────
exports.generateDescription = async (req, res) => {
  const { title, category, condition, tags } = req.body;

  if (!title || !category || !condition) {
    return res.status(400).json({
      success: false,
      message: 'Title, category and condition are required',
    });
  }

  try {
    const prompt = `You are a professional copywriter helping a student list an item on Campus Kart — a university buy, sell and rent marketplace in India.

Write a concise, professional product listing description (3–4 sentences, maximum 100 words) for the following item:

Item: ${title}
Category: ${category}
Condition: ${condition}
${tags ? `Key details: ${tags}` : ''}

Requirements:
- Write in third person ("This is a...", "The item is...")
- Mention the condition accurately and honestly
- Highlight the most relevant features for a student buyer
- Keep the tone professional, clear and trustworthy
- End with one short sentence about availability or meetup
- Do not use bullet points, headers or markdown formatting
- Write in English only`;

    const description = await generate(prompt);
    res.json({ success: true, description });
  } catch (err) {
    console.error('generateDescription error:', err.message);
    res.status(500).json({ success: false, message: 'AI service unavailable' });
  }
};

// ─────────────────────────────────────────────────────────────
// POST /api/ai/suggest-price
// ─────────────────────────────────────────────────────────────
exports.suggestPrice = async (req, res) => {
  const { title, category, condition, listingType } = req.body;

  if (!title || !category || !condition) {
    return res.status(400).json({
      success: false,
      message: 'Title, category and condition are required',
    });
  }

  try {
    const prompt = `You are a pricing assistant for Campus Kart, a student marketplace in India. Prices are in Indian Rupees (INR).

Suggest a fair market price for this second-hand item listed by a college student:

Item: ${title}
Category: ${category}
Condition: ${condition}
Listing type: ${listingType || 'sell'}

Respond ONLY with a valid JSON object — no markdown, no explanation, no code blocks:
{
  "minPrice": <number>,
  "maxPrice": <number>,
  "suggestedPrice": <number>,
  "rentPerDay": <number or null>,
  "reasoning": "<one concise sentence explaining the pricing>"
}

Base prices on realistic Indian second-hand market rates for student items.`;

    const raw       = await generate(prompt);
    const clean     = raw.replace(/```json|```/g, '').trim();
    const priceData = JSON.parse(clean);
    res.json({ success: true, ...priceData });
  } catch (err) {
    console.error('suggestPrice error:', err.message);
    res.status(500).json({ success: false, message: 'AI service unavailable' });
  }
};

// ─────────────────────────────────────────────────────────────
// POST /api/ai/chat
// Listing chatbot — multi-turn conversation using Gemini chat
// ─────────────────────────────────────────────────────────────
exports.listingChat = async (req, res) => {
  const {
    listingTitle, listingDescription,
    category, condition, price, messages,
  } = req.body;

  if (!listingTitle || !messages?.length) {
    return res.status(400).json({
      success: false,
      message: 'Listing title and messages are required',
    });
  }

  try {
    const model = getModel();

    const systemContext = `You are a helpful assistant on Campus Kart, an Indian university marketplace.
You help potential buyers learn about a specific listing. Answer questions about this item only:

Title: ${listingTitle}
Category: ${category || 'N/A'}
Condition: ${condition || 'N/A'}
Price: ${price ? '₹' + price : 'N/A'}
Description: ${listingDescription || 'No description provided'}

Guidelines:
- Keep responses concise — 2 to 3 sentences maximum
- If a specific detail is not available in the listing, say "Please contact the seller directly for this information"
- Never invent or assume specifications not mentioned in the description
- Maintain a professional and helpful tone
- Respond in the same language the buyer uses`;

    // Build Gemini chat history (all messages except the last one)
    const history = messages.slice(0, -1).map((m) => ({
      role:  m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content }],
    }));

    // Start chat with system context as first user message
    const chat = model.startChat({
      history: [
        { role: 'user',  parts: [{ text: systemContext }] },
        { role: 'model', parts: [{ text: 'Understood. I will help buyers with questions about this listing.' }] },
        ...history,
      ],
    });

    // Send the latest user message
    const lastMessage = messages[messages.length - 1];
    const result      = await chat.sendMessage(lastMessage.content);
    const reply       = result.response.text().trim();

    res.json({ success: true, reply });
  } catch (err) {
    console.error('listingChat error:', err.message);
    res.status(500).json({ success: false, message: 'AI service unavailable' });
  }
};

// ─────────────────────────────────────────────────────────────
// POST /api/ai/smart-search
// ─────────────────────────────────────────────────────────────
exports.smartSearch = async (req, res) => {
  const { query } = req.body;

  if (!query) {
    return res.status(400).json({ success: false, message: 'Query is required' });
  }

  try {
    const prompt = `You are a search assistant for Campus Kart, a student marketplace in India.

Convert this natural language query into structured search filters:
"${query}"

Available categories: Books & Notes, Electronics, Furniture, Gaming, Vehicles, Clothing, Lab Tools, Sports, Stationery, Other
Available conditions: New, Used - Like New, Used - Good, Used - Fair
Listing types: sell, rent, both

Respond ONLY with valid JSON — no markdown, no code blocks:
{
  "search": "<primary keyword or empty string>",
  "category": "<best matching category or empty string>",
  "listingType": "<sell/rent/both or empty string>",
  "maxPrice": <number or null>,
  "minPrice": <number or null>,
  "condition": "<condition or empty string>",
  "interpretation": "<one sentence: what you understood from the query>"
}`;

    const raw     = await generate(prompt);
    const clean   = raw.replace(/```json|```/g, '').trim();
    const filters = JSON.parse(clean);
    res.json({ success: true, filters });
  } catch (err) {
    console.error('smartSearch error:', err.message);
    res.status(500).json({ success: false, message: 'AI service unavailable' });
  }
};
