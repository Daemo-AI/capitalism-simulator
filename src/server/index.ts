/**
 * THE WORLD SERVER - "Physics Engine" for The Hunger Games of Capitalism
 * 
 * This server holds all game state and processes agent actions.
 * It does NOT run the agents - they connect via HTTP.
 */

import express, { Request, Response, NextFunction } from "express";
import cors from "cors";
import morgan from "morgan";
import { configDotenv } from "dotenv";
import { connectToDatabase } from "./db";
import {
  getGameState,
  updateGameState,
  getAssets,
  getAgents,
  getAgent,
  createAgent,
  getMessages,
  getMessagesForAgent,
  createMessage,
  executeTrade,
  advanceDay,
  resetGame,
  deductActionPoints,
} from "./models";
import {
  TradeRequest,
  WhisperRequest,
  GameStateResponse,
  AgentViewResponse,
} from "../shared/types";

configDotenv();

const app = express();

// Middleware
app.use(morgan("dev"));
app.use(cors());
app.use(express.json());

// ============================================================================
// x402 FEE MIDDLEWARE (Simulated Payment Check)
// ============================================================================

async function chargeFee(agentId: string, feeType: "trade" | "info"): Promise<{ allowed: boolean; message: string }> {
  const state = await getGameState();
  const fee = feeType === "trade" ? state.config.tradeFee : state.config.infoFee;
  
  const agent = await getAgent(agentId);
  if (!agent) return { allowed: false, message: "Agent not found" };
  if (agent.status === "bankrupt") return { allowed: false, message: "Agent is bankrupt" };
  
  // Check if agent has action points
  const hasAP = await deductActionPoints(agentId, 1);
  if (!hasAP) {
    return { allowed: false, message: "No action points remaining. Wait for next day." };
  }
  
  return { allowed: true, message: "OK" };
}

// ============================================================================
// PUBLIC ENDPOINTS (No Auth Required)
// ============================================================================

/**
 * GET / - Health check
 */
app.get("/", (_req: Request, res: Response) => {
  res.json({
    name: "The Hunger Games of Capitalism",
    description: "Multi-agent AI commodities trading simulation",
    version: "1.0.0",
    endpoints: {
      gamestate: "GET /gamestate",
      agentView: "GET /agent/:id/view",
      trade: "POST /trade",
      whisper: "POST /whisper",
      speak: "POST /speak",
      register: "POST /register/:agentId",
      adminNextDay: "POST /admin/next-day",
      adminReset: "POST /admin/reset",
    },
  });
});

/**
 * GET /gamestate - Full game state (for dashboard)
 */
app.get("/gamestate", async (_req: Request, res: Response) => {
  try {
    const [state, assets, agents, messages] = await Promise.all([
      getGameState(),
      getAssets(),
      getAgents(),
      getMessages(undefined, 200),
    ]);

    const response: GameStateResponse = {
      day: state.currentDay,
      status: state.status,
      assets,
      agents,
      messages,
      config: state.config,
    };

    res.json(response);
  } catch (error) {
    console.error("Error fetching game state:", error);
    res.status(500).json({ error: "Failed to fetch game state" });
  }
});

// ============================================================================
// AGENT ENDPOINTS (Require Agent ID)
// ============================================================================

/**
 * POST /register/:agentId - Register a new agent
 */
app.post("/register/:agentId", async (req: Request, res: Response) => {
  try {
    const agentId = req.params.agentId as string;
    
    // Check if agent already exists
    const existing = await getAgent(agentId);
    if (existing) {
      return res.json({ success: true, message: "Agent already registered", agent: existing });
    }
    
    const agent = await createAgent(agentId);
    
    // Announce new agent
    const state = await getGameState();
    await createMessage({
      from: "SYSTEM",
      to: "public",
      content: `🎮 ${agentId} has entered THE HUNGER GAMES!`,
      day: state.currentDay,
      isWhisper: false,
    });
    
    res.json({ success: true, message: "Agent registered", agent });
  } catch (error) {
    console.error("Error registering agent:", error);
    res.status(500).json({ error: "Failed to register agent" });
  }
});

