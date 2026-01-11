/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * DAEMO BROKER SCHEMAS
 * ═══════════════════════════════════════════════════════════════════════════════
 * 
 * Zod schemas for all DaemoBroker tools that LLM agents can query.
 * These define the input/output contracts for market information tools.
 * 
 * ═══════════════════════════════════════════════════════════════════════════════
 */

import { z } from "zod";
import { ASSET_IDS, AGENT_IDS } from "../config/simulation";

// ═══════════════════════════════════════════════════════════════════════════════
// ENUMS
// ═══════════════════════════════════════════════════════════════════════════════

export const AssetEnum = z.enum(["GOLD", "OIL", "CRYPTO", "ALL"]);
export const TradeSideEnum = z.enum(["BUY", "SELL"]);
export const TrendEnum = z.enum(["RISING", "FALLING", "STABLE", "VOLATILE"]);

// ═══════════════════════════════════════════════════════════════════════════════
// CHECK PRICE
// ═══════════════════════════════════════════════════════════════════════════════

export const CheckPriceInput = z.object({
  asset: AssetEnum.default("ALL").describe(
    "Which asset to check: GOLD, OIL, CRYPTO, or ALL for all assets"
  ),
});

export const PriceInfo = z.object({
  asset: z.string(),
  price: z.number(),
  change: z.number().describe("Price change since last session (%)"),
  dayChange: z.number().describe("Price change since start of day (%)"),
});

export const CheckPriceOutput = z.object({
  prices: z.array(PriceInfo),
  timestamp: z.string(),
});

// ═══════════════════════════════════════════════════════════════════════════════
// CHECK TRENDS (Price History)
// ═══════════════════════════════════════════════════════════════════════════════

export const CheckTrendsInput = z.object({
  asset: z.enum(["GOLD", "OIL", "CRYPTO"]).default("GOLD").describe(
    "Which asset to analyze (default: GOLD)"
  ),
  periods: z.number().default(10).describe(
    "Number of past sessions to analyze (default 10)"
  ),
});

export const TrendDataPoint = z.object({
  session: z.number(),
  day: z.number(),
  price: z.number(),
});

export const CheckTrendsOutput = z.object({
  asset: z.string(),
  trend: TrendEnum,
  percentChange: z.number().describe("Total % change over period"),
  high: z.number(),
  low: z.number(),
  history: z.array(TrendDataPoint),
});

// ═══════════════════════════════════════════════════════════════════════════════
// CHECK SUPPLY (Market Inventory)
// ═══════════════════════════════════════════════════════════════════════════════

export const CheckSupplyInput = z.object({});

export const SupplyInfo = z.object({
  asset: z.string(),
  available: z.number().describe("Total units available in market"),
  tradedToday: z.number().describe("Units traded so far today"),
  avgVolumePerSession: z.number(),
});

export const CheckSupplyOutput = z.object({
  supply: z.array(SupplyInfo),
});

// ═══════════════════════════════════════════════════════════════════════════════
// CHECK WALLET (All Agents' Holdings)
// ═══════════════════════════════════════════════════════════════════════════════

export const CheckWalletInput = z.object({
  agentId: z.string().optional().describe(
    "Specific agent to check (optional - returns all if not specified)"
  ),
});

export const WalletInfo = z.object({
  agentId: z.string(),
  cash: z.number(),
  inventory: z.record(z.string(), z.number()).describe("Asset holdings"),
  totalValue: z.number().describe("Cash + inventory value at current prices"),
  status: z.enum(["alive", "bankrupt"]),
});

export const CheckWalletOutput = z.object({
  wallets: z.array(WalletInfo),
  yourWallet: WalletInfo.optional().describe("The requesting agent's wallet"),
});

// ═══════════════════════════════════════════════════════════════════════════════
// GET LEADERBOARD
// ═══════════════════════════════════════════════════════════════════════════════

export const GetLeaderboardInput = z.object({});

export const LeaderboardEntry = z.object({
  rank: z.number(),
  agentId: z.string(),
  totalValue: z.number(),
  cash: z.number(),
  status: z.enum(["alive", "bankrupt"]),
  dayChange: z.number().describe("% change in total value today"),
});

export const GetLeaderboardOutput = z.object({
  leaderboard: z.array(LeaderboardEntry),
  currentDay: z.number(),
  currentSession: z.number(),
});

// ═══════════════════════════════════════════════════════════════════════════════
// GET TRADE HISTORY
// ═══════════════════════════════════════════════════════════════════════════════

export const GetTradeHistoryInput = z.object({
  limit: z.number().default(20).describe("Max trades to return"),
  asset: AssetEnum.default("ALL").describe("Filter by asset"),
  agentId: z.string().optional().describe("Filter by specific agent"),
});

export const TradeHistoryEntry = z.object({
  timestamp: z.string(),
  day: z.number(),
  session: z.number(),
  agentId: z.string(),
  side: TradeSideEnum,
  asset: z.string(),
  quantity: z.number(),
  price: z.number(),
  total: z.number(),
});

export const GetTradeHistoryOutput = z.object({
  trades: z.array(TradeHistoryEntry),
  totalCount: z.number(),
});

// ═══════════════════════════════════════════════════════════════════════════════
// GET MARKET ANALYSIS (Aggregate Analysis)
// ═══════════════════════════════════════════════════════════════════════════════

export const GetMarketAnalysisInput = z.object({
  asset: z.enum(["GOLD", "OIL", "CRYPTO"]).default("GOLD").describe("Asset to analyze (default: GOLD)"),
});

export const MarketAnalysis = z.object({
  asset: z.string(),
  currentPrice: z.number(),
  trend: TrendEnum,
  buyPressure: z.number().describe("Recent buy volume as % of total"),
  sellPressure: z.number().describe("Recent sell volume as % of total"),
  topHolder: z.string().describe("Agent with most of this asset"),
  topHolderQuantity: z.number(),
  volatilityIndex: z.number().describe("0-100 scale"),
  recommendation: z.string().describe("Brief market analysis"),
});

export const GetMarketAnalysisOutput = MarketAnalysis;

// ═══════════════════════════════════════════════════════════════════════════════
// TYPE EXPORTS
// ═══════════════════════════════════════════════════════════════════════════════

export type CheckPriceInputType = z.infer<typeof CheckPriceInput>;
export type CheckPriceOutputType = z.infer<typeof CheckPriceOutput>;
export type CheckTrendsInputType = z.infer<typeof CheckTrendsInput>;
export type CheckTrendsOutputType = z.infer<typeof CheckTrendsOutput>;
export type CheckSupplyInputType = z.infer<typeof CheckSupplyInput>;
export type CheckSupplyOutputType = z.infer<typeof CheckSupplyOutput>;
export type CheckWalletInputType = z.infer<typeof CheckWalletInput>;
export type CheckWalletOutputType = z.infer<typeof CheckWalletOutput>;
export type GetLeaderboardInputType = z.infer<typeof GetLeaderboardInput>;
export type GetLeaderboardOutputType = z.infer<typeof GetLeaderboardOutput>;
export type GetTradeHistoryInputType = z.infer<typeof GetTradeHistoryInput>;
export type GetTradeHistoryOutputType = z.infer<typeof GetTradeHistoryOutput>;
export type GetMarketAnalysisInputType = z.infer<typeof GetMarketAnalysisInput>;
export type GetMarketAnalysisOutputType = z.infer<typeof GetMarketAnalysisOutput>;

