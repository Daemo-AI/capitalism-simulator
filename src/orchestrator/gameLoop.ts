/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * GAME LOOP - Turn-Based Orchestration Engine
 * ═══════════════════════════════════════════════════════════════════════════════
 * 
 * The main orchestration loop that runs the turn-based simulation.
 * 
 * Structure:
 * - Z days total
 * - N trade sessions per day
 * - M negotiation rounds per session
 * - All agents act in PARALLEL within each round
 * 
 * ═══════════════════════════════════════════════════════════════════════════════
 */

import { DaemoClient } from "daemo-engine";
import { SIMULATION_CONFIG, AGENT_IDS, ASSET_IDS } from "../config/simulation";
import {
  AgentContext,
  AgentNegotiationResponse,
  AgentTradeSubmission,
  NegotiationRoundResult,
  TradeSessionResult,
  DayResult,
  GamePhase,
  TradeLogEntry,
  Message,
} from "../shared/types";
import { DaemoBroker, GameStateManager } from "../broker/daemoBroker";
import callLLM, {
  parseNegotiationResponse,
  parseTradeSubmission,
  LLMProvider,
} from "../llm/providers";
import {
  buildNegotiationPrompt,
  buildTradeSubmissionPrompt,
  formatBrokerResults,
} from "../llm/promptBuilder";

// ═══════════════════════════════════════════════════════════════════════════════
// TYPES
// ═══════════════════════════════════════════════════════════════════════════════

export interface GameLoopCallbacks {
  // State updates
  onPhaseChange: (phase: GamePhase, day: number, session: number, round: number) => Promise<void>;
  onAgentMessage: (message: Message) => Promise<void>;
  onAgentThought: (agentId: string, thought: string, phase: "negotiation" | "trade") => Promise<void>;
  onTradeExecuted: (trade: TradeLogEntry) => Promise<void>;
  onPriceUpdate: (asset: string, oldPrice: number, newPrice: number) => Promise<void>;
  onAgentDeath: (agentId: string) => Promise<void>;
  onGameEnd: (winner: string | null) => Promise<void>;
  
  // State retrieval
  getGameState: () => GameStateManager;
  getAgentContext: (agentId: string) => Promise<AgentContext>;
  
  // Actions
  executeTradeForAgent: (
    agentId: string,
    trades: AgentTradeSubmission["trades"]
  ) => Promise<{ success: boolean; executedTrades: any[] }>;
  deductRent: () => Promise<string[]>; // Returns list of bankrupt agents
  applyRandomWalk: () => Promise<Array<{ asset: string; oldPrice: number; newPrice: number }>>;
}

// ═══════════════════════════════════════════════════════════════════════════════
// HELPER FUNCTIONS
// ═══════════════════════════════════════════════════════════════════════════════

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function getAgentProvider(agentId: string): { provider: LLMProvider; model: string } {
  const agentConfig = SIMULATION_CONFIG.AGENTS.find((a) => a.id === agentId);
  if (!agentConfig) {
    throw new Error(`Unknown agent: ${agentId}`);
  }
  return {
    provider: agentConfig.provider as LLMProvider,
    model: agentConfig.model,
  };
}

