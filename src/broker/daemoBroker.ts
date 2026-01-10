/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * DAEMO BROKER - The AI Agent with Market Tools
 * ═══════════════════════════════════════════════════════════════════════════════
 * 
 * DaemoBroker is the ONLY Daemo-powered agent in the system.
 * LLM trading agents query the broker in natural language to get market data.
 * 
 * The broker has these tools:
 * - checkPrice: Get current prices for commodities
 * - checkTrends: Get price history and trend analysis
 * - checkSupply: Get market inventory levels
 * - checkWallet: See all agents' cash and holdings
 * - getLeaderboard: See rankings by total value
 * - getTradeHistory: See recent trades
 * - getMarketAnalysis: Get AI-generated market analysis
 * 
 * ═══════════════════════════════════════════════════════════════════════════════
 */

import { DaemoFunction } from "../daemo";
import { z } from "zod";
import { SIMULATION_CONFIG, ASSET_IDS } from "../config/simulation";
import {
  CheckPriceInput,
  CheckPriceOutput,
  CheckTrendsInput,
  CheckTrendsOutput,
  CheckSupplyInput,
  CheckSupplyOutput,
  CheckWalletInput,
  CheckWalletOutput,
  GetLeaderboardInput,
  GetLeaderboardOutput,
  GetTradeHistoryInput,
  GetTradeHistoryOutput,
  GetMarketAnalysisInput,
  GetMarketAnalysisOutput,
  CheckPriceInputType,
  CheckTrendsInputType,
  CheckWalletInputType,
  GetTradeHistoryInputType,
  GetMarketAnalysisInputType,
} from "./schemas";

// ═══════════════════════════════════════════════════════════════════════════════
// GAME STATE INTERFACE (injected dependency)
// ═══════════════════════════════════════════════════════════════════════════════

export interface GameStateManager {
  getCurrentDay(): number;
  getCurrentSession(): number;
  getAssetPrice(assetId: string): number;
  getAssetPriceHistory(assetId: string, limit: number): Array<{
    price: number;
    day: number;
    session: number;
    timestamp: Date;
  }>;
  getAssetSupply(assetId: string): number;
  getAgentWallet(agentId: string): {
    cash: number;
    inventory: Record<string, number>;
    status: "alive" | "bankrupt";
  } | null;
  getAllAgents(): Array<{
    id: string;
    cash: number;
    inventory: Record<string, number>;
    status: "alive" | "bankrupt";
    startingValue?: number;
  }>;
  getTradeHistory(options: {
    limit: number;
    asset?: string;
    agentId?: string;
  }): Array<{
    timestamp: Date;
    day: number;
    session: number;
    agentId: string;
    side: "BUY" | "SELL";
    asset: string;
    quantity: number;
    price: number;
    total: number;
  }>;
  getTradedToday(assetId: string): number;
}

// ═══════════════════════════════════════════════════════════════════════════════
// DAEMO BROKER CLASS
// ═══════════════════════════════════════════════════════════════════════════════

export class DaemoBroker {
  private gameState: GameStateManager;
  private requestingAgentId?: string;

  constructor(gameState: GameStateManager) {
    this.gameState = gameState;
  }

  /**
   * Set the agent making the current request (for context)
   */
  setRequestingAgent(agentId: string): void {
    this.requestingAgentId = agentId;
  }

  /**
   * Calculate total portfolio value for an agent
   */
  private calculateTotalValue(
    cash: number,
    inventory: Record<string, number>
  ): number {
    let total = cash;
    for (const [asset, qty] of Object.entries(inventory)) {
      const price = this.gameState.getAssetPrice(asset);
      total += price * qty;
    }
    return Math.round(total * 100) / 100;
  }

