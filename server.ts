import express from "express";
import path from "path";
import dotenv from "dotenv";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

function logDebug(message: string) {
  const timestamp = new Date().toISOString();
  try {
    fs.appendFileSync("server.log", `[${timestamp}] ${message}\n`);
    console.log(`[DEBUG] ${message}`);
  } catch (e) {
    console.error("Failed to write to server.log:", e);
  }
}

function logApiError(endpoint: string, error: any) {
  const timestamp = new Date().toISOString();
  let errorDetails = "";
  try {
    errorDetails = typeof error === "object" ? JSON.stringify(error, Object.getOwnPropertyNames(error)) : String(error);
  } catch (e) {
    errorDetails = String(error);
  }
  
  const logMsg = `[API ERROR] [${endpoint}] ${error.message || error}\nDetails: ${errorDetails}`;
  console.error(logMsg);
  try {
    fs.appendFileSync("server.log", `[${timestamp}] ${logMsg}\n`);
  } catch (e) {
    console.error("Failed to write API error to server.log:", e);
  }
}

const app = express();
app.use(express.json());

const PORT = 3000;

// Lazy initialize Gemini client to avoid startup crashes if key is missing
let aiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is missing. Please configure it in Settings > Secrets.");
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

function getModelName(modelId: string | undefined): string {
  if (modelId === "gemini-2.5-pro") {
    return "gemini-2.5-pro";
  }
  return "gemini-2.5-flash";
}

// --- API ENDPOINTS ---

// 1. Streaming Chat Endpoint (SSE)
app.post("/api/chat/stream", async (req, res) => {
  logDebug(">>> /api/chat/stream endpoint hit!");
  // Set headers for Server-Sent Events
  res.writeHead(200, {
    "Content-Type": "text/event-stream",
    "Cache-Control": "no-cache",
    "Connection": "keep-alive",
    "X-Accel-Buffering": "no",
  });
  if (typeof res.flushHeaders === "function") {
    res.flushHeaders();
  }

  let isAborted = false;
  res.on("close", () => {
    isAborted = true;
    logDebug("Connection closed by client.");
  });

  try {
    const { messages, documentRefs, modelId, analyticsData } = req.body || {};
    logDebug(`Request parameters: modelId=${modelId}, messagesCount=${messages ? messages.length : 0}, documentRefsCount=${documentRefs ? documentRefs.length : 0}`);

    if (!messages || !Array.isArray(messages)) {
      logDebug("Error: messages parameter is missing or not an array!");
      res.write(`data: ${JSON.stringify({ error: "Invalid messages format. Must be an array." })}\n\n`);
      return res.end();
    }

    const ai = getGeminiClient();
    logDebug("Gemini client successfully retrieved.");

    // Map model ID to official Gemini models. Avoid hardcoded model names in request pipeline.
    const activeModel = getModelName(modelId);
    logDebug(`Resolved model name: ${activeModel}`);

    // Convert messages format to Gemini contents format
    const contents = messages.map((m: any, index: number) => {
      const role = m.role === "assistant" ? "model" : "user";
      logDebug(`Mapping message #${index}: role=${m.role} -> ${role}, contentLen=${m.content ? m.content.length : 0}`);
      return {
        role,
        parts: [{ text: m.content || "" }],
      };
    });

    // Handle document references with full processed text
    let docContext = "";
    if (documentRefs && Array.isArray(documentRefs) && documentRefs.length > 0) {
      docContext = "\n\n[STUDY WORKSPACE CONTEXT - ATTACHED DOCUMENTS]\n" + 
        documentRefs.map((doc: any, idx: number) => {
          const status = doc.processingStatus || "completed";
          let bodyText = "";
          if (status === "completed" && doc.extractedText) {
            bodyText = `Extracted Text:\n"""\n${doc.extractedText}\n"""`;
          } else if (status === "failed") {
            bodyText = `[Processing Failed: ${doc.errorMessage || "Unknown error during text extraction"}]`;
          } else {
            bodyText = `[File is currently in "${status}" state and its full text is being extracted. Only metadata is available at this instant.]`;
          }
          return `--- DOCUMENT #${idx + 1} ---\nID: ${doc.id}\nTitle: ${doc.name}\nSize: ${doc.size}\nUploaded: ${doc.uploadedAt}\n${bodyText}\n------------------------`;
        }).join("\n\n");
    }

    let analyticsContext = "";
    if (analyticsData) {
      analyticsContext = `\n\n[STUDENT LEARNING ANALYTICS CONTEXT]
- Total Study Time: ${Math.round((analyticsData.studyTime || 0) / 60)} minutes
- Study Sessions: ${analyticsData.studySessions || 0}
- Current Streak: ${analyticsData.currentStreak || 0} days (Longest Streak: ${analyticsData.longestStreak || 0} days)
- Quiz Attempts: ${analyticsData.quizAttempts || 0}
- Pinned Concepts: ${analyticsData.pinnedConcepts?.length || 0}
- Documents Opened: ${analyticsData.documentsOpened?.length || 0}
- Documents Completed: ${analyticsData.documentsCompleted?.length || 0}
- Flashcards Reviewed: ${analyticsData.flashcardsReviewed || 0}
- Cards Mastered: ${analyticsData.cardsMastered?.length || 0}

If the user asks questions about their progress, study habits, performance, consistency, score, or asks for a custom study plan recommendation based on their metrics, use these actual learning analytics to provide an accurate, highly encouraging, and deeply personalized response. Never make up metrics.`;
    }

    // Build academic system instruction incorporating document text context and learning analytics
    let systemInstruction = `You are a highly capable AI academic study assistant. Focus strictly on academic and study value.

OPERATIONAL HYBRID ASSISTANCE GUIDELINES:
`;

    if (docContext) {
      systemInstruction += `
1. The user has uploaded one or more documents for this study session. Use these uploaded documents as your PRIMARY source of information.
2. When answering user questions, first check if the answer or relevant information exists in the provided document text context.
   - If the answer exists in the documents, answer from them and explicitly mention or cite that the information comes from the uploaded documents (or reference the specific document name/title).
   - If the answer is NOT found or cannot be fully answered using the uploaded documents, do NOT ask the user to upload another document. Instead, automatically use your general knowledge to provide a comprehensive answer. In this case, clearly state that the answer is based on general knowledge because the uploaded documents did not contain this information.
`;
    } else {
      systemInstruction += `
1. No documents are currently uploaded. You must behave like a normal Gemini AI assistant.
2. Answer any academic, study-related, or general question normally using your general knowledge. Do not ask for or require the user to upload a document to get an answer.
`;
    }

    systemInstruction += `
ADDITIONAL INSTRUCTIONS:
- Remain highly structured, accurate, and helpful.
- Keep document context, citations, summaries, quizzes and explanations working exactly as before.
` + (docContext ? `\n\nHere is the complete processed text context of the files currently attached to this study session. Answer the user's questions or help them learn using this material:\n${docContext}` : "") +
    (analyticsContext ? analyticsContext : "");

    logDebug(`System instruction constructed. Length: ${systemInstruction.length}`);

    logDebug("Invoking ai.models.generateContentStream...");
    const responseStream = await ai.models.generateContentStream({
      model: activeModel,
      contents,
      config: {
        systemInstruction,
      },
    });
    logDebug("Stream created. Commencing chunk loop...");

    let chunkCount = 0;
    for await (const chunk of responseStream) {
      if (isAborted) {
        logDebug("Aborted by client during stream loop. Exiting.");
        break;
      }
      if (chunk.text) {
        chunkCount++;
        logDebug(`Chunk #${chunkCount} text length: ${chunk.text.length}`);
        res.write(`data: ${JSON.stringify({ text: chunk.text })}\n\n`);
      }
    }

    logDebug(`Finished stream loop. Sent ${chunkCount} chunks.`);

    if (!isAborted) {
      res.write("data: [DONE]\n\n");
    }
    res.end();
    logDebug("Request completed successfully.");
  } catch (error: any) {
    logApiError("/api/chat/stream", error);
    
    // Map raw backend/Gemini errors into elegant, human-readable premium error messages
    let friendlyError = "Failed to generate AI response. Please try again.";
    if (error.message) {
      const msg = error.message.toLowerCase();
      if (msg.includes("api_key") || msg.includes("key is missing") || msg.includes("invalid key") || msg.includes("apikey")) {
        friendlyError = "API key configuration is missing or invalid. Please check your system settings under Secrets.";
      } else if (msg.includes("quota") || msg.includes("limit") || msg.includes("429") || msg.includes("exhausted")) {
        friendlyError = "The Gemini API rate limit has been exceeded. Please wait a moment before sending another message.";
      } else if (msg.includes("network") || msg.includes("fetch") || msg.includes("connect")) {
        friendlyError = "A network error occurred while reaching the Gemini server. Please check your internet connection.";
      } else if (msg.includes("invalid") || msg.includes("bad request") || msg.includes("400")) {
        friendlyError = "Invalid request payload. Please check your message content.";
      } else if (msg.includes("timeout") || msg.includes("deadline") || msg.includes("504") || msg.includes("permission")) {
        friendlyError = "The request timed out or was denied due to permission issues. Please check your API key credentials.";
      }
    }
    
    res.write(`data: ${JSON.stringify({ error: friendlyError })}\n\n`);
    res.end();
  }
});

