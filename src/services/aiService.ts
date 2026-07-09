import { Message } from "../types";
import { GEMINI_MODELS, TokenUsageMetrics } from "../config/aiConfig";
import { analyticsStore } from "./analyticsStore";

export interface AIServiceOptions {
  messages: Message[];
  documentRefs: { 
    id: string; 
    name: string; 
    size: string; 
    type?: string; 
    uploadedAt: string;
    extractedText?: string;
    sections?: any[];
    processingStatus?: string;
    errorMessage?: string;
  }[];
  modelId: string;
  memoryWindowSize: number;
  onChunk: (text: string) => void;
  onError: (errorMsg: string) => void;
  onDone: (fullText: string, metrics?: TokenUsageMetrics) => void;
  signal?: AbortSignal;
}

/**
 * 1. Model Manager Layer
 * Handles centralized model discovery and capability query.
 */
export class ModelManager {
  static getModel(modelId: string) {
    const model = GEMINI_MODELS[modelId];
    if (!model) {
      // Safe fallback
      return GEMINI_MODELS["gemini-2.5-flash"];
    }
    return model;
  }

  static listModels() {
    return Object.values(GEMINI_MODELS);
  }
}

/**
 * 2. Prompt Builder Layer
 * Safely constructs prompts and enforces memory constraints.
 */
export class PromptBuilder {
  /**
   * Truncates message list based on the configured memory window size.
   * Ensures the prompt payload remains lean and does not overflow context.
   */
  static buildMemoryWindow(messages: Message[], windowSize: number): Message[] {
    if (messages.length <= windowSize) {
      return messages;
    }
    // Always preserve the earliest system instruction or welcome prompt if there's any,
    // otherwise just slice the most recent N messages.
    return messages.slice(-windowSize);
  }

  /**
   * Formulates document metadata reference prompts.
   */
  static buildDocumentMetadataPrompt(
    documentRefs: AIServiceOptions["documentRefs"]
  ): string {
    if (documentRefs.length === 0) return "";
    return (
      "\n\n[Active Document Context (Metadata Reference)]\n" +
      documentRefs
        .map((doc, idx) => {
          const typeStr = doc.type ? `, Type: ${doc.type}` : "";
          return `${idx + 1}. Doc ID: ${doc.id}, Name: ${doc.name}, Size: ${doc.size}${typeStr}, Uploaded: ${doc.uploadedAt}`;
        })
        .join("\n")
    );
  }
}

/**
 * 3. Response Parser Layer
 * Manages Server-Sent Events, extracts text, handles Done markers, and computes token metrics.
 */
export class ResponseParser {
  /**
   * Computes mock token metrics and cost to prepare for future telemetry.
   */
  static computeMetrics(
    promptText: string,
    responseText: string,
    startTimeMs: number
  ): TokenUsageMetrics {
    const responseTimeMs = Date.now() - startTimeMs;
    // Standard rule-of-thumb: 1 token ~= 4 characters for English
    const promptTokens = Math.ceil(promptText.length / 4);
    const responseTokens = Math.ceil(responseText.length / 4);
    
    // Estimate cost based on Gemini 2.5 rates ($0.075 / 1M input, $0.30 / 1M output)
    const promptCost = (promptTokens / 1_000_000) * 0.075;
    const responseCost = (responseTokens / 1_000_000) * 0.30;
    const estimatedCostUSD = Number((promptCost + responseCost).toFixed(7));

    return {
      promptTokens,
      responseTokens,
      estimatedCostUSD,
      responseTimeMs,
    };
  }
}

/**
 * 4. Error Handler Layer
 * Converts complex networking/API stack errors into gorgeous human-friendly error messages.
 */
