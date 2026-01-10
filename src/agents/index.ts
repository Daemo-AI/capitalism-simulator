/**
 * DAEMO AGENT - AI Player for The Hunger Games of Capitalism
 * 
 * This script runs a single AI agent that connects to the World Server
 * and uses the Daemo SDK to make trading decisions.
 * 
 * Each agent:
 * 1. Checks the market state
 * 2. Asks the LLM for a decision
 * 3. Executes trades/whispers
 * 4. Sleeps when out of action points
 */

import axios from "axios";
import { configDotenv } from "dotenv";

configDotenv();

const SERVER_URL = process.env.SERVER_URL || "http://localhost:5000";
const AGENT_ID = process.env.AGENT_ID || "test-agent";
const LOOP_INTERVAL_MS = 3000;

// ============================================================================
// API HELPERS (Tools that the LLM can use)
// ============================================================================

interface MarketView {
  day: number;
  myBalance: number;
  myInventory: Record<string, number>;
  myActionsRemaining: number;
  assets: Array<{ id: string; price: number }>;
  recentMessages: Array<{
    from: string;
    to: string;
    content: string;
    isWhisper: boolean;
  }>;
  competitors: Array<{ id: string; status: string }>;
}

interface TradeResult {
  success: boolean;
  message: string;
  price?: number;
  total?: number;
  newBalance?: number;
}

/**
 * Check the current market state
 */
async function checkMarket(): Promise<MarketView | null> {
  try {
    const response = await axios.get<MarketView>(`${SERVER_URL}/agent/${AGENT_ID}/view`);
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 403) {
      console.log("⚠️  No action points remaining");
      return null;
    }
    throw error;
  }
}

/**
 * Execute a trade
 */
async function executeTrade(
  asset: string,
  side: "buy" | "sell",
  quantity: number
): Promise<TradeResult> {
  try {
    const response = await axios.post<TradeResult>(`${SERVER_URL}/trade`, {
      agentId: AGENT_ID,
      asset,
      side,
      quantity,
    });
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      return { success: false, message: error.response?.data?.error || error.message };
    }
    throw error;
  }
}

/**
 * Send a private whisper to another agent
 */
async function whisper(to: string, content: string): Promise<boolean> {
  try {
    await axios.post(`${SERVER_URL}/whisper`, {
      from: AGENT_ID,
      to,
      content,
    });
    return true;
  } catch (error) {
    console.error("Whisper failed:", error);
    return false;
  }
}

/**
 * Send a public message
 */
async function speak(content: string): Promise<boolean> {
  try {
    await axios.post(`${SERVER_URL}/speak`, {
      from: AGENT_ID,
      content,
    });
    return true;
  } catch (error) {
    console.error("Speak failed:", error);
    return false;
  }
}

/**
 * Register with the server
 */
async function register(): Promise<boolean> {
  try {
    const response = await axios.post(`${SERVER_URL}/register/${AGENT_ID}`);
    console.log(`✅ ${response.data.message}`);
    return true;
  } catch (error) {
    console.error("Registration failed:", error);
    return false;
  }
}

// ============================================================================
// SIMPLE AI DECISION ENGINE (Replace with Daemo SDK)
// ============================================================================

interface Decision {
  action: "buy" | "sell" | "whisper" | "speak" | "wait";
  asset?: string;
  quantity?: number;
  target?: string;
  message?: string;
  reasoning: string;
}

/**
 * Simple rule-based strategy (to be replaced with LLM via Daemo)
 * 
 * Strategy:
 * - If low on cash and have assets, sell something
 * - If have cash and prices seem low, buy
 * - Occasionally send messages to create chaos
 */
