import express from "express";
import cors from "cors";
import OpenAI from "openai";
import path from "path";
import { fileURLToPath } from "url";

const app = express();
const PORT = process.env.PORT || 3000;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Middleware
app.use(cors());
app.use(express.json({ limit: "1mb" }));

// OpenAI connection
const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

// Homepage
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

// Frontend files
app.get("/style.css", (req, res) => {
  res.sendFile(path.join(__dirname, "style.css"));
});

app.get("/script.js", (req, res) => {
  res.sendFile(path.join(__dirname, "script.js"));
});

app.get("/manifest.json", (req, res) => {
  res.sendFile(path.join(__dirname, "manifest.json"));
});

// Health check
app.get("/health", (req, res) => {
  res.json({
    status: "success",
    message: "AIVORA server is running"
  });
});

// AI Chat API
app.post("/api/chat", async (req, res) => {
  try {
    const message =
      req.body.message ||
      req.body.prompt ||
      req.body.text ||
      req.body.userMessage;

    if (!message || typeof message !== "string" || !message.trim()) {
      return res.status(400).json({
        error: "Please enter a message."
      });
    }

    if (!process.env.OPENAI_API_KEY) {
      return res.status(500).json({
        error: "OpenAI API key is not configured."
      });
    }

    const completion = await client.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content:
            "You are AIVORA, a helpful AI assistant. Give clear, friendly and accurate answers."
        },
        {
          role: "user",
          content: message.trim()
        }
      ]
    });

    const reply =
      completion.choices[0].message.content || "No response received.";

    res.json({
      success: true,
      reply: reply,
      response: reply
    });

  } catch (error) {
    console.error("AI Chat Error:", error.message);

    res.status(500).json({
      success: false,
      error: "Sorry, something went wrong. Please try again."
    });
  }
});

// Start server
app.listen(PORT, "0.0.0.0", () => {
  console.log(`AIVORA server running on port ${PORT}`);
});