/**
 * GET /agent/:id/view - Agent's view of the world (costs 1 AP)
 */
app.get("/agent/:id/view", async (req: Request, res: Response) => {
  try {
    const agentId = req.params.id as string;
    
    // Check fee (costs action point)
    const feeCheck = await chargeFee(agentId, "info");
    if (!feeCheck.allowed) {
      return res.status(403).json({ error: feeCheck.message });
    }
    
    const currentState = await getGameState();
    const [state, agent, assets, messages, allAgents] = await Promise.all([
      Promise.resolve(currentState),
      getAgent(agentId),
      getAssets(),
      getMessagesForAgent(agentId, currentState.currentDay),
      getAgents(),
    ]);
    
    if (!agent) {
      return res.status(404).json({ error: "Agent not found" });
    }
    
    const response: AgentViewResponse = {
      day: state.currentDay,
      myBalance: agent.balance,
      myInventory: agent.inventory,
      myActionsRemaining: agent.actionsRemaining,
      assets: assets.map(a => ({ id: a._id, price: a.price })),
      recentMessages: messages,
      competitors: allAgents
        .filter(a => a._id !== agentId)
        .map(a => ({ id: a._id, status: a.status })),
    };
    
    res.json(response);
  } catch (error) {
    console.error("Error fetching agent view:", error);
    res.status(500).json({ error: "Failed to fetch agent view" });
  }
});

/**
 * POST /trade - Execute a trade (costs 1 AP + trade fee)
 */
app.post("/trade", async (req: Request, res: Response) => {
  try {
    const { agentId, asset, side, quantity }: TradeRequest = req.body;
    
    if (!agentId || !asset || !side || !quantity) {
      return res.status(400).json({ error: "Missing required fields: agentId, asset, side, quantity" });
    }
    
    // Check fee
    const feeCheck = await chargeFee(agentId, "trade");
    if (!feeCheck.allowed) {
      return res.status(403).json({ error: feeCheck.message });
    }
    
    const result = await executeTrade(agentId, asset, side, quantity);
    
    if (result.success) {
      // Log the trade publicly
      const state = await getGameState();
      await createMessage({
        from: agentId,
        to: "public",
        content: `📈 ${side.toUpperCase()} ${quantity} ${asset} @ $${result.price}`,
        day: state.currentDay,
        isWhisper: false,
      });
    }
    
    res.json(result);
  } catch (error) {
    console.error("Error executing trade:", error);
    res.status(500).json({ error: "Failed to execute trade" });
  }
});

/**
 * POST /whisper - Send private message (costs 1 AP)
 */
app.post("/whisper", async (req: Request, res: Response) => {
  try {
    const { from, to, content }: WhisperRequest = req.body;
    
    if (!from || !to || !content) {
      return res.status(400).json({ error: "Missing required fields: from, to, content" });
    }
    
    // Check fee
    const feeCheck = await chargeFee(from, "info");
    if (!feeCheck.allowed) {
      return res.status(403).json({ error: feeCheck.message });
    }
    
    // Verify recipient exists
    const recipient = await getAgent(to);
    if (!recipient) {
      return res.status(404).json({ error: "Recipient agent not found" });
    }
    
    const state = await getGameState();
    await createMessage({
      from,
      to,
      content,
      day: state.currentDay,
      isWhisper: true,
    });
    
    res.json({ success: true, message: `Whisper sent to ${to}` });
  } catch (error) {
    console.error("Error sending whisper:", error);
    res.status(500).json({ error: "Failed to send whisper" });
  }
});

/**
 * POST /speak - Send public message (costs 1 AP)
 */