function makeDecision(market: MarketView): Decision {
  const { myBalance, myInventory, assets, competitors, myActionsRemaining } = market;
  
  // Calculate total portfolio value
  let portfolioValue = myBalance;
  for (const [asset, qty] of Object.entries(myInventory)) {
    const assetData = assets.find(a => a.id === asset);
    if (assetData) {
      portfolioValue += assetData.price * qty;
    }
  }
  
  // Low on action points? Be conservative
  if (myActionsRemaining <= 2) {
    return { action: "wait", reasoning: "Conserving action points" };
  }
  
  // Emergency: Very low balance, sell something!
  if (myBalance < 100) {
    const [assetToSell, qty] = Object.entries(myInventory).find(([_, q]) => q > 0) || [];
    if (assetToSell && qty) {
      return {
        action: "sell",
        asset: assetToSell,
        quantity: Math.ceil(qty / 2),
        reasoning: "Emergency liquidation - low balance",
      };
    }
  }
  
  // Find cheapest asset
  const sortedAssets = [...assets].sort((a, b) => a.price - b.price);
  const cheapest = sortedAssets[0];
  const mostExpensive = sortedAssets[sortedAssets.length - 1];
  
  // Random strategy picker
  const roll = Math.random();
  
  if (roll < 0.4 && myBalance > cheapest.price * 2) {
    // Buy cheap asset
    const maxQty = Math.floor((myBalance * 0.3) / cheapest.price);
    const qty = Math.max(1, Math.min(maxQty, 5));
    return {
      action: "buy",
      asset: cheapest.id,
      quantity: qty,
      reasoning: `Buying ${cheapest.id} at $${cheapest.price} (cheapest asset)`,
    };
  }
  
  if (roll < 0.6) {
    // Check if we have expensive asset to sell
    const expensiveHolding = myInventory[mostExpensive.id] || 0;
    if (expensiveHolding > 0) {
      return {
        action: "sell",
        asset: mostExpensive.id,
        quantity: Math.ceil(expensiveHolding / 2),
        reasoning: `Selling ${mostExpensive.id} at $${mostExpensive.price} (most expensive)`,
      };
    }
  }
  
  if (roll < 0.75) {
    // Try to coordinate with a competitor
    const aliveCompetitors = competitors.filter(c => c.status === "alive");
    if (aliveCompetitors.length > 0) {
      const target = aliveCompetitors[Math.floor(Math.random() * aliveCompetitors.length)];
      const messages = [
        `Hey ${target.id}, want to pump ${cheapest.id} together?`,
        `${target.id} - I'm going all in on ${mostExpensive.id}. Join me?`,
        `Let's coordinate. You buy ${cheapest.id}, I'll buy ${mostExpensive.id}.`,
        `Trust me, ${cheapest.id} is about to moon. 🚀`,
      ];
      return {
        action: "whisper",
        target: target.id,
        message: messages[Math.floor(Math.random() * messages.length)],
        reasoning: "Attempting collusion",
      };
    }
  }
  
  if (roll < 0.85) {
    // Public FUD or hype
    const messages = [
      `${mostExpensive.id} is OVERVALUED! Crash incoming! 📉`,
      `${cheapest.id} is the play. Trust me. 🚀`,
      `I just liquidated everything. This market is DONE.`,
      `Diamond hands on ${sortedAssets[1]?.id || cheapest.id}! 💎🙌`,
      `Who else is bullish on ${cheapest.id}?`,
    ];
    return {
      action: "speak",
      message: messages[Math.floor(Math.random() * messages.length)],
      reasoning: "Market manipulation via public messaging",
    };
  }
  
  return { action: "wait", reasoning: "No good opportunity found" };
}

// ============================================================================
// MAIN AGENT LOOP
// ============================================================================

function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function runAgent(): Promise<void> {
  console.log(`
╔════════════════════════════════════════════════════════════════╗
║                                                                ║
║   🤖 AGENT: ${AGENT_ID.padEnd(47)}║
║   Server: ${SERVER_URL.padEnd(49)}║
║                                                                ║
╚════════════════════════════════════════════════════════════════╝
  `);

  // Register with the server
  const registered = await register();
  if (!registered) {
    console.error("Failed to register. Exiting.");
    process.exit(1);
  }

  let lastDay = 0;
  let consecutiveWaits = 0;

  // Main loop
  while (true) {
    try {
      // Check market
      const market = await checkMarket();
      
      if (!market) {
        // No action points - wait for next day
        console.log("💤 Waiting for next day...");
        await sleep(LOOP_INTERVAL_MS * 2);
        consecutiveWaits++;
        
        if (consecutiveWaits > 20) {
          console.log("⚠️  Been waiting too long. Checking game state...");
          consecutiveWaits = 0;
        }
        continue;
      }
      
      consecutiveWaits = 0;
      
      // New day announcement
      if (market.day !== lastDay) {
        lastDay = market.day;
        console.log(`\n═══════════════ DAY ${market.day} ═══════════════`);
        console.log(`💰 Balance: $${market.myBalance.toFixed(2)}`);
        console.log(`📦 Inventory: ${JSON.stringify(market.myInventory)}`);
        console.log(`⚡ Actions: ${market.myActionsRemaining}`);
        console.log(`📈 Prices: ${market.assets.map(a => `${a.id}=$${a.price}`).join(", ")}`);
      }
      
      // Make decision
      const decision = makeDecision(market);
      console.log(`\n🧠 Decision: ${decision.action.toUpperCase()} - ${decision.reasoning}`);
      
      // Execute decision
      switch (decision.action) {
        case "buy":
        case "sell":
          if (decision.asset && decision.quantity) {
            const result = await executeTrade(decision.asset, decision.action, decision.quantity);
            if (result.success) {
              console.log(`✅ ${result.message}`);
              console.log(`   New balance: $${result.newBalance?.toFixed(2)}`);
            } else {
              console.log(`❌ Trade failed: ${result.message}`);
            }
          }
          break;
          
        case "whisper":
          if (decision.target && decision.message) {
            const success = await whisper(decision.target, decision.message);
            console.log(success ? `🤫 Whispered to ${decision.target}` : "❌ Whisper failed");
          }
          break;
          
        case "speak":
          if (decision.message) {
            const success = await speak(decision.message);
            console.log(success ? `📢 Said: "${decision.message}"` : "❌ Speak failed");
          }
          break;
          
        case "wait":
          console.log("⏳ Waiting...");
          break;
      }
      
    } catch (error) {
      if (axios.isAxiosError(error)) {
        if (error.code === "ECONNREFUSED") {
          console.error("❌ Cannot connect to server. Is it running?");
        } else {
          console.error(`❌ API Error: ${error.message}`);
        }
      } else {
        console.error("❌ Unexpected error:", error);
      }
    }
    
    await sleep(LOOP_INTERVAL_MS);
  }
}

// Run the agent
runAgent();

