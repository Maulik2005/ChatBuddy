import Groq from "groq-sdk";
import dotenv from "dotenv";

dotenv.config();

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

// ✅ reusable for socket + API
export const getBotReply = async (message) => {
  
  try {
    if (!message) return "⚠️ Message is empty";

    const response = await groq.chat.completions.create({
      model: "llama-3.1-8b-instant",

      messages: [
        {
          role: "system",
          content: `
You are a helpful assistant.

Rules:
- Always respond in clean format
- Use headings
- Use bullet points
- Each point must be on a new line
- Keep answer short (5-6 points max)
- No long paragraphs
- Use simple English

Example format:

Title

Definition:
- point
- point

Features:
- point
- point
`
        },
        {
          role: "user",
          content: message
        }
      ],

      temperature: 0.5, // 🔥 more stable output
      max_tokens: 300,  // limit long responses
    });

    return response.choices[0]?.message?.content || "No reply";

  } catch (error) {
    console.log("Groq Error:", error);

    if (error.status === 429) {
      return "⚠️ Too many requests. Try again later.";
    }

    return "⚠️ Bot error, try again.";
  }
};

// ✅ API route
export const chatWithBot = async (req, res) => {
  try {
    const { message } = req.body;

    if (!message) {
      return res.status(400).json({ error: "Message required" });
    }

    const reply = await getBotReply(message);

    res.json({ reply });

  } catch (error) {
    console.log("Controller Error:", error.message);
    res.status(500).json({ error: "Internal Server Error" });
  }
};