// Lazy-load Daemo Client
let daemoClient: DaemoClient | null = null;
function getDaemoClient(): DaemoClient {
  if (!daemoClient) {
    // Strip protocol from URL if present (gRPC expects host:port, not https://...)
    let agentUrl = process.env.DAEMO_GATEWAY_URL || "localhost:50052";
    agentUrl = agentUrl.replace(/^https?:\/\//, "");
    
    const apiKey = process.env.DAEMO_AGENT_API_KEY;
    if (!apiKey) {
      console.warn("⚠️ DAEMO_AGENT_API_KEY missing. Broker queries might fail.");
    }
    console.log(`[DaemoClient] Connecting to: ${agentUrl}`);
    daemoClient = new DaemoClient({
      daemoAgentUrl: agentUrl,
      agentApiKey: apiKey,
    });
  }
  return daemoClient;
}

// ═══════════════════════════════════════════════════════════════════════════════
// NEGOTIATION ROUND
// ═══════════════════════════════════════════════════════════════════════════════

async function runNegotiationRound(
  round: number,
  session: number,
  day: number,
  callbacks: GameLoopCallbacks,
  broker: DaemoBroker,
  readyAgents: Set<string>
): Promise<NegotiationRoundResult> {
  console.log(`\n  📣 Negotiation Round ${round}/${SIMULATION_CONFIG.NEGOTIATION_ROUNDS_PER_SESSION}`);
  
  const gameState = callbacks.getGameState();
  const allAgents = gameState.getAllAgents();
  const aliveAgents = allAgents
    .filter((a) => a.status === "alive")
    .map((a) => a.id);
  
  console.log(`  [DEBUG] Total agents: ${allAgents.length}, Alive: ${aliveAgents.length}, Ready: ${readyAgents.size}`);
  
  // Filter out agents that are already ready to trade
  const activeAgents = aliveAgents.filter((id) => !readyAgents.has(id));
  
  if (activeAgents.length === 0) {
    console.log(`  [DEBUG] No active agents to query (all ready or none alive)`);
    return { round, agentResponses: [], allReady: true };
  }
  
  console.log(`  [DEBUG] Querying ${activeAgents.length} agents: ${activeAgents.join(", ")}`)
  
  // Query all agents in PARALLEL
  const agentPromises = activeAgents.map(async (agentId) => {
    try {
      // Get context for this agent
      const context = await callbacks.getAgentContext(agentId);
      context.round = round;
      context.maxRounds = SIMULATION_CONFIG.NEGOTIATION_ROUNDS_PER_SESSION;
      
      // Build prompt
      const messages = buildNegotiationPrompt(context);
      
      // Call LLM
      const { provider, model } = getAgentProvider(agentId);
      const llmResponse = await callLLM(provider, messages, model);
      
      // Parse response
      const response = parseNegotiationResponse(llmResponse.content);
      
      // Record internal thoughts
      if (response.internalThoughts) {
        await callbacks.onAgentThought(agentId, response.internalThoughts, "negotiation");
      }
      
      // Process broker queries using DAEMO ENGINE
      // NOTE: Broker queries are temporarily disabled due to DNS parsing issues
      const ENABLE_BROKER_QUERIES = false;
      let brokerResults: Record<string, unknown> = {};
      if (ENABLE_BROKER_QUERIES && response.brokerQueries && response.brokerQueries.length > 0) {
        // Set the requesting agent context on the broker instance 
        // (Note: Daemo Client calls the broker via gRPC/HTTP, so we might need to pass context differently
        // but for now, we rely on the injected state manager in the broker service)
        
        // However, we want to set the "requesting agent" ID so checkWallet works.
        // Since Daemo is running in-process via HostedConnection but accessed via Client, 
        // passing context is tricky without a proper thread context.
        // For this hackathon, we'll assume the Broker logic (in the service) can't easily know *who* is asking via pure NLP
        // unless we include it in the prompt or use thread metadata.
        // BUT: We can cheat! We have reference to `broker` here which is the DaemoBroker instance?
        // NO, `broker` passed here is the instance created in `runSimulation`.
        // The Daemo Service creates its OWN instance.
        // So setting `broker.setRequestingAgent(agentId)` here affects the LOCAL instance, 
        // but `getDaemoClient().processQuery` talks to the SERVICE instance.
        
        // FIX: We will prepend the Agent ID to the query so the LLM System Prompt can pick it up if needed,
        // or just accept that "checkWallet" without args shows all wallets.
        // Actually, let's just use the Daemo Client.
        
        const client = getDaemoClient();
        
        for (const query of response.brokerQueries) {
          try {
            // Create a temporary thread for this interaction to maintain short-term context
            const thread = await client.createThread("trading_broker_agent");
            if (!thread.success) throw new Error(thread.errorMessage);
            
            // Context injection: We can prepend context to the query
            const enrichedQuery = `[Requesting Agent: ${agentId}] ${query}`;
            
            const result = await client.processQuery(enrichedQuery, {
              threadId: thread.threadId,
              sessionId: "trading_broker_agent",
            });
            
            if (result.success) {
              brokerResults[query] = result.response;
            } else {
              brokerResults[query] = { error: "Broker failed to respond" };
            }
            
            // Cleanup thread
            await client.deleteThread(thread.threadId!);
            
          } catch (error: any) {
            console.error(`Broker query failed: ${error.message}`);
            brokerResults[query] = { error: error.message };
          }
        }
      }
      
      // Post messages
      if (response.messages && response.messages.length > 0) {
        for (const msg of response.messages) {
          const message: Message = {
            channel: msg.whisperTo ? null : (msg.channel || "general"),
            from: agentId,
            to: msg.whisperTo,
            content: msg.content,
            day,
            session,
            round,
            isWhisper: !!msg.whisperTo,
            timestamp: new Date(),
          };
          await callbacks.onAgentMessage(message);
        }
      }
      
      // Check if ready to trade
      if (response.action === "READY_TO_TRADE") {
        readyAgents.add(agentId);
      }
      
      return {
        agentId,
        response,
        brokerResults,
      };
    } catch (error: any) {
      console.error(`  ❌ Error for ${agentId}:`, error.message);
      return {
        agentId,
        response: {
          internalThoughts: "Error occurred",
          action: "CONTINUE_NEGOTIATING" as const,
        },
        error: error.message,
      };
    }
  });
  
  const agentResponses = await Promise.all(agentPromises);
  const allReady = aliveAgents.every((id) => readyAgents.has(id));
  
  return { round, agentResponses, allReady };
}

// ═══════════════════════════════════════════════════════════════════════════════
// TRADE SESSION
// ═══════════════════════════════════════════════════════════════════════════════

async function runTradeSession(
  session: number,
  day: number,
  callbacks: GameLoopCallbacks,
  broker: DaemoBroker
): Promise<TradeSessionResult> {
  console.log(`\n══════════════════════════════════════════════════════════`);
  console.log(`  📊 TRADE SESSION ${session}/${SIMULATION_CONFIG.TRADE_SESSIONS_PER_DAY} - Day ${day}`);
  console.log(`══════════════════════════════════════════════════════════`);
  
  const readyAgents = new Set<string>();
  
  // === NEGOTIATION PHASE ===
  await callbacks.onPhaseChange("NEGOTIATING", day, session, 1);
  
  for (let round = 1; round <= SIMULATION_CONFIG.NEGOTIATION_ROUNDS_PER_SESSION; round++) {
    const result = await runNegotiationRound(
      round,
      session,
      day,
      callbacks,
      broker,
      readyAgents
    );
    
    await sleep(SIMULATION_CONFIG.NEGOTIATION_ROUND_DELAY_MS);
    
    // If all agents are ready, break early
    if (result.allReady) {
      console.log(`  ✅ All agents ready to trade - skipping remaining rounds`);
      break;
    }
  }
  
  // === TRADE SUBMISSION PHASE ===
  await callbacks.onPhaseChange("SUBMITTING_TRADES", day, session, 0);
  console.log(`\n  💼 Trade Submission Phase`);
  
  const gameState = callbacks.getGameState();
  const aliveAgents = gameState
    .getAllAgents()
    .filter((a) => a.status === "alive")
    .map((a) => a.id);
  
  // Get trade submissions from all agents in PARALLEL
  const tradePromises = aliveAgents.map(async (agentId) => {
    try {
      const context = await callbacks.getAgentContext(agentId);
      const messages = buildTradeSubmissionPrompt(context);
      
      const { provider, model } = getAgentProvider(agentId);
      const llmResponse = await callLLM(provider, messages, model);
      
      const submission = parseTradeSubmission(llmResponse.content);
      
      // Record internal thoughts
      if (submission.internalThoughts) {
        await callbacks.onAgentThought(agentId, submission.internalThoughts, "trade");
      }
      
      return { agentId, submission };
    } catch (error: any) {
      console.error(`  ❌ Trade submission error for ${agentId}:`, error.message);
      return {
        agentId,
        submission: {
          internalThoughts: "Error occurred",
          trades: [],
          publicReasoning: "Technical difficulties prevented trading.",
        },
      };
    }
  });
  
  const tradeSubmissions = await Promise.all(tradePromises);
  
  // === TRADE EXECUTION PHASE ===
  await callbacks.onPhaseChange("EXECUTING_TRADES", day, session, 0);
  console.log(`\n  ⚡ Executing Trades`);
  
  const trades: TradeSessionResult["trades"] = [];
  
  for (const { agentId, submission } of tradeSubmissions) {
    if (submission.trades.length === 0) {
      console.log(`  ⏭️  ${agentId}: No trades`);
      trades.push({
        agentId,
        submission,
        result: { success: true, message: "No trades submitted", executedTrades: [] },
      });
      continue;
    }
    
    const result = await callbacks.executeTradeForAgent(agentId, submission.trades);
    
    for (const trade of result.executedTrades) {
      if (trade.success) {
        const tradeLog: TradeLogEntry = {
          agentId,
          side: trade.side,
          asset: trade.asset,
          quantity: trade.quantity,
          price: trade.price,
          total: trade.total,
          day,
          session,
          timestamp: new Date(),
        };
        await callbacks.onTradeExecuted(tradeLog);
        console.log(`  ${trade.side === "BUY" ? "🟢" : "🔴"} ${agentId} ${trade.side} ${trade.quantity} ${trade.asset} @ $${trade.price.toFixed(2)}`);
      } else {
        console.log(`  ❌ ${agentId} failed: ${trade.error}`);
      }
    }
    
    trades.push({ agentId, submission, result });
    
    // Post public reasoning as a message
    if (submission.publicReasoning) {
      const message: Message = {
        channel: "general",
        from: agentId,
        content: `📊 ${submission.publicReasoning}`,
        day,
        session,
        round: 0,
        isWhisper: false,
        timestamp: new Date(),
      };
      await callbacks.onAgentMessage(message);
    }
    
    await sleep(SIMULATION_CONFIG.TRADE_EXECUTION_DELAY_MS);
  }
  
  // === PRICE UPDATE PHASE ===
  await callbacks.onPhaseChange("PRICE_UPDATE", day, session, 0);
  console.log(`\n  📈 Price Update (Random Walk)`);
  
  const priceUpdates = await callbacks.applyRandomWalk();
  
  for (const update of priceUpdates) {
    await callbacks.onPriceUpdate(update.asset, update.oldPrice, update.newPrice);
    const emoji = update.newPrice > update.oldPrice ? "📈" : "📉";
    const change = ((update.newPrice - update.oldPrice) / update.oldPrice * 100).toFixed(1);
    console.log(`  ${emoji} ${update.asset}: $${update.oldPrice.toFixed(2)} → $${update.newPrice.toFixed(2)} (${change}%)`);
  }
  
  await sleep(SIMULATION_CONFIG.SESSION_DELAY_MS);
  
  return { session, trades, priceUpdates };
}

// ═══════════════════════════════════════════════════════════════════════════════
// DAY LOOP
// ═══════════════════════════════════════════════════════════════════════════════

async function runDay(
  day: number,
  callbacks: GameLoopCallbacks,
  broker: DaemoBroker
): Promise<DayResult> {
  console.log(`\n`);
  console.log(`╔════════════════════════════════════════════════════════════════╗`);
  console.log(`║                         DAY ${String(day).padStart(2, "0")}                                 ║`);
  console.log(`╚════════════════════════════════════════════════════════════════╝`);
  
  const sessions: TradeSessionResult[] = [];
  
  // Run all trade sessions for the day
  for (let session = 1; session <= SIMULATION_CONFIG.TRADE_SESSIONS_PER_DAY; session++) {
    const result = await runTradeSession(session, day, callbacks, broker);
    sessions.push(result);
  }
  
  // === END OF DAY: Rent Deduction ===
  await callbacks.onPhaseChange("DAY_END", day, 0, 0);
  console.log(`\n  🏠 End of Day ${day} - Deducting Rent ($${SIMULATION_CONFIG.DAILY_RENT})`);
  
  const deaths = await callbacks.deductRent();
  
  for (const agentId of deaths) {
    await callbacks.onAgentDeath(agentId);
    console.log(`  💀 ${agentId} has gone BANKRUPT!`);
  }
  
  // Check for winner
  const gameState = callbacks.getGameState();
  const aliveAgents = gameState.getAllAgents().filter((a) => a.status === "alive");
  
  let winner: string | undefined;
  
  if (aliveAgents.length === 1) {
    winner = aliveAgents[0].id;
    console.log(`\n  🏆 ${winner} is the LAST SURVIVOR and WINS!`);
  } else if (aliveAgents.length === 0) {
    console.log(`\n  💀 ALL AGENTS HAVE PERISHED. No winner.`);
  }
  
  await sleep(SIMULATION_CONFIG.DAY_DELAY_MS);
  
  return {
    day,
    sessions,
    rentDeducted: SIMULATION_CONFIG.DAILY_RENT,
    deaths,
    winner,
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// MAIN GAME LOOP
// ═══════════════════════════════════════════════════════════════════════════════

export async function runSimulation(
  callbacks: GameLoopCallbacks
): Promise<{ winner: string | null; days: DayResult[] }> {
  console.log(`\n`);
  console.log(`╔════════════════════════════════════════════════════════════════╗`);
  console.log(`║                                                                ║`);
  console.log(`║   💀 THE HUNGER GAMES OF CAPITALISM 💀                        ║`);
  console.log(`║                                                                ║`);
  console.log(`║   Multi-Agent AI Commodities Trading Simulation               ║`);
  console.log(`║                                                                ║`);
  console.log(`╚════════════════════════════════════════════════════════════════╝`);
  console.log(`\n`);
  console.log(`Configuration:`);
  console.log(`  • Days: ${SIMULATION_CONFIG.TOTAL_DAYS}`);
  console.log(`  • Sessions/Day: ${SIMULATION_CONFIG.TRADE_SESSIONS_PER_DAY}`);
  console.log(`  • Rounds/Session: ${SIMULATION_CONFIG.NEGOTIATION_ROUNDS_PER_SESSION}`);
  console.log(`  • Starting Balance: $${SIMULATION_CONFIG.STARTING_BALANCE}`);
  console.log(`  • Daily Rent: $${SIMULATION_CONFIG.DAILY_RENT}`);
  console.log(`  • Agents: ${AGENT_IDS.join(", ")}`);
  console.log(`\n`);
  
  // Create broker with game state (LOCAL instance for direct access if needed, but we used DaemoClient above)
  const gameState = callbacks.getGameState();
  const broker = new DaemoBroker(gameState);
  
  const days: DayResult[] = [];
  let winner: string | null = null;
  
  // Main simulation loop
  for (let day = 1; day <= SIMULATION_CONFIG.TOTAL_DAYS; day++) {
    const dayResult = await runDay(day, callbacks, broker);
    days.push(dayResult);
    
    // Check for game end
    if (dayResult.winner) {
      winner = dayResult.winner;
      break;
    }
    
    const aliveCount = gameState.getAllAgents().filter((a) => a.status === "alive").length;
    if (aliveCount <= 1) {
      const alive = gameState.getAllAgents().find((a) => a.status === "alive");
      winner = alive?.id || null;
      break;
    }
  }
  
  // === GAME END ===
  await callbacks.onPhaseChange("FINISHED", 0, 0, 0);
  await callbacks.onGameEnd(winner);
  
  console.log(`\n`);
  console.log(`╔════════════════════════════════════════════════════════════════╗`);
  console.log(`║                       GAME OVER                                ║`);
  console.log(`╚════════════════════════════════════════════════════════════════╝`);
  
  if (winner) {
    console.log(`\n  🏆 WINNER: ${winner}`);
  } else {
    console.log(`\n  💀 No winner - all agents eliminated or time ran out`);
  }
  
  // Print final standings
  const finalAgents = gameState.getAllAgents().sort((a, b) => {
    if (a.status !== b.status) return a.status === "alive" ? -1 : 1;
    const aValue = a.cash + Object.entries(a.inventory).reduce(
      (sum, [asset, qty]) => sum + gameState.getAssetPrice(asset) * qty,
      0
    );
    const bValue = b.cash + Object.entries(b.inventory).reduce(
      (sum, [asset, qty]) => sum + gameState.getAssetPrice(asset) * qty,
      0
    );
    return bValue - aValue;
  });
  
  console.log(`\n  Final Standings:`);
  finalAgents.forEach((agent, i) => {
    const value = agent.cash + Object.entries(agent.inventory).reduce(
      (sum, [asset, qty]) => sum + gameState.getAssetPrice(asset) * qty,
      0
    );
    const medal = i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : "  ";
    const status = agent.status === "bankrupt" ? "💀" : "✅";
    console.log(`  ${medal} ${agent.id}: $${value.toFixed(2)} ${status}`);
  });
  
  return { winner, days };
}

export default runSimulation;