  /**
   * Determine trend from price history
   */
  private calculateTrend(
    history: Array<{ price: number }>
  ): "RISING" | "FALLING" | "STABLE" | "VOLATILE" {
    if (history.length < 2) return "STABLE";

    const first = history[history.length - 1].price;
    const last = history[0].price;
    const change = ((last - first) / first) * 100;

    // Calculate volatility
    const prices = history.map((h) => h.price);
    const avg = prices.reduce((a, b) => a + b, 0) / prices.length;
    const variance =
      prices.reduce((sum, p) => sum + Math.pow(p - avg, 2), 0) / prices.length;
    const stdDev = Math.sqrt(variance);
    const volatility = (stdDev / avg) * 100;

    if (volatility > 10) return "VOLATILE";
    if (change > 5) return "RISING";
    if (change < -5) return "FALLING";
    return "STABLE";
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // TOOL: Check Current Prices
  // ═══════════════════════════════════════════════════════════════════════════

  /**
   * Get current prices for all commodities or a specific one
   */
  async checkPrice(
    input: CheckPriceInputType
  ): Promise<z.infer<typeof CheckPriceOutput>> {
    const assets = input.asset === "ALL" ? ASSET_IDS : [input.asset];
    const prices = [];

    for (const assetId of assets) {
      const currentPrice = this.gameState.getAssetPrice(assetId);
      const history = this.gameState.getAssetPriceHistory(assetId, 2);

      const prevPrice = history[1]?.price || currentPrice;
      const change = ((currentPrice - prevPrice) / prevPrice) * 100;

      // Get day start price
      const dayHistory = this.gameState.getAssetPriceHistory(assetId, 50);
      const currentDay = this.gameState.getCurrentDay();
      const dayStart = dayHistory.find((h) => h.day < currentDay);
      const dayChange = dayStart
        ? ((currentPrice - dayStart.price) / dayStart.price) * 100
        : 0;

      prices.push({
        asset: assetId,
        price: Math.round(currentPrice * 100) / 100,
        change: Math.round(change * 100) / 100,
        dayChange: Math.round(dayChange * 100) / 100,
      });
    }

    return {
      prices,
      timestamp: new Date().toISOString(),
    };
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // TOOL: Check Price Trends
  // ═══════════════════════════════════════════════════════════════════════════

  /**
   * Get price history and trend analysis for an asset
   */
  async checkTrends(
    input: CheckTrendsInputType
  ): Promise<z.infer<typeof CheckTrendsOutput>> {
    const history = this.gameState.getAssetPriceHistory(input.asset, input.periods);
    const prices = history.map((h) => h.price);

    if (prices.length === 0) {
      const currentPrice = this.gameState.getAssetPrice(input.asset);
      return {
        asset: input.asset,
        trend: "STABLE",
        percentChange: 0,
        high: currentPrice,
        low: currentPrice,
        history: [
          {
            session: this.gameState.getCurrentSession(),
            day: this.gameState.getCurrentDay(),
            price: currentPrice,
          },
        ],
      };
    }

    const high = Math.max(...prices);
    const low = Math.min(...prices);
    const first = prices[prices.length - 1];
    const last = prices[0];
    const percentChange = ((last - first) / first) * 100;

    return {
      asset: input.asset,
      trend: this.calculateTrend(history),
      percentChange: Math.round(percentChange * 100) / 100,
      high: Math.round(high * 100) / 100,
      low: Math.round(low * 100) / 100,
      history: history.map((h) => ({
        session: h.session,
        day: h.day,
        price: Math.round(h.price * 100) / 100,
      })),
    };
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // TOOL: Check Market Supply
  // ═══════════════════════════════════════════════════════════════════════════

  /**
   * Check available supply/inventory in the market for each asset
   */
  async checkSupply(
    _input: z.infer<typeof CheckSupplyInput>
  ): Promise<z.infer<typeof CheckSupplyOutput>> {
    const supply = [];

    for (const assetId of ASSET_IDS) {
      const available = this.gameState.getAssetSupply(assetId);
      const tradedToday = this.gameState.getTradedToday(assetId);

      // Calculate avg volume from trade history
      const trades = this.gameState.getTradeHistory({
        limit: 100,
        asset: assetId,
      });
      const totalVolume = trades.reduce((sum, t) => sum + t.quantity, 0);
      const sessions = new Set(trades.map((t) => `${t.day}-${t.session}`)).size;
      const avgVolume = sessions > 0 ? totalVolume / sessions : 0;

      supply.push({
        asset: assetId,
        available,
        tradedToday,
        avgVolumePerSession: Math.round(avgVolume * 100) / 100,
      });
    }

    return { supply };
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // TOOL: Check Wallets
  // ═══════════════════════════════════════════════════════════════════════════

  /**
   * Check wallets of all agents - see everyone's cash + inventory
   */
  async checkWallet(
    input: CheckWalletInputType
  ): Promise<z.infer<typeof CheckWalletOutput>> {
    const agents = this.gameState.getAllAgents();
    
    type WalletEntry = {
      agentId: string;
      cash: number;
      inventory: Record<string, number>;
      totalValue: number;
      status: "alive" | "bankrupt";
    };
    
    let wallets: WalletEntry[];

    if (input.agentId) {
      const agent = agents.find((a) => a.id === input.agentId);
      if (!agent) {
        wallets = [];
      } else {
        wallets = [
          {
            agentId: agent.id,
            cash: Math.round(agent.cash * 100) / 100,
            inventory: agent.inventory,
            totalValue: this.calculateTotalValue(agent.cash, agent.inventory),
            status: agent.status,
          },
        ];
      }
    } else {
      wallets = agents.map((agent) => ({
        agentId: agent.id,
        cash: Math.round(agent.cash * 100) / 100,
        inventory: agent.inventory,
        totalValue: this.calculateTotalValue(agent.cash, agent.inventory),
        status: agent.status,
      }));
    }

    // Find requesting agent's wallet
    let yourWallet: WalletEntry | undefined;
    if (this.requestingAgentId) {
      yourWallet = wallets.find((w) => w.agentId === this.requestingAgentId);
    }

    return { wallets, yourWallet };
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // TOOL: Get Leaderboard
  // ═══════════════════════════════════════════════════════════════════════════

  /**
   * Get the leaderboard - who has the most total value
   */
  async getLeaderboard(
    _input: z.infer<typeof GetLeaderboardInput>
  ): Promise<z.infer<typeof GetLeaderboardOutput>> {
    const agents = this.gameState.getAllAgents();

    const entries = agents.map((agent) => {
      const totalValue = this.calculateTotalValue(agent.cash, agent.inventory);
      const startingValue =
        agent.startingValue || SIMULATION_CONFIG.STARTING_BALANCE;
      const dayChange = ((totalValue - startingValue) / startingValue) * 100;

      return {
        agentId: agent.id,
        totalValue,
        cash: Math.round(agent.cash * 100) / 100,
        status: agent.status,
        dayChange: Math.round(dayChange * 100) / 100,
      };
    });

    // Sort by total value (alive agents first, then bankrupt)
    entries.sort((a, b) => {
      if (a.status !== b.status) {
        return a.status === "alive" ? -1 : 1;
      }
      return b.totalValue - a.totalValue;
    });

    // Assign ranks
    const leaderboard = entries.map((entry, index) => ({
      rank: entry.status === "alive" ? index + 1 : entries.length,
      ...entry,
    }));

    return {
      leaderboard,
      currentDay: this.gameState.getCurrentDay(),
      currentSession: this.gameState.getCurrentSession(),
    };
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // TOOL: Get Trade History
  // ═══════════════════════════════════════════════════════════════════════════

  /**
   * Get recent trade history from all agents
   */
  async getTradeHistory(
    input: GetTradeHistoryInputType
  ): Promise<z.infer<typeof GetTradeHistoryOutput>> {
    const trades = this.gameState.getTradeHistory({
      limit: input.limit,
      asset: input.asset === "ALL" ? undefined : input.asset,
      agentId: input.agentId,
    });

    return {
      trades: trades.map((t) => ({
        timestamp: t.timestamp.toISOString(),
        day: t.day,
        session: t.session,
        agentId: t.agentId,
        side: t.side,
        asset: t.asset,
        quantity: t.quantity,
        price: Math.round(t.price * 100) / 100,
        total: Math.round(t.total * 100) / 100,
      })),
      totalCount: trades.length,
    };
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // TOOL: Get Market Analysis
  // ═══════════════════════════════════════════════════════════════════════════

  /**
   * Get AI-generated market analysis for an asset
   */
  async getMarketAnalysis(
    input: GetMarketAnalysisInputType
  ): Promise<z.infer<typeof GetMarketAnalysisOutput>> {
    const currentPrice = this.gameState.getAssetPrice(input.asset);
    const history = this.gameState.getAssetPriceHistory(input.asset, 20);
    const trend = this.calculateTrend(history);

    // Calculate buy/sell pressure from recent trades
    const trades = this.gameState.getTradeHistory({
      limit: 50,
      asset: input.asset,
    });

    const buyVolume = trades
      .filter((t) => t.side === "BUY")
      .reduce((sum, t) => sum + t.quantity, 0);
    const sellVolume = trades
      .filter((t) => t.side === "SELL")
      .reduce((sum, t) => sum + t.quantity, 0);
    const totalVolume = buyVolume + sellVolume || 1;

    // Find top holder
    const agents = this.gameState.getAllAgents();
    let topHolder = "";
    let topHolderQuantity = 0;

    for (const agent of agents) {
      const holding = agent.inventory[input.asset] || 0;
      if (holding > topHolderQuantity) {
        topHolderQuantity = holding;
        topHolder = agent.id;
      }
    }

    // Calculate volatility index
    const prices = history.map((h) => h.price);
    const avg = prices.length > 0 
      ? prices.reduce((a, b) => a + b, 0) / prices.length 
      : currentPrice;
    const variance = prices.length > 0
      ? prices.reduce((sum, p) => sum + Math.pow(p - avg, 2), 0) / prices.length
      : 0;
    const stdDev = Math.sqrt(variance);
    const volatilityIndex = Math.min(100, Math.round((stdDev / avg) * 1000));

    // Generate recommendation
    let recommendation = "";
    if (trend === "RISING" && buyVolume > sellVolume) {
      recommendation = `${input.asset} shows bullish momentum with strong buy pressure. Consider buying before further price increases.`;
    } else if (trend === "FALLING" && sellVolume > buyVolume) {
      recommendation = `${input.asset} is in a downtrend with selling pressure. Consider waiting for a bottom or short-selling.`;
    } else if (trend === "VOLATILE") {
      recommendation = `${input.asset} is highly volatile. High risk, high reward opportunity for active traders.`;
    } else {
      recommendation = `${input.asset} is stable. Good for holding or accumulating positions gradually.`;
    }

    return {
      asset: input.asset,
      currentPrice: Math.round(currentPrice * 100) / 100,
      trend,
      buyPressure: Math.round((buyVolume / totalVolume) * 100),
      sellPressure: Math.round((sellVolume / totalVolume) * 100),
      topHolder: topHolder || "None",
      topHolderQuantity,
      volatilityIndex,
      recommendation,
    };
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // TOOL REGISTRY (for programmatic access)
  // ═══════════════════════════════════════════════════════════════════════════

  /**
   * Get all available tools and their schemas
   */
  getToolDefinitions() {
    return [
      {
        name: "checkPrice",
        description:
          "Get current prices for all commodities or a specific one. Returns price, change since last session, and change since start of day.",
        inputSchema: CheckPriceInput,
        outputSchema: CheckPriceOutput,
      },
      {
        name: "checkTrends",
        description:
          "Get price history and trend analysis for a specific asset. Shows trend direction, percent change, high/low, and historical data.",
        inputSchema: CheckTrendsInput,
        outputSchema: CheckTrendsOutput,
      },
      {
        name: "checkSupply",
        description:
          "Check available supply/inventory in the market for each asset. Shows total available, traded today, and average volume.",
        inputSchema: CheckSupplyInput,
        outputSchema: CheckSupplyOutput,
      },
      {
        name: "checkWallet",
        description:
          "See all agents' wallets including cash, inventory holdings, and total portfolio value. Can filter by specific agent.",
        inputSchema: CheckWalletInput,
        outputSchema: CheckWalletOutput,
      },
      {
        name: "getLeaderboard",
        description:
          "Get the current leaderboard showing rankings by total value. Includes rank, total value, cash, and status for all agents.",
        inputSchema: GetLeaderboardInput,
        outputSchema: GetLeaderboardOutput,
      },
      {
        name: "getTradeHistory",
        description:
          "Get recent trade history from all agents. Can filter by asset or specific agent. Shows all executed trades.",
        inputSchema: GetTradeHistoryInput,
        outputSchema: GetTradeHistoryOutput,
      },
      {
        name: "getMarketAnalysis",
        description:
          "Get comprehensive market analysis for an asset including trend, buy/sell pressure, top holder, volatility index, and recommendation.",
        inputSchema: GetMarketAnalysisInput,
        outputSchema: GetMarketAnalysisOutput,
      },
    ];
  }

  /**
   * Execute a tool by name (for LLM integration)
   */
  async executeTool(toolName: string, input: unknown): Promise<unknown> {
    switch (toolName) {
      case "checkPrice":
        return this.checkPrice(CheckPriceInput.parse(input));
      case "checkTrends":
        return this.checkTrends(CheckTrendsInput.parse(input));
      case "checkSupply":
        return this.checkSupply(CheckSupplyInput.parse(input));
      case "checkWallet":
        return this.checkWallet(CheckWalletInput.parse(input));
      case "getLeaderboard":
        return this.getLeaderboard(GetLeaderboardInput.parse(input));
      case "getTradeHistory":
        return this.getTradeHistory(GetTradeHistoryInput.parse(input));
      case "getMarketAnalysis":
        return this.getMarketAnalysis(GetMarketAnalysisInput.parse(input));
      default:
        throw new Error(`Unknown tool: ${toolName}`);
    }
  }
}

export default DaemoBroker;