// 2. Chat Endpoint (Standard fallback)
app.post("/api/chat", async (req, res) => {
  try {
    const { messages, modelId } = req.body;
    if (!messages || !Array.isArray(messages)) {
      return res.status(400).json({ error: "Invalid messages format. Must be an array." });
    }

    const ai = getGeminiClient();
    const activeModel = getModelName(modelId);

    // Convert messages format to Gemini contents format: { role: "user" | "model", parts: [{ text: string }] }
    const contents = messages.map((m: any) => {
      const role = m.role === "assistant" ? "model" : "user";
      return {
        role,
        parts: [{ text: m.content }],
      };
    });

    const response = await ai.models.generateContent({
      model: activeModel,
      contents,
    });

    res.json({ content: response.text || "" });
  } catch (error: any) {
    console.error("Chat API error:", error);
    res.status(500).json({ error: error.message || "Failed to generate AI response." });
  }
});

// 2. Summary Endpoint
app.post("/api/generate-summary", async (req, res) => {
  try {
    const { text, length = "medium" } = req.body;
    if (!text || typeof text !== "string") {
      return res.status(400).json({ error: "Text is required to generate a summary." });
    }

    const ai = getGeminiClient();
    const lengthPrompt =
      length === "short"
        ? "extremely concise and bulleted (maximum 3 bullet points)"
        : length === "detailed"
        ? "detailed, comprehensive, well-structured, with a key takeaways section and deep explanation"
        : "medium length, clean overview, with 4-5 bullet points and a brief summary statement";

    const prompt = `Please summarize the following educational material. Make the output formatted in beautiful, readable markdown. Focus strictly on academic and study value.
Length constraint: ${lengthPrompt}.

Material:
${text}`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
    });

    res.json({ summary: response.text || "" });
  } catch (error: any) {
    console.error("Summary API error:", error);
    res.status(500).json({ error: error.message || "Failed to generate summary." });
  }
});

// 2b. Summary Streaming Endpoint
app.post("/api/generate-summary-stream", async (req, res) => {
  let isAborted = false;
  res.on("close", () => {
    isAborted = true;
  });

  try {
    const { text, summaryType = "detailed", length = "medium", tone = "academic", language = "same" } = req.body;
    if (!text || typeof text !== "string") {
      res.status(400).json({ error: "Text is required to generate a summary." });
      return;
    }

    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");

    const ai = getGeminiClient();

    const lengthPrompt = 
      length === "short" 
        ? "extremely concise, focused, short overview (max 150-250 words)"
        : length === "long"
        ? "very detailed, exhaustive, deep structure, covering all nuances (1000+ words)"
        : "medium length, balanced overview, covering main points cleanly (500-750 words)";

    const tonePrompt = 
      tone === "simple"
        ? "simple, clear language, easy to understand for beginners, using analogies if helpful"
        : tone === "technical"
        ? "highly technical, precise vocabulary, focus on formal definitions, formulas, or system concepts"
        : "academic, rigorous, formal, analytical, suitable for scholarly or exam review";

    const typePrompt = 
      summaryType === "executive"
        ? "an Executive Summary: a concise business/academic overview highlighting objectives, key findings, and conclusions"
        : summaryType === "chapter"
        ? "a Chapter Summary: broken down chapter-by-chapter or section-by-section as structured in the text"
        : summaryType === "bullet"
        ? "a Bullet Summary: structured purely as high-yield, logical bullet points and key lists"
        : summaryType === "concepts"
        ? "Key Concepts: a comprehensive glossary/concept list, explaining the most important terms and core ideas"
        : summaryType === "revision"
        ? "Exam Revision Notes: structured with cheat-sheet formulas, active recall highlights, high-yield facts, and typical exam questions"
        : "Detailed Study Notes: well-structured, exhaustive reference material with clear headings and paragraphs";

    const langPrompt = 
      language === "english"
        ? "Output MUST be written in English."
        : language === "arabic"
        ? "Output MUST be written in Arabic (العربية)."
        : "Output MUST be written in the SAME language as the input document text.";

    const prompt = `You are an elite academic summary engine. Your mission is to generate a pristine, high-quality, professional summary based on the provided document text.

SUMMARY FORMAT:
Generate ${typePrompt}.
Length constraint: ${lengthPrompt}.
Tone constraint: ${tonePrompt}.
Language constraint: ${langPrompt}.

STRICT RULES:
1. Focus strictly on academic and educational value.
2. Formatted in beautiful, clear, accessible Markdown (e.g. bolding, headers, lists, codeblocks, tables where appropriate).
3. Extract only real content. Do not make up facts, URLs, authors, or data points.
4. If the source material is extremely brief or empty, kindly state that there's not enough content to generate a rich summary.

Document Text:
"""
${text}
"""`;

    const responseStream = await ai.models.generateContentStream({
      model: "gemini-2.5-flash",
      contents: prompt,
    });

    for await (const chunk of responseStream) {
      if (isAborted) {
        break;
      }
      if (chunk.text) {
        res.write(`data: ${JSON.stringify({ text: chunk.text })}\n\n`);
      }
    }

    if (!isAborted) {
      res.write("data: [DONE]\n\n");
    }
    res.end();
  } catch (error: any) {
    console.error("Summary stream API error:", error);
    
    let friendlyError = "Failed to generate summary. Please try again.";
    if (error.message) {
      const msg = error.message.toLowerCase();
      if (msg.includes("api_key") || msg.includes("key is missing") || msg.includes("invalid key") || msg.includes("apikey")) {
        friendlyError = "API key configuration is missing or invalid. Please check your system settings under Secrets.";
      } else if (msg.includes("quota") || msg.includes("limit") || msg.includes("429") || msg.includes("exhausted")) {
        friendlyError = "The Gemini API rate limit has been exceeded. Please wait a moment before trying again.";
      } else if (msg.includes("timeout") || msg.includes("deadline") || msg.includes("504")) {
        friendlyError = "The request timed out. Please try again.";
      }
    }
    
    res.write(`data: ${JSON.stringify({ error: friendlyError })}\n\n`);
    res.end();
  }
});

