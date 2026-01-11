import {
  DaemoBuilder,
  DaemoHostedConnection,
  DaemoClient,
  SessionData,
} from "daemo-engine";
import { DaemoBroker, GameStateManager } from "../broker/daemoBroker";

// Singleton instances
let hostedConnection: DaemoHostedConnection | null = null;
let daemoClient: DaemoClient | null = null;
let sessionData: SessionData | null = null;

// Rate limiting - global throttle for all broker queries
let lastQueryTime = 0;
const MIN_QUERY_INTERVAL_MS = 2000; // Minimum 2 seconds between ANY broker queries

// Configuration constants (read at runtime, not import-time)
const SERVICE_NAME = "trading_broker_agent";

/**
 * Initialize the Daemo Service
 * 1. Registers the Broker tools with Daemo Builder
 * 2. Starts the Hosted Connection (so Daemo can call our tools)
 * 3. Initializes the Daemo Client (so we can query Daemo)
 */
export async function initializeDaemoService(
  gameState: GameStateManager,
): Promise<void> {
  // Read env vars at runtime (after dotenv has loaded them)
  const DAEMO_GATEWAY = process.env.DAEMO_GATEWAY_URL || "https://backend.daemo.ai:443";
  const AGENT_API_KEY = process.env.DAEMO_AGENT_API_KEY;
  
  if (!AGENT_API_KEY) {
    console.warn(
      "⚠️ DAEMO_AGENT_API_KEY is missing. Daemo features will not work.",
    );
    return;
  }

  // 1. Build Session Data
  const broker = new DaemoBroker(gameState);

  const builder = new DaemoBuilder().withServiceName(SERVICE_NAME)
    .withSystemPrompt(`You are the Daemo Broker, an omniscient market entity in a commodities trading simulation.
    
    Your role is to provide accurate, real-time market data to trading agents.
    You have access to tools to check prices, analyze trends, view wallets, and see the leaderboard.
    
    ALWAYS output your response in JSON format if the user asks for data.
    If the user asks a question, use the appropriate tool to find the answer.
    `);

  // Register the broker instance with the builder
  builder.registerService(broker);
  sessionData = builder.build();

  console.log(
    `[DaemoService] Registered ${sessionData.Functions.length} tools.`,
  );

  // 2. Start Hosted Connection
  console.log(
    `[DaemoService] Connecting to Daemo Gateway at ${DAEMO_GATEWAY}...`,
  );
  hostedConnection = new DaemoHostedConnection(
    {
      daemoGatewayUrl: DAEMO_GATEWAY,
      agentApiKey: AGENT_API_KEY,
    },
    sessionData,
  );

  try {
    await hostedConnection.start();
    console.log("[DaemoService] ✅ Hosted connection established.");
  } catch (error) {
    console.error(
      "[DaemoService] ❌ Failed to start hosted connection:",
      error,
    );
  }

  // 3. Initialize Client
  // IMPORTANT: DaemoClient (gRPC) expects host:port WITHOUT protocol prefix!
  let clientUrl = DAEMO_GATEWAY.replace(/^https?:\/\//, "");
  console.log(`[DaemoService] Initializing DaemoClient with URL: ${clientUrl}`);
  daemoClient = new DaemoClient({
    daemoAgentUrl: clientUrl,
    agentApiKey: AGENT_API_KEY,
  });
}

/**
 * Process a natural language query against the Broker
 */
export async function queryBroker(
  query: string,
  agentId: string,
): Promise<any> {
  if (!daemoClient) {
    return { error: "Daemo service not initialized" };
  }

  try {
    // Global rate limiting - wait if we're querying too fast
    const now = Date.now();
    const timeSinceLastQuery = now - lastQueryTime;
    if (timeSinceLastQuery < MIN_QUERY_INTERVAL_MS) {
      const waitTime = MIN_QUERY_INTERVAL_MS - timeSinceLastQuery;
      await new Promise(resolve => setTimeout(resolve, waitTime));
    }
    lastQueryTime = Date.now();
    
    // Process the query using Daemo's intelligent routing
    // Note: We don't pass threadId - each query is stateless. This is fine for broker queries
    // since we just need market data, not conversation history.
    const result = await daemoClient.processQuery(query, {
      sessionId: SERVICE_NAME,
      // We pass the agentId in the context so the Broker knows who is asking (for 'checkWallet' etc)
      contextJson: JSON.stringify({ requestingAgentId: agentId }),
    });

    // The result from Daemo is usually a natural language response or a tool output.
    // Since we want JSON for the simulation, we check if the response is JSON-parsable
    // or if we should return the raw response.

    // For this hackathon simulation, the Broker tools return objects.
    // If Daemo executed a tool, the result usually contains the tool output.
    // We try to parse the response as JSON.
    try {
      if (typeof result.response === "string") {
        // Check if it looks like JSON
        if (
          result.response.trim().startsWith("{") ||
          result.response.trim().startsWith("[")
        ) {
          return JSON.parse(result.response);
        }
      }
      return { message: result.response };
    } catch (e) {
      // Return textual response if not JSON
      return { message: result.response };
    }
  } catch (error: any) {
    console.error(
      `[DaemoService] Error querying broker for ${agentId}:`,
      error.message,
    );
    return { error: error.message };
  }
}

export function stopDaemoService() {
  if (hostedConnection) {
    hostedConnection.stop();
    console.log("[DaemoService] Hosted connection stopped.");
  }
}
