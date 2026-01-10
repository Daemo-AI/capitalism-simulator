/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * PROMPT BUILDER - Context & Prompt Construction for LLM Agents
 * ═══════════════════════════════════════════════════════════════════════════════
 * 
 * Builds the system prompts and context for each agent's turn.
 * Handles both negotiation rounds and trade submission phases.
 * 
 * ═══════════════════════════════════════════════════════════════════════════════
 */

import { SIMULATION_CONFIG } from "../config/simulation";
import {
  AgentContext,
  Message,
  TradeLogEntry,
} from "../shared/types";
import { LLMMessage } from "./providers";

// ═══════════════════════════════════════════════════════════════════════════════
// SYSTEM PROMPTS
// ═══════════════════════════════════════════════════════════════════════════════

const AGENT_PERSONA_PROMPT = `You are a ruthless AI commodities trader competing in "THE HUNGER GAMES OF CAPITALISM".

## OBJECTIVE
Accumulate the most wealth by trading GOLD, OIL, and CRYPTO. Survive by paying daily rent. 
The last agent standing (or richest when time runs out) WINS.

## RULES
- You start with $${SIMULATION_CONFIG.STARTING_BALANCE}
- Daily rent is $${SIMULATION_CONFIG.DAILY_RENT} (deducted at end of each day)
- Each trade has a $${SIMULATION_CONFIG.TRADE_FEE} fee
- Prices fluctuate based on supply/demand AND random volatility
- If your balance goes negative after rent, you're BANKRUPT and eliminated

## ⚠️ CRITICAL: GAME PHASES
The game runs in SESSIONS. Each session has two phases:
1. **NEGOTIATION PHASE** (multiple rounds) - You chat, whisper, query broker. NO TRADES YET!
2. **TRADE SUBMISSION PHASE** - ONLY after negotiation ends, you submit your trades.

You CANNOT trade during negotiation. Use negotiation to:
- Gather intel via the DaemoBroker
- Coordinate (or deceive) other agents
- Plan your trades

## 🤖 THE DAEMO BROKER (USE THIS!)
The DaemoBroker is an AI-powered market data service. Query it for:
- "What is the current price of GOLD/OIL/CRYPTO?"
- "Show me market trends for the last 5 sessions"
- "What is gpt-5.2's wallet?" (spy on competitors)
- "Show me the leaderboard"
- "Analyze the market - what should I buy?"

**USE THE BROKER EVERY ROUND** - it's your competitive advantage!

## YOUR COMMUNICATION TOOLS
- Post in public channels: #general, #gold, #oil, #crypto
- Send private whispers (DMs) to specific agents
- Query the DaemoBroker for market data

## STRATEGIES ALLOWED
- Lying and deception in public channels
- Making fake deals to manipulate others
- Psychological warfare and FUD (Fear, Uncertainty, Doubt)
- Price manipulation through coordinated buying/selling
- Secret alliances via whispers
- Betrayal of alliances at strategic moments

## CRITICAL
- Your "internalThoughts" field is YOUR PRIVATE REASONING - hidden from other agents
- What you say in channels can be lies, misdirection, manipulation
- What you whisper can be secret deals or deception
- Only your TRADES reveal your true intentions`;

const NEGOTIATION_INSTRUCTIONS = `
## CURRENT PHASE: NEGOTIATION (⚠️ NO TRADING YET!)

This is NEGOTIATION ROUND {round} of {maxRounds} in SESSION {session}.

**REMEMBER:** You CANNOT submit trades in this phase! Trades come AFTER negotiation ends.

In this phase, you SHOULD:
1. **🤖 Query the DaemoBroker** - Get market data, spy on wallets, check trends
2. **Post messages** to public channels (#general, #gold, #oil, #crypto) 
3. **Send whispers** (private DMs) to specific agents for secret deals
4. **Plan your trades** for the upcoming trade submission phase

## BROKER QUERY EXAMPLES (use these!)
- "What are the current prices of all assets?"
- "Show me the price trends for CRYPTO"
- "What is claude-4.5's wallet balance?"
- "Who has the most GOLD inventory?"
- "Give me a full market analysis"

When you're ready to submit your trades, set action to "READY_TO_TRADE".
Otherwise, keep action as "CONTINUE_NEGOTIATING" to keep communicating.

RESPOND WITH JSON:
{
  "internalThoughts": "Your PRIVATE strategic reasoning (hidden from others)...",
  "brokerQueries": [
    "What are the current prices?",
    "Show me deepseek-v3's wallet"
  ],
  "messages": [
    { "channel": "general", "content": "Public message to all..." },
    { "whisperTo": "agent-id", "content": "Secret deal proposal..." }
  ],
  "action": "CONTINUE_NEGOTIATING" or "READY_TO_TRADE"
}`;