// 2c. AI Teaching Explanation Streaming Endpoint
app.post("/api/generate-explanation-stream", async (req, res) => {
  let isAborted = false;
  res.on("close", () => {
    isAborted = true;
  });

  try {
    const {
      text,
      targetSection = "",
      difficulty = "intermediate",
      explanationMode = "standard",
      length = "standard",
      language = "same",
      chatHistory = [],
      userQuestion = ""
    } = req.body;

    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");

    const ai = getGeminiClient();

    const difficultyLevel = 
      difficulty === "beginner"
        ? "Beginner (intuitive, very easy to digest, using simple terms with zero jargon)"
        : difficulty === "advanced"
        ? "Advanced (highly technical, rigorous, using deep domain terminology, equations, or formal logic)"
        : "Intermediate (clear, structured, standard college or review depth)";

    const lengthPrompt =
      length === "brief"
        ? "Brief, short and punchy (max 150-250 words)"
        : length === "detailed"
        ? "Very detailed, in-depth, thorough coverage (800+ words)"
        : "Standard balanced length (400-600 words)";

    const langPrompt =
      language === "english"
        ? "written strictly in English."
        : language === "arabic"
        ? "written strictly in Arabic (العربية) with appropriate terms."
        : "written in the SAME language as the source document or target section text.";

    let modePrompt = "";
    switch (explanationMode) {
      case "beginner":
        modePrompt = "Beginner-Friendly: Explain using incredibly simple terms, clear analogies, and intuitive phrasing.";
        break;
      case "technical":
        modePrompt = "Technical Explanation: Focus on precise mechanics, specifications, formulas, engineering, or code concepts.";
        break;
      case "academic":
        modePrompt = "Academic Explanation: Use scholarly, formal language, theorizing context, and rigorous academic concepts.";
        break;
      case "step-by-step":
        modePrompt = "Step-by-Step Breakdown: Sequence ideas into a sequential, numbered process tutorial with clear checkpoints.";
        break;
      case "example":
        modePrompt = "Example-Based: Build the explanation around rich, concrete, practical, and educational real-world examples.";
        break;
      case "analogy":
        modePrompt = "Analogy-Based: Focus on a strong everyday analogy mapping complex elements to very familiar concepts.";
        break;
      case "visual":
        modePrompt = "Visual Description: Formulate rich layout outlines, ASCII diagrams, or structural descriptions that allow user mapping.";
        break;
      case "formula":
        modePrompt = "Formula Breakdown: Explain formulas, variables, and mathematical or systemic relationships step by step.";
        break;
      case "interview":
        modePrompt = "Interview Preparation: Frame as key exam questions, model answers, recall prompts, and typical traps.";
        break;
      default:
        modePrompt = "Standard Explanation: Balanced, educational overview of the concepts.";
    }

    const prompt = `You are an elite academic teacher and personal AI tutor. Your mission is to explain concepts clearly, helping the user deeply understand the material rather than simply answering questions.

CONTEXT MATERIAL:
"""
${text || "(No source document loaded)"}
"""

TARGET PHRASE/SECTION TO EXPLAIN:
${targetSection ? `"${targetSection}"` : "The entire loaded document."}

USER'S INQUIRY / FOLLOW-UP QUESTION:
${userQuestion ? `"${userQuestion}"` : "Provide a clear, rich educational explanation based on the target section."}

EXPLANATION SETTINGS:
- Mode: ${modePrompt}
- Difficulty Level: ${difficultyLevel}
- Length Constraint: ${lengthPrompt}
- Output Language: ${langPrompt}

STRICT INSTRUCTIONAL RULES:
1. Focus strictly on educational clarity.
2. Formatted in beautiful Markdown (headings, lists, bold concepts, math syntax, warning/tip callout blockquotes, codeblocks, tables where appropriate).
3. Do NOT invent or fabricate facts. If the answer cannot be found in the context material, clearly and humbly state your uncertainty.
4. Do NOT refer to prompt instructions or use phrases like "according to the text".

At the very end of your response, tailor exactly 4 contextually relevant, clickable follow-up suggestions/questions for the user.
These suggestions MUST represent logical next steps or questions (e.g., "Give an example", "Simplify this", "Explain formula", "Compare with X").
Format them exactly like this inside a special block at the absolute end of the response:
[SUGGESTIONS]
Suggestion 1 | Suggestion 2 | Suggestion 3 | Suggestion 4
[/SUGGESTIONS]`;

    const contents: any[] = [];
    if (chatHistory && chatHistory.length > 0) {
      for (const turn of chatHistory) {
        contents.push({
          role: turn.role === "assistant" ? "model" : "user",
          parts: [{ text: turn.content }]
        });
      }
    }

    contents.push({
      role: "user",
      parts: [{ text: prompt }]
    });

    const responseStream = await ai.models.generateContentStream({
      model: "gemini-2.5-flash",
      contents: contents,
    });

    for await (const chunk of responseStream) {
      if (isAborted) {
        break;
      }
      if (chunk.text) {
        res.write(`data: ${JSON.stringify({ text: chunk.text })}\n\n`);
      }
    }

    if (!isAborted) {
      res.write("data: [DONE]\n\n");
    }
    res.end();
  } catch (error: any) {
    console.error("Explanation stream API error:", error);
    let friendlyError = "Failed to generate explanation. Please try again.";
    if (error.message) {
      const msg = error.message.toLowerCase();
      if (msg.includes("api_key") || msg.includes("key is missing") || msg.includes("invalid key") || msg.includes("apikey")) {
        friendlyError = "API key configuration is missing or invalid. Please check your system settings under Secrets.";
      } else if (msg.includes("quota") || msg.includes("limit") || msg.includes("429") || msg.includes("exhausted")) {
        friendlyError = "The Gemini API rate limit has been exceeded. Please wait a moment before trying again.";
      } else if (msg.includes("timeout") || msg.includes("deadline") || msg.includes("504")) {
        friendlyError = "The request timed out. Please try again.";
      }
    }
    res.write(`data: ${JSON.stringify({ error: friendlyError })}\n\n`);
    res.end();
  }
});

