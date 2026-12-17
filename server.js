
import express from "express";
import cors from "cors";
import OpenAI from "openai";
import path from "path";
import { fileURLToPath } from "url";
import helmet from "helmet";
import rateLimit from "express-rate-limit";

const app = express();
const PORT = process.env.PORT || 3000;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// OpenAI API configuration
const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

// Security middleware
app.use(helmet({
  contentSecurityPolicy: false
}));

app.use(cors({
  origin: process.env.CLIENT_ORIGIN
    ? process.env.CLIENT_ORIGIN.split(",")
    : true
}));

app.use(express.json({ limit: "1mb" }));

// Rate limiting
const chatLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: "Too many requests. Please try again later."
  }
});

// Serve frontend
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

app.use(express.static(__dirname));

// Health check
app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    status: "online",
    message: "AIVORA server is running"
  });
});

// AI Chat API
app.post("/api/chat", chatLimiter, async (req, res) => {
  try {
    const message =
      req.body?.message ||
      req.body?.prompt ||
      req.body?.text ||
      req.body?.userMessage;

    // Validate message
    if (
      typeof message !== "string" ||
      !message.trim()
    ) {
      return res.status(400).json({
        success: false,
        error: "Please enter a valid message."
      });
    }

    if (message.length > 10000) {
      return res.status(400).json({
        success: false,
        error: "Message is too long. Maximum 10,000 characters."
      });
    }

    // Validate API key
    if (!process.env.OPENAI_API_KEY) {
      return res.status(500).json({
        success: false,
        error: "OpenAI API key is not configured."
      });
    }

    // Generate AI response
    const completion = await client.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content:
            "You are AIVORA, a helpful, intelligent AI assistant. Give clear, friendly, accurate and useful answers. Explain complicated topics simply."
        },
        {
          role: "user",
          content: message.trim()
        }
      ],
      temperature: 0.7,
      max_tokens: 2000
    });

    const reply =
      completion.choices?.[0]?.message?.content?.trim() ||
      "Sorry, I could not generate a response.";

    return res.status(200).json({
      success: true,
      reply,
      response: reply
    });

  } catch (error) {
    console.error("AIVORA AI Error:", error.message);

    return res.status(500).json({
      success: false,
      error: "Sorry, something went wrong. Please try again."
    });
  }
});

// Handle unknown API routes
app.use("/api", (req, res) => {
  res.status(404).json({
    success: false,
    error: "API endpoint not found."
  });
});

// Handle invalid JSON and other errors
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400) {
    return res.status(400).json({
      success: false,
      error: "Invalid JSON request."
    });
  }

  console.error("Server Error:", err.message);

  res.status(500).json({
    success: false,
    error: "Internal server error."
  });
});

// Start server
app.listen(PORT, "0.0.0.0", () => {
  console.log("--------------------------------");
  console.log("       AIVORA AI SERVER");
  console.log("--------------------------------");
  console.log(`Server running on port ${PORT}`);
  console.log(`Health: http://localhost:${PORT}/health`);
  console.log("--------------------------------");
});
