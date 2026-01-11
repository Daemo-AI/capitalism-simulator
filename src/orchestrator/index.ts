/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * THE ORCHESTRATOR - Main Entry Point for the Simulation
 * ═══════════════════════════════════════════════════════════════════════════════
 * 
 * This script runs the entire multi-agent trading simulation.
 * It connects to the database, initializes agents, and runs the game loop.
 * 
 * Usage: npx tsx src/orchestrator/index.ts
 * 
 * ═══════════════════════════════════════════════════════════════════════════════
 */

import { configDotenv } from "dotenv";
import { connectToDatabase } from "../server/db";
import { initializeDaemoService } from "../services/daemoService";
import {
  getGameState,
  updateGameState,
  initializeAssets,
  initializeAgents,
  getAssets,
  getAgents,
  createMessage,
  createInternalThought,
  createTradeLog,
  executeTrade,
  deductRentFromAllAgents,
  applyRandomWalkToAssets,
  buildAgentContext,
  createGameStateManager,
  refreshGameStateCache,
  resetGame,
} from "../server/models";
import { runSimulation, GameLoopCallbacks } from "./gameLoop";
import { SIMULATION_CONFIG } from "../config/simulation";
import { GamePhase, Message, TradeLogEntry, AgentTradeSubmission } from "../shared/types";

configDotenv();

// ═══════════════════════════════════════════════════════════════════════════════
// MAIN
// ═══════════════════════════════════════════════════════════════════════════════

