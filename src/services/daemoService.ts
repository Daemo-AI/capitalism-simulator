import { DaemoBuilder } from "../daemo";
import { DaemoBroker, GameStateManager } from "../broker/daemoBroker";
import { LocalDaemoAgent } from "../daemo/agent/local-agent";

let localAgent: LocalDaemoAgent | null = null;

export function initializeDaemoService(gameState: GameStateManager) {
  const broker = new DaemoBroker(gameState);
  
  const builder = new DaemoBuilder()
    .withServiceName("daemo_broker")
    .withSystemPrompt("You are the Daemo Broker.");

  // Register the broker instance
  builder.registerService(broker);

  const sessionData = builder.build();
  
  // Create local agent instead of hosted connection for this simulation
  localAgent = new LocalDaemoAgent(sessionData);
  
  console.log(`[DaemoService] Initialized with ${sessionData.Functions.length} tools`);
  return localAgent;
}

export function getDaemoAgent(): LocalDaemoAgent {
  if (!localAgent) {
    throw new Error("Daemo service not initialized");
  }
  return localAgent;
}

