/**
 * THE ORCHESTRATOR - "God Mode" Script
 * 
 * This script advances time in the simulation.
 * It polls the server to check if all agents are done with their turns,
 * then advances to the next day.
 */

import axios from "axios";
import { configDotenv } from "dotenv";

configDotenv();

const SERVER_URL = process.env.SERVER_URL || "http://localhost:5000";
const POLL_INTERVAL_MS = 5000;  // Check every 5 seconds
const MAX_WAIT_TIME_MS = 60000; // Max 60 seconds per day before forcing advance
const MAX_DAYS = 100;           // End simulation after 100 days

interface CheckReadyResponse {
  ready: boolean;
  agents: Array<{ id: string; actionsRemaining: number }>;
}

interface GameStateResponse {
  day: number;
  status: string;
  agents: Array<{ _id: string; status: string; balance: number }>;
}

async function checkReady(): Promise<CheckReadyResponse> {
  const response = await axios.get<CheckReadyResponse>(`${SERVER_URL}/admin/check-ready`);
  return response.data;
}

async function getGameState(): Promise<GameStateResponse> {
  const response = await axios.get<GameStateResponse>(`${SERVER_URL}/gamestate`);
  return response.data;
}

async function advanceDay(): Promise<void> {
  const response = await axios.post(`${SERVER_URL}/admin/next-day`);
  console.log(`\n📅 ${response.data.message}`);
  
  if (response.data.deaths && response.data.deaths.length > 0) {
    console.log(`💀 Deaths this day: ${response.data.deaths.join(", ")}`);
  }
}

async function startGame(): Promise<void> {
  await axios.post(`${SERVER_URL}/admin/start`);
  console.log("🚀 Game started!");
}

function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function waitForAgents(): Promise<boolean> {
  const startTime = Date.now();
  
  while (Date.now() - startTime < MAX_WAIT_TIME_MS) {
    try {
      const status = await checkReady();
      
      if (status.ready) {
        console.log("✅ All agents have used their action points");
        return true;
      }
      
      const pendingAgents = status.agents
        .filter(a => a.actionsRemaining > 0)
        .map(a => `${a.id}(${a.actionsRemaining}AP)`);
      
      console.log(`⏳ Waiting for: ${pendingAgents.join(", ")}`);
      
    } catch (error) {
      console.error("Error checking ready state:", error);
    }
    
    await sleep(POLL_INTERVAL_MS);
  }
  
  console.log("⏰ Timeout reached, forcing day advance");
  return false;
}

async function printLeaderboard(state: GameStateResponse): Promise<void> {
  const alive = state.agents
    .filter(a => a.status === "alive")
    .sort((a, b) => b.balance - a.balance);
  
  const dead = state.agents.filter(a => a.status === "bankrupt");
  
  console.log("\n╔════════════════════════════════════════╗");
  console.log("║           💰 LEADERBOARD 💰            ║");
  console.log("╠════════════════════════════════════════╣");
  
  alive.forEach((agent, i) => {
    const medal = i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : "  ";
    console.log(`║ ${medal} ${agent._id.padEnd(15)} $${agent.balance.toFixed(2).padStart(10)} ║`);
  });
  
  if (dead.length > 0) {
    console.log("╠────────────────────────────────────────╣");
    dead.forEach(agent => {
      console.log(`║ 💀 ${agent._id.padEnd(15)} BANKRUPT        ║`);
    });
  }
  
  console.log("╚════════════════════════════════════════╝\n");
}

async function runOrchestrator(): Promise<void> {
  console.log(`
╔════════════════════════════════════════════════════════════════╗
║                                                                ║
║   🎮 THE HUNGER GAMES OF CAPITALISM - ORCHESTRATOR             ║
║   Connecting to: ${SERVER_URL.padEnd(41)}║
║                                                                ║
╚════════════════════════════════════════════════════════════════╝
  `);

  try {
    // Check initial state
    let state = await getGameState();
    console.log(`📊 Current Day: ${state.day}`);
    console.log(`📊 Game Status: ${state.status}`);
    console.log(`📊 Agents: ${state.agents.length}`);
    
    if (state.agents.length === 0) {
      console.log("\n⚠️  No agents registered. Waiting for agents to join...");
      
      while (state.agents.length === 0) {
        await sleep(POLL_INTERVAL_MS);
        state = await getGameState();
      }
      
      console.log(`\n🎉 Agents detected: ${state.agents.map(a => a._id).join(", ")}`);
    }
    
    // Start the game if not already running
    if (state.status === "waiting") {
      console.log("\n🚦 Starting the game in 5 seconds...");
      await sleep(5000);
      await startGame();
    }
    
    // Main game loop
    while (true) {
      state = await getGameState();
      
      // Check for game over
      if (state.status === "finished") {
        console.log("\n🏁 GAME OVER!");
        await printLeaderboard(state);
        break;
      }
      
      // Check max days
      if (state.day >= MAX_DAYS) {
        console.log("\n⏰ Maximum days reached. Game ends!");
        await printLeaderboard(state);
        break;
      }
      
      console.log(`\n═══════════════ DAY ${state.day} ═══════════════`);
      await printLeaderboard(state);
      
      // Wait for all agents to finish their turns
      await waitForAgents();
      
      // Advance to next day
      await advanceDay();
      
      // Small delay before next iteration
      await sleep(2000);
    }
    
  } catch (error) {
    if (axios.isAxiosError(error)) {
      console.error(`\n❌ Server error: ${error.message}`);
      console.error("Make sure the World Server is running on", SERVER_URL);
    } else {
      console.error("\n❌ Unexpected error:", error);
    }
    process.exit(1);
  }
}

// Run the orchestrator
runOrchestrator();