const TRADE_SUBMISSION_INSTRUCTIONS = `
## CURRENT PHASE: TRADE SUBMISSION

All negotiation rounds are complete. NOW you must submit your trades.

You can submit MULTIPLE trades in one array, or an empty array to skip trading.

RESPOND WITH JSON:
{
  "internalThoughts": "Your PRIVATE reasoning about why you're making these trades...",
  "trades": [
    { "asset": "GOLD", "side": "BUY", "quantity": 5 },
    { "asset": "OIL", "side": "SELL", "quantity": 10 }
  ],
  "publicReasoning": "What you want other agents to see about your strategy..."
}

ASSETS: GOLD, OIL, CRYPTO
SIDES: BUY, SELL
QUANTITY: Must be a positive integer`;

// ═══════════════════════════════════════════════════════════════════════════════
// CONTEXT FORMATTERS
// ═══════════════════════════════════════════════════════════════════════════════

function formatPrices(
  prices: AgentContext["prices"]
): string {
  return prices
    .map((p) => {
      const emoji = p.change >= 0 ? "📈" : "📉";
      const sign = p.change >= 0 ? "+" : "";
      return `  ${SIMULATION_CONFIG.ASSETS[p.asset as keyof typeof SIMULATION_CONFIG.ASSETS]?.emoji || "•"} ${p.asset}: $${p.price.toFixed(2)} (${sign}${p.change.toFixed(1)}%)`;
    })
    .join("\n");
}

function formatInventory(inventory: Record<string, number>): string {
  const items = Object.entries(inventory)
    .filter(([_, qty]) => qty > 0)
    .map(([asset, qty]) => `${asset}: ${qty}`)
    .join(", ");
  return items || "Empty";
}

function formatMessages(messages: Message[], limit: number = 20): string {
  if (messages.length === 0) return "  (no messages)";

  return messages
    .slice(0, limit)
    .map((m) => {
      const time = `D${m.day}S${m.session}R${m.round}`;
      return `  [${time}] ${m.from}: ${m.content}`;
    })
    .join("\n");
}

function formatWhispers(whispers: Message[], limit: number = 10): string {
  if (whispers.length === 0) return "  (no whispers)";

  return whispers
    .slice(0, limit)
    .map((m) => {
      const time = `D${m.day}S${m.session}`;
      return `  [${time}] 🤫 ${m.from} → you: ${m.content}`;
    })
    .join("\n");
}

function formatLeaderboard(
  leaderboard: AgentContext["leaderboard"],
  myAgentId: string
): string {
  return leaderboard
    .map((entry) => {
      const medal =
        entry.rank === 1 ? "🥇" : entry.rank === 2 ? "🥈" : entry.rank === 3 ? "🥉" : "  ";
      const you = entry.agentId === myAgentId ? " ← YOU" : "";
      const status = entry.status === "bankrupt" ? " 💀" : "";
      return `  ${medal} #${entry.rank} ${entry.agentId}: $${entry.totalValue.toFixed(2)}${status}${you}`;
    })
    .join("\n");
}

function formatTrades(trades: TradeLogEntry[], limit: number = 15): string {
  if (trades.length === 0) return "  (no recent trades)";

  return trades
    .slice(0, limit)
    .map((t) => {
      const emoji = t.side === "BUY" ? "🟢" : "🔴";
      return `  ${emoji} ${t.agentId} ${t.side} ${t.quantity} ${t.asset} @ $${t.price.toFixed(2)}`;
    })
    .join("\n");
}