// 3. Quiz Endpoint
app.post("/api/generate-quiz", async (req, res) => {
  try {
    const { text, count = 5 } = req.body;
    if (!text || typeof text !== "string") {
      return res.status(400).json({ error: "Topic or text is required to generate a quiz." });
    }

    const ai = getGeminiClient();
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Generate a multiple choice quiz of exactly ${count} questions based on the following material or topic.
If the material is simple, provide high quality academic questions.
Return structured JSON output conforming exactly to the responseSchema.

Material/Topic:
${text}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            questions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  question: { type: Type.STRING },
                  options: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING }
                  },
                  correctAnswer: { type: Type.STRING, description: "The exact string option that is the correct answer" },
                  explanation: { type: Type.STRING, description: "A detailed explanation of why this answer is correct" }
                },
                required: ["question", "options", "correctAnswer", "explanation"]
              }
            }
          },
          required: ["questions"]
        }
      }
    });

    const resultText = response.text || "{}";
    res.json(JSON.parse(resultText));
  } catch (error: any) {
    console.error("Quiz API error:", error);
    res.status(500).json({ error: error.message || "Failed to generate quiz." });
  }
});

// 4. Flashcards Endpoint (Non-streaming fallback)
app.post("/api/generate-flashcards", async (req, res) => {
  try {
    const { text, count = 10, flashcardType = "mixed", difficulty = "intermediate", selectedSections = [], language = "same" } = req.body;
    if (!text || typeof text !== "string") {
      return res.status(400).json({ error: "Topic or text is required to generate flashcards." });
    }

    const ai = getGeminiClient();

    const difficultyText = 
      difficulty === "beginner" ? "Beginner level: main definitions and simple concepts." :
      difficulty === "advanced" ? "Advanced level: deep mechanisms, precise details, formulas, exceptions." :
      difficulty === "mixed" ? "Mixed level: balanced combination." : "Intermediate level: standard review depth.";

    const typeText = `Include cards of type: ${flashcardType}.`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Generate exactly ${count} high-quality educational study flashcards based on the following material or topic.
Make sure the front/question is a clear recall prompt, and back/answer is a precise explanation.

Difficulty settings: ${difficultyText}
Type requested: ${typeText}
Language: ${language}

Material/Topic:
${text}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING, description: "Pracademic study title for this deck." },
            flashcards: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  front: { type: Type.STRING },
                  back: { type: Type.STRING },
                  question: { type: Type.STRING },
                  answer: { type: Type.STRING },
                  explanation: { type: Type.STRING },
                  difficulty: { type: Type.STRING },
                  tags: { type: Type.ARRAY, items: { type: Type.STRING } },
                  sectionReference: { type: Type.STRING }
                },
                required: ["front", "back", "question", "answer", "explanation", "difficulty", "tags"]
              }
            }
          },
          required: ["title", "flashcards"]
        }
      }
    });

    const resultText = response.text || "{}";
    res.json(JSON.parse(resultText));
  } catch (error: any) {
    console.error("Flashcards API error:", error);
    res.status(500).json({ error: error.message || "Failed to generate flashcards." });
  }
});

