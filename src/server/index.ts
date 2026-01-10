/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * THE WORLD SERVER - API for The Hunger Games of Capitalism
 * ═══════════════════════════════════════════════════════════════════════════════
 * 
 * This server provides:
 * - Game state API for the frontend dashboard
 * - Admin endpoints for manual control
 * - Real-time updates via polling
 * - Daemo AI Agent endpoints (Hosted Connection)
 * 
 * The actual simulation is run by the orchestrator (src/orchestrator/index.ts)
 * 
 * ═══════════════════════════════════════════════════════════════════════════════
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
  initializeAssets,
  initializeAgents,
  getChannelMessages,
  getWhispers,
  getTradeHistory,
  getInternalThoughts,
  resetGame,
  deductRentFromAllAgents,
  applyRandomWalkToAssets,
  createGameStateManager,
  refreshGameStateCache,
} from "./models";
import { SIMULATION_CONFIG } from "../config/simulation";
import { GameStateResponse } from "../shared/types";
import { initializeDaemoService } from "../services/daemoService";
import agentController from "../controllers/agentController";

configDotenv();

const app = express();

// Middleware
app.use(morgan("dev"));
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true })); // Added for agent controller

// ═══════════════════════════════════════════════════════════════════════════════
// PUBLIC ENDPOINTS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * GET / - Health check
 */
app.get("/", (_req: Request, res: Response) => {
  res.json({
    name: "The Hunger Games of Capitalism",
    description: "Multi-agent AI commodities trading simulation",
    version: "2.0.0",
    architecture: "Turn-based negotiation with DaemoBroker",
    endpoints: {
      gamestate: "GET /gamestate - Full game state for dashboard",
      channels: "GET /channels/:channel - Get channel messages",
      thoughts: "GET /thoughts - Get internal thoughts (for judges)",
      trades: "GET /trades - Get trade history",
      adminReset: "POST /admin/reset - Reset game",
      adminStart: "POST /admin/start - Mark game as started",
      adminNextDay: "POST /admin/next-day - Manually advance day",
      agentQuery: "POST /agent/query - Query the Daemo Agent",
    },
  });
});

/**
 * GET /gamestate - Full game state for dashboard
 */
app.get("/gamestate", async (_req: Request, res: Response) => {
  try {
    const [state, assets, agents, trades, thoughts] = await Promise.all([
      getGameState(),
      getAssets(),
      getAgents(),
      getTradeHistory({ limit: SIMULATION_CONFIG.TRADES_HISTORY_VISIBLE }),
      getInternalThoughts(50),
    ]);

    // Get channel messages
    const [generalMsgs, goldMsgs, oilMsgs, cryptoMsgs, tradeMsgs] = await Promise.all([
      getChannelMessages("general", SIMULATION_CONFIG.MESSAGES_PER_CHANNEL_VISIBLE),
      getChannelMessages("gold", SIMULATION_CONFIG.MESSAGES_PER_CHANNEL_VISIBLE),
      getChannelMessages("oil", SIMULATION_CONFIG.MESSAGES_PER_CHANNEL_VISIBLE),
      getChannelMessages("crypto", SIMULATION_CONFIG.MESSAGES_PER_CHANNEL_VISIBLE),
      getChannelMessages("trades", SIMULATION_CONFIG.TRADES_HISTORY_VISIBLE),
    ]);

    const response: GameStateResponse = {
      day: state.currentDay,
      session: state.currentSession,
      round: state.currentRound,
      phase: state.phase,
      status: state.status,
      assets,
      agents,
      channels: {
        general: generalMsgs,
        gold: goldMsgs,
        oil: oilMsgs,
        crypto: cryptoMsgs,
        trades,
      },
      internalThoughts: thoughts,
      winner: state.winner,
    };

    res.json(response);
  } catch (error) {
    console.error("Error fetching game state:", error);
    res.status(500).json({ error: "Failed to fetch game state" });
  }
});

/**
 * GET /channels/:channel - Get messages for a specific channel
 */
app.get("/channels/:channel", async (req: Request, res: Response) => {
  try {
    const channel = req.params.channel as any;
    const limit = parseInt(req.query.limit as string) || 100;
    
    const messages = await getChannelMessages(channel, limit);
    res.json({ channel, messages });
  } catch (error) {
    console.error("Error fetching channel:", error);
    res.status(500).json({ error: "Failed to fetch channel messages" });
  }
});

/**
 * GET /thoughts - Get internal thoughts (for judges/spectators)
 */
app.get("/thoughts", async (req: Request, res: Response) => {
  try {
    const limit = parseInt(req.query.limit as string) || 100;
    const thoughts = await getInternalThoughts(limit);
    res.json({ thoughts });
  } catch (error) {
    console.error("Error fetching thoughts:", error);
    res.status(500).json({ error: "Failed to fetch internal thoughts" });
  }
});

/**
 * GET /trades - Get trade history
 */
app.get("/trades", async (req: Request, res: Response) => {
  try {
    const limit = parseInt(req.query.limit as string) || 100;
    const asset = req.query.asset as string | undefined;
    const agentId = req.query.agentId as string | undefined;
    
    const trades = await getTradeHistory({ limit, asset, agentId });
    res.json({ trades });
  } catch (error) {
    console.error("Error fetching trades:", error);
    res.status(500).json({ error: "Failed to fetch trades" });
  }
});

/**
 * GET /agents/:id - Get specific agent details
 */
