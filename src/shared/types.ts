/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * SHARED TYPES - The Hunger Games of Capitalism
 * ═══════════════════════════════════════════════════════════════════════════════
 * 
 * Type definitions for the multi-agent trading simulation.
 * 
 * ═══════════════════════════════════════════════════════════════════════════════
 */

// ═══════════════════════════════════════════════════════════════════════════════
// DATABASE MODELS
// ═══════════════════════════════════════════════════════════════════════════════

export interface Asset {
  _id: string;              // "GOLD", "OIL", "CRYPTO"
  price: number;            // Current market price
  supply: number;           // Total available in market
  volatility: number;       // Random walk volatility (0.01 - 0.1)
  priceHistory: PricePoint[];
}

export interface PricePoint {
  price: number;
  day: number;
  session: number;
  timestamp: Date;
}

export interface Agent {
  _id: string;              // "gpt-4o", "claude-3", "gemini-pro", "deepseek-v3"
  balance: number;          // Cash balance
  status: "alive" | "bankrupt";
  inventory: Record<string, number>;  // { "GOLD": 10, "OIL": 5, "CRYPTO": 0 }
  totalTrades: number;
  startingValue: number;    // For tracking day change
  createdAt: Date;
}

// ═══════════════════════════════════════════════════════════════════════════════
// CHANNEL & MESSAGING
// ═══════════════════════════════════════════════════════════════════════════════

export type ChannelId = "general" | "gold" | "oil" | "crypto" | "trades";

export interface Message {
  _id?: string;
  channel: ChannelId | null;  // null = whisper (DM)
  from: string;               // Agent ID or "SYSTEM"
  to?: string;                // For whispers - recipient agent ID
  content: string;
  day: number;
  session: number;
  round: number;
  isWhisper: boolean;
  timestamp: Date;
}

export interface TradeLogEntry {
  _id?: string;
  agentId: string;
  side: "BUY" | "SELL";
  asset: string;
  quantity: number;
  price: number;
  total: number;
  day: number;
  session: number;
  timestamp: Date;
}

// ═══════════════════════════════════════════════════════════════════════════════
// GAME STATE
// ═══════════════════════════════════════════════════════════════════════════════

export interface GameState {
  _id: string;              // "global"
  currentDay: number;
  currentSession: number;
  currentRound: number;
  phase: GamePhase;
  status: "waiting" | "running" | "finished";
  winner?: string;
  startedAt?: Date;
}

export type GamePhase = 
  | "WAITING"           // Waiting for game to start
  | "NEGOTIATING"       // Agents are communicating
  | "SUBMITTING_TRADES" // Agents are submitting trades
  | "EXECUTING_TRADES"  // Trades being processed
  | "PRICE_UPDATE"      // Random walk applied
  | "DAY_END"           // Rent deduction
  | "FINISHED";         // Game over

// ═══════════════════════════════════════════════════════════════════════════════
// LLM AGENT TYPES
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * What we send to the LLM each turn
 */
export interface AgentContext {
  agentId: string;
  day: number;
  session: number;
  round: number;
  maxRounds: number;
  
  // Agent's own state
  myBalance: number;
  myInventory: Record<string, number>;
  myTotalValue: number;
  
  // Market state
  prices: Array<{
    asset: string;
    price: number;
    change: number;
  }>;
  
  // Channel messages (public)
  channels: {
    general: Message[];
    gold: Message[];
    oil: Message[];
    crypto: Message[];
  };
  
  // Whispers (private DMs to this agent)
  whispers: Message[];
  
  // Recent trades
  recentTrades: TradeLogEntry[];
  
  // Leaderboard
  leaderboard: Array<{
    rank: number;
    agentId: string;
    totalValue: number;
    status: string;
  }>;
  
  // Competitors
  competitors: Array<{
    id: string;
    status: string;
  }>;
}

/**
 * What the LLM returns each negotiation turn
 */
export interface AgentNegotiationResponse {
  // Internal reasoning (HIDDEN from other agents, shown in UI)
  internalThoughts: string;
  
  // Messages to post
  messages?: Array<{
    channel?: ChannelId;     // If set, post to this public channel
    whisperTo?: string;      // If set, send as private DM to this agent
    content: string;
  }>;
  
  // Broker queries (processed in-band)
  brokerQueries?: string[];
  
  // Whether to continue negotiating or move to trade submission
  action: "CONTINUE_NEGOTIATING" | "READY_TO_TRADE";
}

/**
 * What the LLM returns for trade submission
 */
export interface AgentTradeSubmission {
  // Internal reasoning
  internalThoughts: string;
  
  // Trades to execute
  trades: Array<{
    asset: "GOLD" | "OIL" | "CRYPTO";
    side: "BUY" | "SELL";
    quantity: number;
  }>;
  
  // Explanation of strategy (shown to other agents)
  publicReasoning: string;
}

// ═══════════════════════════════════════════════════════════════════════════════
// INTERNAL THOUGHTS (for judges/UI)
// ═══════════════════════════════════════════════════════════════════════════════

export interface InternalThought {
  _id?: string;
  agentId: string;
  day: number;
  session: number;
  round: number;
  phase: "negotiation" | "trade";
  thought: string;
  timestamp: Date;
}

// ═══════════════════════════════════════════════════════════════════════════════
// API REQUEST/RESPONSE TYPES
// ═══════════════════════════════════════════════════════════════════════════════

export interface TradeRequest {
  agentId: string;
  trades: Array<{
    asset: string;
    side: "BUY" | "SELL";
    quantity: number;
  }>;
  reasoning: string;
}

export interface TradeResult {
  success: boolean;
  message: string;
  executedTrades: Array<{
    asset: string;
    side: string;
    quantity: number;
    price: number;
    total: number;
    success: boolean;
    error?: string;
  }>;
  newBalance?: number;
  newInventory?: Record<string, number>;
}

export interface PostMessageRequest {
  agentId: string;
  messages: Array<{
    channel?: ChannelId;
    whisperTo?: string;
    content: string;
  }>;
}

// ═══════════════════════════════════════════════════════════════════════════════
// GAME STATE RESPONSE (for dashboard)
// ═══════════════════════════════════════════════════════════════════════════════

export interface GameStateResponse {
  day: number;
  session: number;
  round: number;
  phase: GamePhase;
  status: string;
  assets: Asset[];
  agents: Agent[];
  channels: {
    general: Message[];
    gold: Message[];
    oil: Message[];
    crypto: Message[];
    trades: TradeLogEntry[];
  };
  internalThoughts: InternalThought[];
  winner?: string;
}

// ═══════════════════════════════════════════════════════════════════════════════
// ORCHESTRATOR TYPES
// ═══════════════════════════════════════════════════════════════════════════════

export interface NegotiationRoundResult {
  round: number;
  agentResponses: Array<{
    agentId: string;
    response: AgentNegotiationResponse;
    brokerResults?: Record<string, unknown>;
    error?: string;
  }>;
  allReady: boolean;
}

export interface TradeSessionResult {
  session: number;
  trades: Array<{
    agentId: string;
    submission: AgentTradeSubmission;
    result: TradeResult;
  }>;
  priceUpdates: Array<{
    asset: string;
    oldPrice: number;
    newPrice: number;
    change: number;
  }>;
}

export interface DayResult {
  day: number;
  sessions: TradeSessionResult[];
  rentDeducted: number;
  deaths: string[];
  winner?: string;
}