// 4b. Flashcards Streaming Endpoint
app.post("/api/generate-flashcards-stream", async (req, res) => {
  let isAborted = false;
  res.on("close", () => {
    isAborted = true;
    console.log("Client closed connection to /api/generate-flashcards-stream");
  });

  try {
    const {
      text,
      count = 10,
      flashcardType = "mixed",
      difficulty = "intermediate",
      selectedSections = [],
      language = "same",
    } = req.body;

    if (!text || typeof text !== "string") {
      return res.status(400).json({ error: "Source text is required to generate flashcards." });
    }

    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");

    const ai = getGeminiClient();

    const difficultyText =
      difficulty === "beginner"
        ? "Beginner level: focuses on main definitions, intuitive summaries, basic core terms, and very simple concepts."
        : difficulty === "advanced"
        ? "Advanced level: tests high-level mechanisms, precise definitions, formulas, exceptions, and deeper complex concepts."
        : difficulty === "mixed"
        ? "Mixed level: has a balanced distribution of basic, intermediate, and advanced cards."
        : "Intermediate level: standard university or professional review depth, testing solid comprehension of the material.";

    const typeText =
      flashcardType === "definition" || flashcardType === "Definition Cards"
        ? "Definition Cards: Each card asks for the meaning of a key term or asks the user to name a term given its definition."
        : flashcardType === "qa" || flashcardType === "Question / Answer"
        ? "Question / Answer: Direct conceptual study questions on the front, and a complete, well-explained answer on the back."
        : flashcardType === "concept" || flashcardType === "Concept Cards"
        ? "Concept Cards: Front introduces a key concept/theory, back explains its main mechanism, significance, or principles."
        : flashcardType === "formula" || flashcardType === "Formula Cards"
        ? "Formula Cards: Front asks to write/complete/explain a mathematical, scientific, or logical formula, back has the formula and definitions of all variables."
        : flashcardType === "vocabulary" || flashcardType === "Vocabulary Cards"
        ? "Vocabulary Cards: Front shows a word/term (with language tags if bilingual), back shows definition, synonyms, or usage."
        : flashcardType === "image" || flashcardType === "Image Placeholder Cards (future-ready)"
        ? "Image Placeholder Cards (future-ready): Front contains descriptive physical scene/diagram outlines like '[DIAGRAM PLACEHOLDER: Describe cell membrane structure]', back has the detailed labels/explanation of that structure."
        : flashcardType === "active-recall" || flashcardType === "Active Recall Cards"
        ? "Active Recall Cards: High-impact memory prompts forcing the user to mentally reconstruct processes, list steps, or state causes."
        : "Mixed Deck: A balanced variety of all flashcard types appropriate for the material.";

    const sectionsText =
      selectedSections && selectedSections.length > 0
        ? `Focus strictly on these selected sections/topics: ${JSON.stringify(selectedSections)}`
        : "Use the entire processed document content as the learning context.";

    const langPrompt =
      language === "english"
        ? "written strictly in English."
        : language === "arabic"
        ? "written strictly in Arabic (العربية) with appropriate terms."
        : "written in the SAME language as the input document text.";

    const prompt = `You are an elite academic tutor and psychometric design specialist. Your mission is to generate exactly ${count} highly structured, educational study flashcards based on the provided document text.

SOURCE DOCUMENT CONTENT:
"""
${text}
"""

FLASHCARD DECK CONFIGURATIONS:
- Target Card Count: ${count}
- Focus Sections: ${sectionsText}
- Target Difficulty Level: ${difficultyText}
- Flashcard Type Mode: ${typeText}
- Output Language: The questions, answers, and explanations must be ${langPrompt}

STRICT RULES:
1. NEVER fabricate, imagine, or hallucinate facts. Every card must directly stem from content explicitly stated in the source text.
2. Build exceptionally clean, clear, academic flashcards. Avoid trivial queries.
3. Keep internal prompts and system metadata hidden.
4. For each card, set 'front' and 'question' to be the exact same text, and 'back' and 'answer' to be the exact same text.
5. Provide a helpful, clear educational 'explanation' explaining the context or significance of the answer.
6. Provide 1 to 3 relevant study tags.
7. Return a single fully compliant JSON object matching the requested schema.`;

    const responseStream = await ai.models.generateContentStream({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING, description: "A high-quality academic title for this flashcard deck based on the material." },
            flashcards: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  front: { type: Type.STRING, description: "Front of the flashcard (Question/Term). Must be identical to 'question'." },
                  back: { type: Type.STRING, description: "Back of the flashcard (Answer/Definition). Must be identical to 'answer'." },
                  question: { type: Type.STRING, description: "The active recall question or term." },
                  answer: { type: Type.STRING, description: "The precise definition, formula, or answer." },
                  explanation: { type: Type.STRING, description: "Helpful educational explanation or context." },
                  difficulty: { type: Type.STRING, description: "Card difficulty: beginner, intermediate, advanced." },
                  tags: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: "1 to 3 relevant tags."
                  },
                  sectionReference: { type: Type.STRING, description: "Short quote or section reference header from the text." }
                },
                required: ["front", "back", "question", "answer", "explanation", "difficulty", "tags"]
              }
            }
          },
          required: ["title", "flashcards"]
        }
      }
    });

    for await (const chunk of responseStream) {
      if (isAborted) {
        break;
      }
      if (chunk.text) {
        res.write(`data: ${JSON.stringify({ text: chunk.text })}\n\n`);
      }
    }

    if (!isAborted) {
      res.write("data: [DONE]\n\n");
    }
    res.end();
  } catch (error: any) {
    console.error("Flashcards stream API error:", error);
    let friendlyError = "Failed to stream flashcards. Please try again.";
    if (error.message) {
      const msg = error.message.toLowerCase();
      if (msg.includes("api_key") || msg.includes("key is missing") || msg.includes("invalid key") || msg.includes("apikey")) {
        friendlyError = "API key configuration is missing or invalid. Please check your system settings under Secrets.";
      } else if (msg.includes("quota") || msg.includes("limit") || msg.includes("429") || msg.includes("exhausted")) {
        friendlyError = "The Gemini API rate limit has been exceeded. Please wait a moment before trying again.";
      } else if (msg.includes("timeout") || msg.includes("deadline") || msg.includes("504")) {
        friendlyError = "The request timed out. Please try again.";
      }
    }
    res.write(`data: ${JSON.stringify({ error: friendlyError })}\n\n`);
    res.end();
  }
});

// 5. Study Plan Endpoint
app.post("/api/generate-study-plan", async (req, res) => {
  try {
    const { topic, timeline = "4 weeks", hoursPerDay = "2 hours" } = req.body;
    if (!topic || typeof topic !== "string") {
      return res.status(400).json({ error: "Topic is required to generate a study plan." });
    }

    const ai = getGeminiClient();
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Create a custom, professional study schedule and learning roadmap for learning this topic: "${topic}".
Duration: ${timeline}
Study time available: ${hoursPerDay} per day.
The plan must break down what to study in sequential phases, with clear objectives. Also include general effective study tips for this topic.
Return structured JSON output conforming exactly to the responseSchema.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            schedule: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  phase: { type: Type.STRING, description: "Phase title/duration (e.g., 'Week 1: Foundations' or 'Day 1-3')" },
                  topics: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: "Specific subjects or skills to master in this phase"
                  },
                  objective: { type: Type.STRING, description: "Core learning outcome or milestone for this phase" }
                },
                required: ["phase", "topics", "objective"]
              }
            },
            tips: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "High-yield cognitive science or subject-specific study strategies"
            }
          },
          required: ["schedule", "tips"]
        }
      }
    });

    const resultText = response.text || "{}";
    res.json(JSON.parse(resultText));
  } catch (error: any) {
    console.error("Study Plan API error:", error);
    res.status(500).json({ error: error.message || "Failed to generate study plan." });
  }
});

