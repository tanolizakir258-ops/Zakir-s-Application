import express from "express";
import path from "path";
import dotenv from "dotenv";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;

// Middleware
app.use(express.json());

// Initialize Gemini SDK lazily to prevent crashing on boot if key is not yet set
let aiClient: GoogleGenAI | null = null;
function getAiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is not defined");
    }
    aiClient = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// API endpoint to generate new beginner-level Python MCQs with AI
app.post("/api/generate-questions", async (req, res) => {
  try {
    const ai = getAiClient();
    
    const prompt = `Generate exactly 5 highly engaging, beginner-level Python multiple-choice questions (MCQs).
The questions must cover basic beginner topics such as lists, dictionaries, variables, operations, simple string styling, conditions, or syntax.
Each question must carry exactly 4 options. The options list must correspond to selections A, B, C, and D respectively.
The correctAnswer MUST be exactly one of the letters "A", "B", "C", or "D".
Provide a clear, brief, encouraging explanation suitable for Python beginners.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction: "You are a professional Python developer and educator who designs highly clear, correct, and encouraging beginner-level Python programming quizzes. You always output valid, clean JSON conforming exactly to the response structural schema.",
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              question: {
                type: Type.STRING,
                description: "The Python beginner multiple-choice question question text. Keep it readable and highly accurate.",
              },
              options: {
                type: Type.ARRAY,
                items: {
                  type: Type.STRING,
                },
                description: "Exactly 4 options, corresponding to choice A, B, C, and D respectively.",
              },
              correctAnswer: {
                type: Type.STRING,
                description: "The correct choice as exactly 'A', 'B', 'C', or 'D'.",
              },
              explanation: {
                type: Type.STRING,
                description: "A short, easy-to-understand explanation of why the correct answer is right.",
              },
            },
            required: ["question", "options", "correctAnswer", "explanation"],
          },
        },
      },
    });

    const text = response.text;
    if (!text) {
      throw new Error("Empty response received from Gemini API");
    }

    // Clean up response if there are any markdown code blocks
    let cleanJson = text.trim();
    if (cleanJson.startsWith("```json")) {
      cleanJson = cleanJson.substring(7);
    }
    if (cleanJson.endsWith("```")) {
      cleanJson = cleanJson.substring(0, cleanJson.length - 3);
    }
    cleanJson = cleanJson.trim();

    const questions = JSON.parse(cleanJson);
    
    // Ensure all generated questions have stable structure and IDs
    const formattedQuestions = (questions as any[]).map((q, idx) => {
      // Normalize options to ensure there are exactly 4
      const opts = Array.isArray(q.options) ? q.options : ["Option A", "Option B", "Option C", "Option D"];
      while (opts.length < 4) opts.push(`Option ${String.fromCharCode(65 + opts.length)}`);
      const optionsTuple: [string, string, string, string] = [opts[0], opts[1], opts[2], opts[3]];
      
      // Normalize correctAnswer
      let ans = String(q.correctAnswer).toUpperCase().trim();
      if (ans !== "A" && ans !== "B" && ans !== "C" && ans !== "D") {
        ans = "A"; // Safe fallback
      }
      
      return {
        id: `gen-${Date.now()}-${idx}`,
        question: q.question || "Basic Python Question",
        options: optionsTuple,
        correctAnswer: ans as "A" | "B" | "C" | "D",
        explanation: q.explanation || "No explanation provided."
      };
    });

    res.json({ success: true, questions: formattedQuestions });
  } catch (error: any) {
    console.error("Error generating questions:", error);
    res.status(500).json({
      success: false,
      error: error.message || "Failed to generate Python MCQs via Gemini API."
    });
  }
});

// Setup Vite Dev Server / Static Files
async function start() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Express server running on http://0.0.0.0:${PORT}`);
  });
}

start();
