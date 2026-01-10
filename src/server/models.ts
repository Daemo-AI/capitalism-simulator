/**
 * Database Operations / Models
 * All CRUD operations for the game state
 */

import { getDb } from "./db";
import {
  Asset,
  Agent,
  Message,
  GameState,
  GameConfig,
  TradeResult,
} from "../shared/types";

// Use 'any' for MongoDB filter to avoid strict typing issues with string _ids
// This is a hackathon - we prioritize speed over type perfection

// ============================================================================
// GAME STATE OPERATIONS
// ============================================================================

const DEFAULT_CONFIG: GameConfig = {
  dailyRent: Number(process.env.DAILY_RENT) || 50,
  startingBalance: Number(process.env.STARTING_BALANCE) || 1000,
  actionsPerDay: Number(process.env.ACTIONS_PER_DAY) || 10,
  tradeFee: Number(process.env.TRADE_FEE) || 5,
  infoFee: Number(process.env.INFO_FEE) || 2,
};

export async function getGameState(): Promise<GameState> {
  const db = getDb();
  let state = await db.collection<GameState>("gamestate").findOne({ _id: "global" } as any);
  
  if (!state) {
    // Initialize game state
    state = {
      _id: "global",
      currentDay: 1,
      status: "waiting",
      config: DEFAULT_CONFIG,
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

// ============================================================================
// ASSET OPERATIONS
// ============================================================================

const INITIAL_ASSETS: Asset[] = [
  { _id: "GOLD", price: 100, inventory: 1000, volatility: 0.03, priceHistory: [] },
  { _id: "OIL", price: 75, inventory: 2000, volatility: 0.05, priceHistory: [] },
  { _id: "CRYPTO", price: 50, inventory: 500, volatility: 0.10, priceHistory: [] },
];

export async function getAssets(): Promise<Asset[]> {
  const db = getDb();
  const assets = await db.collection<Asset>("assets").find({}).toArray();
  
  if (assets.length === 0) {
    // Initialize assets
    await db.collection("assets").insertMany(INITIAL_ASSETS as any);
    return INITIAL_ASSETS;
  }
  
  return assets;
}

export async function getAsset(assetId: string): Promise<Asset | null> {
  const db = getDb();
  return db.collection<Asset>("assets").findOne({ _id: assetId } as any);
}

export async function updateAssetPrice(assetId: string, newPrice: number, day: number): Promise<void> {
  const db = getDb();
  await db.collection("assets").updateOne(
    { _id: assetId } as any,
    {
      $set: { price: newPrice },
      $push: {
        priceHistory: {
          $each: [{ price: newPrice, day, timestamp: new Date() }],
          $slice: -500, // Keep last 500 price points
        },
      } as any,
    }
  );
}

// ============================================================================
// AGENT OPERATIONS
// ============================================================================

export async function getAgents(): Promise<Agent[]> {
  const db = getDb();
  return db.collection<Agent>("agents").find({}).toArray();
}

export async function getAgent(agentId: string): Promise<Agent | null> {
  const db = getDb();
  return db.collection<Agent>("agents").findOne({ _id: agentId } as any);
}

export async function createAgent(agentId: string): Promise<Agent> {
  const db = getDb();
  const state = await getGameState();
  
  const agent: Agent = {
    _id: agentId,
    balance: state.config.startingBalance,
    actionsRemaining: state.config.actionsPerDay,
    status: "alive",
    inventory: {},
    totalTrades: 0,
    createdAt: new Date(),
  };
  
  await db.collection("agents").insertOne(agent as any);
  return agent;
}

export async function updateAgent(agentId: string, updates: Partial<Agent>): Promise<void> {
  const db = getDb();
  await db.collection("agents").updateOne({ _id: agentId } as any, { $set: updates });
}

export async function deductActionPoints(agentId: string, cost: number): Promise<boolean> {
  const db = getDb();
  const result = await db.collection("agents").updateOne(
    { _id: agentId, actionsRemaining: { $gte: cost } } as any,
    { $inc: { actionsRemaining: -cost } }
  );
  return result.modifiedCount > 0;
}

// ============================================================================
// MESSAGE OPERATIONS
// ============================================================================

export async function getMessages(day?: number, limit = 100): Promise<Message[]> {
  const db = getDb();
  const query = day !== undefined ? { day } : {};
  return db
    .collection<Message>("messages")
    .find(query)
    .sort({ timestamp: -1 })
    .limit(limit)
    .toArray();
}

export async function getMessagesForAgent(agentId: string, day: number): Promise<Message[]> {
  const db = getDb();
  return db
    .collection<Message>("messages")
    .find({
      day,
      $or: [
        { to: "public" },
        { to: agentId },
        { from: agentId },
      ],
    })
    .sort({ timestamp: -1 })
    .toArray();
}

export async function createMessage(message: Omit<Message, "timestamp">): Promise<void> {
  const db = getDb();
  await db.collection("messages").insertOne({
    ...message,
    timestamp: new Date(),
  } as any);
}

// ============================================================================
// TRADING LOGIC
// ============================================================================

export async function executeTrade(
  agentId: string,
  assetId: string,
  side: "buy" | "sell",
  quantity: number
): Promise<TradeResult> {
  const db = getDb();
  const state = await getGameState();
  
  // Get agent and asset
  const agent = await getAgent(agentId);
  const asset = await getAsset(assetId);
  
  if (!agent) return { success: false, message: "Agent not found" };
  if (!asset) return { success: false, message: "Asset not found" };
  if (agent.status === "bankrupt") return { success: false, message: "Agent is bankrupt" };
  if (quantity <= 0) return { success: false, message: "Quantity must be positive" };
  
  const price = asset.price;
  const tradeFee = state.config.tradeFee;
  
  if (side === "buy") {
    const totalCost = price * quantity + tradeFee;
    
    if (agent.balance < totalCost) {
      return { success: false, message: `Insufficient funds. Need ${totalCost}, have ${agent.balance}` };
    }
    
    // Execute buy
    const currentHolding = agent.inventory[assetId] || 0;
    await db.collection("agents").updateOne(
      { _id: agentId } as any,
      {
        $inc: { balance: -totalCost, totalTrades: 1 },
        $set: { [`inventory.${assetId}`]: currentHolding + quantity },
      }
    );
    
    // Price impact: buying increases price slightly
    const priceImpact = 1 + (quantity / asset.inventory) * 0.1;
    const newPrice = Math.round(price * priceImpact * 100) / 100;
    await updateAssetPrice(assetId, newPrice, state.currentDay);
    
    const updatedAgent = await getAgent(agentId);
    return {
      success: true,
      message: `Bought ${quantity} ${assetId} @ ${price}`,
      price,
      total: totalCost,
      newBalance: updatedAgent?.balance,
      newInventory: updatedAgent?.inventory,
    };
    
  } else {
    // SELL
    const currentHolding = agent.inventory[assetId] || 0;
    
    if (currentHolding < quantity) {
      return { success: false, message: `Insufficient ${assetId}. Have ${currentHolding}, want to sell ${quantity}` };
    }
    
    const totalRevenue = price * quantity - tradeFee;
    
    // Execute sell
    await db.collection("agents").updateOne(
      { _id: agentId } as any,
      {
        $inc: { balance: totalRevenue, totalTrades: 1 },
        $set: { [`inventory.${assetId}`]: currentHolding - quantity },
      }
    );
    
    // Price impact: selling decreases price slightly
    const priceImpact = 1 - (quantity / asset.inventory) * 0.1;
    const newPrice = Math.max(1, Math.round(price * priceImpact * 100) / 100);
    await updateAssetPrice(assetId, newPrice, state.currentDay);
    
    const updatedAgent = await getAgent(agentId);
    return {
      success: true,
      message: `Sold ${quantity} ${assetId} @ ${price}`,
      price,
      total: totalRevenue,
      newBalance: updatedAgent?.balance,
      newInventory: updatedAgent?.inventory,
    };
  }
}

// ============================================================================
// DAY ADVANCEMENT (Called by Orchestrator)
// ============================================================================

export async function advanceDay(): Promise<{ day: number; deaths: string[] }> {
  const db = getDb();
  const state = await getGameState();
  const newDay = state.currentDay + 1;
  const deaths: string[] = [];
  
  // 1. Deduct rent from all alive agents
  const agents = await getAgents();
  for (const agent of agents) {
    if (agent.status === "alive") {
      const newBalance = agent.balance - state.config.dailyRent;
      
      if (newBalance < 0) {
        // Agent dies
        await updateAgent(agent._id, { balance: newBalance, status: "bankrupt" });
        deaths.push(agent._id);
        
        // Announce death
        await createMessage({
          from: "SYSTEM",
          to: "public",
          content: `💀 ${agent._id} has gone BANKRUPT and been eliminated!`,
          day: newDay,
          isWhisper: false,
        });
      } else {
        // Deduct rent and reset action points
        await updateAgent(agent._id, {
          balance: newBalance,
          actionsRemaining: state.config.actionsPerDay,
        });
      }
    }
  }
  
  // 2. Apply random walk to asset prices
  const assets = await getAssets();
  for (const asset of assets) {
    const randomChange = (Math.random() - 0.5) * 2 * asset.volatility;
    const newPrice = Math.max(1, Math.round(asset.price * (1 + randomChange) * 100) / 100);
    await updateAssetPrice(asset._id, newPrice, newDay);
  }
  
  // 3. Update day counter
  await updateGameState({ currentDay: newDay });
  
  // 4. Check for winner (last one standing)
  const aliveAgents = agents.filter(a => a.status === "alive" && !deaths.includes(a._id));
  if (aliveAgents.length === 1) {
    await updateGameState({ status: "finished", winner: aliveAgents[0]._id });
    await createMessage({
      from: "SYSTEM",
      to: "public",
      content: `🏆 ${aliveAgents[0]._id} is the LAST SURVIVOR and WINS THE HUNGER GAMES!`,
      day: newDay,
      isWhisper: false,
    });
  } else if (aliveAgents.length === 0) {
    await updateGameState({ status: "finished" });
    await createMessage({
      from: "SYSTEM",
      to: "public",
      content: `💀 ALL AGENTS HAVE PERISHED. There is no winner.`,
      day: newDay,
      isWhisper: false,
    });
  }
  
  return { day: newDay, deaths };
}

// ============================================================================
// RESET GAME
// ============================================================================

export async function resetGame(): Promise<void> {
  const db = getDb();
  
  // Clear all collections
  await db.collection("agents").deleteMany({});
  await db.collection("messages").deleteMany({});
  await db.collection("assets").deleteMany({});
  await db.collection("gamestate").deleteMany({});
  
  // Re-initialize
  await getGameState();
  await getAssets();
  
  console.log("🔄 Game has been reset!");
}