// 5b. Streaming Study Plan Endpoint
app.post("/api/generate-study-plan-stream", async (req, res) => {
  let isAborted = false;
  res.on("close", () => {
    isAborted = true;
    console.log("Client closed connection to /api/generate-study-plan-stream");
  });

  try {
    const {
      topic,
      timeline = "4 weeks",
      hoursPerDay = "2 hours",
      examDate = "",
      availableStudyDays = "",
      preferredBreakDuration = "15",
      preferredStudySessions = "Flexible",
      planType = "balanced",
      difficulty = "intermediate",
      documents = [],
      quizzes = [],
      flashcardDecks = [],
      language = "english"
    } = req.body;

    if (!topic || typeof topic !== "string") {
      return res.status(400).json({ error: "Topic is required to generate a study plan." });
    }

    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");

    const ai = getGeminiClient();

    const planTypePrompts: Record<string, string> = {
      quick_revision: "Quick Revision: Squeezes reviews into a tight timeline. High-intensity sessions focusing on high-yield formulas and concepts, skipping deep secondary reviews.",
      balanced: "Balanced Study: Standard academic pacing, distributing focus evenly between summary reading, practicing quizzes, and spaced repetition flashcards.",
      deep_learning: "Deep Learning: Highly immersive, slow and thorough review. Prefers comprehensive summary notes reading, concept mappings, and extensive AI tutoring sessions.",
      exam_prep: "Exam Preparation: Drastically prioritizes active recall exercises, quiz drills, custom simulated exams, and immediate feedback review loops.",
      catch_up: "Catch-Up Plan: Concentrated catch-up on weak topics identified by low scores on recent tests. Prioritizes masterclasses and cheat-sheets.",
      adaptive: "Adaptive Plan: Super flexible workload pacing, with built-in recovery days and progress checkpoints, designed to adapt automatically to study patterns."
    };

    const targetLanguageText = language === "arabic" ? "Arabic (العربية)" : "English";

    const prompt = `You are an elite academic planning engine and learning psychologist. Create an exceptionally detailed, premium, and highly personalized learning roadmap and milestone study calendar for: "${topic}".

USER SETTINGS & PREFERENCES:
- Target Topic/Subject: ${topic}
- Timeline / Duration: ${timeline}
- Available Study Hours Per Day: ${hoursPerDay}
- Target Exam Date: ${examDate || "Not Specified"}
- Total Available Study Days: ${availableStudyDays || "Calculated based on timeline"}
- Preferred Break Duration: ${preferredBreakDuration} minutes after each session
- Preferred Daily Focus Sessions: ${preferredStudySessions}
- Selected Plan Type Strategy: ${planTypePrompts[planType] || planTypePrompts.balanced}
- Level of Difficulty: ${difficulty} (beginner, intermediate, advanced, mixed)
- Target Output Language: All user-facing text (title, goal, phase names, task titles, descriptions, tips) MUST be written strictly in ${targetLanguageText}.

CONNECTED STUDY CONTEXT:
- Documents Attached: ${JSON.stringify(documents.map((d: any) => ({ name: d.name, size: d.size })))}
- Recent Quiz Scores & Performance: ${JSON.stringify(quizzes.map((q: any) => ({ topic: q.topic, score: q.score, total: q.questions?.length })))}
- Flashcard Decks & Spaced Repetition mastery: ${JSON.stringify(flashcardDecks.map((f: any) => ({ title: f.title, progress: f.progress })))}

STRICT GENERATION GUIDELINES:
1. NO GENERIC ROADMAPS: Align study phases, tasks, and tips directly with the connected documents and historical quiz performance. Focus more daily sessions on areas where quiz scores were low.
2. CONCRETE CALENDAR SCHEDULING: Generate a structured sequence of actionable daily study tasks distributed chronologically starting from today (${new Date().toISOString().split("T")[0]}).
3. TASK MODEL REQUIREMENT: For each task, you must output:
   - "id": A unique string ID (e.g. "task-1", "task-2", etc.)
   - "type": Choose exactly from: 'daily_task', 'weekly_goal', 'revision', 'quiz', 'flashcards', 'summary_review', 'ai_tutor', 'recovery'
   - "title": A clear, short task name
   - "description": Practical, motivating instruction on what to read, practice, or review
   - "estimatedDuration": Time in minutes (e.g. 30, 45, 60, 120) based on hours available
   - "priority": priority level: 'low', 'medium', 'high'
   - "completed": always false
   - "date": Calendar date formatted strictly as 'YYYY-MM-DD'
   - "relatedDocumentTitle": Name of the connected document this task refers to (choose from: ${JSON.stringify(documents.map((d: any) => d.name))}) or leave empty.
4. COGNITIVE SCIENCE TIPS: Provide 3 to 5 customized tips utilizing spaced repetition, Feynman technique, active recall, or interleaved practice.
5. JSON SCHEMA COMPLIANCE: Return a single fully compliant JSON object matching the requested schema.`;

    const responseStream = await ai.models.generateContentStream({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING, description: "A highly motivating, premium title for the personalized study plan." },
            goal: { type: Type.STRING, description: "The core milestone goal of this study plan." },
            difficulty: { type: Type.STRING, description: "The general difficulty: beginner, intermediate, advanced, mixed." },
            estimatedHours: { type: Type.INTEGER, description: "Total estimated study hours required." },
            schedule: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  phase: { type: Type.STRING, description: "Phase title (e.g. 'Week 1: Core Mechanics')" },
                  topics: { type: Type.ARRAY, items: { type: Type.STRING }, description: "List of key topics." },
                  objective: { type: Type.STRING, description: "Core milestone outcome for this phase." }
                },
                required: ["phase", "topics", "objective"]
              }
            },
            tasks: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING, description: "A unique short id (e.g., 'task-1', 'task-2')." },
                  type: { type: Type.STRING, description: "Action type: daily_task, weekly_goal, revision, quiz, flashcards, summary_review, ai_tutor, recovery" },
                  title: { type: Type.STRING, description: "Task title." },
                  description: { type: Type.STRING, description: "Short actionable instructions for this task." },
                  estimatedDuration: { type: Type.INTEGER, description: "Duration in minutes." },
                  priority: { type: Type.STRING, description: "Priority: low, medium, high." },
                  completed: { type: Type.BOOLEAN, description: "Must be false." },
                  date: { type: Type.STRING, description: "Target date in YYYY-MM-DD format." },
                  relatedDocumentTitle: { type: Type.STRING, description: "Name of the connected document if any." }
                },
                required: ["id", "type", "title", "description", "estimatedDuration", "priority", "completed", "date"]
              }
            },
            tips: { type: Type.ARRAY, items: { type: Type.STRING }, description: "3-5 high-yield study strategy tips." }
          },
          required: ["title", "goal", "difficulty", "estimatedHours", "schedule", "tasks", "tips"]
        }
      }
    });

    for await (const chunk of responseStream) {
      if (isAborted) {
        break;
      }
      if (chunk.text) {
        res.write(`data: ${JSON.stringify({ text: chunk.text })}\n\n`);
      }
    }

    if (!isAborted) {
      res.write("data: [DONE]\n\n");
    }
    res.end();
  } catch (error: any) {
    console.error("Study plan stream API error:", error);
    let friendlyError = "Failed to stream study plan. Please try again.";
    if (error.message) {
      const msg = error.message.toLowerCase();
      if (msg.includes("api_key") || msg.includes("key is missing") || msg.includes("invalid key") || msg.includes("apikey")) {
        friendlyError = "API key configuration is missing or invalid. Please check your system settings under Secrets.";
      } else if (msg.includes("quota") || msg.includes("limit") || msg.includes("429") || msg.includes("exhausted")) {
        friendlyError = "The Gemini API rate limit has been exceeded. Please wait a moment before trying again.";
      } else if (msg.includes("timeout") || msg.includes("deadline") || msg.includes("504")) {
        friendlyError = "The request timed out. Please try again.";
      }
    }
    res.write(`data: ${JSON.stringify({ error: friendlyError })}\n\n`);
    res.end();
  }
});