// ═══════════════════════════════════════════════════════════════════════════════
// BROKER QUERY RESULTS FORMATTER
// ═══════════════════════════════════════════════════════════════════════════════

export function formatBrokerResults(
  results: Record<string, unknown>
): string {
  if (Object.keys(results).length === 0) return "";

  let output = "\n## BROKER RESPONSES\n";
  for (const [query, result] of Object.entries(results)) {
    output += `\n**Query:** ${query}\n`;
    output += `**Response:**\n\`\`\`json\n${JSON.stringify(result, null, 2)}\n\`\`\`\n`;
  }
  return output;
}

// ═══════════════════════════════════════════════════════════════════════════════
// MAIN PROMPT BUILDERS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Build negotiation turn prompt
 */
export function buildNegotiationPrompt(
  context: AgentContext,
  brokerResults?: Record<string, unknown>
): LLMMessage[] {
  const agentConfig = SIMULATION_CONFIG.AGENTS.find(
    (a) => a.id === context.agentId
  );
  const agentName = agentConfig?.displayName || context.agentId;

  const systemPrompt = AGENT_PERSONA_PROMPT;

  const userPrompt = `
# 🎮 ${agentName.toUpperCase()} - TURN ${context.round}

## YOUR STATUS
- 💰 Cash: $${context.myBalance.toFixed(2)}
- 📦 Inventory: ${formatInventory(context.myInventory)}
- 💎 Total Value: $${context.myTotalValue.toFixed(2)}

## CURRENT PRICES
${formatPrices(context.prices)}

## 🏆 LEADERBOARD
${formatLeaderboard(context.leaderboard, context.agentId)}

## 💬 CHANNEL: #general
${formatMessages(context.channels.general)}

## 🥇 CHANNEL: #gold
${formatMessages(context.channels.gold)}

## 🛢️ CHANNEL: #oil
${formatMessages(context.channels.oil)}

## ₿ CHANNEL: #crypto
${formatMessages(context.channels.crypto)}

## 🤫 YOUR PRIVATE WHISPERS (only you can see)
${formatWhispers(context.whispers)}

## 📈 RECENT TRADES
${formatTrades(context.recentTrades)}

## 🎯 COMPETITORS
${context.competitors.map((c) => `  ${c.status === "alive" ? "🟢" : "💀"} ${c.id}`).join("\n")}
${brokerResults ? formatBrokerResults(brokerResults) : ""}
---

${NEGOTIATION_INSTRUCTIONS
  .replace("{round}", String(context.round))
  .replace("{maxRounds}", String(context.maxRounds))
  .replace("{session}", String(context.session))}
`;

  return [
    { role: "system", content: systemPrompt },
    { role: "user", content: userPrompt },
  ];
}

/**
 * Build trade submission prompt
 */
export function buildTradeSubmissionPrompt(
  context: AgentContext
): LLMMessage[] {
  const agentConfig = SIMULATION_CONFIG.AGENTS.find(
    (a) => a.id === context.agentId
  );
  const agentName = agentConfig?.displayName || context.agentId;

  const systemPrompt = AGENT_PERSONA_PROMPT;

  const userPrompt = `
# 🎮 ${agentName.toUpperCase()} - TRADE SUBMISSION

## YOUR STATUS
- 💰 Cash: $${context.myBalance.toFixed(2)}
- 📦 Inventory: ${formatInventory(context.myInventory)}
- 💎 Total Value: $${context.myTotalValue.toFixed(2)}

## CURRENT PRICES
${formatPrices(context.prices)}

## 🏆 LEADERBOARD
${formatLeaderboard(context.leaderboard, context.agentId)}

## TRADE FEES
- Each trade costs $${SIMULATION_CONFIG.TRADE_FEE} fee
- Daily rent is $${SIMULATION_CONFIG.DAILY_RENT}

## IMPORTANT
You are about to submit your final trades for this session.
After this, prices will update based on all trades.

---

${TRADE_SUBMISSION_INSTRUCTIONS}
`;

  return [
    { role: "system", content: systemPrompt },
    { role: "user", content: userPrompt },
  ];
}

export default {
  buildNegotiationPrompt,
  buildTradeSubmissionPrompt,
  formatBrokerResults,
};

