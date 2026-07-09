export interface ModelDefinition {
  id: string;
  name: string;
  description: string;
  provider: "google";
  maxTokens: number;
  contextWindow: number;
}

export const GEMINI_MODELS: Record<string, ModelDefinition> = {
  "gemini-2.5-flash": {
    id: "gemini-2.5-flash",
    name: "Gemini 2.5 Flash",
    description: "High-speed, optimized, multimodal model ideal for general study sessions.",
    provider: "google",
    maxTokens: 8192,
    contextWindow: 1048576,
  },
  "gemini-2.5-pro": {
    id: "gemini-2.5-pro",
    name: "Gemini 2.5 Pro",
    description: "Complex reasoning, coding assistance, and advanced deep-dive analysis.",
    provider: "google",
    maxTokens: 8192,
    contextWindow: 2097152,
  },
};

export interface AISystemConfig {
  activeModelId: string;
  memoryWindowSize: number; // Configurable conversation memory window size (number of recent messages to include)
}

export const DEFAULT_AI_CONFIG: AISystemConfig = {
  activeModelId: "gemini-2.5-flash",
  memoryWindowSize: 10, // Configurable memory window
};

export interface TokenUsageMetrics {
  promptTokens: number;
  responseTokens: number;
  estimatedCostUSD: number;
  responseTimeMs: number;
}
