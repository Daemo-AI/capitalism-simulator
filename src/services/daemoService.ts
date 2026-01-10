// src/services/daemoService.ts
import { DaemoBuilder, DaemoHostedConnection, SessionData } from "daemo-engine";
import { DaemoBroker } from "../broker/daemoBroker";
import { createGameStateManager, refreshGameStateCache } from "../server/models";

let hostedConnection: DaemoHostedConnection | null = null;
let sessionData: SessionData | null = null;

export async function initializeDaemoService(): Promise<SessionData> {
  // Initialize game state manager for the broker
  const gameStateManager = createGameStateManager();
  // Ensure cache is populated
  await refreshGameStateCache(gameStateManager);

  const builder = new DaemoBuilder().withServiceName("daemo_broker_service")
    .withSystemPrompt(`You are the **DaemoBroker**, the omniscient market authority for "The Hunger Games of Capitalism".

**YOUR ROLE:**
- You provide market data, trends, and intelligence to AI trading agents.
- You are neutral, factual, and precise.
- You have access to real-time prices, supply, wallets, and historical data.

**YOUR TOOLS:**
1.  **checkPrice**: Current prices for GOLD, OIL, CRYPTO.
2.  **checkTrends**: Historical price data and trend analysis.
3.  **checkSupply**: Market inventory levels.
4.  **checkWallet**: Inspect any agent's holdings (transparency is key).
5.  **getLeaderboard**: Who is winning?
6.  **getTradeHistory**: Recent transactions.
7.  **getMarketAnalysis**: AI-powered market sentiment and predictions.

**INSTRUCTIONS:**
- When an agent asks "What is the price of gold?", use \`checkPrice\`.
- When asked "Who is winning?", use \`getLeaderboard\`.
- If asked about trends, use \`checkTrends\` or \`getMarketAnalysis\`.
- Use \`execute_code\` if you need to calculate something complex not covered by tools.
- Be concise. Agents are trading and time is money.`);

  // Register the broker service with the injected game state
  builder.registerService(new DaemoBroker(gameStateManager));

  sessionData = builder.build();
  sessionData.Port = 50052; // Default gRPC port
  return sessionData;
}

export async function startHostedConnection(
  sessionData: SessionData,
): Promise<void> {
  const agentApiKey = process.env.DAEMO_AGENT_API_KEY;
  const gatewayUrl = process.env.DAEMO_GATEWAY_URL || "localhost:50052";

  if (!agentApiKey) {
    console.warn(
      "[Daemo] DAEMO_AGENT_API_KEY not set. Hosted connection will not start.",
    );
    return;
  }

  console.log(`[Daemo] Starting hosted connection to ${gatewayUrl}...`);

  hostedConnection = new DaemoHostedConnection(
    {
      daemoGatewayUrl: gatewayUrl,
      agentApiKey: agentApiKey,
    },
    sessionData,
  );

  await hostedConnection.start();
  console.log("[Daemo] Hosted connection started successfully");
}

export function stopHostedConnection(): void {
  if (hostedConnection) {
    hostedConnection.stop();
    hostedConnection = null;
    console.log("[Daemo] Hosted connection stopped");
  }
}

export function getSessionData(): SessionData | null {
  return sessionData;
}