app.get("/agents/:id", async (req: Request, res: Response) => {
  try {
    const agent = await getAgent(req.params.id);
    
    if (!agent) {
      return res.status(404).json({ error: "Agent not found" });
    }
    
    // Get agent's whispers
    const whispers = await getWhispers(agent._id, 50);
    
    // Calculate total value
    const assets = await getAssets();
    const prices = new Map(assets.map(a => [a._id, a.price]));
    const totalValue = agent.balance + Object.entries(agent.inventory).reduce(
      (sum, [asset, qty]) => sum + (prices.get(asset) || 0) * qty,
      0
    );
    
    res.json({
      ...agent,
      totalValue,
      whispers,
    });
  } catch (error) {
    console.error("Error fetching agent:", error);
    res.status(500).json({ error: "Failed to fetch agent" });
  }
});

/**
 * GET /config - Get simulation configuration
 */
app.get("/config", (_req: Request, res: Response) => {
  res.json({
    TOTAL_DAYS: SIMULATION_CONFIG.TOTAL_DAYS,
    TRADE_SESSIONS_PER_DAY: SIMULATION_CONFIG.TRADE_SESSIONS_PER_DAY,
    NEGOTIATION_ROUNDS_PER_SESSION: SIMULATION_CONFIG.NEGOTIATION_ROUNDS_PER_SESSION,
    STARTING_BALANCE: SIMULATION_CONFIG.STARTING_BALANCE,
    DAILY_RENT: SIMULATION_CONFIG.DAILY_RENT,
    TRADE_FEE: SIMULATION_CONFIG.TRADE_FEE,
    ASSETS: SIMULATION_CONFIG.ASSETS,
    AGENTS: SIMULATION_CONFIG.AGENTS,
    CHANNELS: SIMULATION_CONFIG.CHANNELS,
  });
});

// ═══════════════════════════════════════════════════════════════════════════════
// DAEMO AGENT ENDPOINTS
// ═══════════════════════════════════════════════════════════════════════════════

app.post("/agent/query", agentController.processQuery);
app.post("/agent/query-stream", agentController.processQueryStreamed);
app.post("/agent/threads", agentController.createThread);
app.get("/agent/threads", agentController.listThreads);
app.get("/agent/threads/:threadId", agentController.getThread);
app.delete("/agent/threads/:threadId", agentController.deleteThread);

// ═══════════════════════════════════════════════════════════════════════════════
// ADMIN ENDPOINTS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * POST /admin/reset - Reset the game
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
 * POST /admin/start - Mark game as started
 */
app.post("/admin/start", async (_req: Request, res: Response) => {
  try {
    await updateGameState({
      status: "running",
      phase: "WAITING",
      startedAt: new Date(),
    });
    res.json({ success: true, message: "Game marked as started" });
  } catch (error) {
    console.error("Error starting game:", error);
    res.status(500).json({ error: "Failed to start game" });
  }
});

/**
 * POST /admin/next-day - Manually advance to next day
 * (For testing - normally orchestrator handles this)
 */
app.post("/admin/next-day", async (_req: Request, res: Response) => {
  try {
    const state = await getGameState();
    const newDay = state.currentDay + 1;
    
    // Apply random walk
    const priceUpdates = await applyRandomWalkToAssets(newDay, 1);
    
    // Deduct rent
    const deaths = await deductRentFromAllAgents();
    
    // Update day
    await updateGameState({
      currentDay: newDay,
      currentSession: 1,
      currentRound: 0,
    });
    
    res.json({
      success: true,
      message: `Advanced to Day ${newDay}`,
      day: newDay,
      priceUpdates,
      deaths,
    });
  } catch (error) {
    console.error("Error advancing day:", error);
    res.status(500).json({ error: "Failed to advance day" });
  }
});

/**
 * POST /admin/update-phase - Manually update phase
 */
app.post("/admin/update-phase", async (req: Request, res: Response) => {
  try {
    const { phase, day, session, round } = req.body;
    
    await updateGameState({
      phase,
      currentDay: day,
      currentSession: session,
      currentRound: round,
    });
    
    res.json({ success: true, message: "Phase updated" });
  } catch (error) {
    console.error("Error updating phase:", error);
    res.status(500).json({ error: "Failed to update phase" });
  }
});

// ═══════════════════════════════════════════════════════════════════════════════
// ERROR HANDLING
// ═══════════════════════════════════════════════════════════════════════════════

app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error("Unhandled error:", err);
  res.status(500).json({ error: "Internal server error" });
});

// ═══════════════════════════════════════════════════════════════════════════════
// START SERVER
// ═══════════════════════════════════════════════════════════════════════════════

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    // Connect to MongoDB
    await connectToDatabase();
    
    // Initialize data
    await initializeAssets();
    await initializeAgents();

    // Initialize Daemo Service
    console.log("\n=== Initializing Daemo Service ===");
    
    // Create game state manager for the broker
    const gameStateManager = createGameStateManager();
    await refreshGameStateCache(gameStateManager);
    
    // Start the service (includes hosted connection)
    await initializeDaemoService(gameStateManager);

    // Start Express server
    app.listen(PORT, () => {
      console.log(`
╔════════════════════════════════════════════════════════════════╗
║                                                                ║
║   💀 THE HUNGER GAMES OF CAPITALISM - WORLD SERVER             ║
║   Running on http://localhost:${PORT}                            ║
║                                                                ║
║   Endpoints:                                                   ║
║   • GET  /gamestate       - Full game state for dashboard      ║
║   • POST /agent/query     - Query Daemo Agent (AI Broker)      ║
║   • POST /admin/reset     - Reset game                         ║
║                                                                ║
║   Run the orchestrator separately:                             ║
║   npx tsx src/orchestrator/index.ts                            ║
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