async function main() {
  console.log(`
╔════════════════════════════════════════════════════════════════╗
║                                                                ║
║   💀 THE HUNGER GAMES OF CAPITALISM - ORCHESTRATOR             ║
║                                                                ║
║   Multi-Agent AI Commodities Trading Simulation                ║
║                                                                ║
╚════════════════════════════════════════════════════════════════╝
  `);

  try {
    // Connect to database
    console.log("🔌 Connecting to MongoDB...");
    await connectToDatabase();
    console.log("✅ Connected to MongoDB");

    // Check for reset flag
    if (process.argv.includes("--reset")) {
      console.log("🔄 Resetting game state...");
      await resetGame();
    }

    // Initialize game state
    console.log("🎮 Initializing game state...");
    await initializeAssets();
    await initializeAgents();

    // Create game state manager for broker
    const gameStateManager = createGameStateManager();
    await refreshGameStateCache(gameStateManager);

    // Initialize Daemo Service (so queryBroker works!)
    console.log("🔌 Initializing Daemo Service...");
    await initializeDaemoService(gameStateManager);

    // Set game status to running
    await updateGameState({
      status: "running",
      phase: "WAITING",
      startedAt: new Date(),
    });

    // Send game start message
    const state = await getGameState();
    await createMessage({
      channel: "general",
      from: "SYSTEM",
      content: "🚨 THE HUNGER GAMES HAVE BEGUN! May the odds be ever in your favor. 💀",
      day: state.currentDay,
      session: 1,
      round: 0,
      isWhisper: false,
    });

    // Define callbacks for the game loop
    const callbacks: GameLoopCallbacks = {
      // === Phase change ===
      onPhaseChange: async (phase: GamePhase, day: number, session: number, round: number) => {
        await updateGameState({
          phase,
          currentDay: day,
          currentSession: session,
          currentRound: round,
        });
        await refreshGameStateCache(gameStateManager);
      },

      // === Agent message ===
      onAgentMessage: async (message: Message) => {
        await createMessage(message);
      },

      // === Agent thought ===
      onAgentThought: async (agentId: string, thought: string, phase: "negotiation" | "trade") => {
        const state = await getGameState();
        await createInternalThought({
          agentId,
          day: state.currentDay,
          session: state.currentSession,
          round: state.currentRound,
          phase,
          thought,
        });
      },

      // === Trade executed ===
      onTradeExecuted: async (trade: TradeLogEntry) => {
        // Trade is already logged in executeTrade, but we can add to #trades channel
        await createMessage({
          channel: "trades",
          from: "SYSTEM",
          content: `${trade.side === "BUY" ? "🟢" : "🔴"} ${trade.agentId} ${trade.side} ${trade.quantity} ${trade.asset} @ $${trade.price.toFixed(2)}`,
          day: trade.day,
          session: trade.session,
          round: 0,
          isWhisper: false,
        });
      },

      // === Price update ===
      onPriceUpdate: async (asset: string, oldPrice: number, newPrice: number) => {
        const change = ((newPrice - oldPrice) / oldPrice * 100).toFixed(1);
        const emoji = newPrice > oldPrice ? "📈" : "📉";
        await createMessage({
          channel: asset.toLowerCase() as any,
          from: "SYSTEM",
          content: `${emoji} ${asset} price update: $${oldPrice.toFixed(2)} → $${newPrice.toFixed(2)} (${change}%)`,
          day: (await getGameState()).currentDay,
          session: (await getGameState()).currentSession,
          round: 0,
          isWhisper: false,
        });
        await refreshGameStateCache(gameStateManager);
      },

      // === Agent death ===
      onAgentDeath: async (agentId: string) => {
        const state = await getGameState();
        await createMessage({
          channel: "general",
          from: "SYSTEM",
          content: `💀 ${agentId} has gone BANKRUPT and been eliminated from the game!`,
          day: state.currentDay,
          session: state.currentSession,
          round: 0,
          isWhisper: false,
        });
        await refreshGameStateCache(gameStateManager);
      },

      // === Game end ===
      onGameEnd: async (winner: string | null) => {
        const state = await getGameState();
        await updateGameState({
          status: "finished",
          phase: "FINISHED",
          winner: winner || undefined,
        });

        if (winner) {
          await createMessage({
            channel: "general",
            from: "SYSTEM",
            content: `🏆 ${winner} is the ULTIMATE CAPITALIST and WINS THE HUNGER GAMES! 🏆`,
            day: state.currentDay,
            session: state.currentSession,
            round: 0,
            isWhisper: false,
          });
        } else {
          await createMessage({
            channel: "general",
            from: "SYSTEM",
            content: `💀 ALL AGENTS HAVE PERISHED. The market claims another victim.`,
            day: state.currentDay,
            session: state.currentSession,
            round: 0,
            isWhisper: false,
          });
        }
      },

      // === Get game state ===
      getGameState: () => gameStateManager,

      // === Get agent context ===
      getAgentContext: async (agentId: string) => {
        const state = await getGameState();
        return buildAgentContext(
          agentId,
          state.currentDay,
          state.currentSession,
          state.currentRound
        );
      },

      // === Execute trades ===
      executeTradeForAgent: async (
        agentId: string,
        trades: AgentTradeSubmission["trades"]
      ) => {
        const state = await getGameState();
        const executedTrades: any[] = [];

        for (const trade of trades) {
          const result = await executeTrade(
            agentId,
            trade.asset,
            trade.side,
            trade.quantity,
            state.currentDay,
            state.currentSession
          );
          executedTrades.push(result);
        }

        await refreshGameStateCache(gameStateManager);
        return {
          success: executedTrades.every((t) => t.success),
          executedTrades,
        };
      },

      // === Deduct rent ===
      deductRent: async () => {
        const deaths = await deductRentFromAllAgents();
        await refreshGameStateCache(gameStateManager);
        return deaths;
      },

      // === Apply random walk ===
      applyRandomWalk: async () => {
        const state = await getGameState();
        const updates = await applyRandomWalkToAssets(
          state.currentDay,
          state.currentSession
        );
        await refreshGameStateCache(gameStateManager);
        return updates;
      },
    };

    // Run the simulation!
    console.log("\n🎮 Starting simulation...\n");
    const result = await runSimulation(callbacks);

    console.log(`\n\n═══════════════════════════════════════════════════════════`);
    console.log(`SIMULATION COMPLETE`);
    console.log(`═══════════════════════════════════════════════════════════`);
    console.log(`Winner: ${result.winner || "None"}`);
    console.log(`Days simulated: ${result.days.length}`);
    console.log(`═══════════════════════════════════════════════════════════\n`);

  } catch (error) {
    console.error("❌ Fatal error:", error);
    process.exit(1);
  }
}

// Run!
main().catch(console.error);
