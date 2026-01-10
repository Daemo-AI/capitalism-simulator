/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * DATABASE OPERATIONS / MODELS
 * ═══════════════════════════════════════════════════════════════════════════════
 * 
 * All CRUD operations for the game state.
 * Implements the GameStateManager interface for the DaemoBroker.
 * 
 * ═══════════════════════════════════════════════════════════════════════════════
 */

import { getDb } from "./db";
import { SIMULATION_CONFIG, ASSET_IDS, AGENT_IDS } from "../config/simulation";
import {
  Asset,
  Agent,
  Message,
  GameState,
  TradeLogEntry,
  InternalThought,
  ChannelId,
  AgentContext,
  GamePhase,
} from "../shared/types";
import { GameStateManager } from "../broker/daemoBroker";

// ═══════════════════════════════════════════════════════════════════════════════
// GAME STATE OPERATIONS
// ═══════════════════════════════════════════════════════════════════════════════

export async function getGameState(): Promise<GameState> {
  const db = getDb();
  let state = await db.collection<GameState>("gamestate").findOne({ _id: "global" } as any);
  
  if (!state) {
    state = {
      _id: "global",
      currentDay: 1,
      currentSession: 1,
      currentRound: 0,
      phase: "WAITING",
      status: "waiting",
    };
    await db.collection("gamestate").insertOne(state as any);
  }
  
  return state;
}