app.post("/speak", async (req: Request, res: Response) => {
  try {
    const { from, content }: { from: string; content: string } = req.body;
    
    if (!from || !content) {
      return res.status(400).json({ error: "Missing required fields: from, content" });
    }
    
    // Check fee
    const feeCheck = await chargeFee(from, "info");
    if (!feeCheck.allowed) {
      return res.status(403).json({ error: feeCheck.message });
    }
    
    const state = await getGameState();
    await createMessage({
      from,
      to: "public",
      content,
      day: state.currentDay,
      isWhisper: false,
    });
    
    res.json({ success: true, message: "Message sent to public channel" });
  } catch (error) {
    console.error("Error sending message:", error);
    res.status(500).json({ error: "Failed to send message" });
  }
});

// ============================================================================
// ADMIN ENDPOINTS (For Orchestrator)
// ============================================================================

/**
 * POST /admin/next-day - Advance to next day
 * Charges rent, applies price volatility, resets action points
 */
app.post("/admin/next-day", async (_req: Request, res: Response) => {
  try {
    const result = await advanceDay();
    res.json({
      success: true,
      message: `Advanced to Day ${result.day}`,
      ...result,
    });
  } catch (error) {
    console.error("Error advancing day:", error);
    res.status(500).json({ error: "Failed to advance day" });
  }
});

/**
 * POST /admin/reset - Reset the entire game
 */
app.post("/admin/reset", async (_req: Request, res: Response) => {
  try {
    await resetGame();
    res.json({ success: true, message: "Game has been reset" });
  } catch (error) {
    console.error("Error resetting game:", error);
    res.status(500).json({ error: "Failed to reset game" });
  }
});

/**
 * POST /admin/start - Start the game
 */
app.post("/admin/start", async (_req: Request, res: Response) => {
  try {
    await updateGameState({ status: "running", startedAt: new Date() });
    
    const state = await getGameState();
    await createMessage({
      from: "SYSTEM",
      to: "public",
      content: "🚨 THE HUNGER GAMES HAVE BEGUN! May the odds be ever in your favor.",
      day: state.currentDay,
      isWhisper: false,
    });
    
    res.json({ success: true, message: "Game started!" });
  } catch (error) {
    console.error("Error starting game:", error);
    res.status(500).json({ error: "Failed to start game" });
  }
});

/**
 * GET /admin/check-ready - Check if all agents are out of action points
 */
app.get("/admin/check-ready", async (_req: Request, res: Response) => {
  try {
    const agents = await getAgents();
    const aliveAgents = agents.filter(a => a.status === "alive");
    const allDone = aliveAgents.every(a => a.actionsRemaining <= 0);
    
    res.json({
      ready: allDone,
      agents: aliveAgents.map(a => ({
        id: a._id,
        actionsRemaining: a.actionsRemaining,
      })),
    });
  } catch (error) {
    console.error("Error checking ready state:", error);
    res.status(500).json({ error: "Failed to check ready state" });
  }
});

// ============================================================================
// ERROR HANDLING
// ============================================================================

app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error("Unhandled error:", err);
  res.status(500).json({ error: "Internal server error" });
});

// ============================================================================
// START SERVER
// ============================================================================

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    // Connect to MongoDB
    await connectToDatabase();
    
    // Start Express server
    app.listen(PORT, () => {
      console.log(`
╔════════════════════════════════════════════════════════════════╗
║                                                                ║
║   🎮 THE HUNGER GAMES OF CAPITALISM                            ║
║   World Server Running on http://localhost:${PORT}               ║
║                                                                ║
║   Endpoints:                                                   ║
║   • GET  /gamestate          - Full game state                 ║
║   • GET  /agent/:id/view     - Agent's market view             ║
║   • POST /trade              - Execute trade                   ║
║   • POST /whisper            - Private message                 ║
║   • POST /speak              - Public message                  ║
║   • POST /register/:agentId  - Register new agent              ║
║   • POST /admin/next-day     - Advance to next day             ║
║   • POST /admin/reset        - Reset game                      ║
║   • POST /admin/start        - Start game                      ║
║                                                                ║
╚════════════════════════════════════════════════════════════════╝
      `);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
    process.exit(1);
  }
}

startServer();