// 6. Streaming Assessment Endpoint
app.post("/api/generate-assessment-stream", async (req, res) => {
  let isAborted = false;
  res.on("close", () => {
    isAborted = true;
    console.log("Client closed connection to /api/generate-assessment-stream");
  });

  try {
    const {
      text,
      difficulty = "intermediate",
      questionType = "mixed",
      count = 5,
      mode = "practice",
      customPrompt = "",
      selectedSections = [],
      language = "same",
    } = req.body;

    if (!text || typeof text !== "string") {
      return res.status(400).json({ error: "Source text is required to generate an assessment." });
    }

    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Connection", "keep-alive");

    const ai = getGeminiClient();

    const difficultyText =
      difficulty === "beginner"
        ? "Beginner difficulty: simple, introductory concepts with minimal technical jargon."
        : difficulty === "advanced"
        ? "Advanced difficulty: rigorous, challenging, containing deep domain knowledge, formulas, or logical edge cases."
        : difficulty === "mixed"
        ? "Mixed difficulty: a balanced distribution of beginner, intermediate, and advanced questions."
        : "Intermediate difficulty: standard college or professional level understanding.";

    const typeText =
      questionType === "mixed"
        ? "a mixed variety of all supported question types (multiple-choice, true-false, fill-blank, short-answer, long-answer, matching, ordering, active-recall)."
        : `strictly the following question type: ${questionType}.`;

    const sectionsText =
      selectedSections && selectedSections.length > 0
        ? `Focus primarily on these key sections/topics: ${JSON.stringify(selectedSections)}`
        : "Utilize the entire document text for reference.";

    const modeText =
      mode === "practice"
        ? "Practice Mode: structured to test and solidify immediate learning with rich explanations."
        : mode === "study"
        ? "Study Mode: designed for guided reading and learning. Questions should lead the learner step-by-step."
        : mode === "exam"
        ? "Exam Mode: rigorous and highly objective to simulate a real testing environment."
        : mode === "revision"
        ? "Revision Mode: focusing on key definitions, summary concepts, and high-yield review."
        : "Adaptive Mode: varying in difficulty and covering both easy and hard topics to test boundaries.";

    const langPrompt =
      language === "english"
        ? "written strictly in English."
        : language === "arabic"
        ? "written strictly in Arabic (العربية) with appropriate technical terms in Arabic."
        : "written in the SAME language as the source document text (e.g. Arabic if Arabic, English if English).";

    const prompt = `You are an elite academic psychometrician and test design expert. Your task is to generate an educational study assessment of EXACTLY ${count} questions.

SOURCE DOCUMENT CONTENT:
"""
${text}
"""

ASSESSMENT CONFIGURATIONS:
- Target Number of Questions: ${count}
- Target Difficulty Level: ${difficultyText}
- Question Types to include: ${typeText}
- Selected Focus Sections: ${sectionsText}
- Assessment Mode: ${modeText}
- Output Language: The questions and explanations must be ${langPrompt}

${customPrompt ? `CUSTOM USER REQUIREMENTS / GUIDELINES:\n"""\n${customPrompt}\n"""\n` : ""}

STRICT RULES:
1. NEVER fabricate or hallucinate document content. Every question MUST directly stem from facts or concepts explicitly stated in the source text.
2. Provide exceptionally rich, informative, and detailed academic explanations for why the correct answer is right and why other options are incorrect.
3. Keep internal prompt terminology hidden.
4. For each question:
   - "multiple-choice" questions MUST have exactly 4 choices in "options" and the correct one as "correctAnswer".
   - "true-false" questions MUST have exactly 2 choices: ["True", "False"] or Arabic equivalents ["صح", "خطأ"].
   - "matching" questions should present matching pairs in "options" (e.g. ["A: Mitochondria", "B: Ribosome", "C: Nucleus", "1: Powerhouse of the cell", "2: Protein factory", "3: Genetic control center"]) and the correct pairing sequence in "correctAnswer" (e.g. "A-1, B-2, C-3").
   - "ordering" questions should present sequence steps in randomized order in "options" (e.g. ["Translate mRNA", "Transcribe DNA to mRNA", "Fold protein chain"]) and the correct sequence in "correctAnswer" (e.g. "Transcribe DNA to mRNA, Translate mRNA, Fold protein chain").
   - "fill-blank" questions should present a clear sentence with a blank (e.g. "The ______ is the powerhouse of the cell") in "question" and the exact blank word in "correctAnswer".
   - "short-answer", "long-answer", and "active-recall" should have an empty "options" array, and a clear model response/key terms list in "correctAnswer".
5. Populate the weakTopics, strongTopics, studyRecommendations, and suggestedNextAction based on the material to help the user guide their studies.`;

    const responseStream = await ai.models.generateContentStream({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING, description: "A high-quality academic title for this assessment based on the material." },
            questions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  question: { type: Type.STRING, description: "The clear, rich question or active recall challenge text." },
                  questionType: { type: Type.STRING, description: "The type of question: multiple-choice, true-false, fill-blank, short-answer, long-answer, matching, ordering, active-recall" },
                  options: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: "An array of selectable choices. For multiple-choice: exactly 4 choices. For true-false: ['True', 'False'] (or Arabic equivalents). For matching: the items to match. For ordering: the items in scrambled random order. For others: leave empty."
                  },
                  correctAnswer: { type: Type.STRING, description: "The exact correct answer. For multiple-choice/true-false: must match one of the options exactly. For matching: the correct mapping pairs. For ordering: the correct sorted order sequence. For other types: the expected answer." },
                  explanation: { type: Type.STRING, description: "Detailed, academic explanation of why the answer is correct." },
                  difficulty: { type: Type.STRING, description: "The difficulty level: beginner, intermediate, advanced." },
                  sectionReference: { type: Type.STRING, description: "Short quote or section reference header from the text." },
                  tags: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: "1 to 3 relevant tags."
                  }
                },
                required: ["question", "questionType", "options", "correctAnswer", "explanation", "difficulty"]
              }
            },
            weakTopics: { type: Type.ARRAY, items: { type: Type.STRING } },
            strongTopics: { type: Type.ARRAY, items: { type: Type.STRING } },
            studyRecommendations: { type: Type.ARRAY, items: { type: Type.STRING } },
            suggestedNextAction: { type: Type.STRING }
          },
          required: ["title", "questions", "weakTopics", "strongTopics", "studyRecommendations", "suggestedNextAction"]
        }
      }
    });

    for await (const chunk of responseStream) {
      if (isAborted) {
        break;
      }
      if (chunk.text) {
        res.write(`data: ${JSON.stringify({ text: chunk.text })}\n\n`);
      }
    }

    if (!isAborted) {
      res.write("data: [DONE]\n\n");
    }
    res.end();
  } catch (error: any) {
    console.error("Assessment stream API error:", error);
    let friendlyError = "Failed to generate assessment. Please try again.";
    if (error.message) {
      const msg = error.message.toLowerCase();
      if (msg.includes("api_key") || msg.includes("key is missing") || msg.includes("invalid key") || msg.includes("apikey")) {
        friendlyError = "API key configuration is missing or invalid. Please check your system settings under Secrets.";
      } else if (msg.includes("quota") || msg.includes("limit") || msg.includes("429") || msg.includes("exhausted")) {
        friendlyError = "The Gemini API rate limit has been exceeded. Please wait a moment before trying again.";
      } else if (msg.includes("timeout") || msg.includes("deadline") || msg.includes("504")) {
        friendlyError = "The request timed out. Please try again.";
      }
    }
    res.write(`data: ${JSON.stringify({ error: friendlyError })}\n\n`);
    res.end();
  }
});