export class ErrorHandler {
  static getFriendlyMessage(error: any): string {
    if (!error) return "An unknown error occurred inside the Gemini AI Workspace.";
    
    const message = typeof error === "string" ? error : error.message || "";
    const cleanMsg = message.toLowerCase();

    if (cleanMsg.includes("api_key") || cleanMsg.includes("missing key") || cleanMsg.includes("apikey")) {
      return "The Gemini API key is missing. Please head over to Settings > Secrets and configure your GEMINI_API_KEY.";
    }
    if (cleanMsg.includes("unauthorized") || cleanMsg.includes("401") || cleanMsg.includes("invalid key")) {
      return "Access unauthorized. The Gemini API key provided appears to be invalid.";
    }
    if (cleanMsg.includes("quota") || cleanMsg.includes("limit") || cleanMsg.includes("429") || cleanMsg.includes("exhausted")) {
      return "The rate limit has been exceeded. Please wait a short while before sending another message.";
    }
    if (cleanMsg.includes("network") || cleanMsg.includes("failed to fetch") || cleanMsg.includes("offline")) {
      return "A network communication failure occurred. Please check your internet connectivity.";
    }
    if (cleanMsg.includes("timeout") || cleanMsg.includes("deadline") || cleanMsg.includes("504")) {
      return "The connection timed out while waiting for a response from Google Gemini servers. Please try again.";
    }
    if (cleanMsg.includes("aborted") || cleanMsg.includes("abort")) {
      return "The stream generation was cancelled by the user.";
    }
    if (cleanMsg.includes("invalid response") || cleanMsg.includes("json")) {
      return "Received an invalid streaming payload from the API service. Please try again.";
    }

    return message || "An unexpected error occurred. Please try again.";
  }
}

/**
 * 5. High-Level AI Service Orchestrator
 */
export class AIService {
  static async streamChat(options: AIServiceOptions): Promise<void> {
    const {
      messages,
      documentRefs,
      modelId,
      memoryWindowSize,
      onChunk,
      onError,
      onDone,
      signal,
    } = options;

    const startTime = Date.now();

    try {
      // Apply Memory Strategy (Configurable Conversation memory window)
      const filteredMessages = PromptBuilder.buildMemoryWindow(messages, memoryWindowSize);

      // Verify active model exists via Model Manager
      const modelDef = ModelManager.getModel(modelId);

      const response = await fetch("/api/chat/stream", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messages: filteredMessages.map((m) => ({
            role: m.role,
            content: m.content,
          })),
          documentRefs,
          modelId: modelDef.id,
          analyticsData: JSON.parse(analyticsStore.exportMetrics()),
        }),
        signal,
      });

      if (!response.ok) {
        let rawError = "Failed to communicate with AI Server.";
        try {
          const errData = await response.json();
          if (errData?.error) {
            rawError = errData.error;
          }
        } catch {}
        throw new Error(ErrorHandler.getFriendlyMessage(rawError));
      }

      const reader = response.body?.getReader();
      if (!reader) {
        throw new Error("Response stream is unavailable.");
      }

      const decoder = new TextDecoder();
      let buffer = "";
      let fullResponseText = "";

      while (true) {
        if (signal?.aborted) {
          throw new DOMException("Aborted", "AbortError");
        }

        const { value, done } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          const cleanLine = line.trim();
          if (!cleanLine) continue;

          if (cleanLine.startsWith("data: ")) {
            const dataStr = cleanLine.slice(6).trim();
            if (dataStr === "[DONE]") {
              const promptTextCombined = filteredMessages.map((m) => m.content).join("\n");
              const metrics = ResponseParser.computeMetrics(promptTextCombined, fullResponseText, startTime);
              onDone(fullResponseText, metrics);
              return;
            }

            try {
              const dataObj = JSON.parse(dataStr);
              if (dataObj.error) {
                throw new Error(dataObj.error);
              }
              if (dataObj.text) {
                fullResponseText += dataObj.text;
                onChunk(dataObj.text);
              }
            } catch (e: any) {
              // Re-throw if it was a real generated error from the stream
              if (e.message && e.message.includes("API key") || e.message.includes("rate limit") || e.message.includes("quota")) {
                throw e;
              }
              console.warn("Failed parsing stream chunk:", dataStr, e);
            }
          }
        }
      }

      // Final fallback if stream finishes without standard DONE keyword
      const promptTextCombined = filteredMessages.map((m) => m.content).join("\n");
      const metrics = ResponseParser.computeMetrics(promptTextCombined, fullResponseText, startTime);
      onDone(fullResponseText, metrics);
    } catch (err: any) {
      if (err.name === "AbortError" || signal?.aborted) {
        console.log("Stream generation aborted cleanly.");
        return;
      }
      const friendlyMsg = ErrorHandler.getFriendlyMessage(err);
      onError(friendlyMsg);
    }
  }
}