export async function updateGameState(updates: Partial<GameState>): Promise<void> {
  const db = getDb();
  await db.collection("gamestate").updateOne(
    { _id: "global" } as any,
    { $set: updates }
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// ASSET OPERATIONS
// ═══════════════════════════════════════════════════════════════════════════════

export async function initializeAssets(): Promise<void> {
  const db = getDb();
  const existing = await db.collection("assets").countDocuments();
  
  if (existing === 0) {
    const assets: Asset[] = ASSET_IDS.map((id) => ({
      _id: id,
      price: SIMULATION_CONFIG.ASSETS[id].startPrice,
      supply: SIMULATION_CONFIG.ASSETS[id].supply,
      volatility: SIMULATION_CONFIG.ASSETS[id].volatility,
      priceHistory: [],
    }));
    await db.collection("assets").insertMany(assets as any[]);
  }
}

export async function getAssets(): Promise<Asset[]> {
  const db = getDb();
  return db.collection<Asset>("assets").find({}).toArray();
}

export async function getAsset(assetId: string): Promise<Asset | null> {
  const db = getDb();
  return db.collection<Asset>("assets").findOne({ _id: assetId } as any);
}

export async function updateAssetPrice(
  assetId: string,
  newPrice: number,
  day: number,
  session: number
): Promise<void> {
  const db = getDb();
  await db.collection("assets").updateOne(
    { _id: assetId } as any,
    {
      $set: { price: newPrice },
      $push: {
        priceHistory: {
          $each: [{ price: newPrice, day, session, timestamp: new Date() }],
          $slice: -500,
        },
      } as any,
    }
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// AGENT OPERATIONS
// ═══════════════════════════════════════════════════════════════════════════════

export async function initializeAgents(): Promise<void> {
  const db = getDb();
  
  for (const agentConfig of SIMULATION_CONFIG.AGENTS) {
    const existing = await db.collection("agents").findOne({ _id: agentConfig.id } as any);
    
    if (!existing) {
      const agent: Agent = {
        _id: agentConfig.id,
        balance: SIMULATION_CONFIG.STARTING_BALANCE,
        status: "alive",
        inventory: { GOLD: 0, OIL: 0, CRYPTO: 0 },
        totalTrades: 0,
        startingValue: SIMULATION_CONFIG.STARTING_BALANCE,
        createdAt: new Date(),
      };
      await db.collection("agents").insertOne(agent as any);
    }
  }
}

export async function getAgents(): Promise<Agent[]> {
  const db = getDb();
  return db.collection<Agent>("agents").find({}).toArray();
}

export async function getAgent(agentId: string): Promise<Agent | null> {
  const db = getDb();
  return db.collection<Agent>("agents").findOne({ _id: agentId } as any);
}

export async function updateAgent(agentId: string, updates: Partial<Agent>): Promise<void> {
  const db = getDb();
  await db.collection("agents").updateOne({ _id: agentId } as any, { $set: updates });
}

// ═══════════════════════════════════════════════════════════════════════════════
// MESSAGE OPERATIONS
// ═══════════════════════════════════════════════════════════════════════════════

export async function createMessage(message: Omit<Message, "timestamp">): Promise<void> {
  const db = getDb();
  await db.collection("messages").insertOne({
    ...message,
    timestamp: new Date(),
  } as any);
}

export async function getMessages(options: {
  channel?: ChannelId | null;
  day?: number;
  limit?: number;
  agentId?: string; // For whispers
}): Promise<Message[]> {
  const db = getDb();
  const query: any = {};
  
  if (options.channel !== undefined) {
    query.channel = options.channel;
  }
  if (options.day !== undefined) {
    query.day = options.day;
  }
  if (options.agentId && options.channel === null) {
    // Whispers to this agent
    query.$or = [
      { to: options.agentId },
      { from: options.agentId },
    ];
  }
  
  return db
    .collection<Message>("messages")
    .find(query)
    .sort({ timestamp: -1 })
    .limit(options.limit || 100)
    .toArray();
}

export async function getChannelMessages(channel: ChannelId, limit: number = 50): Promise<Message[]> {
  return getMessages({ channel, limit });
}

export async function getWhispers(agentId: string, limit: number = 20): Promise<Message[]> {
  const db = getDb();
  return db
    .collection<Message>("messages")
    .find({
      isWhisper: true,
      $or: [{ to: agentId }, { from: agentId }],
    })
    .sort({ timestamp: -1 })
    .limit(limit)
    .toArray();
}

// ═══════════════════════════════════════════════════════════════════════════════
// TRADE LOG OPERATIONS
// ═══════════════════════════════════════════════════════════════════════════════

export async function createTradeLog(trade: Omit<TradeLogEntry, "timestamp">): Promise<void> {
  const db = getDb();
  await db.collection("trades").insertOne({
    ...trade,
    timestamp: new Date(),
  } as any);
}

export async function getTradeHistory(options: {
  limit?: number;
  asset?: string;
  agentId?: string;
}): Promise<TradeLogEntry[]> {
  const db = getDb();
  const query: any = {};
  
  if (options.asset) query.asset = options.asset;
  if (options.agentId) query.agentId = options.agentId;
  
  return db
    .collection<TradeLogEntry>("trades")
    .find(query)
    .sort({ timestamp: -1 })
    .limit(options.limit || 50)
    .toArray();
}

// ═══════════════════════════════════════════════════════════════════════════════
// INTERNAL THOUGHTS OPERATIONS
// ═══════════════════════════════════════════════════════════════════════════════

export async function createInternalThought(thought: Omit<InternalThought, "timestamp">): Promise<void> {
  const db = getDb();
  await db.collection("thoughts").insertOne({
    ...thought,
    timestamp: new Date(),
  } as any);
}

export async function getInternalThoughts(limit: number = 100): Promise<InternalThought[]> {
  const db = getDb();
  return db
    .collection<InternalThought>("thoughts")
    .find({})
    .sort({ timestamp: -1 })
    .limit(limit)
    .toArray();
}

// ═══════════════════════════════════════════════════════════════════════════════
// TRADING LOGIC
// ═══════════════════════════════════════════════════════════════════════════════

export interface TradeExecutionResult {
  success: boolean;
  error?: string;
  asset: string;
  side: string;
  quantity: number;
  price: number;
  total: number;
}

export async function executeTrade(
  agentId: string,
  asset: string,
  side: "BUY" | "SELL",
  quantity: number,
  day: number,
  session: number
): Promise<TradeExecutionResult> {
  const db = getDb();
  
  const agent = await getAgent(agentId);
  const assetData = await getAsset(asset);
  
  if (!agent) {
    return { success: false, error: "Agent not found", asset, side, quantity, price: 0, total: 0 };
  }
  if (!assetData) {
    return { success: false, error: "Asset not found", asset, side, quantity, price: 0, total: 0 };
  }
  if (agent.status === "bankrupt") {
    return { success: false, error: "Agent is bankrupt", asset, side, quantity, price: 0, total: 0 };
  }
  if (quantity <= 0) {
    return { success: false, error: "Quantity must be positive", asset, side, quantity, price: 0, total: 0 };
  }
  
  const price = assetData.price;
  const tradeFee = SIMULATION_CONFIG.TRADE_FEE;
  
  if (side === "BUY") {
    const totalCost = price * quantity + tradeFee;
    
    if (agent.balance < totalCost) {
      return {
        success: false,
        error: `Insufficient funds. Need $${totalCost.toFixed(2)}, have $${agent.balance.toFixed(2)}`,
        asset, side, quantity, price, total: totalCost,
      };
    }
    
    // Execute buy
    const currentHolding = agent.inventory[asset] || 0;
    await db.collection("agents").updateOne(
      { _id: agentId } as any,
      {
        $inc: { balance: -totalCost, totalTrades: 1 },
        $set: { [`inventory.${asset}`]: currentHolding + quantity },
      }
    );
    
    // Price impact
    const priceImpact = 1 + (quantity / assetData.supply) * SIMULATION_CONFIG.PRICE_IMPACT_MULTIPLIER;
    const newPrice = Math.round(price * priceImpact * 100) / 100;
    await updateAssetPrice(asset, newPrice, day, session);
    
    // Log trade
    await createTradeLog({
      agentId,
      side,
      asset,
      quantity,
      price,
      total: totalCost,
      day,
      session,
    });
    
    return { success: true, asset, side, quantity, price, total: totalCost };
    
  } else {
    // SELL
    const currentHolding = agent.inventory[asset] || 0;
    
    if (currentHolding < quantity) {
      return {
        success: false,
        error: `Insufficient ${asset}. Have ${currentHolding}, want to sell ${quantity}`,
        asset, side, quantity, price, total: 0,
      };
    }
    
    const totalRevenue = price * quantity - tradeFee;
    
    // Execute sell
    await db.collection("agents").updateOne(
      { _id: agentId } as any,
      {
        $inc: { balance: totalRevenue, totalTrades: 1 },
        $set: { [`inventory.${asset}`]: currentHolding - quantity },
      }
    );
    
    // Price impact
    const priceImpact = 1 - (quantity / assetData.supply) * SIMULATION_CONFIG.PRICE_IMPACT_MULTIPLIER;
    const newPrice = Math.max(SIMULATION_CONFIG.MIN_PRICE, Math.round(price * priceImpact * 100) / 100);
    await updateAssetPrice(asset, newPrice, day, session);
    
    // Log trade
    await createTradeLog({
      agentId,
      side,
      asset,
      quantity,
      price,
      total: totalRevenue,
      day,
      session,
    });
    
    return { success: true, asset, side, quantity, price, total: totalRevenue };
  }
}

// ═══════════════════════════════════════════════════════════════════════════════
// DAY END OPERATIONS
// ═══════════════════════════════════════════════════════════════════════════════

export async function deductRentFromAllAgents(): Promise<string[]> {
  const db = getDb();
  const agents = await getAgents();
  const deaths: string[] = [];
  
  for (const agent of agents) {
    if (agent.status === "alive") {
      const newBalance = agent.balance - SIMULATION_CONFIG.DAILY_RENT;
      
      if (newBalance < 0) {
        // Agent goes bankrupt
        await updateAgent(agent._id, { balance: newBalance, status: "bankrupt" });
        deaths.push(agent._id);
      } else {
        await updateAgent(agent._id, { balance: newBalance });
      }
    }
  }
  
  return deaths;
}

export async function applyRandomWalkToAssets(
  day: number,
  session: number
): Promise<Array<{ asset: string; oldPrice: number; newPrice: number }>> {
  const assets = await getAssets();
  const updates: Array<{ asset: string; oldPrice: number; newPrice: number }> = [];
  
  for (const asset of assets) {
    const randomChange = (Math.random() - 0.5) * 2 * asset.volatility;
    const newPrice = Math.max(
      SIMULATION_CONFIG.MIN_PRICE,
      Math.round(asset.price * (1 + randomChange) * 100) / 100
    );
    
    await updateAssetPrice(asset._id, newPrice, day, session);
    
    updates.push({
      asset: asset._id,
      oldPrice: asset.price,
      newPrice,
    });
  }
  
  return updates;
}

// ═══════════════════════════════════════════════════════════════════════════════
// RESET GAME
// ═══════════════════════════════════════════════════════════════════════════════

export async function resetGame(): Promise<void> {
  const db = getDb();
  
  await db.collection("agents").deleteMany({});
  await db.collection("messages").deleteMany({});
  await db.collection("assets").deleteMany({});
  await db.collection("trades").deleteMany({});
  await db.collection("thoughts").deleteMany({});
  await db.collection("gamestate").deleteMany({});
  
  // Re-initialize
  await getGameState();
  await initializeAssets();
  await initializeAgents();
  
  console.log("🔄 Game has been reset!");
}

// ═══════════════════════════════════════════════════════════════════════════════
// GAME STATE MANAGER IMPLEMENTATION (for DaemoBroker)
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * GameStateManager with mutable cache that can be refreshed.
 * Uses a shared cache object so refreshGameStateCache can update it.
 */
interface GameStateCache {
  state: GameState | null;
  assets: Map<string, Asset>;
  agents: Agent[];
}

export function createGameStateManager(): GameStateManager & { _cache: GameStateCache } {
  // Shared mutable cache object that can be updated externally
  const cache: GameStateCache = {
    state: null,
    assets: new Map(),
    agents: [],
  };
  
  return {
    // Expose cache for refreshGameStateCache to update
    _cache: cache,
    
    getCurrentDay: () => cache.state?.currentDay || 1,
    getCurrentSession: () => cache.state?.currentSession || 1,
    
    getAssetPrice: (assetId: string) => {
      return cache.assets.get(assetId)?.price || 
        SIMULATION_CONFIG.ASSETS[assetId as keyof typeof SIMULATION_CONFIG.ASSETS]?.startPrice || 
        100;
    },
    
    getAssetPriceHistory: (assetId: string, limit: number) => {
      const asset = cache.assets.get(assetId);
      if (!asset) return [];
      return asset.priceHistory.slice(-limit).reverse();
    },
    
    getAssetSupply: (assetId: string) => {
      return cache.assets.get(assetId)?.supply ||
        SIMULATION_CONFIG.ASSETS[assetId as keyof typeof SIMULATION_CONFIG.ASSETS]?.supply ||
        1000;
    },
    
    getAgentWallet: (agentId: string) => {
      const agent = cache.agents.find((a) => a._id === agentId);
      if (!agent) return null;
      return {
        cash: agent.balance,
        inventory: agent.inventory,
        status: agent.status,
      };
    },
    
    getAllAgents: () => {
      return cache.agents.map((a) => ({
        id: a._id,
        cash: a.balance,
        inventory: a.inventory,
        status: a.status,
        startingValue: a.startingValue,
      }));
    },
    
    getTradeHistory: async (options) => {
      const trades = await getTradeHistory(options);
      return trades;
    },
    
    getTradedToday: (assetId: string) => {
      // This would need to be calculated from trades
      return 0;
    },
  };
}

// Cache refresh function - now properly updates the shared cache object
export async function refreshGameStateCache(
  manager: ReturnType<typeof createGameStateManager>
): Promise<void> {
  const [state, assets, agents] = await Promise.all([
    getGameState(),
    getAssets(),
    getAgents(),
  ]);
  
  // Update the shared cache object (this now works!)
  manager._cache.state = state;
  manager._cache.assets = new Map(assets.map((a) => [a._id, a]));
  manager._cache.agents = agents;
  
  console.log(`[GameStateManager] Cache refreshed: ${agents.length} agents, ${assets.length} assets`);
}

// ═══════════════════════════════════════════════════════════════════════════════
// AGENT CONTEXT BUILDER
// ═══════════════════════════════════════════════════════════════════════════════

export async function buildAgentContext(
  agentId: string,
  day: number,
  session: number,
  round: number
): Promise<AgentContext> {
  const [agent, assets, agents, recentTrades] = await Promise.all([
    getAgent(agentId),
    getAssets(),
    getAgents(),
    getTradeHistory({ limit: SIMULATION_CONFIG.TRADES_HISTORY_VISIBLE }),
  ]);
  
  if (!agent) throw new Error(`Agent ${agentId} not found`);
  
  // Get channel messages
  const [generalMsgs, goldMsgs, oilMsgs, cryptoMsgs, whispers] = await Promise.all([
    getChannelMessages("general", SIMULATION_CONFIG.MESSAGES_PER_CHANNEL_VISIBLE),
    getChannelMessages("gold", SIMULATION_CONFIG.MESSAGES_PER_CHANNEL_VISIBLE),
    getChannelMessages("oil", SIMULATION_CONFIG.MESSAGES_PER_CHANNEL_VISIBLE),
    getChannelMessages("crypto", SIMULATION_CONFIG.MESSAGES_PER_CHANNEL_VISIBLE),
    getWhispers(agentId, SIMULATION_CONFIG.WHISPERS_VISIBLE),
  ]);
  
  // Calculate total value
  const prices = new Map(assets.map((a) => [a._id, a.price]));
  const myTotalValue = agent.balance + Object.entries(agent.inventory).reduce(
    (sum, [asset, qty]) => sum + (prices.get(asset) || 0) * qty,
    0
  );
  
  // Build leaderboard
  const leaderboard = agents
    .map((a) => {
      const totalValue = a.balance + Object.entries(a.inventory).reduce(
        (sum, [asset, qty]) => sum + (prices.get(asset) || 0) * qty,
        0
      );
      return { agentId: a._id, totalValue, status: a.status };
    })
    .sort((a, b) => {
      if (a.status !== b.status) return a.status === "alive" ? -1 : 1;
      return b.totalValue - a.totalValue;
    })
    .map((entry, i) => ({ rank: i + 1, ...entry }));
  
  return {
    agentId,
    day,
    session,
    round,
    maxRounds: SIMULATION_CONFIG.NEGOTIATION_ROUNDS_PER_SESSION,
    myBalance: agent.balance,
    myInventory: agent.inventory,
    myTotalValue,
    prices: assets.map((a) => ({
      asset: a._id,
      price: a.price,
      change: a.priceHistory.length > 1
        ? ((a.price - a.priceHistory[a.priceHistory.length - 2]?.price) / a.priceHistory[a.priceHistory.length - 2]?.price * 100) || 0
        : 0,
    })),
    channels: {
      general: generalMsgs,
      gold: goldMsgs,
      oil: oilMsgs,
      crypto: cryptoMsgs,
    },
    whispers: whispers.filter((w) => w.to === agentId),
    recentTrades,
    leaderboard,
    competitors: agents
      .filter((a) => a._id !== agentId)
      .map((a) => ({ id: a._id, status: a.status })),
  };
}