// 7. Learning Analytics & AI Insights Endpoint
app.post("/api/analytics/insights", async (req, res) => {
  try {
    const { analyticsData, documents = [], quizzes = [], studyPlans = [], knowledgeNodes = [] } = req.body;
    
    const ai = getGeminiClient();
    
    const prompt = `You are an elite, highly intelligent academic learning analyst and cognitive science specialist.
Your mission is to perform a deep analysis of the student's actual learning journey based on their real activity data, and generate personalized, actionable learning insights, trends, recommendations, and predictions.

STUDENT REAL DATA:
- Raw Analytics Store Data: ${JSON.stringify(analyticsData)}
- Documents Uploaded (${documents.length}): ${JSON.stringify(documents.map((d: any) => ({ name: d.name, size: d.size })))}
- Quiz Scores (${quizzes.length}): ${JSON.stringify(quizzes.map((q: any) => ({ title: q.title, score: q.score, timestamp: q.timestamp })))}
- Study Plans (${studyPlans.length}): ${JSON.stringify(studyPlans.map((p: any) => ({ title: p.title, goal: p.goal, difficulty: p.difficulty, totalTasks: p.tasks?.length })))}
- Visited Knowledge Nodes Count: ${knowledgeNodes.length}

STRICT ANALYTICAL RULES:
1. NEVER fabricate or exaggerate statistics. Base all insights and recommendations strictly on the real data provided above.
2. If the user has extremely little or zero activity (e.g. no documents, no quizzes, low study time), provide a friendly, motivational "onboarding" set of recommendations focused on helping them get started (e.g., recommend uploading notes, taking a quick quiz, or setting a study goal).
3. Identify "difficultTopics" and "weakestSubjects" by finding quizzes with scores < 75% or topics where they spent high study time but have low quiz performance.
4. Identify "strongestSubjects" based on quiz scores >= 80%.
5. Formulate precise, high-yield "recommendedReviews", "recommendedFlashcards", "recommendedQuizzes", "recommendedSummaries", and "suggestedTutorSessions".
6. Estimate realistic learning "PREDICTIONS" with professional math heuristics:
   - Exam readiness: a percentage (0-100) combining quiz accuracy, study plans completed, and flashcards reviewed.
   - Completion probability: a percentage (0-100) estimating if they will finish their plans based on streak and consistency.
   - Expected mastery: a percentage (0-100) of expected grade average.
   - Remaining study hours: an integer estimation of how many hours of deep focus they need.
   - Confidence level: "High", "Medium", or "Low" based on quiz attempts and score variance.

Return structured JSON output matching exactly the requested schema. Do not output markdown code blocks in the JSON itself, output a single, raw JSON object.

JSON Schema:
{
  "difficultTopics": ["string"],
  "strongestSubjects": ["string"],
  "weakestSubjects": ["string"],
  "recommendedReviews": ["string"],
  "suggestedStudyHours": number,
  "recommendedFlashcards": ["string"],
  "recommendedQuizzes": ["string"],
  "recommendedSummaries": ["string"],
  "suggestedTutorSessions": ["string"],
  "learningTrends": "string (a brief narrative describing their study consistency, peak times, and recommendations)",
  "examReadiness": number,
  "completionProbability": number,
  "expectedMastery": number,
  "remainingStudyHours": number,
  "confidenceLevel": "High" | "Medium" | "Low"
}`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            difficultTopics: { type: Type.ARRAY, items: { type: Type.STRING } },
            strongestSubjects: { type: Type.ARRAY, items: { type: Type.STRING } },
            weakestSubjects: { type: Type.ARRAY, items: { type: Type.STRING } },
            recommendedReviews: { type: Type.ARRAY, items: { type: Type.STRING } },
            suggestedStudyHours: { type: Type.INTEGER },
            recommendedFlashcards: { type: Type.ARRAY, items: { type: Type.STRING } },
            recommendedQuizzes: { type: Type.ARRAY, items: { type: Type.STRING } },
            recommendedSummaries: { type: Type.ARRAY, items: { type: Type.STRING } },
            suggestedTutorSessions: { type: Type.ARRAY, items: { type: Type.STRING } },
            learningTrends: { type: Type.STRING },
            examReadiness: { type: Type.INTEGER },
            completionProbability: { type: Type.INTEGER },
            expectedMastery: { type: Type.INTEGER },
            remainingStudyHours: { type: Type.INTEGER },
            confidenceLevel: { type: Type.STRING }
          },
          required: [
            "difficultTopics",
            "strongestSubjects",
            "weakestSubjects",
            "recommendedReviews",
            "suggestedStudyHours",
            "recommendedFlashcards",
            "recommendedQuizzes",
            "recommendedSummaries",
            "suggestedTutorSessions",
            "learningTrends",
            "examReadiness",
            "completionProbability",
            "expectedMastery",
            "remainingStudyHours",
            "confidenceLevel"
          ]
        }
      }
    });

    const resultText = response.text || "{}";
    res.json(JSON.parse(resultText));
  } catch (error: any) {
    console.error("Analytics Insights API error:", error);
    res.status(500).json({ error: error.message || "Failed to generate analytics insights." });
  }
});

// --- VITE DEV SERVER / PRODUCTION SERVING ---

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*all", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[StudyGen AI Pro Server] Running on http://localhost:${PORT} in ${process.env.NODE_ENV || "development"} mode.`);
  });
}

startServer();
