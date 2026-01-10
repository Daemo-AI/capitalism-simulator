/**
 * Shared types for The Hunger Games of Capitalism
 */

// ============================================================================
// DATABASE MODELS
// ============================================================================

export interface Asset {
  _id: string;           // "GOLD", "OIL", "CRYPTO"
  price: number;         // Current market price
  inventory: number;     // Total available in market
  volatility: number;    // Random walk volatility (0.01 - 0.1)
  priceHistory: PricePoint[];
}

export interface PricePoint {
  price: number;
  day: number;
  timestamp: Date;
}

export interface Agent {
  _id: string;           // "gpt-4o", "claude-3", "deepseek-v3"
  balance: number;       // Cash balance
  actionsRemaining: number;
  status: "alive" | "bankrupt";
  inventory: Record<string, number>;  // { "GOLD": 10, "OIL": 5 }
  totalTrades: number;
  createdAt: Date;
}

export interface Message {
  _id?: string;
  from: string;          // Agent ID
  to: string;            // Agent ID or "public"
  content: string;
  day: number;
  isWhisper: boolean;    // Private message = true
  timestamp: Date;
}

export interface GameState {
  _id: string;           // "global"
  currentDay: number;
  status: "waiting" | "running" | "finished";
  winner?: string;
  startedAt?: Date;
  config: GameConfig;
}

export interface GameConfig {
  dailyRent: number;
  startingBalance: number;
  actionsPerDay: number;
  tradeFee: number;
  infoFee: number;
}

// ============================================================================
// API TYPES
// ============================================================================

export interface TradeRequest {
  agentId: string;
  asset: string;
  side: "buy" | "sell";
  quantity: number;
}

export interface TradeResult {
  success: boolean;
  message: string;
  price?: number;
  total?: number;
  newBalance?: number;
  newInventory?: Record<string, number>;
}

export interface WhisperRequest {
  from: string;
  to: string;
  content: string;
}

export interface GameStateResponse {
  day: number;
  status: string;
  assets: Asset[];
  agents: Agent[];
  messages: Message[];
  config: GameConfig;
}

export interface AgentViewResponse {
  day: number;
  myBalance: number;
  myInventory: Record<string, number>;
  myActionsRemaining: number;
  assets: Array<{ id: string; price: number }>;
  recentMessages: Message[];
  competitors: Array<{ id: string; status: string }>;
}

