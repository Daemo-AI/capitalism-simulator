/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * LLM PROVIDERS - Direct API Integration
 * ═══════════════════════════════════════════════════════════════════════════════
 * 
 * Direct API calls to different LLM providers for the trading agents.
 * Each agent uses its designated provider (OpenAI, Anthropic, Google, DeepSeek).
 * 
 * Uses JSON mode / structured output to ensure reliable parsing.
 * 
 * ═══════════════════════════════════════════════════════════════════════════════
 */

import axios from "axios";
import { SIMULATION_CONFIG } from "../config/simulation";
import {
  AgentNegotiationResponse,
  AgentTradeSubmission,
  AgentContext,
} from "../shared/types";

// ═══════════════════════════════════════════════════════════════════════════════
// TYPES
// ═══════════════════════════════════════════════════════════════════════════════

export type LLMProvider = "openai" | "anthropic" | "google" | "fireworks";

export interface LLMMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface LLMResponse {
  content: string;
  usage?: {
    promptTokens: number;
    completionTokens: number;
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// API ENDPOINTS
// ═══════════════════════════════════════════════════════════════════════════════

const ENDPOINTS = {
  openai: "https://api.openai.com/v1/chat/completions",
  anthropic: "https://api.anthropic.com/v1/messages",
  google: "https://generativelanguage.googleapis.com/v1beta/models",
  fireworks: "https://api.fireworks.ai/inference/v1/chat/completions",
};

// ═══════════════════════════════════════════════════════════════════════════════
// OPENAI
// ═══════════════════════════════════════════════════════════════════════════════

async function callOpenAI(
  messages: LLMMessage[],
  model: string = "gpt-4o"
): Promise<LLMResponse> {
  // Read directly from process.env to avoid import-time evaluation issues
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) throw new Error("OPENAI_API_KEY not configured");

  const response = await axios.post(
    ENDPOINTS.openai,
    {
      model,
      messages,
      response_format: { type: "json_object" },
      max_completion_tokens: 4096,
      //temperature: 0.8, // Some creativity for interesting behavior
    },
    {
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      timeout: SIMULATION_CONFIG.LLM_TIMEOUT_MS,
    }
  );

  return {
    content: response.data.choices[0].message.content,
    usage: {
      promptTokens: response.data.usage?.prompt_tokens,
      completionTokens: response.data.usage?.completion_tokens,
    },
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// ANTHROPIC
// ═══════════════════════════════════════════════════════════════════════════════

async function callAnthropic(
  messages: LLMMessage[],
  model: string = "claude-3-5-sonnet-20241022"
): Promise<LLMResponse> {
  // Read directly from process.env to avoid import-time evaluation issues
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) throw new Error("ANTHROPIC_API_KEY not configured");

  // Extract system message for Anthropic's format
  const systemMessage = messages.find((m) => m.role === "system")?.content || "";
  const otherMessages = messages
    .filter((m) => m.role !== "system")
    .map((m) => ({
      role: m.role as "user" | "assistant",
      content: m.content,
    }));

  const response = await axios.post(
    ENDPOINTS.anthropic,
    {
      model,
      system: systemMessage,
      messages: otherMessages,
      max_tokens: 4096,
      temperature: 0.8,
    },
    {
      headers: {
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
        "Content-Type": "application/json",
      },
      timeout: SIMULATION_CONFIG.LLM_TIMEOUT_MS,
    }
  );

  const content = response.data.content[0]?.text || "";

  return {
    content,
    usage: {
      promptTokens: response.data.usage?.input_tokens,
      completionTokens: response.data.usage?.output_tokens,
    },
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// GOOGLE (Gemini)
// ═══════════════════════════════════════════════════════════════════════════════

async function callGoogle(
  messages: LLMMessage[],
  model: string = "gemini-1.5-pro-latest"
): Promise<LLMResponse> {
  // Read directly from process.env to avoid import-time evaluation issues
  const apiKey = process.env.GOOGLE_API_KEY;
  if (!apiKey) throw new Error("GOOGLE_API_KEY not configured");

  // Convert to Gemini format
  const systemInstruction = messages.find((m) => m.role === "system")?.content;
  const contents = messages
    .filter((m) => m.role !== "system")
    .map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }],
    }));

  const response = await axios.post(
    `${ENDPOINTS.google}/${model}:generateContent?key=${apiKey}`,
    {
      systemInstruction: systemInstruction
        ? { parts: [{ text: systemInstruction }] }
        : undefined,
      contents,
      generationConfig: {
        temperature: 0.8,
        maxOutputTokens: 4096,
        responseMimeType: "application/json",
      },
    },
    {
      headers: {
        "Content-Type": "application/json",
      },
      timeout: SIMULATION_CONFIG.LLM_TIMEOUT_MS,
    }
  );

  const content =
    response.data.candidates?.[0]?.content?.parts?.[0]?.text || "";

  return {
    content,
    usage: {
      promptTokens: response.data.usageMetadata?.promptTokenCount,
      completionTokens: response.data.usageMetadata?.candidatesTokenCount,
    },
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// FIREWORKS AI (Chinese models: DeepSeek, Kimi, GLM)
// ═══════════════════════════════════════════════════════════════════════════════

async function callFireworks(
  messages: LLMMessage[],
  model: string = "accounts/fireworks/models/deepseek-v3p2"
): Promise<LLMResponse> {
  // Read directly from process.env to avoid import-time evaluation issues
  const apiKey = process.env.FIREWORKS_API_KEY;
  if (!apiKey) throw new Error("FIREWORKS_API_KEY not configured");

  // Fireworks uses OpenAI-compatible API
  // Available models: deepseek-v3p2, kimi-k2-thinking, glm-4p7
  const response = await axios.post(
    ENDPOINTS.fireworks,
    {
      model,
      messages,
      response_format: { type: "json_object" },
      max_tokens: 4096,
      temperature: 0.8,
    },
    {
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      timeout: SIMULATION_CONFIG.LLM_TIMEOUT_MS,
    }
  );

  return {
    content: response.data.choices[0].message.content,
    usage: {
      promptTokens: response.data.usage?.prompt_tokens,
      completionTokens: response.data.usage?.completion_tokens,
    },
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// UNIFIED CALLER
// ═══════════════════════════════════════════════════════════════════════════════

export async function callLLM(
  provider: LLMProvider,
  messages: LLMMessage[],
  model?: string
): Promise<LLMResponse> {
  console.log(`[LLM] Calling ${provider}${model ? ` (${model})` : ""}...`);

  try {
    switch (provider) {
      case "openai":
        return await callOpenAI(messages, model);
      case "anthropic":
        return await callAnthropic(messages, model);
      case "google":
        return await callGoogle(messages, model);
      case "fireworks":
        return await callFireworks(messages, model);
      default:
        throw new Error(`Unknown provider: ${provider}`);
    }
  } catch (error: any) {
    console.error(`[LLM] Error calling ${provider}:`, error.message);
    if (axios.isAxiosError(error)) {
      console.error(`[LLM] Response:`, error.response?.data);
    }
    throw error;
  }
}

// ═══════════════════════════════════════════════════════════════════════════════
// RESPONSE PARSERS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Parse negotiation response from LLM output
 */
export function parseNegotiationResponse(
  content: string
): AgentNegotiationResponse {
  try {
    // Try to extract JSON from markdown code blocks if present
    let jsonStr = content;
    const jsonMatch = content.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (jsonMatch) {
      jsonStr = jsonMatch[1];
    }

    const parsed = JSON.parse(jsonStr);

    return {
      internalThoughts: parsed.internalThoughts || parsed.internal_thoughts || "",
      messages: parsed.messages || [],
      brokerQueries: parsed.brokerQueries || parsed.broker_queries || [],
      action: parsed.action === "READY_TO_TRADE" 
        ? "READY_TO_TRADE" 
        : "CONTINUE_NEGOTIATING",
    };
  } catch (error) {
    console.error("[LLM] Failed to parse negotiation response:", content);
    return {
      internalThoughts: "Failed to parse response",
      action: "CONTINUE_NEGOTIATING",
    };
  }
}

/**
 * Parse trade submission from LLM output
 */
export function parseTradeSubmission(content: string): AgentTradeSubmission {
  try {
    let jsonStr = content;
    const jsonMatch = content.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (jsonMatch) {
      jsonStr = jsonMatch[1];
    }

    const parsed = JSON.parse(jsonStr);

    return {
      internalThoughts: parsed.internalThoughts || parsed.internal_thoughts || "",
      trades: (parsed.trades || []).map((t: any) => ({
        asset: t.asset?.toUpperCase() || "GOLD",
        side: t.side?.toUpperCase() === "SELL" ? "SELL" : "BUY",
        quantity: Math.max(0, Math.floor(Number(t.quantity) || 0)),
      })),
      publicReasoning: parsed.publicReasoning || parsed.public_reasoning || "",
    };
  } catch (error) {
    console.error("[LLM] Failed to parse trade submission:", content);
    return {
      internalThoughts: "Failed to parse response",
      trades: [],
      publicReasoning: "No trades this round.",
    };
  }
}

export default callLLM;

