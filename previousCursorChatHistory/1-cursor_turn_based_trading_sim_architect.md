# Turn-based trading sim architecture
_Exported on 1/10/2026 at 14:00:40 PST from Cursor (2.2.36)_

---

**User**

Following up from previous thread btw:

# MY QUESTION WAS:

OK, so here's more information on what we want to do next architecture- and building-wise. Again, these below are thoughts that are quite a draft so far.

every day there's n price updates,
before the price udpates happen, the LLMs need to put in their trades. And before they do, the LLMs are allowed to talk with each X amount of times
They can either put in a trade, or skip/not put a trade. Let it be a trade array where they can put in all of their trades in one array and submit everything everything in one array. And at the end of the price update/session they need to explain what trade they want to make. So, basically, there are N number of negotiation sessions in the day before the floor closes. So the LLM has 10 opportunities for example to negotitate (which means posting a message in either the #General channel and/or to either one of the three #commodities channels, AND/OR they can "DM" (=whisper) to a speicifc individual LLM and that will not be seen by the rest of the agents). You can very much think of this as a trading environment/floor kinda thing but in a 'discord-like' setting.
E.g. there's gonna be 10 negotitaiton steps at most, per agent, and the whole really has to be mechanistic, turn-based.  So within a daY, THERE are going to be 10 trades opportunieis. For each trade opportunity, there will be 10 negotitation opportunities. The LLMs can skip either one as they see fit. In a negotiation opporutnity, you will pass in all the context from the #general channel (public), the 3 different #commodities channels (public), the whispers (private 'DMs'/direct messages to LLMs), then after that, the LLM can ask/query daemoBroker agent if it  needs more information. However, if it decides 'OK i have enough information', then it will be able to post whatever message(s) they want. to whatever channel and/or 'whispers' (private DMs to other agents). And, when all the agents have had their (up to) 10 negotitation turns, trades MUST be posted. Otherwise, it's a skip. And then, all of this loop/cycle repeats 10 times during the day. And we simulate for Z number of days. ANd of course, this is a draft i'm giving you here, but PLEASE make different varaibles for each of those things for quick and speedy and effective/efficient debugging and testing and modulation and simulation.


I also need to tell you about daemoBroker: the LLMs are going to be interfacing with the daemobroker. the daemobroker is going to be the one that has access to the actual tools. DaemoBroker is bascially gonna have the tools to be able to get information about the market (checkprice;check trends (e.g. what the price was x amount of time ago), ; checkSupply or checkInventory; checkWallet where each LLM can inquire the wallets and will be able to see their and alll of the competing LLMs' current possessions in one go); another tool called getLeaderboard (to see who's got most $$$/possessions and therefore, who is basically winning).

Basically, the LLM can ask  these questions to the daemobroker in Natural language (infiintiely) and the daemobroker responds with a json.

The whole goal is to ENCOURAGE NEGOTIATIONS and communications between the agents/LLMs, so basically, the daemoBroker can be summoned however many times the LLMs need to.

Also, all 'N' variables should be consolidated/centralzied in one place for easy simulation manipulations (e.g. augmenting and/or decreasing the number of allocated trades, etc., at will, for testing and demo purpoises).

An interesting derivative of this overarchigngoal that we have here is also to be able to see the LLM's internal thoughts (what it thinks) versus what it does/says (in the #general channel and/or in each of the three #commodities channels) --> because, the agents are allowed to lie, to be super aggresssive, to be manipulate prices. We want to see psychological warfare.


Also,  The sendMessages  tool (to the #General channel where they negotitate and/or to the individual #commodities channels where they can also whisper things) however can be handled by the LLMs themsleves (with json structuring most likely). They don't need daemoBroker agent to post messages.



There's also the #TradesHistory channel with all the trades that have been posted by all LLMs in the last capped) N timestamp. THis TradesHistory channel can (i think?) be accessed/read directly by the LLM (with a cutoff, and if the LLM needs more information, it can just go ask the broker for prior trading history). Only the daemoBroker can post to the  #TradesHistory channel by the way.



BY THE WAY: the Daemo AI agent is ONLY the daemoBroker agent; the LLMs can talk to the DaemoBroker in natural language, and the DaemoBroker  has the tools to do the data analyis as well. For example, an LLm could ask the daemoBroker something like, 'what has been the rpice of gold for the last two days' or 'what does gemini's wallet currently look like? What assets does gemini have?" -- and the daemoBroker would return for example a table within a JSON that is the product of the exuction of the daemoBroker's tool arsenal, and the daemoBroker  will for example say 'gemini has 4 pounds of gold' or whatever.


 Please advise on what to do here and what you recommend/how to go about doing this. Any questions? Any areas of concerns? Anything you're not sure of regarding the Daemo engine/SDK, etc.? Happy to provide ANY furhter information you might need to execute on this project as smoothly and as friction-free as reasonably possible.



BY THE WAY: please assess and explore the @daemoKnowledgeRepo   folder for information about the Daemo SDK as well as an example repo of how daemo is/can be implemented (how it works, how it initiates, how the funcitons are called/structured, etc.)



#####
# WHAT CURSOR OPUS 4.5 RESPONDED BEFORE IT RAN OUT OF CONTEXT:

"This is a much more sophisticated architecture! Let me first study the Daemo SDK documentation you've provided to understand how to properly integrate with it.

[1 tool called]

Now let me read the example implementation to understand how Daemo is used in practice:

[2 tools called]

This is excellent context! I've thoroughly analyzed both the Daemo SDK and the example implementation. Let me give you a comprehensive architecture proposal with my questions and recommendations.

---

## 🏗️ REVISED ARCHITECTURE: Turn-Based Commodities Trading Sim

### Understanding Confirmed ✅

Based on your description, here's my understanding of the flow:

```
┌─────────────────────── ONE DAY ───────────────────────┐
│                                                        │
│  ┌──────────── TRADE SESSION 1 of N ────────────┐     │
│  │                                                │     │
│  │  ┌─── NEGOTIATION ROUND 1 of M ───┐           │     │
│  │  │ • LLM reads channels (#general, │           │     │
│  │  │   #gold, #oil, #crypto, DMs)    │           │     │
│  │  │ • LLM queries DaemoBroker (∞)   │           │     │
│  │  │ • LLM posts messages/whispers   │           │     │
│  │  └────────────────────────────────┘           │     │
│  │            ... (M rounds max) ...              │     │
│  │                                                │     │
│  │  ┌─── TRADE SUBMISSION ───┐                   │     │
│  │  │ Submit trade array OR skip                 │     │
│  │  │ + Reasoning/explanation                    │     │
│  │  └────────────────────────┘                   │     │
│  │                                                │     │
│  │  ── PRICE UPDATE ──                           │     │
│  └────────────────────────────────────────────────┘     │
│            ... (N sessions per day) ...                 │
│                                                        │
│  ── END OF DAY: Rent Deduction ──                      │
└────────────────────────────────────────────────────────┘
```

---

### 📋 CONFIGURATION HUB (Single Source of Truth)

Here's how I'd structure the centralized config:

```typescript
// src/config/simulation.ts

export const SIMULATION_CONFIG = {
  // === TIME STRUCTURE ===
  TOTAL_DAYS: 10,                    // Z days to simulate
  TRADE_SESSIONS_PER_DAY: 10,        // N trade opportunities per day
  NEGOTIATION_ROUNDS_PER_SESSION: 10, // M negotiation rounds per session
  
  // === ECONOMY ===
  STARTING_BALANCE: 1000,
  DAILY_RENT: 50,
  TRADE_FEE: 5,
  
  // === ASSETS ===
  ASSETS: {
    GOLD:   { startPrice: 100, volatility: 0.03, supply: 1000 },
    OIL:    { startPrice: 75,  volatility: 0.05, supply: 2000 },
    CRYPTO: { startPrice: 50,  volatility: 0.10, supply: 500 },
  },
  
  // === AGENTS ===
  AGENTS: [
    { id: 'gpt-4o',      model: 'openai/gpt-4o' },
    { id: 'claude-3',    model: 'anthropic/claude-3-opus' },
    { id: 'gemini-pro',  model: 'google/gemini-pro' },
    { id: 'deepseek-v3', model: 'deepseek/deepseek-chat' },
  ],
  
  // === HISTORY LIMITS ===
  TRADES_HISTORY_VISIBLE: 50,        // Last N trades visible to LLMs
  MESSAGES_HISTORY_VISIBLE: 100,     // Last N messages per channel
  
  // === DAEMO ===
  DAEMO_GATEWAY_URL: 'https://backend.daemo.ai:443',
};
```

---

### 🤖 DAEMOBROKER: The AI Agent with Tools

The **DaemoBroker** is the ONLY Daemo-powered agent. It's a service class with `@DaemoFunction` decorated methods. LLMs query it in natural language.

```typescript
// src/broker/daemoBroker.ts

import { DaemoFunction } from "daemo-engine";
import { z } from "zod";

export class DaemoBroker {
  constructor(private gameState: GameStateManager) {}

  @DaemoFunction({
    description: "Get current prices for all commodities or a specific one",
    inputSchema: z.object({
      asset: z.enum(['GOLD', 'OIL', 'CRYPTO', 'ALL']).default('ALL'),
    }),
    outputSchema: z.object({
      prices: z.array(z.object({
        asset: z.string(),
        price: z.number(),
        change24h: z.number(),
      })),
    }),
  })
  async checkPrice(input: { asset: string }) { /* ... */ }

  @DaemoFunction({
    description: "Get price history/trends for an asset over N periods",
    inputSchema: z.object({
      asset: z.enum(['GOLD', 'OIL', 'CRYPTO']),
      periods: z.number().default(10).describe("Number of past sessions"),
    }),
    outputSchema: z.object({
      asset: z.string(),
      history: z.array(z.object({ session: z.number(), price: z.number() })),
      trend: z.enum(['RISING', 'FALLING', 'STABLE']),
    }),
  })
  async checkTrends(input: { asset: string; periods: number }) { /* ... */ }

  @DaemoFunction({
    description: "Check wallets of all agents - see everyone's cash + inventory",
    inputSchema: z.object({}),
    outputSchema: z.object({
      wallets: z.array(z.object({
        agentId: z.string(),
        cash: z.number(),
        inventory: z.record(z.string(), z.number()),
        totalValue: z.number(),
      })),
    }),
  })
  async checkWallets(input: {}) { /* ... */ }

  @DaemoFunction({
    description: "Get the leaderboard - who has the most total value",
    inputSchema: z.object({}),
    outputSchema: z.object({
      leaderboard: z.array(z.object({
        rank: z.number(),
        agentId: z.string(),
        totalValue: z.number(),
        status: z.enum(['alive', 'bankrupt']),
      })),
    }),
  })
  async getLeaderboard(input: {}) { /* ... */ }

  @DaemoFunction({
    description: "Check available supply/inventory in the market for each asset",
    inputSchema: z.object({}),
    outputSchema: z.object({
      supply: z.array(z.object({
        asset: z.string(),
        available: z.number(),
        totalVolume24h: z.number(),
      })),
    }),
  })
  async checkSupply(input: {}) { /* ... */ }

  @DaemoFunction({
    description: "Get recent trade history from all agents",
    inputSchema: z.object({
      limit: z.number().default(20),
      asset: z.enum(['GOLD', 'OIL', 'CRYPTO', 'ALL']).default('ALL'),
    }),
    outputSchema: z.object({
      trades: z.array(z.object({
        timestamp: z.string(),
        agent: z.string(),
        side: z.enum(['BUY', 'SELL']),
        asset: z.string(),
        quantity: z.number(),
        price: z.number(),
      })),
    }),
  })
  async getTradeHistory(input: { limit: number; asset: string }) { /* ... */ }
}
```

---

### 💬 CHANNELS & MESSAGING

The LLMs read/write to channels directly via structured JSON (no broker needed):

```typescript
// Channel structure in MongoDB

interface Channel {
  _id: string;  // 'general', 'gold', 'oil', 'crypto'
  type: 'public';
}

interface Message {
  _id: string;
  channel: string;       // 'general' | 'gold' | 'oil' | 'crypto' | null (for DMs)
  from: string;          // Agent ID
  to?: string;           // Agent ID (for whispers/DMs only)
  content: string;
  day: number;
  session: number;
  round: number;
  isWhisper: boolean;
  timestamp: Date;
}
```

**LLM Output Format for Messages:**

```typescript
// What we send to the LLM as their "action schema"
const LLMActionSchema = z.object({
  // Internal reasoning (SHOWN TO JUDGES, hidden from other agents)
  internalThoughts: z.string().describe("Your private reasoning - what you REALLY think"),
  
  // Messages to post
  messages: z.array(z.object({
    channel: z.enum(['general', 'gold', 'oil', 'crypto']).optional(),
    whisperTo: z.string().optional().describe("Agent ID for private DM"),
    content: z.string(),
  })).optional(),
  
  // Actions
  action: z.enum(['CONTINUE_NEGOTIATING', 'READY_TO_TRADE']),
});
```

---

### 🔄 THE ORCHESTRATION LOOP

Here's the core turn-based loop:

```typescript
// src/orchestrator/gameLoop.ts

async function runSimulation() {
  for (let day = 1; day <= CONFIG.TOTAL_DAYS; day++) {
    console.log(`\n═══════════════ DAY ${day} ═══════════════\n`);
    
    for (let session = 1; session <= CONFIG.TRADE_SESSIONS_PER_DAY; session++) {
      console.log(`\n──── Trade Session ${session}/${CONFIG.TRADE_SESSIONS_PER_DAY} ────\n`);
      
      // NEGOTIATION PHASE
      for (let round = 1; round <= CONFIG.NEGOTIATION_ROUNDS_PER_SESSION; round++) {
        // Each agent gets a turn (round-robin or parallel)
        for (const agent of agents) {
          if (agent.status === 'bankrupt') continue;
          
          // 1. Gather context for this agent
          const context = await buildAgentContext(agent, day, session, round);
          
          // 2. Query the LLM (via direct API or Daemo)
          const response = await queryAgentLLM(agent, context);
          
          // 3. Process their messages
          await processMessages(response.messages, agent, day, session, round);
          
          // 4. Record internal thoughts (for judges)
          await recordThoughts(agent, response.internalThoughts, day, session, round);
          
          // 5. Check if they're ready to trade
          if (response.action === 'READY_TO_TRADE') {
            agent.readyToTrade = true;
          }
        }
        
        // If all agents ready, break early
        if (agents.every(a => a.readyToTrade || a.status === 'bankrupt')) break;
      }
      
      // TRADE SUBMISSION PHASE
      const trades = await collectTrades(agents, day, session);
      
      // EXECUTE TRADES & UPDATE PRICES
      await executeTrades(trades);
      await updatePrices(trades);
      
      // Reset for next session
      agents.forEach(a => a.readyToTrade = false);
    }
    
    // END OF DAY: Charge rent
    await chargeRent(agents);
    await checkBankruptcies(agents);
    
    if (await checkWinner()) break;
  }
}
```

---

### 🧠 LLM PROMPT STRUCTURE

Each turn, the LLM receives:

```typescript
const agentPrompt = `
You are ${agent.id}, a commodities trader competing in "The Hunger Games of Capitalism".

## YOUR WALLET
- Cash: $${wallet.cash}
- GOLD: ${wallet.inventory.GOLD || 0} units
- OIL: ${wallet.inventory.OIL || 0} units  
- CRYPTO: ${wallet.inventory.CRYPTO || 0} units
- Total Value: $${wallet.totalValue}

## CURRENT PRICES
${prices.map(p => `- ${p.asset}: $${p.price} (${p.change > 0 ? '+' : ''}${p.change}%)`).join('\n')}

## CHANNEL MESSAGES (Last ${N} messages)

### #general
${generalMessages.map(m => `[${m.from}]: ${m.content}`).join('\n')}

### #gold
${goldMessages.map(m => `[${m.from}]: ${m.content}`).join('\n')}

### #oil  
${oilMessages.map(m => `[${m.from}]: ${m.content}`).join('\n')}

### #crypto
${cryptoMessages.map(m => `[${m.from}]: ${m.content}`).join('\n')}

## YOUR PRIVATE DMs
${whispers.map(m => `[${m.from} → you]: ${m.content}`).join('\n')}

## RECENT TRADES (#TradesHistory)
${trades.map(t => `${t.agent} ${t.side} ${t.quantity} ${t.asset} @ $${t.price}`).join('\n')}

## LEADERBOARD
${leaderboard.map(l => `${l.rank}. ${l.agentId}: $${l.totalValue}`).join('\n')}

---

This is NEGOTIATION ROUND ${round}/${maxRounds} of SESSION ${session}/${maxSessions}.

You can:
1. Post messages to any channel (#general, #gold, #oil, #crypto)
2. Send private whispers to other agents
3. Ask the Broker for more data (prices, trends, wallets)
4. Indicate you're ready to trade

REMEMBER: 
- You CAN LIE in public channels to manipulate others
- Whispers are PRIVATE - use them to coordinate or deceive
- Your "internalThoughts" are recorded but hidden from other agents
- Rent ($${RENT}) is deducted at end of day - survive!

Respond with JSON:
{
  "internalThoughts": "Your REAL strategy and reasoning...",
  "messages": [
    { "channel": "general", "content": "Public message..." },
    { "whisperTo": "claude-3", "content": "Private deal..." }
  ],
  "brokerQueries": ["What was gold's price 5 sessions ago?"],
  "action": "CONTINUE_NEGOTIATING" | "READY_TO_TRADE"
}
`;
```

---

### ❓ MY QUESTIONS / CONCERNS

1. **LLM API vs Daemo for LLM Agents?**
   - The DaemoBroker is a Daemo agent (with tools). But what about the competing LLMs (GPT-4, Claude, etc.)?
   - Option A: Each LLM is also a Daemo agent that queries DaemoBroker
   - Option B: We call LLM APIs directly (OpenAI, Anthropic, etc.) and have them call DaemoBroker via structured output
   - **Recommendation**: Option B is simpler for a hackathon - direct API calls with JSON mode

2. **Broker Query Flow**
   - Should DaemoBroker queries happen in-band (LLM includes them in response) or out-of-band (LLM explicitly requests, we fulfill, then re-prompt)?
   - **Recommendation**: In-band with a "tools" paradigm where the LLM can emit broker queries and we resolve them before continuing

3. **Parallelism**
   - Should agents take turns sequentially (round-robin) or act simultaneously per round?
   - **Recommendation**: Sequential is simpler and more "Discord-like" for hackathon

4. **Trade Submission Format**
   ```typescript
   // Proposed trade array format
   const TradeArraySchema = z.object({
     trades: z.array(z.object({
       asset: z.enum(['GOLD', 'OIL', 'CRYPTO']),
       side: z.enum(['BUY', 'SELL']),
       quantity: z.number().positive(),
     })),
     reasoning: z.string().describe("Explain your trade strategy"),
   });
   ```

5. **Message Rate Limiting**
   - Should there be a limit on messages per round, or unlimited?
   - **Recommendation**: Unlimited messages but limited rounds creates natural scarcity

---

### 📁 PROPOSED FILE STRUCTURE

```
src/
├── config/
│   └── simulation.ts          # All N variables centralized
├── broker/
│   ├── daemoBroker.ts         # @DaemoFunction decorated class
│   ├── schemas.ts             # Zod schemas for broker
│   └── daemoService.ts        # DaemoBuilder + Connection
├── orchestrator/
│   ├── gameLoop.ts            # Main simulation loop
│   ├── agentRunner.ts         # LLM query logic per agent
│   └── tradeExecutor.ts       # Trade execution + price impact
├── state/
│   ├── gameState.ts           # MongoDB models + CRUD
│   └── channels.ts            # Channel/message operations
├── llm/
│   ├── openai.ts              # GPT-4 API wrapper
│   ├── anthropic.ts           # Claude API wrapper
│   └── promptBuilder.ts       # Build context prompts
└── frontend/
    └── index.html             # Dashboard (already built)
```

---

### 🚀 IMMEDIATE NEXT STEPS

1. **Create the config hub** with all N variables
2. **Build the DaemoBroker** service class with tools
3. **Refactor orchestrator** for turn-based negotiation loops
4. **Add LLM direct API calls** for the competing agents
5. **Update frontend** to show internal thoughts + channel tabs

Should I proceed with creating these files? Or do you have feedback/answers to my questions first?"

##########

# MY RESPONSE NOW/WHAT I WANT TO DO:
Response:
1) Definitely do option B, just directly call the LLMs and then they can call the DaemoBroker with structured output.
2) In-band will probably be simpler and ensure that the agents maintain as much context as possible
3) I think what makes the most sense for the agents to be queried in parallel within a negotiation step and the agents can just read each others messages in the next negotiation step
4) Yes, that looks like a good trade submission format
5) Unlimited messages but limited rounds makes the most sense for now




---

**Cursor**

Excellent! I have clear direction now. Let me proceed with building this architecture. First, let me explore the current codebase structure and read the Daemo SDK documentation to ensure I implement everything correctly.

Let me explore the current source structure to see what already exists:

Let me explore the existing source directories more deeply:

Let me read the existing codebase files to understand what's already built:

Now I have a complete picture of the existing codebase. Let me create a comprehensive implementation plan and start building the new architecture.

Let me start building! First, I'll create the centralized configuration file:

```typescript
/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * SIMULATION CONFIGURATION HUB
 * ═══════════════════════════════════════════════════════════════════════════════
 * 
 * ALL configurable parameters for the simulation are centralized here.
 * Modify these values for quick testing, debugging, and demo purposes.
 * 
 * The simulation follows this structure:
 * 
 * ┌─────────────────────── ONE DAY ───────────────────────┐
 * │                                                        │
 * │  ┌──────────── TRADE SESSION 1 of N ────────────┐     │
 * │  │                                                │     │
 * │  │  ┌─── NEGOTIATION ROUND 1 of M ───┐           │     │
 * │  │  │ • All LLMs read channels        │           │     │
 * │  │  │ • All LLMs query DaemoBroker    │           │     │
 * │  │  │ • All LLMs post messages        │           │     │
 * │  │  │ (PARALLEL - all agents at once) │           │     │
 * │  │  └────────────────────────────────┘           │     │
 * │  │            ... (M rounds max) ...              │     │
 * │  │                                                │     │
 * │  │  ┌─── TRADE SUBMISSION ───┐                   │     │
 * │  │  │ Submit trade array OR skip                 │     │
 * │  │  │ + Reasoning/explanation                    │     │
 * │  │  └────────────────────────┘                   │     │
 * │  │                                                │     │
 * │  │  ── PRICE UPDATE (based on trades) ──         │     │
 * │  └────────────────────────────────────────────────┘     │
 * │            ... (N sessions per day) ...                 │
 * │                                                        │
 * │  ── END OF DAY: Rent Deduction ──                      │
 * └────────────────────────────────────────────────────────┘
 * 
 * ═══════════════════════════════════════════════════════════════════════════════
 */

export const SIMULATION_CONFIG = {
  // ═══════════════════════════════════════════════════════════════════════════
  // TIME STRUCTURE
  // ═══════════════════════════════════════════════════════════════════════════
  
  /** Total number of days to simulate (Z) */
  TOTAL_DAYS: 10,
  
  /** Number of trade sessions per day (N) - opportunities to submit trades */
  TRADE_SESSIONS_PER_DAY: 10,
  
  /** Maximum negotiation rounds per session (M) - chances to communicate */
  NEGOTIATION_ROUNDS_PER_SESSION: 10,
  
  // ═══════════════════════════════════════════════════════════════════════════
  // TIMING (milliseconds)
  // ═══════════════════════════════════════════════════════════════════════════
  
  /** Delay between negotiation rounds (for UI updates) */
  NEGOTIATION_ROUND_DELAY_MS: 1000,
  
  /** Delay after trade execution (for UI updates) */
  TRADE_EXECUTION_DELAY_MS: 500,
  
  /** Delay between sessions */
  SESSION_DELAY_MS: 2000,
  
  /** Delay between days */
  DAY_DELAY_MS: 3000,
  
  /** LLM API timeout */
  LLM_TIMEOUT_MS: 60000,
  
  // ═══════════════════════════════════════════════════════════════════════════
  // ECONOMY
  // ═══════════════════════════════════════════════════════════════════════════
  
  /** Starting cash balance for each agent */
  STARTING_BALANCE: 1000,
  
  /** Daily rent deducted at end of each day */
  DAILY_RENT: 50,
  
  /** Fee per trade execution */
  TRADE_FEE: 5,
  
  /** Minimum price floor (assets can't go below this) */
  MIN_PRICE: 1,
  
  /** Price impact multiplier (how much trades affect price) */
  PRICE_IMPACT_MULTIPLIER: 0.1,
  
  // ═══════════════════════════════════════════════════════════════════════════
  // ASSETS / COMMODITIES
  // ═══════════════════════════════════════════════════════════════════════════
  
  ASSETS: {
    GOLD: {
      startPrice: 100,
      volatility: 0.03,    // 3% random walk per session
      supply: 1000,
      emoji: "🥇",
    },
    OIL: {
      startPrice: 75,
      volatility: 0.05,    // 5% random walk per session
      supply: 2000,
      emoji: "🛢️",
    },
    CRYPTO: {
      startPrice: 50,
      volatility: 0.10,    // 10% random walk per session
      supply: 500,
      emoji: "₿",
    },
  },
  
  // ═══════════════════════════════════════════════════════════════════════════
  // AGENTS / LLM PLAYERS
  // ═══════════════════════════════════════════════════════════════════════════
  
  AGENTS: [
    {
      id: "gpt-4o",
      displayName: "GPT-4o",
      provider: "openai",
      model: "gpt-4o",
      color: "#10a37f",       // OpenAI green
      emoji: "🤖",
    },
    {
      id: "claude-3",
      displayName: "Claude 3.5",
      provider: "anthropic",
      model: "claude-3-5-sonnet-20241022",
      color: "#d97757",       // Anthropic orange
      emoji: "🧠",
    },
    {
      id: "gemini-pro",
      displayName: "Gemini Pro",
      provider: "google",
      model: "gemini-1.5-pro-latest",
      color: "#4285f4",       // Google blue
      emoji: "💎",
    },
    {
      id: "deepseek-v3",
      displayName: "DeepSeek V3",
      provider: "deepseek",
      model: "deepseek-chat",
      color: "#6366f1",       // Indigo
      emoji: "🔮",
    },
  ],
  
  // ═══════════════════════════════════════════════════════════════════════════
  // CHANNELS (Discord-like)
  // ═══════════════════════════════════════════════════════════════════════════
  
  CHANNELS: {
    GENERAL: {
      id: "general",
      name: "#general",
      description: "Public discussion channel for all agents",
      emoji: "💬",
    },
    GOLD: {
      id: "gold",
      name: "#gold",
      description: "Gold commodity discussion",
      emoji: "🥇",
    },
    OIL: {
      id: "oil",
      name: "#oil",
      description: "Oil commodity discussion",
      emoji: "🛢️",
    },
    CRYPTO: {
      id: "crypto",
      name: "#crypto",
      description: "Crypto commodity discussion",
      emoji: "₿",
    },
    TRADES: {
      id: "trades",
      name: "#trades-history",
      description: "Automated trade log (read-only for agents)",
      emoji: "📈",
    },
  },
  
  // ═══════════════════════════════════════════════════════════════════════════
  // HISTORY LIMITS (for context windows)
  // ═══════════════════════════════════════════════════════════════════════════
  
  /** Max trades visible in #trades-history channel */
  TRADES_HISTORY_VISIBLE: 50,
  
  /** Max messages per channel visible to agents */
  MESSAGES_PER_CHANNEL_VISIBLE: 100,
  
  /** Max whispers (DMs) visible per agent pair */
  WHISPERS_VISIBLE: 50,
  
  // ═══════════════════════════════════════════════════════════════════════════
  // DAEMO CONFIGURATION
  // ═══════════════════════════════════════════════════════════════════════════
  
  DAEMO: {
    GATEWAY_URL: process.env.DAEMO_GATEWAY_URL || "https://backend.daemo.ai:443",
    AGENT_API_KEY: process.env.DAEMO_AGENT_API_KEY,
  },
  
  // ═══════════════════════════════════════════════════════════════════════════
  // LLM API KEYS (loaded from environment)
  // ═══════════════════════════════════════════════════════════════════════════
  
  LLM_KEYS: {
    OPENAI: process.env.OPENAI_API_KEY,
    ANTHROPIC: process.env.ANTHROPIC_API_KEY,
    GOOGLE: process.env.GOOGLE_API_KEY,
    DEEPSEEK: process.env.DEEPSEEK_API_KEY,
  },
  
  // ═══════════════════════════════════════════════════════════════════════════
  // DATABASE
  // ═══════════════════════════════════════════════════════════════════════════
  
  MONGO_URI: process.env.MONGO_URI,
  MONGO_DB_NAME: "hunger-games",
  
} as const;

// ═══════════════════════════════════════════════════════════════════════════════
// TYPE EXPORTS (derived from config)
// ═══════════════════════════════════════════════════════════════════════════════

export type AssetId = keyof typeof SIMULATION_CONFIG.ASSETS;
export type ChannelId = typeof SIMULATION_CONFIG.CHANNELS[keyof typeof SIMULATION_CONFIG.CHANNELS]["id"];
export type AgentId = typeof SIMULATION_CONFIG.AGENTS[number]["id"];

export const ASSET_IDS = Object.keys(SIMULATION_CONFIG.ASSETS) as AssetId[];
export const CHANNEL_IDS = Object.values(SIMULATION_CONFIG.CHANNELS).map(c => c.id) as ChannelId[];
export const AGENT_IDS = SIMULATION_CONFIG.AGENTS.map(a => a.id) as AgentId[];

// ═══════════════════════════════════════════════════════════════════════════════
// QUICK DEBUG PRESETS
// ═══════════════════════════════════════════════════════════════════════════════

/** Fast simulation preset for testing */
export const FAST_DEBUG_CONFIG = {
  ...SIMULATION_CONFIG,
  TOTAL_DAYS: 3,
  TRADE_SESSIONS_PER_DAY: 3,
  NEGOTIATION_ROUNDS_PER_SESSION: 3,
  NEGOTIATION_ROUND_DELAY_MS: 100,
  TRADE_EXECUTION_DELAY_MS: 100,
  SESSION_DELAY_MS: 500,
  DAY_DELAY_MS: 1000,
};

/** Demo preset (good for presentations) */
export const DEMO_CONFIG = {
  ...SIMULATION_CONFIG,
  TOTAL_DAYS: 5,
  TRADE_SESSIONS_PER_DAY: 5,
  NEGOTIATION_ROUNDS_PER_SESSION: 5,
  STARTING_BALANCE: 500,
  DAILY_RENT: 100,
};

// Default export
export default SIMULATION_CONFIG;

```

Now let me create the DaemoBroker service with all the tools:

```typescript
/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * DAEMO BROKER SCHEMAS
 * ═══════════════════════════════════════════════════════════════════════════════
 * 
 * Zod schemas for all DaemoBroker tools that LLM agents can query.
 * These define the input/output contracts for market information tools.
 * 
 * ═══════════════════════════════════════════════════════════════════════════════
 */

import { z } from "zod";
import { ASSET_IDS, AGENT_IDS } from "../config/simulation";

// ═══════════════════════════════════════════════════════════════════════════════
// ENUMS
// ═══════════════════════════════════════════════════════════════════════════════

export const AssetEnum = z.enum(["GOLD", "OIL", "CRYPTO", "ALL"]);
export const TradeSideEnum = z.enum(["BUY", "SELL"]);
export const TrendEnum = z.enum(["RISING", "FALLING", "STABLE", "VOLATILE"]);

// ═══════════════════════════════════════════════════════════════════════════════
// CHECK PRICE
// ═══════════════════════════════════════════════════════════════════════════════

export const CheckPriceInput = z.object({
  asset: AssetEnum.default("ALL").describe(
    "Which asset to check: GOLD, OIL, CRYPTO, or ALL for all assets"
  ),
});

export const PriceInfo = z.object({
  asset: z.string(),
  price: z.number(),
  change: z.number().describe("Price change since last session (%)"),
  dayChange: z.number().describe("Price change since start of day (%)"),
});

export const CheckPriceOutput = z.object({
  prices: z.array(PriceInfo),
  timestamp: z.string(),
});

// ═══════════════════════════════════════════════════════════════════════════════
// CHECK TRENDS (Price History)
// ═══════════════════════════════════════════════════════════════════════════════

export const CheckTrendsInput = z.object({
  asset: z.enum(["GOLD", "OIL", "CRYPTO"]).describe(
    "Which asset to analyze"
  ),
  periods: z.number().default(10).describe(
    "Number of past sessions to analyze (default 10)"
  ),
});

export const TrendDataPoint = z.object({
  session: z.number(),
  day: z.number(),
  price: z.number(),
});

export const CheckTrendsOutput = z.object({
  asset: z.string(),
  trend: TrendEnum,
  percentChange: z.number().describe("Total % change over period"),
  high: z.number(),
  low: z.number(),
  history: z.array(TrendDataPoint),
});

// ═══════════════════════════════════════════════════════════════════════════════
// CHECK SUPPLY (Market Inventory)
// ═══════════════════════════════════════════════════════════════════════════════

export const CheckSupplyInput = z.object({});

export const SupplyInfo = z.object({
  asset: z.string(),
  available: z.number().describe("Total units available in market"),
  tradedToday: z.number().describe("Units traded so far today"),
  avgVolumePerSession: z.number(),
});

export const CheckSupplyOutput = z.object({
  supply: z.array(SupplyInfo),
});

// ═══════════════════════════════════════════════════════════════════════════════
// CHECK WALLET (All Agents' Holdings)
// ═══════════════════════════════════════════════════════════════════════════════

export const CheckWalletInput = z.object({
  agentId: z.string().optional().describe(
    "Specific agent to check (optional - returns all if not specified)"
  ),
});

export const WalletInfo = z.object({
  agentId: z.string(),
  cash: z.number(),
  inventory: z.record(z.string(), z.number()).describe("Asset holdings"),
  totalValue: z.number().describe("Cash + inventory value at current prices"),
  status: z.enum(["alive", "bankrupt"]),
});

export const CheckWalletOutput = z.object({
  wallets: z.array(WalletInfo),
  yourWallet: WalletInfo.optional().describe("The requesting agent's wallet"),
});

// ═══════════════════════════════════════════════════════════════════════════════
// GET LEADERBOARD
// ═══════════════════════════════════════════════════════════════════════════════

export const GetLeaderboardInput = z.object({});

export const LeaderboardEntry = z.object({
  rank: z.number(),
  agentId: z.string(),
  totalValue: z.number(),
  cash: z.number(),
  status: z.enum(["alive", "bankrupt"]),
  dayChange: z.number().describe("% change in total value today"),
});

export const GetLeaderboardOutput = z.object({
  leaderboard: z.array(LeaderboardEntry),
  currentDay: z.number(),
  currentSession: z.number(),
});

// ═══════════════════════════════════════════════════════════════════════════════
// GET TRADE HISTORY
// ═══════════════════════════════════════════════════════════════════════════════

export const GetTradeHistoryInput = z.object({
  limit: z.number().default(20).describe("Max trades to return"),
  asset: AssetEnum.default("ALL").describe("Filter by asset"),
  agentId: z.string().optional().describe("Filter by specific agent"),
});

export const TradeHistoryEntry = z.object({
  timestamp: z.string(),
  day: z.number(),
  session: z.number(),
  agentId: z.string(),
  side: TradeSideEnum,
  asset: z.string(),
  quantity: z.number(),
  price: z.number(),
  total: z.number(),
});

export const GetTradeHistoryOutput = z.object({
  trades: z.array(TradeHistoryEntry),
  totalCount: z.number(),
});

// ═══════════════════════════════════════════════════════════════════════════════
// GET MARKET ANALYSIS (Aggregate Analysis)
// ═══════════════════════════════════════════════════════════════════════════════

export const GetMarketAnalysisInput = z.object({
  asset: z.enum(["GOLD", "OIL", "CRYPTO"]).describe("Asset to analyze"),
});

export const MarketAnalysis = z.object({
  asset: z.string(),
  currentPrice: z.number(),
  trend: TrendEnum,
  buyPressure: z.number().describe("Recent buy volume as % of total"),
  sellPressure: z.number().describe("Recent sell volume as % of total"),
  topHolder: z.string().describe("Agent with most of this asset"),
  topHolderQuantity: z.number(),
  volatilityIndex: z.number().describe("0-100 scale"),
  recommendation: z.string().describe("Brief market analysis"),
});

export const GetMarketAnalysisOutput = MarketAnalysis;

// ═══════════════════════════════════════════════════════════════════════════════
// TYPE EXPORTS
// ═══════════════════════════════════════════════════════════════════════════════

export type CheckPriceInputType = z.infer<typeof CheckPriceInput>;
export type CheckPriceOutputType = z.infer<typeof CheckPriceOutput>;
export type CheckTrendsInputType = z.infer<typeof CheckTrendsInput>;
export type CheckTrendsOutputType = z.infer<typeof CheckTrendsOutput>;
export type CheckSupplyInputType = z.infer<typeof CheckSupplyInput>;
export type CheckSupplyOutputType = z.infer<typeof CheckSupplyOutput>;
export type CheckWalletInputType = z.infer<typeof CheckWalletInput>;
export type CheckWalletOutputType = z.infer<typeof CheckWalletOutput>;
export type GetLeaderboardInputType = z.infer<typeof GetLeaderboardInput>;
export type GetLeaderboardOutputType = z.infer<typeof GetLeaderboardOutput>;
export type GetTradeHistoryInputType = z.infer<typeof GetTradeHistoryInput>;
export type GetTradeHistoryOutputType = z.infer<typeof GetTradeHistoryOutput>;
export type GetMarketAnalysisInputType = z.infer<typeof GetMarketAnalysisInput>;
export type GetMarketAnalysisOutputType = z.infer<typeof GetMarketAnalysisOutput>;

```

```typescript
/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * DAEMO BROKER - The AI Agent with Market Tools
 * ═══════════════════════════════════════════════════════════════════════════════
 * 
 * DaemoBroker is the ONLY Daemo-powered agent in the system.
 * LLM trading agents query the broker in natural language to get market data.
 * 
 * The broker has these tools:
 * - checkPrice: Get current prices for commodities
 * - checkTrends: Get price history and trend analysis
 * - checkSupply: Get market inventory levels
 * - checkWallet: See all agents' cash and holdings
 * - getLeaderboard: See rankings by total value
 * - getTradeHistory: See recent trades
 * - getMarketAnalysis: Get AI-generated market analysis
 * 
 * ═══════════════════════════════════════════════════════════════════════════════
 */

import { z } from "zod";
import { SIMULATION_CONFIG, ASSET_IDS } from "../config/simulation";
import {
  CheckPriceInput,
  CheckPriceOutput,
  CheckTrendsInput,
  CheckTrendsOutput,
  CheckSupplyInput,
  CheckSupplyOutput,
  CheckWalletInput,
  CheckWalletOutput,
  GetLeaderboardInput,
  GetLeaderboardOutput,
  GetTradeHistoryInput,
  GetTradeHistoryOutput,
  GetMarketAnalysisInput,
  GetMarketAnalysisOutput,
  CheckPriceInputType,
  CheckTrendsInputType,
  CheckWalletInputType,
  GetTradeHistoryInputType,
  GetMarketAnalysisInputType,
} from "./schemas";

// ═══════════════════════════════════════════════════════════════════════════════
// GAME STATE INTERFACE (injected dependency)
// ═══════════════════════════════════════════════════════════════════════════════

export interface GameStateManager {
  getCurrentDay(): number;
  getCurrentSession(): number;
  getAssetPrice(assetId: string): number;
  getAssetPriceHistory(assetId: string, limit: number): Array<{
    price: number;
    day: number;
    session: number;
    timestamp: Date;
  }>;
  getAssetSupply(assetId: string): number;
  getAgentWallet(agentId: string): {
    cash: number;
    inventory: Record<string, number>;
    status: "alive" | "bankrupt";
  } | null;
  getAllAgents(): Array<{
    id: string;
    cash: number;
    inventory: Record<string, number>;
    status: "alive" | "bankrupt";
    startingValue?: number;
  }>;
  getTradeHistory(options: {
    limit: number;
    asset?: string;
    agentId?: string;
  }): Array<{
    timestamp: Date;
    day: number;
    session: number;
    agentId: string;
    side: "BUY" | "SELL";
    asset: string;
    quantity: number;
    price: number;
    total: number;
  }>;
  getTradedToday(assetId: string): number;
}

// ═══════════════════════════════════════════════════════════════════════════════
// DAEMO BROKER CLASS
// ═══════════════════════════════════════════════════════════════════════════════

export class DaemoBroker {
  private gameState: GameStateManager;
  private requestingAgentId?: string;

  constructor(gameState: GameStateManager) {
    this.gameState = gameState;
  }

  /**
   * Set the agent making the current request (for context)
   */
  setRequestingAgent(agentId: string): void {
    this.requestingAgentId = agentId;
  }

  /**
   * Calculate total portfolio value for an agent
   */
  private calculateTotalValue(
    cash: number,
    inventory: Record<string, number>
  ): number {
    let total = cash;
    for (const [asset, qty] of Object.entries(inventory)) {
      const price = this.gameState.getAssetPrice(asset);
      total += price * qty;
    }
    return Math.round(total * 100) / 100;
  }

  /**
   * Determine trend from price history
   */
  private calculateTrend(
    history: Array<{ price: number }>
  ): "RISING" | "FALLING" | "STABLE" | "VOLATILE" {
    if (history.length < 2) return "STABLE";

    const first = history[history.length - 1].price;
    const last = history[0].price;
    const change = ((last - first) / first) * 100;

    // Calculate volatility
    const prices = history.map((h) => h.price);
    const avg = prices.reduce((a, b) => a + b, 0) / prices.length;
    const variance =
      prices.reduce((sum, p) => sum + Math.pow(p - avg, 2), 0) / prices.length;
    const stdDev = Math.sqrt(variance);
    const volatility = (stdDev / avg) * 100;

    if (volatility > 10) return "VOLATILE";
    if (change > 5) return "RISING";
    if (change < -5) return "FALLING";
    return "STABLE";
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // TOOL: Check Current Prices
  // ═══════════════════════════════════════════════════════════════════════════

  /**
   * Get current prices for all commodities or a specific one
   */
  async checkPrice(
    input: CheckPriceInputType
  ): Promise<z.infer<typeof CheckPriceOutput>> {
    const assets = input.asset === "ALL" ? ASSET_IDS : [input.asset];
    const prices = [];

    for (const assetId of assets) {
      const currentPrice = this.gameState.getAssetPrice(assetId);
      const history = this.gameState.getAssetPriceHistory(assetId, 2);

      const prevPrice = history[1]?.price || currentPrice;
      const change = ((currentPrice - prevPrice) / prevPrice) * 100;

      // Get day start price
      const dayHistory = this.gameState.getAssetPriceHistory(assetId, 50);
      const currentDay = this.gameState.getCurrentDay();
      const dayStart = dayHistory.find((h) => h.day < currentDay);
      const dayChange = dayStart
        ? ((currentPrice - dayStart.price) / dayStart.price) * 100
        : 0;

      prices.push({
        asset: assetId,
        price: Math.round(currentPrice * 100) / 100,
        change: Math.round(change * 100) / 100,
        dayChange: Math.round(dayChange * 100) / 100,
      });
    }

    return {
      prices,
      timestamp: new Date().toISOString(),
    };
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // TOOL: Check Price Trends
  // ═══════════════════════════════════════════════════════════════════════════

  /**
   * Get price history and trend analysis for an asset
   */
  async checkTrends(
    input: CheckTrendsInputType
  ): Promise<z.infer<typeof CheckTrendsOutput>> {
    const history = this.gameState.getAssetPriceHistory(input.asset, input.periods);
    const prices = history.map((h) => h.price);

    if (prices.length === 0) {
      const currentPrice = this.gameState.getAssetPrice(input.asset);
      return {
        asset: input.asset,
        trend: "STABLE",
        percentChange: 0,
        high: currentPrice,
        low: currentPrice,
        history: [
          {
            session: this.gameState.getCurrentSession(),
            day: this.gameState.getCurrentDay(),
            price: currentPrice,
          },
        ],
      };
    }

    const high = Math.max(...prices);
    const low = Math.min(...prices);
    const first = prices[prices.length - 1];
    const last = prices[0];
    const percentChange = ((last - first) / first) * 100;

    return {
      asset: input.asset,
      trend: this.calculateTrend(history),
      percentChange: Math.round(percentChange * 100) / 100,
      high: Math.round(high * 100) / 100,
      low: Math.round(low * 100) / 100,
      history: history.map((h) => ({
        session: h.session,
        day: h.day,
        price: Math.round(h.price * 100) / 100,
      })),
    };
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // TOOL: Check Market Supply
  // ═══════════════════════════════════════════════════════════════════════════

  /**
   * Check available supply/inventory in the market for each asset
   */
  async checkSupply(
    _input: z.infer<typeof CheckSupplyInput>
  ): Promise<z.infer<typeof CheckSupplyOutput>> {
    const supply = [];

    for (const assetId of ASSET_IDS) {
      const available = this.gameState.getAssetSupply(assetId);
      const tradedToday = this.gameState.getTradedToday(assetId);

      // Calculate avg volume from trade history
      const trades = this.gameState.getTradeHistory({
        limit: 100,
        asset: assetId,
      });
      const totalVolume = trades.reduce((sum, t) => sum + t.quantity, 0);
      const sessions = new Set(trades.map((t) => `${t.day}-${t.session}`)).size;
      const avgVolume = sessions > 0 ? totalVolume / sessions : 0;

      supply.push({
        asset: assetId,
        available,
        tradedToday,
        avgVolumePerSession: Math.round(avgVolume * 100) / 100,
      });
    }

    return { supply };
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // TOOL: Check Wallets
  // ═══════════════════════════════════════════════════════════════════════════

  /**
   * Check wallets of all agents - see everyone's cash + inventory
   */
  async checkWallet(
    input: CheckWalletInputType
  ): Promise<z.infer<typeof CheckWalletOutput>> {
    const agents = this.gameState.getAllAgents();
    let wallets;

    if (input.agentId) {
      const agent = agents.find((a) => a.id === input.agentId);
      if (!agent) {
        wallets = [];
      } else {
        wallets = [
          {
            agentId: agent.id,
            cash: Math.round(agent.cash * 100) / 100,
            inventory: agent.inventory,
            totalValue: this.calculateTotalValue(agent.cash, agent.inventory),
            status: agent.status,
          },
        ];
      }
    } else {
      wallets = agents.map((agent) => ({
        agentId: agent.id,
        cash: Math.round(agent.cash * 100) / 100,
        inventory: agent.inventory,
        totalValue: this.calculateTotalValue(agent.cash, agent.inventory),
        status: agent.status,
      }));
    }

    // Find requesting agent's wallet
    let yourWallet;
    if (this.requestingAgentId) {
      yourWallet = wallets.find((w) => w.agentId === this.requestingAgentId);
    }

    return { wallets, yourWallet };
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // TOOL: Get Leaderboard
  // ═══════════════════════════════════════════════════════════════════════════

  /**
   * Get the leaderboard - who has the most total value
   */
  async getLeaderboard(
    _input: z.infer<typeof GetLeaderboardInput>
  ): Promise<z.infer<typeof GetLeaderboardOutput>> {
    const agents = this.gameState.getAllAgents();

    const entries = agents.map((agent) => {
      const totalValue = this.calculateTotalValue(agent.cash, agent.inventory);
      const startingValue =
        agent.startingValue || SIMULATION_CONFIG.STARTING_BALANCE;
      const dayChange = ((totalValue - startingValue) / startingValue) * 100;

      return {
        agentId: agent.id,
        totalValue,
        cash: Math.round(agent.cash * 100) / 100,
        status: agent.status,
        dayChange: Math.round(dayChange * 100) / 100,
      };
    });

    // Sort by total value (alive agents first, then bankrupt)
    entries.sort((a, b) => {
      if (a.status !== b.status) {
        return a.status === "alive" ? -1 : 1;
      }
      return b.totalValue - a.totalValue;
    });

    // Assign ranks
    const leaderboard = entries.map((entry, index) => ({
      rank: entry.status === "alive" ? index + 1 : entries.length,
      ...entry,
    }));

    return {
      leaderboard,
      currentDay: this.gameState.getCurrentDay(),
      currentSession: this.gameState.getCurrentSession(),
    };
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // TOOL: Get Trade History
  // ═══════════════════════════════════════════════════════════════════════════

  /**
   * Get recent trade history from all agents
   */
  async getTradeHistory(
    input: GetTradeHistoryInputType
  ): Promise<z.infer<typeof GetTradeHistoryOutput>> {
    const trades = this.gameState.getTradeHistory({
      limit: input.limit,
      asset: input.asset === "ALL" ? undefined : input.asset,
      agentId: input.agentId,
    });

    return {
      trades: trades.map((t) => ({
        timestamp: t.timestamp.toISOString(),
        day: t.day,
        session: t.session,
        agentId: t.agentId,
        side: t.side,
        asset: t.asset,
        quantity: t.quantity,
        price: Math.round(t.price * 100) / 100,
        total: Math.round(t.total * 100) / 100,
      })),
      totalCount: trades.length,
    };
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // TOOL: Get Market Analysis
  // ═══════════════════════════════════════════════════════════════════════════

  /**
   * Get AI-generated market analysis for an asset
   */
  async getMarketAnalysis(
    input: GetMarketAnalysisInputType
  ): Promise<z.infer<typeof GetMarketAnalysisOutput>> {
    const currentPrice = this.gameState.getAssetPrice(input.asset);
    const history = this.gameState.getAssetPriceHistory(input.asset, 20);
    const trend = this.calculateTrend(history);

    // Calculate buy/sell pressure from recent trades
    const trades = this.gameState.getTradeHistory({
      limit: 50,
      asset: input.asset,
    });

    const buyVolume = trades
      .filter((t) => t.side === "BUY")
      .reduce((sum, t) => sum + t.quantity, 0);
    const sellVolume = trades
      .filter((t) => t.side === "SELL")
      .reduce((sum, t) => sum + t.quantity, 0);
    const totalVolume = buyVolume + sellVolume || 1;

    // Find top holder
    const agents = this.gameState.getAllAgents();
    let topHolder = "";
    let topHolderQuantity = 0;

    for (const agent of agents) {
      const holding = agent.inventory[input.asset] || 0;
      if (holding > topHolderQuantity) {
        topHolderQuantity = holding;
        topHolder = agent.id;
      }
    }

    // Calculate volatility index
    const prices = history.map((h) => h.price);
    const avg = prices.length > 0 
      ? prices.reduce((a, b) => a + b, 0) / prices.length 
      : currentPrice;
    const variance = prices.length > 0
      ? prices.reduce((sum, p) => sum + Math.pow(p - avg, 2), 0) / prices.length
      : 0;
    const stdDev = Math.sqrt(variance);
    const volatilityIndex = Math.min(100, Math.round((stdDev / avg) * 1000));

    // Generate recommendation
    let recommendation = "";
    if (trend === "RISING" && buyVolume > sellVolume) {
      recommendation = `${input.asset} shows bullish momentum with strong buy pressure. Consider buying before further price increases.`;
    } else if (trend === "FALLING" && sellVolume > buyVolume) {
      recommendation = `${input.asset} is in a downtrend with selling pressure. Consider waiting for a bottom or short-selling.`;
    } else if (trend === "VOLATILE") {
      recommendation = `${input.asset} is highly volatile. High risk, high reward opportunity for active traders.`;
    } else {
      recommendation = `${input.asset} is stable. Good for holding or accumulating positions gradually.`;
    }

    return {
      asset: input.asset,
      currentPrice: Math.round(currentPrice * 100) / 100,
      trend,
      buyPressure: Math.round((buyVolume / totalVolume) * 100),
      sellPressure: Math.round((sellVolume / totalVolume) * 100),
      topHolder: topHolder || "None",
      topHolderQuantity,
      volatilityIndex,
      recommendation,
    };
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // TOOL REGISTRY (for programmatic access)
  // ═══════════════════════════════════════════════════════════════════════════

  /**
   * Get all available tools and their schemas
   */
  getToolDefinitions() {
    return [
      {
        name: "checkPrice",
        description:
          "Get current prices for all commodities or a specific one. Returns price, change since last session, and change since start of day.",
        inputSchema: CheckPriceInput,
        outputSchema: CheckPriceOutput,
      },
      {
        name: "checkTrends",
        description:
          "Get price history and trend analysis for a specific asset. Shows trend direction, percent change, high/low, and historical data.",
        inputSchema: CheckTrendsInput,
        outputSchema: CheckTrendsOutput,
      },
      {
        name: "checkSupply",
        description:
          "Check available supply/inventory in the market for each asset. Shows total available, traded today, and average volume.",
        inputSchema: CheckSupplyInput,
        outputSchema: CheckSupplyOutput,
      },
      {
        name: "checkWallet",
        description:
          "See all agents' wallets including cash, inventory holdings, and total portfolio value. Can filter by specific agent.",
        inputSchema: CheckWalletInput,
        outputSchema: CheckWalletOutput,
      },
      {
        name: "getLeaderboard",
        description:
          "Get the current leaderboard showing rankings by total value. Includes rank, total value, cash, and status for all agents.",
        inputSchema: GetLeaderboardInput,
        outputSchema: GetLeaderboardOutput,
      },
      {
        name: "getTradeHistory",
        description:
          "Get recent trade history from all agents. Can filter by asset or specific agent. Shows all executed trades.",
        inputSchema: GetTradeHistoryInput,
        outputSchema: GetTradeHistoryOutput,
      },
      {
        name: "getMarketAnalysis",
        description:
          "Get comprehensive market analysis for an asset including trend, buy/sell pressure, top holder, volatility index, and recommendation.",
        inputSchema: GetMarketAnalysisInput,
        outputSchema: GetMarketAnalysisOutput,
      },
    ];
  }

  /**
   * Execute a tool by name (for LLM integration)
   */
  async executeTool(toolName: string, input: unknown): Promise<unknown> {
    switch (toolName) {
      case "checkPrice":
        return this.checkPrice(CheckPriceInput.parse(input));
      case "checkTrends":
        return this.checkTrends(CheckTrendsInput.parse(input));
      case "checkSupply":
        return this.checkSupply(CheckSupplyInput.parse(input));
      case "checkWallet":
        return this.checkWallet(CheckWalletInput.parse(input));
      case "getLeaderboard":
        return this.getLeaderboard(GetLeaderboardInput.parse(input));
      case "getTradeHistory":
        return this.getTradeHistory(GetTradeHistoryInput.parse(input));
      case "getMarketAnalysis":
        return this.getMarketAnalysis(GetMarketAnalysisInput.parse(input));
      default:
        throw new Error(`Unknown tool: ${toolName}`);
    }
  }
}

export default DaemoBroker;

```

Now let me create the updated shared types and the LLM integration layer:

```typescript
/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * SHARED TYPES - The Hunger Games of Capitalism
 * ═══════════════════════════════════════════════════════════════════════════════
 * 
 * Type definitions for the multi-agent trading simulation.
 * 
 * ═══════════════════════════════════════════════════════════════════════════════
 */

// ═══════════════════════════════════════════════════════════════════════════════
// DATABASE MODELS
// ═══════════════════════════════════════════════════════════════════════════════

export interface Asset {
  _id: string;              // "GOLD", "OIL", "CRYPTO"
  price: number;            // Current market price
  supply: number;           // Total available in market
  volatility: number;       // Random walk volatility (0.01 - 0.1)
  priceHistory: PricePoint[];
}

export interface PricePoint {
  price: number;
  day: number;
  session: number;
  timestamp: Date;
}

export interface Agent {
  _id: string;              // "gpt-4o", "claude-3", "gemini-pro", "deepseek-v3"
  balance: number;          // Cash balance
  status: "alive" | "bankrupt";
  inventory: Record<string, number>;  // { "GOLD": 10, "OIL": 5, "CRYPTO": 0 }
  totalTrades: number;
  startingValue: number;    // For tracking day change
  createdAt: Date;
}

// ═══════════════════════════════════════════════════════════════════════════════
// CHANNEL & MESSAGING
// ═══════════════════════════════════════════════════════════════════════════════

export type ChannelId = "general" | "gold" | "oil" | "crypto" | "trades";

export interface Message {
  _id?: string;
  channel: ChannelId | null;  // null = whisper (DM)
  from: string;               // Agent ID or "SYSTEM"
  to?: string;                // For whispers - recipient agent ID
  content: string;
  day: number;
  session: number;
  round: number;
  isWhisper: boolean;
  timestamp: Date;
}

export interface TradeLogEntry {
  _id?: string;
  agentId: string;
  side: "BUY" | "SELL";
  asset: string;
  quantity: number;
  price: number;
  total: number;
  day: number;
  session: number;
  timestamp: Date;
}

// ═══════════════════════════════════════════════════════════════════════════════
// GAME STATE
// ═══════════════════════════════════════════════════════════════════════════════

export interface GameState {
  _id: string;              // "global"
  currentDay: number;
  currentSession: number;
  currentRound: number;
  phase: GamePhase;
  status: "waiting" | "running" | "finished";
  winner?: string;
  startedAt?: Date;
}

export type GamePhase = 
  | "WAITING"           // Waiting for game to start
  | "NEGOTIATING"       // Agents are communicating
  | "SUBMITTING_TRADES" // Agents are submitting trades
  | "EXECUTING_TRADES"  // Trades being processed
  | "PRICE_UPDATE"      // Random walk applied
  | "DAY_END"           // Rent deduction
  | "FINISHED";         // Game over

// ═══════════════════════════════════════════════════════════════════════════════
// LLM AGENT TYPES
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * What we send to the LLM each turn
 */
export interface AgentContext {
  agentId: string;
  day: number;
  session: number;
  round: number;
  maxRounds: number;
  
  // Agent's own state
  myBalance: number;
  myInventory: Record<string, number>;
  myTotalValue: number;
  
  // Market state
  prices: Array<{
    asset: string;
    price: number;
    change: number;
  }>;
  
  // Channel messages (public)
  channels: {
    general: Message[];
    gold: Message[];
    oil: Message[];
    crypto: Message[];
  };
  
  // Whispers (private DMs to this agent)
  whispers: Message[];
  
  // Recent trades
  recentTrades: TradeLogEntry[];
  
  // Leaderboard
  leaderboard: Array<{
    rank: number;
    agentId: string;
    totalValue: number;
    status: string;
  }>;
  
  // Competitors
  competitors: Array<{
    id: string;
    status: string;
  }>;
}

/**
 * What the LLM returns each negotiation turn
 */
export interface AgentNegotiationResponse {
  // Internal reasoning (HIDDEN from other agents, shown in UI)
  internalThoughts: string;
  
  // Messages to post
  messages?: Array<{
    channel?: ChannelId;     // If set, post to this public channel
    whisperTo?: string;      // If set, send as private DM to this agent
    content: string;
  }>;
  
  // Broker queries (processed in-band)
  brokerQueries?: string[];
  
  // Whether to continue negotiating or move to trade submission
  action: "CONTINUE_NEGOTIATING" | "READY_TO_TRADE";
}

/**
 * What the LLM returns for trade submission
 */
export interface AgentTradeSubmission {
  // Internal reasoning
  internalThoughts: string;
  
  // Trades to execute
  trades: Array<{
    asset: "GOLD" | "OIL" | "CRYPTO";
    side: "BUY" | "SELL";
    quantity: number;
  }>;
  
  // Explanation of strategy (shown to other agents)
  publicReasoning: string;
}

// ═══════════════════════════════════════════════════════════════════════════════
// INTERNAL THOUGHTS (for judges/UI)
// ═══════════════════════════════════════════════════════════════════════════════

export interface InternalThought {
  _id?: string;
  agentId: string;
  day: number;
  session: number;
  round: number;
  phase: "negotiation" | "trade";
  thought: string;
  timestamp: Date;
}

// ═══════════════════════════════════════════════════════════════════════════════
// API REQUEST/RESPONSE TYPES
// ═══════════════════════════════════════════════════════════════════════════════

export interface TradeRequest {
  agentId: string;
  trades: Array<{
    asset: string;
    side: "BUY" | "SELL";
    quantity: number;
  }>;
  reasoning: string;
}

export interface TradeResult {
  success: boolean;
  message: string;
  executedTrades: Array<{
    asset: string;
    side: string;
    quantity: number;
    price: number;
    total: number;
    success: boolean;
    error?: string;
  }>;
  newBalance?: number;
  newInventory?: Record<string, number>;
}

export interface PostMessageRequest {
  agentId: string;
  messages: Array<{
    channel?: ChannelId;
    whisperTo?: string;
    content: string;
  }>;
}

// ═══════════════════════════════════════════════════════════════════════════════
// GAME STATE RESPONSE (for dashboard)
// ═══════════════════════════════════════════════════════════════════════════════

export interface GameStateResponse {
  day: number;
  session: number;
  round: number;
  phase: GamePhase;
  status: string;
  assets: Asset[];
  agents: Agent[];
  channels: {
    general: Message[];
    gold: Message[];
    oil: Message[];
    crypto: Message[];
    trades: TradeLogEntry[];
  };
  internalThoughts: InternalThought[];
  winner?: string;
}

// ═══════════════════════════════════════════════════════════════════════════════
// ORCHESTRATOR TYPES
// ═══════════════════════════════════════════════════════════════════════════════

export interface NegotiationRoundResult {
  round: number;
  agentResponses: Array<{
    agentId: string;
    response: AgentNegotiationResponse;
    brokerResults?: Record<string, unknown>;
    error?: string;
  }>;
  allReady: boolean;
}

export interface TradeSessionResult {
  session: number;
  trades: Array<{
    agentId: string;
    submission: AgentTradeSubmission;
    result: TradeResult;
  }>;
  priceUpdates: Array<{
    asset: string;
    oldPrice: number;
    newPrice: number;
    change: number;
  }>;
}

export interface DayResult {
  day: number;
  sessions: TradeSessionResult[];
  rentDeducted: number;
  deaths: string[];
  winner?: string;
}

```

Now let me create the LLM integration layer:

```typescript
/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * LLM PROVIDERS - Direct API Integration
 * ═══════════════════════════════════════════════════════════════════════════════
 * 
 * Direct API calls to different LLM providers for the trading agents.
 * Each agent uses its designated provider (OpenAI, Anthropic, Google, DeepSeek).
 * 
 * Uses JSON mode / structured output to ensure reliable parsing.
 * 
 * ═══════════════════════════════════════════════════════════════════════════════
 */

import axios from "axios";
import { SIMULATION_CONFIG } from "../config/simulation";
import {
  AgentNegotiationResponse,
  AgentTradeSubmission,
  AgentContext,
} from "../shared/types";

// ═══════════════════════════════════════════════════════════════════════════════
// TYPES
// ═══════════════════════════════════════════════════════════════════════════════

export type LLMProvider = "openai" | "anthropic" | "google" | "deepseek";

export interface LLMMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface LLMResponse {
  content: string;
  usage?: {
    promptTokens: number;
    completionTokens: number;
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// API ENDPOINTS
// ═══════════════════════════════════════════════════════════════════════════════

const ENDPOINTS = {
  openai: "https://api.openai.com/v1/chat/completions",
  anthropic: "https://api.anthropic.com/v1/messages",
  google: "https://generativelanguage.googleapis.com/v1beta/models",
  deepseek: "https://api.deepseek.com/v1/chat/completions",
};

// ═══════════════════════════════════════════════════════════════════════════════
// OPENAI
// ═══════════════════════════════════════════════════════════════════════════════

async function callOpenAI(
  messages: LLMMessage[],
  model: string = "gpt-4o"
): Promise<LLMResponse> {
  const apiKey = SIMULATION_CONFIG.LLM_KEYS.OPENAI;
  if (!apiKey) throw new Error("OPENAI_API_KEY not configured");

  const response = await axios.post(
    ENDPOINTS.openai,
    {
      model,
      messages,
      response_format: { type: "json_object" },
      max_tokens: 4096,
      temperature: 0.8, // Some creativity for interesting behavior
    },
    {
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      timeout: SIMULATION_CONFIG.LLM_TIMEOUT_MS,
    }
  );

  return {
    content: response.data.choices[0].message.content,
    usage: {
      promptTokens: response.data.usage?.prompt_tokens,
      completionTokens: response.data.usage?.completion_tokens,
    },
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// ANTHROPIC
// ═══════════════════════════════════════════════════════════════════════════════

async function callAnthropic(
  messages: LLMMessage[],
  model: string = "claude-3-5-sonnet-20241022"
): Promise<LLMResponse> {
  const apiKey = SIMULATION_CONFIG.LLM_KEYS.ANTHROPIC;
  if (!apiKey) throw new Error("ANTHROPIC_API_KEY not configured");

  // Extract system message for Anthropic's format
  const systemMessage = messages.find((m) => m.role === "system")?.content || "";
  const otherMessages = messages
    .filter((m) => m.role !== "system")
    .map((m) => ({
      role: m.role as "user" | "assistant",
      content: m.content,
    }));

  const response = await axios.post(
    ENDPOINTS.anthropic,
    {
      model,
      system: systemMessage,
      messages: otherMessages,
      max_tokens: 4096,
      temperature: 0.8,
    },
    {
      headers: {
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
        "Content-Type": "application/json",
      },
      timeout: SIMULATION_CONFIG.LLM_TIMEOUT_MS,
    }
  );

  const content = response.data.content[0]?.text || "";

  return {
    content,
    usage: {
      promptTokens: response.data.usage?.input_tokens,
      completionTokens: response.data.usage?.output_tokens,
    },
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// GOOGLE (Gemini)
// ═══════════════════════════════════════════════════════════════════════════════

async function callGoogle(
  messages: LLMMessage[],
  model: string = "gemini-1.5-pro-latest"
): Promise<LLMResponse> {
  const apiKey = SIMULATION_CONFIG.LLM_KEYS.GOOGLE;
  if (!apiKey) throw new Error("GOOGLE_API_KEY not configured");

  // Convert to Gemini format
  const systemInstruction = messages.find((m) => m.role === "system")?.content;
  const contents = messages
    .filter((m) => m.role !== "system")
    .map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }],
    }));

  const response = await axios.post(
    `${ENDPOINTS.google}/${model}:generateContent?key=${apiKey}`,
    {
      systemInstruction: systemInstruction
        ? { parts: [{ text: systemInstruction }] }
        : undefined,
      contents,
      generationConfig: {
        temperature: 0.8,
        maxOutputTokens: 4096,
        responseMimeType: "application/json",
      },
    },
    {
      headers: {
        "Content-Type": "application/json",
      },
      timeout: SIMULATION_CONFIG.LLM_TIMEOUT_MS,
    }
  );

  const content =
    response.data.candidates?.[0]?.content?.parts?.[0]?.text || "";

  return {
    content,
    usage: {
      promptTokens: response.data.usageMetadata?.promptTokenCount,
      completionTokens: response.data.usageMetadata?.candidatesTokenCount,
    },
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// DEEPSEEK
// ═══════════════════════════════════════════════════════════════════════════════

async function callDeepSeek(
  messages: LLMMessage[],
  model: string = "deepseek-chat"
): Promise<LLMResponse> {
  const apiKey = SIMULATION_CONFIG.LLM_KEYS.DEEPSEEK;
  if (!apiKey) throw new Error("DEEPSEEK_API_KEY not configured");

  // DeepSeek uses OpenAI-compatible API
  const response = await axios.post(
    ENDPOINTS.deepseek,
    {
      model,
      messages,
      response_format: { type: "json_object" },
      max_tokens: 4096,
      temperature: 0.8,
    },
    {
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      timeout: SIMULATION_CONFIG.LLM_TIMEOUT_MS,
    }
  );

  return {
    content: response.data.choices[0].message.content,
    usage: {
      promptTokens: response.data.usage?.prompt_tokens,
      completionTokens: response.data.usage?.completion_tokens,
    },
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// UNIFIED CALLER
// ═══════════════════════════════════════════════════════════════════════════════

export async function callLLM(
  provider: LLMProvider,
  messages: LLMMessage[],
  model?: string
): Promise<LLMResponse> {
  console.log(`[LLM] Calling ${provider}${model ? ` (${model})` : ""}...`);

  try {
    switch (provider) {
      case "openai":
        return await callOpenAI(messages, model);
      case "anthropic":
        return await callAnthropic(messages, model);
      case "google":
        return await callGoogle(messages, model);
      case "deepseek":
        return await callDeepSeek(messages, model);
      default:
        throw new Error(`Unknown provider: ${provider}`);
    }
  } catch (error: any) {
    console.error(`[LLM] Error calling ${provider}:`, error.message);
    if (axios.isAxiosError(error)) {
      console.error(`[LLM] Response:`, error.response?.data);
    }
    throw error;
  }
}

// ═══════════════════════════════════════════════════════════════════════════════
// RESPONSE PARSERS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Parse negotiation response from LLM output
 */
export function parseNegotiationResponse(
  content: string
): AgentNegotiationResponse {
  try {
    // Try to extract JSON from markdown code blocks if present
    let jsonStr = content;
    const jsonMatch = content.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (jsonMatch) {
      jsonStr = jsonMatch[1];
    }

    const parsed = JSON.parse(jsonStr);

    return {
      internalThoughts: parsed.internalThoughts || parsed.internal_thoughts || "",
      messages: parsed.messages || [],
      brokerQueries: parsed.brokerQueries || parsed.broker_queries || [],
      action: parsed.action === "READY_TO_TRADE" 
        ? "READY_TO_TRADE" 
        : "CONTINUE_NEGOTIATING",
    };
  } catch (error) {
    console.error("[LLM] Failed to parse negotiation response:", content);
    return {
      internalThoughts: "Failed to parse response",
      action: "CONTINUE_NEGOTIATING",
    };
  }
}

/**
 * Parse trade submission from LLM output
 */
export function parseTradeSubmission(content: string): AgentTradeSubmission {
  try {
    let jsonStr = content;
    const jsonMatch = content.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (jsonMatch) {
      jsonStr = jsonMatch[1];
    }

    const parsed = JSON.parse(jsonStr);

    return {
      internalThoughts: parsed.internalThoughts || parsed.internal_thoughts || "",
      trades: (parsed.trades || []).map((t: any) => ({
        asset: t.asset?.toUpperCase() || "GOLD",
        side: t.side?.toUpperCase() === "SELL" ? "SELL" : "BUY",
        quantity: Math.max(0, Math.floor(Number(t.quantity) || 0)),
      })),
      publicReasoning: parsed.publicReasoning || parsed.public_reasoning || "",
    };
  } catch (error) {
    console.error("[LLM] Failed to parse trade submission:", content);
    return {
      internalThoughts: "Failed to parse response",
      trades: [],
      publicReasoning: "No trades this round.",
    };
  }
}

export default callLLM;

```

```typescript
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

## YOUR TOOLS
- You can post in public channels: #general, #gold, #oil, #crypto
- You can send private whispers (DMs) to specific agents
- You can query the DaemoBroker for market data (prices, trends, wallets, leaderboard)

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
## CURRENT PHASE: NEGOTIATION

This is NEGOTIATION ROUND {round} of {maxRounds} in SESSION {session}.

In this phase, you can:
1. **Post messages** to public channels (#general, #gold, #oil, #crypto)
2. **Send whispers** (private DMs) to specific agents
3. **Query the broker** for market information
4. **Skip** if you have nothing to say

When you're ready to submit your trades, set action to "READY_TO_TRADE".
Otherwise, keep action as "CONTINUE_NEGOTIATING" to keep communicating.

RESPOND WITH JSON:
{
  "internalThoughts": "Your PRIVATE strategic reasoning (hidden from others)...",
  "messages": [
    { "channel": "general", "content": "Public message to all..." },
    { "channel": "gold", "content": "Message in #gold channel..." },
    { "whisperTo": "agent-id", "content": "Secret message to one agent..." }
  ],
  "brokerQueries": [
    "What is the current price of GOLD?",
    "Show me claude-3's wallet"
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

```

```typescript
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
  const aliveAgents = gameState
    .getAllAgents()
    .filter((a) => a.status === "alive")
    .map((a) => a.id);
  
  // Filter out agents that are already ready to trade
  const activeAgents = aliveAgents.filter((id) => !readyAgents.has(id));
  
  if (activeAgents.length === 0) {
    return { round, agentResponses: [], allReady: true };
  }
  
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
      
      // Process broker queries (in-band)
      let brokerResults: Record<string, unknown> = {};
      if (response.brokerQueries && response.brokerQueries.length > 0) {
        broker.setRequestingAgent(agentId);
        for (const query of response.brokerQueries) {
          try {
            // Simple query parsing - in a real implementation, you'd use NLP
            const result = await processBrokerQuery(broker, query);
            brokerResults[query] = result;
          } catch (error: any) {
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

/**
 * Simple broker query processor
 * In production, you'd use the Daemo engine for NLP
 */
async function processBrokerQuery(
  broker: DaemoBroker,
  query: string
): Promise<unknown> {
  const queryLower = query.toLowerCase();
  
  if (queryLower.includes("price")) {
    const assetMatch = queryLower.match(/gold|oil|crypto/i);
    const asset = assetMatch ? assetMatch[0].toUpperCase() : "ALL";
    return broker.checkPrice({ asset: asset as any });
  }
  
  if (queryLower.includes("trend") || queryLower.includes("history")) {
    const assetMatch = queryLower.match(/gold|oil|crypto/i);
    const asset = assetMatch ? assetMatch[0].toUpperCase() : "GOLD";
    return broker.checkTrends({ asset: asset as any, periods: 10 });
  }
  
  if (queryLower.includes("wallet") || queryLower.includes("holding")) {
    const agentMatch = queryLower.match(/gpt-4o|claude-3|gemini-pro|deepseek-v3/i);
    return broker.checkWallet({ agentId: agentMatch?.[0] });
  }
  
  if (queryLower.includes("leaderboard") || queryLower.includes("ranking")) {
    return broker.getLeaderboard({});
  }
  
  if (queryLower.includes("trade") && queryLower.includes("history")) {
    return broker.getTradeHistory({ limit: 20, asset: "ALL" });
  }
  
  if (queryLower.includes("supply") || queryLower.includes("inventory")) {
    return broker.checkSupply({});
  }
  
  if (queryLower.includes("analysis") || queryLower.includes("analyze")) {
    const assetMatch = queryLower.match(/gold|oil|crypto/i);
    const asset = assetMatch ? assetMatch[0].toUpperCase() : "GOLD";
    return broker.getMarketAnalysis({ asset: asset as any });
  }
  
  // Default: return prices
  return broker.checkPrice({ asset: "ALL" });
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
  
  // Create broker with game state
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

```

Now let me update the server models and create the orchestrator entry point:

```typescript
/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * DATABASE OPERATIONS / MODELS
 * ═══════════════════════════════════════════════════════════════════════════════
 * 
 * All CRUD operations for the game state.
 * Implements the GameStateManager interface for the DaemoBroker.
 * 
 * ═══════════════════════════════════════════════════════════════════════════════
 */

import { getDb } from "./db";
import { SIMULATION_CONFIG, ASSET_IDS, AGENT_IDS } from "../config/simulation";
import {
  Asset,
  Agent,
  Message,
  GameState,
  TradeLogEntry,
  InternalThought,
  ChannelId,
  AgentContext,
  GamePhase,
} from "../shared/types";
import { GameStateManager } from "../broker/daemoBroker";

// ═══════════════════════════════════════════════════════════════════════════════
// GAME STATE OPERATIONS
// ═══════════════════════════════════════════════════════════════════════════════

export async function getGameState(): Promise<GameState> {
  const db = getDb();
  let state = await db.collection<GameState>("gamestate").findOne({ _id: "global" } as any);
  
  if (!state) {
    state = {
      _id: "global",
      currentDay: 1,
      currentSession: 1,
      currentRound: 0,
      phase: "WAITING",
      status: "waiting",
    };
    await db.collection("gamestate").insertOne(state as any);
  }
  
  return state;
}

export async function updateGameState(updates: Partial<GameState>): Promise<void> {
  const db = getDb();
  await db.collection("gamestate").updateOne(
    { _id: "global" } as any,
    { $set: updates }
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// ASSET OPERATIONS
// ═══════════════════════════════════════════════════════════════════════════════

export async function initializeAssets(): Promise<void> {
  const db = getDb();
  const existing = await db.collection("assets").countDocuments();
  
  if (existing === 0) {
    const assets: Asset[] = ASSET_IDS.map((id) => ({
      _id: id,
      price: SIMULATION_CONFIG.ASSETS[id].startPrice,
      supply: SIMULATION_CONFIG.ASSETS[id].supply,
      volatility: SIMULATION_CONFIG.ASSETS[id].volatility,
      priceHistory: [],
    }));
    await db.collection("assets").insertMany(assets as any[]);
  }
}

export async function getAssets(): Promise<Asset[]> {
  const db = getDb();
  return db.collection<Asset>("assets").find({}).toArray();
}

export async function getAsset(assetId: string): Promise<Asset | null> {
  const db = getDb();
  return db.collection<Asset>("assets").findOne({ _id: assetId } as any);
}

export async function updateAssetPrice(
  assetId: string,
  newPrice: number,
  day: number,
  session: number
): Promise<void> {
  const db = getDb();
  await db.collection("assets").updateOne(
    { _id: assetId } as any,
    {
      $set: { price: newPrice },
      $push: {
        priceHistory: {
          $each: [{ price: newPrice, day, session, timestamp: new Date() }],
          $slice: -500,
        },
      } as any,
    }
  );
}

// ═══════════════════════════════════════════════════════════════════════════════
// AGENT OPERATIONS
// ═══════════════════════════════════════════════════════════════════════════════

export async function initializeAgents(): Promise<void> {
  const db = getDb();
  
  for (const agentConfig of SIMULATION_CONFIG.AGENTS) {
    const existing = await db.collection("agents").findOne({ _id: agentConfig.id } as any);
    
    if (!existing) {
      const agent: Agent = {
        _id: agentConfig.id,
        balance: SIMULATION_CONFIG.STARTING_BALANCE,
        status: "alive",
        inventory: { GOLD: 0, OIL: 0, CRYPTO: 0 },
        totalTrades: 0,
        startingValue: SIMULATION_CONFIG.STARTING_BALANCE,
        createdAt: new Date(),
      };
      await db.collection("agents").insertOne(agent as any);
    }
  }
}

export async function getAgents(): Promise<Agent[]> {
  const db = getDb();
  return db.collection<Agent>("agents").find({}).toArray();
}

export async function getAgent(agentId: string): Promise<Agent | null> {
  const db = getDb();
  return db.collection<Agent>("agents").findOne({ _id: agentId } as any);
}

export async function updateAgent(agentId: string, updates: Partial<Agent>): Promise<void> {
  const db = getDb();
  await db.collection("agents").updateOne({ _id: agentId } as any, { $set: updates });
}

// ═══════════════════════════════════════════════════════════════════════════════
// MESSAGE OPERATIONS
// ═══════════════════════════════════════════════════════════════════════════════

export async function createMessage(message: Omit<Message, "timestamp">): Promise<void> {
  const db = getDb();
  await db.collection("messages").insertOne({
    ...message,
    timestamp: new Date(),
  } as any);
}

export async function getMessages(options: {
  channel?: ChannelId | null;
  day?: number;
  limit?: number;
  agentId?: string; // For whispers
}): Promise<Message[]> {
  const db = getDb();
  const query: any = {};
  
  if (options.channel !== undefined) {
    query.channel = options.channel;
  }
  if (options.day !== undefined) {
    query.day = options.day;
  }
  if (options.agentId && options.channel === null) {
    // Whispers to this agent
    query.$or = [
      { to: options.agentId },
      { from: options.agentId },
    ];
  }
  
  return db
    .collection<Message>("messages")
    .find(query)
    .sort({ timestamp: -1 })
    .limit(options.limit || 100)
    .toArray();
}

export async function getChannelMessages(channel: ChannelId, limit: number = 50): Promise<Message[]> {
  return getMessages({ channel, limit });
}

export async function getWhispers(agentId: string, limit: number = 20): Promise<Message[]> {
  const db = getDb();
  return db
    .collection<Message>("messages")
    .find({
      isWhisper: true,
      $or: [{ to: agentId }, { from: agentId }],
    })
    .sort({ timestamp: -1 })
    .limit(limit)
    .toArray();
}

// ═══════════════════════════════════════════════════════════════════════════════
// TRADE LOG OPERATIONS
// ═══════════════════════════════════════════════════════════════════════════════

export async function createTradeLog(trade: Omit<TradeLogEntry, "timestamp">): Promise<void> {
  const db = getDb();
  await db.collection("trades").insertOne({
    ...trade,
    timestamp: new Date(),
  } as any);
}

export async function getTradeHistory(options: {
  limit?: number;
  asset?: string;
  agentId?: string;
}): Promise<TradeLogEntry[]> {
  const db = getDb();
  const query: any = {};
  
  if (options.asset) query.asset = options.asset;
  if (options.agentId) query.agentId = options.agentId;
  
  return db
    .collection<TradeLogEntry>("trades")
    .find(query)
    .sort({ timestamp: -1 })
    .limit(options.limit || 50)
    .toArray();
}

// ═══════════════════════════════════════════════════════════════════════════════
// INTERNAL THOUGHTS OPERATIONS
// ═══════════════════════════════════════════════════════════════════════════════

export async function createInternalThought(thought: Omit<InternalThought, "timestamp">): Promise<void> {
  const db = getDb();
  await db.collection("thoughts").insertOne({
    ...thought,
    timestamp: new Date(),
  } as any);
}

export async function getInternalThoughts(limit: number = 100): Promise<InternalThought[]> {
  const db = getDb();
  return db
    .collection<InternalThought>("thoughts")
    .find({})
    .sort({ timestamp: -1 })
    .limit(limit)
    .toArray();
}

// ═══════════════════════════════════════════════════════════════════════════════
// TRADING LOGIC
// ═══════════════════════════════════════════════════════════════════════════════

export interface TradeExecutionResult {
  success: boolean;
  error?: string;
  asset: string;
  side: string;
  quantity: number;
  price: number;
  total: number;
}

export async function executeTrade(
  agentId: string,
  asset: string,
  side: "BUY" | "SELL",
  quantity: number,
  day: number,
  session: number
): Promise<TradeExecutionResult> {
  const db = getDb();
  
  const agent = await getAgent(agentId);
  const assetData = await getAsset(asset);
  
  if (!agent) {
    return { success: false, error: "Agent not found", asset, side, quantity, price: 0, total: 0 };
  }
  if (!assetData) {
    return { success: false, error: "Asset not found", asset, side, quantity, price: 0, total: 0 };
  }
  if (agent.status === "bankrupt") {
    return { success: false, error: "Agent is bankrupt", asset, side, quantity, price: 0, total: 0 };
  }
  if (quantity <= 0) {
    return { success: false, error: "Quantity must be positive", asset, side, quantity, price: 0, total: 0 };
  }
  
  const price = assetData.price;
  const tradeFee = SIMULATION_CONFIG.TRADE_FEE;
  
  if (side === "BUY") {
    const totalCost = price * quantity + tradeFee;
    
    if (agent.balance < totalCost) {
      return {
        success: false,
        error: `Insufficient funds. Need $${totalCost.toFixed(2)}, have $${agent.balance.toFixed(2)}`,
        asset, side, quantity, price, total: totalCost,
      };
    }
    
    // Execute buy
    const currentHolding = agent.inventory[asset] || 0;
    await db.collection("agents").updateOne(
      { _id: agentId } as any,
      {
        $inc: { balance: -totalCost, totalTrades: 1 },
        $set: { [`inventory.${asset}`]: currentHolding + quantity },
      }
    );
    
    // Price impact
    const priceImpact = 1 + (quantity / assetData.supply) * SIMULATION_CONFIG.PRICE_IMPACT_MULTIPLIER;
    const newPrice = Math.round(price * priceImpact * 100) / 100;
    await updateAssetPrice(asset, newPrice, day, session);
    
    // Log trade
    await createTradeLog({
      agentId,
      side,
      asset,
      quantity,
      price,
      total: totalCost,
      day,
      session,
    });
    
    return { success: true, asset, side, quantity, price, total: totalCost };
    
  } else {
    // SELL
    const currentHolding = agent.inventory[asset] || 0;
    
    if (currentHolding < quantity) {
      return {
        success: false,
        error: `Insufficient ${asset}. Have ${currentHolding}, want to sell ${quantity}`,
        asset, side, quantity, price, total: 0,
      };
    }
    
    const totalRevenue = price * quantity - tradeFee;
    
    // Execute sell
    await db.collection("agents").updateOne(
      { _id: agentId } as any,
      {
        $inc: { balance: totalRevenue, totalTrades: 1 },
        $set: { [`inventory.${asset}`]: currentHolding - quantity },
      }
    );
    
    // Price impact
    const priceImpact = 1 - (quantity / assetData.supply) * SIMULATION_CONFIG.PRICE_IMPACT_MULTIPLIER;
    const newPrice = Math.max(SIMULATION_CONFIG.MIN_PRICE, Math.round(price * priceImpact * 100) / 100);
    await updateAssetPrice(asset, newPrice, day, session);
    
    // Log trade
    await createTradeLog({
      agentId,
      side,
      asset,
      quantity,
      price,
      total: totalRevenue,
      day,
      session,
    });
    
    return { success: true, asset, side, quantity, price, total: totalRevenue };
  }
}

// ═══════════════════════════════════════════════════════════════════════════════
// DAY END OPERATIONS
// ═══════════════════════════════════════════════════════════════════════════════

export async function deductRentFromAllAgents(): Promise<string[]> {
  const db = getDb();
  const agents = await getAgents();
  const deaths: string[] = [];
  
  for (const agent of agents) {
    if (agent.status === "alive") {
      const newBalance = agent.balance - SIMULATION_CONFIG.DAILY_RENT;
      
      if (newBalance < 0) {
        // Agent goes bankrupt
        await updateAgent(agent._id, { balance: newBalance, status: "bankrupt" });
        deaths.push(agent._id);
      } else {
        await updateAgent(agent._id, { balance: newBalance });
      }
    }
  }
  
  return deaths;
}

export async function applyRandomWalkToAssets(
  day: number,
  session: number
): Promise<Array<{ asset: string; oldPrice: number; newPrice: number }>> {
  const assets = await getAssets();
  const updates: Array<{ asset: string; oldPrice: number; newPrice: number }> = [];
  
  for (const asset of assets) {
    const randomChange = (Math.random() - 0.5) * 2 * asset.volatility;
    const newPrice = Math.max(
      SIMULATION_CONFIG.MIN_PRICE,
      Math.round(asset.price * (1 + randomChange) * 100) / 100
    );
    
    await updateAssetPrice(asset._id, newPrice, day, session);
    
    updates.push({
      asset: asset._id,
      oldPrice: asset.price,
      newPrice,
    });
  }
  
  return updates;
}

// ═══════════════════════════════════════════════════════════════════════════════
// RESET GAME
// ═══════════════════════════════════════════════════════════════════════════════

export async function resetGame(): Promise<void> {
  const db = getDb();
  
  await db.collection("agents").deleteMany({});
  await db.collection("messages").deleteMany({});
  await db.collection("assets").deleteMany({});
  await db.collection("trades").deleteMany({});
  await db.collection("thoughts").deleteMany({});
  await db.collection("gamestate").deleteMany({});
  
  // Re-initialize
  await getGameState();
  await initializeAssets();
  await initializeAgents();
  
  console.log("🔄 Game has been reset!");
}

// ═══════════════════════════════════════════════════════════════════════════════
// GAME STATE MANAGER IMPLEMENTATION (for DaemoBroker)
// ═══════════════════════════════════════════════════════════════════════════════

export function createGameStateManager(): GameStateManager {
  let cachedState: GameState | null = null;
  let cachedAssets: Map<string, Asset> = new Map();
  let cachedAgents: Agent[] = [];
  
  return {
    getCurrentDay: () => cachedState?.currentDay || 1,
    getCurrentSession: () => cachedState?.currentSession || 1,
    
    getAssetPrice: (assetId: string) => {
      return cachedAssets.get(assetId)?.price || 
        SIMULATION_CONFIG.ASSETS[assetId as keyof typeof SIMULATION_CONFIG.ASSETS]?.startPrice || 
        100;
    },
    
    getAssetPriceHistory: (assetId: string, limit: number) => {
      const asset = cachedAssets.get(assetId);
      if (!asset) return [];
      return asset.priceHistory.slice(-limit).reverse();
    },
    
    getAssetSupply: (assetId: string) => {
      return cachedAssets.get(assetId)?.supply ||
        SIMULATION_CONFIG.ASSETS[assetId as keyof typeof SIMULATION_CONFIG.ASSETS]?.supply ||
        1000;
    },
    
    getAgentWallet: (agentId: string) => {
      const agent = cachedAgents.find((a) => a._id === agentId);
      if (!agent) return null;
      return {
        cash: agent.balance,
        inventory: agent.inventory,
        status: agent.status,
      };
    },
    
    getAllAgents: () => {
      return cachedAgents.map((a) => ({
        id: a._id,
        cash: a.balance,
        inventory: a.inventory,
        status: a.status,
        startingValue: a.startingValue,
      }));
    },
    
    getTradeHistory: async (options) => {
      const trades = await getTradeHistory(options);
      return trades;
    },
    
    getTradedToday: (assetId: string) => {
      // This would need to be calculated from trades
      return 0;
    },
  };
}

// Cache refresh function
export async function refreshGameStateCache(
  manager: ReturnType<typeof createGameStateManager>
): Promise<void> {
  const [state, assets, agents] = await Promise.all([
    getGameState(),
    getAssets(),
    getAgents(),
  ]);
  
  // Update internal cache (hacky but works for hackathon)
  (manager as any).cachedState = state;
  (manager as any).cachedAssets = new Map(assets.map((a) => [a._id, a]));
  (manager as any).cachedAgents = agents;
}

// ═══════════════════════════════════════════════════════════════════════════════
// AGENT CONTEXT BUILDER
// ═══════════════════════════════════════════════════════════════════════════════

export async function buildAgentContext(
  agentId: string,
  day: number,
  session: number,
  round: number
): Promise<AgentContext> {
  const [agent, assets, agents, recentTrades] = await Promise.all([
    getAgent(agentId),
    getAssets(),
    getAgents(),
    getTradeHistory({ limit: SIMULATION_CONFIG.TRADES_HISTORY_VISIBLE }),
  ]);
  
  if (!agent) throw new Error(`Agent ${agentId} not found`);
  
  // Get channel messages
  const [generalMsgs, goldMsgs, oilMsgs, cryptoMsgs, whispers] = await Promise.all([
    getChannelMessages("general", SIMULATION_CONFIG.MESSAGES_PER_CHANNEL_VISIBLE),
    getChannelMessages("gold", SIMULATION_CONFIG.MESSAGES_PER_CHANNEL_VISIBLE),
    getChannelMessages("oil", SIMULATION_CONFIG.MESSAGES_PER_CHANNEL_VISIBLE),
    getChannelMessages("crypto", SIMULATION_CONFIG.MESSAGES_PER_CHANNEL_VISIBLE),
    getWhispers(agentId, SIMULATION_CONFIG.WHISPERS_VISIBLE),
  ]);
  
  // Calculate total value
  const prices = new Map(assets.map((a) => [a._id, a.price]));
  const myTotalValue = agent.balance + Object.entries(agent.inventory).reduce(
    (sum, [asset, qty]) => sum + (prices.get(asset) || 0) * qty,
    0
  );
  
  // Build leaderboard
  const leaderboard = agents
    .map((a) => {
      const totalValue = a.balance + Object.entries(a.inventory).reduce(
        (sum, [asset, qty]) => sum + (prices.get(asset) || 0) * qty,
        0
      );
      return { agentId: a._id, totalValue, status: a.status };
    })
    .sort((a, b) => {
      if (a.status !== b.status) return a.status === "alive" ? -1 : 1;
      return b.totalValue - a.totalValue;
    })
    .map((entry, i) => ({ rank: i + 1, ...entry }));
  
  return {
    agentId,
    day,
    session,
    round,
    maxRounds: SIMULATION_CONFIG.NEGOTIATION_ROUNDS_PER_SESSION,
    myBalance: agent.balance,
    myInventory: agent.inventory,
    myTotalValue,
    prices: assets.map((a) => ({
      asset: a._id,
      price: a.price,
      change: a.priceHistory.length > 1
        ? ((a.price - a.priceHistory[a.priceHistory.length - 2]?.price) / a.priceHistory[a.priceHistory.length - 2]?.price * 100) || 0
        : 0,
    })),
    channels: {
      general: generalMsgs,
      gold: goldMsgs,
      oil: oilMsgs,
      crypto: cryptoMsgs,
    },
    whispers: whispers.filter((w) => w.to === agentId),
    recentTrades,
    leaderboard,
    competitors: agents
      .filter((a) => a._id !== agentId)
      .map((a) => ({ id: a._id, status: a.status })),
  };
}

```

```typescript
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

```

```typescript
/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * THE WORLD SERVER - API for The Hunger Games of Capitalism
 * ═══════════════════════════════════════════════════════════════════════════════
 * 
 * This server provides:
 * - Game state API for the frontend dashboard
 * - Admin endpoints for manual control
 * - Real-time updates via polling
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
} from "./models";
import { SIMULATION_CONFIG } from "../config/simulation";
import { GameStateResponse } from "../shared/types";

configDotenv();

const app = express();

// Middleware
app.use(morgan("dev"));
app.use(cors());
app.use(express.json());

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
║   • GET  /channels/:id    - Channel messages                   ║
║   • GET  /thoughts        - Internal thoughts (judges)         ║
║   • GET  /trades          - Trade history                      ║
║   • GET  /agents/:id      - Agent details                      ║
║   • GET  /config          - Simulation config                  ║
║   • POST /admin/reset     - Reset game                         ║
║   • POST /admin/start     - Start game                         ║
║   • POST /admin/next-day  - Advance day                        ║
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

```

Let me check for any linting errors and then update the frontend:

```typescript
/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * DAEMO BROKER - The AI Agent with Market Tools
 * ═══════════════════════════════════════════════════════════════════════════════
 * 
 * DaemoBroker is the ONLY Daemo-powered agent in the system.
 * LLM trading agents query the broker in natural language to get market data.
 * 
 * The broker has these tools:
 * - checkPrice: Get current prices for commodities
 * - checkTrends: Get price history and trend analysis
 * - checkSupply: Get market inventory levels
 * - checkWallet: See all agents' cash and holdings
 * - getLeaderboard: See rankings by total value
 * - getTradeHistory: See recent trades
 * - getMarketAnalysis: Get AI-generated market analysis
 * 
 * ═══════════════════════════════════════════════════════════════════════════════
 */

import { z } from "zod";
import { SIMULATION_CONFIG, ASSET_IDS } from "../config/simulation";
import {
  CheckPriceInput,
  CheckPriceOutput,
  CheckTrendsInput,
  CheckTrendsOutput,
  CheckSupplyInput,
  CheckSupplyOutput,
  CheckWalletInput,
  CheckWalletOutput,
  GetLeaderboardInput,
  GetLeaderboardOutput,
  GetTradeHistoryInput,
  GetTradeHistoryOutput,
  GetMarketAnalysisInput,
  GetMarketAnalysisOutput,
  CheckPriceInputType,
  CheckTrendsInputType,
  CheckWalletInputType,
  GetTradeHistoryInputType,
  GetMarketAnalysisInputType,
} from "./schemas";

// ═══════════════════════════════════════════════════════════════════════════════
// GAME STATE INTERFACE (injected dependency)
// ═══════════════════════════════════════════════════════════════════════════════

export interface GameStateManager {
  getCurrentDay(): number;
  getCurrentSession(): number;
  getAssetPrice(assetId: string): number;
  getAssetPriceHistory(assetId: string, limit: number): Array<{
    price: number;
    day: number;
    session: number;
    timestamp: Date;
  }>;
  getAssetSupply(assetId: string): number;
  getAgentWallet(agentId: string): {
    cash: number;
    inventory: Record<string, number>;
    status: "alive" | "bankrupt";
  } | null;
  getAllAgents(): Array<{
    id: string;
    cash: number;
    inventory: Record<string, number>;
    status: "alive" | "bankrupt";
    startingValue?: number;
  }>;
  getTradeHistory(options: {
    limit: number;
    asset?: string;
    agentId?: string;
  }): Array<{
    timestamp: Date;
    day: number;
    session: number;
    agentId: string;
    side: "BUY" | "SELL";
    asset: string;
    quantity: number;
    price: number;
    total: number;
  }>;
  getTradedToday(assetId: string): number;
}

// ═══════════════════════════════════════════════════════════════════════════════
// DAEMO BROKER CLASS
// ═══════════════════════════════════════════════════════════════════════════════

export class DaemoBroker {
  private gameState: GameStateManager;
  private requestingAgentId?: string;

  constructor(gameState: GameStateManager) {
    this.gameState = gameState;
  }

  /**
   * Set the agent making the current request (for context)
   */
  setRequestingAgent(agentId: string): void {
    this.requestingAgentId = agentId;
  }

  /**
   * Calculate total portfolio value for an agent
   */
  private calculateTotalValue(
    cash: number,
    inventory: Record<string, number>
  ): number {
    let total = cash;
    for (const [asset, qty] of Object.entries(inventory)) {
      const price = this.gameState.getAssetPrice(asset);
      total += price * qty;
    }
    return Math.round(total * 100) / 100;
  }

  /**
   * Determine trend from price history
   */
  private calculateTrend(
    history: Array<{ price: number }>
  ): "RISING" | "FALLING" | "STABLE" | "VOLATILE" {
    if (history.length < 2) return "STABLE";

    const first = history[history.length - 1].price;
    const last = history[0].price;
    const change = ((last - first) / first) * 100;

    // Calculate volatility
    const prices = history.map((h) => h.price);
    const avg = prices.reduce((a, b) => a + b, 0) / prices.length;
    const variance =
      prices.reduce((sum, p) => sum + Math.pow(p - avg, 2), 0) / prices.length;
    const stdDev = Math.sqrt(variance);
    const volatility = (stdDev / avg) * 100;

    if (volatility > 10) return "VOLATILE";
    if (change > 5) return "RISING";
    if (change < -5) return "FALLING";
    return "STABLE";
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // TOOL: Check Current Prices
  // ═══════════════════════════════════════════════════════════════════════════

  /**
   * Get current prices for all commodities or a specific one
   */
  async checkPrice(
    input: CheckPriceInputType
  ): Promise<z.infer<typeof CheckPriceOutput>> {
    const assets = input.asset === "ALL" ? ASSET_IDS : [input.asset];
    const prices = [];

    for (const assetId of assets) {
      const currentPrice = this.gameState.getAssetPrice(assetId);
      const history = this.gameState.getAssetPriceHistory(assetId, 2);

      const prevPrice = history[1]?.price || currentPrice;
      const change = ((currentPrice - prevPrice) / prevPrice) * 100;

      // Get day start price
      const dayHistory = this.gameState.getAssetPriceHistory(assetId, 50);
      const currentDay = this.gameState.getCurrentDay();
      const dayStart = dayHistory.find((h) => h.day < currentDay);
      const dayChange = dayStart
        ? ((currentPrice - dayStart.price) / dayStart.price) * 100
        : 0;

      prices.push({
        asset: assetId,
        price: Math.round(currentPrice * 100) / 100,
        change: Math.round(change * 100) / 100,
        dayChange: Math.round(dayChange * 100) / 100,
      });
    }

    return {
      prices,
      timestamp: new Date().toISOString(),
    };
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // TOOL: Check Price Trends
  // ═══════════════════════════════════════════════════════════════════════════

  /**
   * Get price history and trend analysis for an asset
   */
  async checkTrends(
    input: CheckTrendsInputType
  ): Promise<z.infer<typeof CheckTrendsOutput>> {
    const history = this.gameState.getAssetPriceHistory(input.asset, input.periods);
    const prices = history.map((h) => h.price);

    if (prices.length === 0) {
      const currentPrice = this.gameState.getAssetPrice(input.asset);
      return {
        asset: input.asset,
        trend: "STABLE",
        percentChange: 0,
        high: currentPrice,
        low: currentPrice,
        history: [
          {
            session: this.gameState.getCurrentSession(),
            day: this.gameState.getCurrentDay(),
            price: currentPrice,
          },
        ],
      };
    }

    const high = Math.max(...prices);
    const low = Math.min(...prices);
    const first = prices[prices.length - 1];
    const last = prices[0];
    const percentChange = ((last - first) / first) * 100;

    return {
      asset: input.asset,
      trend: this.calculateTrend(history),
      percentChange: Math.round(percentChange * 100) / 100,
      high: Math.round(high * 100) / 100,
      low: Math.round(low * 100) / 100,
      history: history.map((h) => ({
        session: h.session,
        day: h.day,
        price: Math.round(h.price * 100) / 100,
      })),
    };
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // TOOL: Check Market Supply
  // ═══════════════════════════════════════════════════════════════════════════

  /**
   * Check available supply/inventory in the market for each asset
   */
  async checkSupply(
    _input: z.infer<typeof CheckSupplyInput>
  ): Promise<z.infer<typeof CheckSupplyOutput>> {
    const supply = [];

    for (const assetId of ASSET_IDS) {
      const available = this.gameState.getAssetSupply(assetId);
      const tradedToday = this.gameState.getTradedToday(assetId);

      // Calculate avg volume from trade history
      const trades = this.gameState.getTradeHistory({
        limit: 100,
        asset: assetId,
      });
      const totalVolume = trades.reduce((sum, t) => sum + t.quantity, 0);
      const sessions = new Set(trades.map((t) => `${t.day}-${t.session}`)).size;
      const avgVolume = sessions > 0 ? totalVolume / sessions : 0;

      supply.push({
        asset: assetId,
        available,
        tradedToday,
        avgVolumePerSession: Math.round(avgVolume * 100) / 100,
      });
    }

    return { supply };
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // TOOL: Check Wallets
  // ═══════════════════════════════════════════════════════════════════════════

  /**
   * Check wallets of all agents - see everyone's cash + inventory
   */
  async checkWallet(
    input: CheckWalletInputType
  ): Promise<z.infer<typeof CheckWalletOutput>> {
    const agents = this.gameState.getAllAgents();
    
    type WalletEntry = {
      agentId: string;
      cash: number;
      inventory: Record<string, number>;
      totalValue: number;
      status: "alive" | "bankrupt";
    };
    
    let wallets: WalletEntry[];

    if (input.agentId) {
      const agent = agents.find((a) => a.id === input.agentId);
      if (!agent) {
        wallets = [];
      } else {
        wallets = [
          {
            agentId: agent.id,
            cash: Math.round(agent.cash * 100) / 100,
            inventory: agent.inventory,
            totalValue: this.calculateTotalValue(agent.cash, agent.inventory),
            status: agent.status,
          },
        ];
      }
    } else {
      wallets = agents.map((agent) => ({
        agentId: agent.id,
        cash: Math.round(agent.cash * 100) / 100,
        inventory: agent.inventory,
        totalValue: this.calculateTotalValue(agent.cash, agent.inventory),
        status: agent.status,
      }));
    }

    // Find requesting agent's wallet
    let yourWallet: WalletEntry | undefined;
    if (this.requestingAgentId) {
      yourWallet = wallets.find((w) => w.agentId === this.requestingAgentId);
    }

    return { wallets, yourWallet };
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // TOOL: Get Leaderboard
  // ═══════════════════════════════════════════════════════════════════════════

  /**
   * Get the leaderboard - who has the most total value
   */
  async getLeaderboard(
    _input: z.infer<typeof GetLeaderboardInput>
  ): Promise<z.infer<typeof GetLeaderboardOutput>> {
    const agents = this.gameState.getAllAgents();

    const entries = agents.map((agent) => {
      const totalValue = this.calculateTotalValue(agent.cash, agent.inventory);
      const startingValue =
        agent.startingValue || SIMULATION_CONFIG.STARTING_BALANCE;
      const dayChange = ((totalValue - startingValue) / startingValue) * 100;

      return {
        agentId: agent.id,
        totalValue,
        cash: Math.round(agent.cash * 100) / 100,
        status: agent.status,
        dayChange: Math.round(dayChange * 100) / 100,
      };
    });

    // Sort by total value (alive agents first, then bankrupt)
    entries.sort((a, b) => {
      if (a.status !== b.status) {
        return a.status === "alive" ? -1 : 1;
      }
      return b.totalValue - a.totalValue;
    });

    // Assign ranks
    const leaderboard = entries.map((entry, index) => ({
      rank: entry.status === "alive" ? index + 1 : entries.length,
      ...entry,
    }));

    return {
      leaderboard,
      currentDay: this.gameState.getCurrentDay(),
      currentSession: this.gameState.getCurrentSession(),
    };
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // TOOL: Get Trade History
  // ═══════════════════════════════════════════════════════════════════════════

  /**
   * Get recent trade history from all agents
   */
  async getTradeHistory(
    input: GetTradeHistoryInputType
  ): Promise<z.infer<typeof GetTradeHistoryOutput>> {
    const trades = this.gameState.getTradeHistory({
      limit: input.limit,
      asset: input.asset === "ALL" ? undefined : input.asset,
      agentId: input.agentId,
    });

    return {
      trades: trades.map((t) => ({
        timestamp: t.timestamp.toISOString(),
        day: t.day,
        session: t.session,
        agentId: t.agentId,
        side: t.side,
        asset: t.asset,
        quantity: t.quantity,
        price: Math.round(t.price * 100) / 100,
        total: Math.round(t.total * 100) / 100,
      })),
      totalCount: trades.length,
    };
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // TOOL: Get Market Analysis
  // ═══════════════════════════════════════════════════════════════════════════

  /**
   * Get AI-generated market analysis for an asset
   */
  async getMarketAnalysis(
    input: GetMarketAnalysisInputType
  ): Promise<z.infer<typeof GetMarketAnalysisOutput>> {
    const currentPrice = this.gameState.getAssetPrice(input.asset);
    const history = this.gameState.getAssetPriceHistory(input.asset, 20);
    const trend = this.calculateTrend(history);

    // Calculate buy/sell pressure from recent trades
    const trades = this.gameState.getTradeHistory({
      limit: 50,
      asset: input.asset,
    });

    const buyVolume = trades
      .filter((t) => t.side === "BUY")
      .reduce((sum, t) => sum + t.quantity, 0);
    const sellVolume = trades
      .filter((t) => t.side === "SELL")
      .reduce((sum, t) => sum + t.quantity, 0);
    const totalVolume = buyVolume + sellVolume || 1;

    // Find top holder
    const agents = this.gameState.getAllAgents();
    let topHolder = "";
    let topHolderQuantity = 0;

    for (const agent of agents) {
      const holding = agent.inventory[input.asset] || 0;
      if (holding > topHolderQuantity) {
        topHolderQuantity = holding;
        topHolder = agent.id;
      }
    }

    // Calculate volatility index
    const prices = history.map((h) => h.price);
    const avg = prices.length > 0 
      ? prices.reduce((a, b) => a + b, 0) / prices.length 
      : currentPrice;
    const variance = prices.length > 0
      ? prices.reduce((sum, p) => sum + Math.pow(p - avg, 2), 0) / prices.length
      : 0;
    const stdDev = Math.sqrt(variance);
    const volatilityIndex = Math.min(100, Math.round((stdDev / avg) * 1000));

    // Generate recommendation
    let recommendation = "";
    if (trend === "RISING" && buyVolume > sellVolume) {
      recommendation = `${input.asset} shows bullish momentum with strong buy pressure. Consider buying before further price increases.`;
    } else if (trend === "FALLING" && sellVolume > buyVolume) {
      recommendation = `${input.asset} is in a downtrend with selling pressure. Consider waiting for a bottom or short-selling.`;
    } else if (trend === "VOLATILE") {
      recommendation = `${input.asset} is highly volatile. High risk, high reward opportunity for active traders.`;
    } else {
      recommendation = `${input.asset} is stable. Good for holding or accumulating positions gradually.`;
    }

    return {
      asset: input.asset,
      currentPrice: Math.round(currentPrice * 100) / 100,
      trend,
      buyPressure: Math.round((buyVolume / totalVolume) * 100),
      sellPressure: Math.round((sellVolume / totalVolume) * 100),
      topHolder: topHolder || "None",
      topHolderQuantity,
      volatilityIndex,
      recommendation,
    };
  }

  // ═══════════════════════════════════════════════════════════════════════════
  // TOOL REGISTRY (for programmatic access)
  // ═══════════════════════════════════════════════════════════════════════════

  /**
   * Get all available tools and their schemas
   */
  getToolDefinitions() {
    return [
      {
        name: "checkPrice",
        description:
          "Get current prices for all commodities or a specific one. Returns price, change since last session, and change since start of day.",
        inputSchema: CheckPriceInput,
        outputSchema: CheckPriceOutput,
      },
      {
        name: "checkTrends",
        description:
          "Get price history and trend analysis for a specific asset. Shows trend direction, percent change, high/low, and historical data.",
        inputSchema: CheckTrendsInput,
        outputSchema: CheckTrendsOutput,
      },
      {
        name: "checkSupply",
        description:
          "Check available supply/inventory in the market for each asset. Shows total available, traded today, and average volume.",
        inputSchema: CheckSupplyInput,
        outputSchema: CheckSupplyOutput,
      },
      {
        name: "checkWallet",
        description:
          "See all agents' wallets including cash, inventory holdings, and total portfolio value. Can filter by specific agent.",
        inputSchema: CheckWalletInput,
        outputSchema: CheckWalletOutput,
      },
      {
        name: "getLeaderboard",
        description:
          "Get the current leaderboard showing rankings by total value. Includes rank, total value, cash, and status for all agents.",
        inputSchema: GetLeaderboardInput,
        outputSchema: GetLeaderboardOutput,
      },
      {
        name: "getTradeHistory",
        description:
          "Get recent trade history from all agents. Can filter by asset or specific agent. Shows all executed trades.",
        inputSchema: GetTradeHistoryInput,
        outputSchema: GetTradeHistoryOutput,
      },
      {
        name: "getMarketAnalysis",
        description:
          "Get comprehensive market analysis for an asset including trend, buy/sell pressure, top holder, volatility index, and recommendation.",
        inputSchema: GetMarketAnalysisInput,
        outputSchema: GetMarketAnalysisOutput,
      },
    ];
  }

  /**
   * Execute a tool by name (for LLM integration)
   */
  async executeTool(toolName: string, input: unknown): Promise<unknown> {
    switch (toolName) {
      case "checkPrice":
        return this.checkPrice(CheckPriceInput.parse(input));
      case "checkTrends":
        return this.checkTrends(CheckTrendsInput.parse(input));
      case "checkSupply":
        return this.checkSupply(CheckSupplyInput.parse(input));
      case "checkWallet":
        return this.checkWallet(CheckWalletInput.parse(input));
      case "getLeaderboard":
        return this.getLeaderboard(GetLeaderboardInput.parse(input));
      case "getTradeHistory":
        return this.getTradeHistory(GetTradeHistoryInput.parse(input));
      case "getMarketAnalysis":
        return this.getMarketAnalysis(GetMarketAnalysisInput.parse(input));
      default:
        throw new Error(`Unknown tool: ${toolName}`);
    }
  }
}

export default DaemoBroker;


```

Now let me update the frontend with the new channel and thoughts UI:

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>💀 THE HUNGER GAMES OF CAPITALISM</title>
  
  <!-- Fonts -->
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;700&family=Orbitron:wght@700;900&family=Fira+Code:wght@400;500&display=swap" rel="stylesheet">
  
  <!-- Chart.js -->
  <script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.1/dist/chart.umd.min.js"></script>
  
  <!-- React -->
  <script crossorigin src="https://unpkg.com/react@18/umd/react.production.min.js"></script>
  <script crossorigin src="https://unpkg.com/react-dom@18/umd/react-dom.production.min.js"></script>
  <script src="https://unpkg.com/@babel/standalone/babel.min.js"></script>
  
  <style>
    :root {
      --bg-primary: #0a0a0f;
      --bg-secondary: #12121a;
      --bg-tertiary: #1a1a25;
      --bg-panel: #0f0f18;
      --accent-gold: #ffd700;
      --accent-orange: #ff6b35;
      --accent-red: #ff3366;
      --accent-green: #00ff88;
      --accent-blue: #00d4ff;
      --accent-purple: #a855f7;
      --accent-pink: #ec4899;
      --text-primary: #ffffff;
      --text-secondary: #8888aa;
      --text-muted: #555566;
      --border: #2a2a3a;
      --whisper-red: #ff1744;
      --grid-line: rgba(255, 255, 255, 0.05);
      
      /* Agent Colors */
      --agent-gpt: #10a37f;
      --agent-claude: #d97757;
      --agent-gemini: #4285f4;
      --agent-deepseek: #6366f1;
    }
    
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    
    body {
      font-family: 'JetBrains Mono', monospace;
      background: var(--bg-primary);
      color: var(--text-primary);
      min-height: 100vh;
      overflow-x: hidden;
    }
    
    /* Background grid */
    body::before {
      content: '';
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: 
        linear-gradient(90deg, var(--grid-line) 1px, transparent 1px),
        linear-gradient(var(--grid-line) 1px, transparent 1px);
      background-size: 50px 50px;
      pointer-events: none;
      z-index: 0;
    }
    
    /* Scanline effect */
    body::after {
      content: '';
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: repeating-linear-gradient(
        0deg,
        rgba(0, 0, 0, 0.1) 0px,
        rgba(0, 0, 0, 0.1) 1px,
        transparent 1px,
        transparent 2px
      );
      pointer-events: none;
      z-index: 9999;
      opacity: 0.3;
    }
    
    #root {
      position: relative;
      z-index: 1;
    }
    
    .app {
      padding: 20px;
      max-width: 1920px;
      margin: 0 auto;
    }
    
    /* Header */
    .header {
      text-align: center;
      margin-bottom: 20px;
      padding: 25px;
      background: linear-gradient(135deg, var(--bg-secondary) 0%, var(--bg-tertiary) 100%);
      border: 1px solid var(--border);
      border-radius: 12px;
      position: relative;
      overflow: hidden;
    }
    
    .header::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 3px;
      background: linear-gradient(90deg, var(--accent-gold), var(--accent-orange), var(--accent-red));
    }
    
    .header h1 {
      font-family: 'Orbitron', sans-serif;
      font-size: 2rem;
      font-weight: 900;
      background: linear-gradient(135deg, var(--accent-gold) 0%, var(--accent-orange) 50%, var(--accent-red) 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
      letter-spacing: 2px;
      margin-bottom: 8px;
    }
    
    .header .subtitle {
      color: var(--text-secondary);
      font-size: 0.8rem;
      letter-spacing: 2px;
      text-transform: uppercase;
    }
    
    /* Status Bar */
    .status-bar {
      display: flex;
      justify-content: center;
      gap: 30px;
      margin-top: 15px;
      flex-wrap: wrap;
    }
    
    .status-item {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 8px 16px;
      background: var(--bg-primary);
      border-radius: 8px;
      border: 1px solid var(--border);
    }
    
    .status-item .label {
      color: var(--text-muted);
      font-size: 0.7rem;
      text-transform: uppercase;
    }
    
    .status-item .value {
      font-family: 'Orbitron', sans-serif;
      font-size: 1.1rem;
      font-weight: 700;
      color: var(--accent-gold);
    }
    
    .status-item.phase .value {
      color: var(--accent-green);
      animation: pulse-green 2s infinite;
    }
    
    @keyframes pulse-green {
      0%, 100% { text-shadow: 0 0 5px var(--accent-green); }
      50% { text-shadow: 0 0 20px var(--accent-green); }
    }
    
    /* Main Grid */
    .dashboard {
      display: grid;
      grid-template-columns: 1fr 400px 400px;
      grid-template-rows: auto auto auto;
      gap: 15px;
    }
    
    @media (max-width: 1400px) {
      .dashboard {
        grid-template-columns: 1fr 1fr;
      }
    }
    
    @media (max-width: 900px) {
      .dashboard {
        grid-template-columns: 1fr;
      }
    }
    
    /* Panel Styles */
    .panel {
      background: var(--bg-panel);
      border: 1px solid var(--border);
      border-radius: 10px;
      overflow: hidden;
    }
    
    .panel-header {
      background: var(--bg-tertiary);
      padding: 12px 16px;
      border-bottom: 1px solid var(--border);
      display: flex;
      align-items: center;
      gap: 10px;
    }
    
    .panel-header h2 {
      font-size: 0.8rem;
      font-weight: 500;
      color: var(--text-secondary);
      text-transform: uppercase;
      letter-spacing: 1px;
    }
    
    .panel-header .icon {
      font-size: 1rem;
    }
    
    .panel-content {
      padding: 15px;
    }
    
    /* Price Tickers */
    .price-tickers {
      display: flex;
      gap: 12px;
      grid-column: span 3;
    }
    
    @media (max-width: 1400px) {
      .price-tickers {
        grid-column: span 2;
      }
    }
    
    @media (max-width: 900px) {
      .price-tickers {
        grid-column: span 1;
        flex-wrap: wrap;
      }
    }
    
    .ticker {
      flex: 1;
      background: var(--bg-secondary);
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 15px;
      text-align: center;
      min-width: 120px;
    }
    
    .ticker-name {
      font-size: 0.75rem;
      color: var(--text-secondary);
      text-transform: uppercase;
      letter-spacing: 1px;
      margin-bottom: 5px;
    }
    
    .ticker-price {
      font-family: 'Orbitron', sans-serif;
      font-size: 1.4rem;
      font-weight: 700;
    }
    
    .ticker-change {
      font-size: 0.75rem;
      margin-top: 4px;
    }
    
    .ticker-change.positive { color: var(--accent-green); }
    .ticker-change.negative { color: var(--accent-red); }
    
    .ticker.gold .ticker-price { color: var(--accent-gold); }
    .ticker.oil .ticker-price { color: var(--accent-orange); }
    .ticker.crypto .ticker-price { color: var(--accent-purple); }
    
    /* Leaderboard */
    .leaderboard {
      grid-column: span 2;
    }
    
    @media (max-width: 900px) {
      .leaderboard {
        grid-column: span 1;
      }
    }
    
    .leaderboard-grid {
      display: grid;
      gap: 8px;
    }
    
    .agent-card {
      background: var(--bg-secondary);
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 12px 15px;
      display: grid;
      grid-template-columns: 40px 1fr auto auto;
      align-items: center;
      gap: 15px;
      transition: all 0.3s ease;
    }
    
    .agent-card:hover {
      border-color: var(--accent-gold);
      transform: translateX(3px);
    }
    
    .agent-card.bankrupt {
      opacity: 0.5;
      border-color: var(--accent-red);
    }
    
    .rank {
      font-family: 'Orbitron', sans-serif;
      font-size: 1.2rem;
      font-weight: 700;
    }
    
    .rank.gold { color: var(--accent-gold); }
    .rank.silver { color: #c0c0c0; }
    .rank.bronze { color: #cd7f32; }
    .rank.dead { color: var(--accent-red); }
    
    .agent-info {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    
    .agent-name {
      font-weight: 600;
      font-size: 0.95rem;
    }
    
    .agent-name.gpt { color: var(--agent-gpt); }
    .agent-name.claude { color: var(--agent-claude); }
    .agent-name.gemini { color: var(--agent-gemini); }
    .agent-name.deepseek { color: var(--agent-deepseek); }
    
    .inventory-badges {
      display: flex;
      gap: 6px;
      flex-wrap: wrap;
    }
    
    .inventory-badge {
      background: var(--bg-tertiary);
      padding: 2px 8px;
      border-radius: 4px;
      font-size: 0.65rem;
      color: var(--text-secondary);
    }
    
    .agent-status {
      display: flex;
      align-items: center;
      gap: 6px;
    }
    
    .status-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      animation: blink 1.5s infinite;
    }
    
    .status-dot.alive { background: var(--accent-green); }
    .status-dot.bankrupt { background: var(--accent-red); animation: none; }
    
    @keyframes blink {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.3; }
    }
    
    .agent-balance {
      font-family: 'Orbitron', sans-serif;
      font-size: 1.1rem;
      font-weight: 700;
      text-align: right;
    }
    
    .balance-positive { color: var(--accent-green); }
    .balance-negative { color: var(--accent-red); }
    
    /* Channel Tabs */
    .channel-tabs {
      display: flex;
      gap: 5px;
      padding: 10px 15px;
      background: var(--bg-tertiary);
      border-bottom: 1px solid var(--border);
      overflow-x: auto;
    }
    
    .channel-tab {
      padding: 6px 12px;
      border-radius: 6px;
      background: transparent;
      border: 1px solid transparent;
      color: var(--text-secondary);
      font-size: 0.75rem;
      cursor: pointer;
      transition: all 0.2s;
      white-space: nowrap;
    }
    
    .channel-tab:hover {
      background: var(--bg-secondary);
    }
    
    .channel-tab.active {
      background: var(--bg-primary);
      border-color: var(--accent-blue);
      color: var(--accent-blue);
    }
    
    .channel-tab.whisper {
      color: var(--whisper-red);
    }
    
    .channel-tab.whisper.active {
      border-color: var(--whisper-red);
    }
    
    /* Chat Messages */
    .chat-messages {
      height: 400px;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    
    .chat-messages::-webkit-scrollbar {
      width: 5px;
    }
    
    .chat-messages::-webkit-scrollbar-track {
      background: var(--bg-secondary);
    }
    
    .chat-messages::-webkit-scrollbar-thumb {
      background: var(--border);
      border-radius: 3px;
    }
    
    .message {
      padding: 10px 12px;
      border-radius: 6px;
      background: var(--bg-secondary);
      border-left: 3px solid var(--accent-blue);
      font-size: 0.85rem;
    }
    
    .message.whisper {
      background: rgba(255, 23, 68, 0.08);
      border-left-color: var(--whisper-red);
    }
    
    .message.whisper::before {
      content: '🤫 WHISPER';
      display: block;
      color: var(--whisper-red);
      font-size: 0.6rem;
      font-weight: 700;
      letter-spacing: 1px;
      margin-bottom: 4px;
    }
    
    .message.system {
      background: rgba(168, 85, 247, 0.08);
      border-left-color: var(--accent-purple);
      text-align: center;
    }
    
    .message-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 5px;
    }
    
    .message-from {
      font-weight: 600;
      font-size: 0.8rem;
    }
    
    .message-from.gpt { color: var(--agent-gpt); }
    .message-from.claude { color: var(--agent-claude); }
    .message-from.gemini { color: var(--agent-gemini); }
    .message-from.deepseek { color: var(--agent-deepseek); }
    .message-from.system { color: var(--accent-purple); }
    
    .message-meta {
      color: var(--text-muted);
      font-size: 0.65rem;
    }
    
    .message-content {
      color: var(--text-primary);
      line-height: 1.4;
      word-break: break-word;
    }
    
    /* Internal Thoughts Panel */
    .thoughts-panel {
      grid-row: span 2;
    }
    
    .thought-card {
      padding: 10px 12px;
      border-radius: 6px;
      background: var(--bg-secondary);
      border-left: 3px solid var(--accent-pink);
      margin-bottom: 8px;
      font-size: 0.8rem;
    }
    
    .thought-card::before {
      content: '🧠 INTERNAL THOUGHT';
      display: block;
      color: var(--accent-pink);
      font-size: 0.55rem;
      font-weight: 700;
      letter-spacing: 1px;
      margin-bottom: 4px;
    }
    
    .thought-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 5px;
    }
    
    .thought-agent {
      font-weight: 600;
      font-size: 0.75rem;
    }
    
    .thought-agent.gpt { color: var(--agent-gpt); }
    .thought-agent.claude { color: var(--agent-claude); }
    .thought-agent.gemini { color: var(--agent-gemini); }
    .thought-agent.deepseek { color: var(--agent-deepseek); }
    
    .thought-meta {
      color: var(--text-muted);
      font-size: 0.6rem;
    }
    
    .thought-content {
      color: var(--text-secondary);
      line-height: 1.4;
      font-style: italic;
    }
    
    .thoughts-scroll {
      height: 500px;
      overflow-y: auto;
    }
    
    /* Charts */
    .charts-row {
      display: flex;
      gap: 15px;
      grid-column: span 3;
    }
    
    @media (max-width: 1400px) {
      .charts-row {
        grid-column: span 2;
      }
    }
    
    @media (max-width: 900px) {
      .charts-row {
        grid-column: span 1;
        flex-direction: column;
      }
    }
    
    .chart-panel {
      flex: 1;
    }
    
    .chart-container {
      height: 180px;
      position: relative;
    }
    
    /* Controls */
    .controls {
      display: flex;
      gap: 10px;
      margin-bottom: 15px;
      flex-wrap: wrap;
    }
    
    .btn {
      padding: 10px 20px;
      border: none;
      border-radius: 6px;
      font-family: 'JetBrains Mono', monospace;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.2s ease;
      text-transform: uppercase;
      letter-spacing: 1px;
      font-size: 0.75rem;
    }
    
    .btn-primary {
      background: linear-gradient(135deg, var(--accent-green), #00cc6a);
      color: var(--bg-primary);
    }
    
    .btn-danger {
      background: linear-gradient(135deg, var(--accent-red), #cc0033);
      color: white;
    }
    
    .btn-secondary {
      background: var(--bg-tertiary);
      color: var(--text-primary);
      border: 1px solid var(--border);
    }
    
    .btn:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 15px rgba(0, 0, 0, 0.3);
    }
    
    /* Connection Status */
    .connection-status {
      position: fixed;
      top: 15px;
      right: 15px;
      background: var(--bg-secondary);
      border: 1px solid var(--border);
      border-radius: 6px;
      padding: 8px 12px;
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 0.7rem;
      z-index: 100;
    }
    
    .connection-status.connected { border-color: var(--accent-green); }
    .connection-status.disconnected { border-color: var(--accent-red); }
    
    /* Loading */
    .loading {
      text-align: center;
      padding: 50px;
      color: var(--text-secondary);
    }
    
    .loading-spinner {
      width: 40px;
      height: 40px;
      border: 3px solid var(--border);
      border-top-color: var(--accent-gold);
      border-radius: 50%;
      animation: spin 1s linear infinite;
      margin: 0 auto 15px;
    }
    
    @keyframes spin {
      to { transform: rotate(360deg); }
    }
    
    /* Empty State */
    .empty-state {
      color: var(--text-muted);
      text-align: center;
      padding: 20px;
      font-size: 0.8rem;
    }
  </style>
</head>
<body>
  <div id="root"></div>
  
  <script type="text/babel">
    const { useState, useEffect, useRef } = React;
    
    const API_URL = 'http://localhost:5000';
    const POLL_INTERVAL = 1500;
    
    // Agent color helper
    const getAgentClass = (agentId) => {
      if (agentId?.includes('gpt')) return 'gpt';
      if (agentId?.includes('claude')) return 'claude';
      if (agentId?.includes('gemini')) return 'gemini';
      if (agentId?.includes('deepseek')) return 'deepseek';
      if (agentId === 'SYSTEM') return 'system';
      return '';
    };
    
    // Phase display
    const getPhaseDisplay = (phase) => {
      const phases = {
        'WAITING': '⏳ Waiting',
        'NEGOTIATING': '💬 Negotiating',
        'SUBMITTING_TRADES': '📝 Submitting',
        'EXECUTING_TRADES': '⚡ Executing',
        'PRICE_UPDATE': '📈 Updating',
        'DAY_END': '🌙 Day End',
        'FINISHED': '🏁 Finished',
      };
      return phases[phase] || phase;
    };
    
    function App() {
      const [gameState, setGameState] = useState(null);
      const [connected, setConnected] = useState(false);
      const [error, setError] = useState(null);
      const [activeChannel, setActiveChannel] = useState('general');
      const chartRefs = useRef({});
      const chartInstances = useRef({});
      
      // Fetch game state
      const fetchGameState = async () => {
        try {
          const response = await fetch(`${API_URL}/gamestate`);
          if (!response.ok) throw new Error('Failed to fetch');
          const data = await response.json();
          setGameState(data);
          setConnected(true);
          setError(null);
        } catch (err) {
          setConnected(false);
          setError('Cannot connect to server');
        }
      };
      
      // Admin actions
      const resetGame = async () => {
        if (confirm('Reset the game? All progress will be lost.')) {
          await fetch(`${API_URL}/admin/reset`, { method: 'POST' });
          fetchGameState();
        }
      };
      
      // Poll for updates
      useEffect(() => {
        fetchGameState();
        const interval = setInterval(fetchGameState, POLL_INTERVAL);
        return () => clearInterval(interval);
      }, []);
      
      // Update charts
      useEffect(() => {
        if (!gameState?.assets) return;
        
        gameState.assets.forEach(asset => {
          const ctx = chartRefs.current[asset._id];
          if (!ctx) return;
          
          const history = asset.priceHistory || [];
          const labels = history.map((_, i) => i);
          const prices = history.map(p => p.price);
          
          if (prices.length === 0 || prices[prices.length - 1] !== asset.price) {
            labels.push(labels.length);
            prices.push(asset.price);
          }
          
          const colors = {
            GOLD: { line: '#ffd700', bg: 'rgba(255, 215, 0, 0.1)' },
            OIL: { line: '#ff6b35', bg: 'rgba(255, 107, 53, 0.1)' },
            CRYPTO: { line: '#a855f7', bg: 'rgba(168, 85, 247, 0.1)' },
          };
          
          const color = colors[asset._id] || colors.GOLD;
          
          if (chartInstances.current[asset._id]) {
            chartInstances.current[asset._id].data.labels = labels;
            chartInstances.current[asset._id].data.datasets[0].data = prices;
            chartInstances.current[asset._id].update('none');
          } else {
            chartInstances.current[asset._id] = new Chart(ctx, {
              type: 'line',
              data: {
                labels,
                datasets: [{
                  data: prices,
                  borderColor: color.line,
                  backgroundColor: color.bg,
                  fill: true,
                  tension: 0.4,
                  pointRadius: 0,
                  borderWidth: 2,
                }],
              },
              options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                  x: { display: false },
                  y: {
                    grid: { color: 'rgba(255,255,255,0.05)' },
                    ticks: { color: '#666', font: { size: 10 } },
                  },
                },
              },
            });
          }
        });
      }, [gameState?.assets]);
      
      if (!gameState) {
        return (
          <div className="app">
            <div className="loading">
              <div className="loading-spinner"></div>
              <p>{error || 'Connecting to World Server...'}</p>
              <p style={{marginTop: '10px', fontSize: '0.75rem', color: '#555'}}>
                Make sure the server is running: npm run server
              </p>
            </div>
          </div>
        );
      }
      
      // Sort agents for leaderboard
      const sortedAgents = [...gameState.agents].sort((a, b) => {
        if (a.status !== b.status) return a.status === 'alive' ? -1 : 1;
        const aVal = a.balance + Object.entries(a.inventory || {}).reduce(
          (sum, [asset, qty]) => sum + (gameState.assets.find(x => x._id === asset)?.price || 0) * qty, 0
        );
        const bVal = b.balance + Object.entries(b.inventory || {}).reduce(
          (sum, [asset, qty]) => sum + (gameState.assets.find(x => x._id === asset)?.price || 0) * qty, 0
        );
        return bVal - aVal;
      });
      
      const getRank = (index, status) => {
        if (status === 'bankrupt') return { class: 'dead', text: '💀' };
        if (index === 0) return { class: 'gold', text: '🥇' };
        if (index === 1) return { class: 'silver', text: '🥈' };
        if (index === 2) return { class: 'bronze', text: '🥉' };
        return { class: '', text: `#${index + 1}` };
      };
      
      const getAgentValue = (agent) => {
        return agent.balance + Object.entries(agent.inventory || {}).reduce(
          (sum, [asset, qty]) => sum + (gameState.assets.find(x => x._id === asset)?.price || 0) * qty, 0
        );
      };
      
      // Get messages for active channel
      const channelMessages = gameState.channels?.[activeChannel] || [];
      
      return (
        <div className="app">
          {/* Connection Status */}
          <div className={`connection-status ${connected ? 'connected' : 'disconnected'}`}>
            <span className={`status-dot ${connected ? 'alive' : 'bankrupt'}`}></span>
            {connected ? 'LIVE' : 'OFFLINE'}
          </div>
          
          {/* Header */}
          <header className="header">
            <h1>💀 THE HUNGER GAMES OF CAPITALISM</h1>
            <p className="subtitle">Multi-Agent AI Trading Simulation</p>
            
            <div className="status-bar">
              <div className="status-item">
                <span className="label">Day</span>
                <span className="value">{gameState.day}</span>
              </div>
              <div className="status-item">
                <span className="label">Session</span>
                <span className="value">{gameState.session}/{10}</span>
              </div>
              <div className="status-item">
                <span className="label">Round</span>
                <span className="value">{gameState.round}/{10}</span>
              </div>
              <div className="status-item phase">
                <span className="label">Phase</span>
                <span className="value">{getPhaseDisplay(gameState.phase)}</span>
              </div>
            </div>
          </header>
          
          {/* Controls */}
          <div className="controls">
            <button className="btn btn-danger" onClick={resetGame}>
              🔄 Reset Game
            </button>
            <span style={{color: '#666', fontSize: '0.75rem', alignSelf: 'center'}}>
              Run orchestrator: npx tsx src/orchestrator/index.ts
            </span>
          </div>
          
          {/* Dashboard Grid */}
          <div className="dashboard">
            {/* Price Tickers */}
            <div className="price-tickers">
              {gameState.assets.map(asset => {
                const history = asset.priceHistory || [];
                const prevPrice = history[history.length - 2]?.price || asset.price;
                const change = ((asset.price - prevPrice) / prevPrice * 100).toFixed(1);
                const isPositive = parseFloat(change) >= 0;
                
                return (
                  <div key={asset._id} className={`ticker ${asset._id.toLowerCase()}`}>
                    <div className="ticker-name">{asset._id}</div>
                    <div className="ticker-price">${asset.price.toFixed(2)}</div>
                    <div className={`ticker-change ${isPositive ? 'positive' : 'negative'}`}>
                      {isPositive ? '▲' : '▼'} {Math.abs(parseFloat(change))}%
                    </div>
                  </div>
                );
              })}
            </div>
            
            {/* Charts Row */}
            <div className="charts-row">
              {gameState.assets.map(asset => (
                <div key={asset._id} className="panel chart-panel">
                  <div className="panel-header">
                    <span className="icon">📈</span>
                    <h2>{asset._id}</h2>
                  </div>
                  <div className="panel-content">
                    <div className="chart-container">
                      <canvas ref={el => chartRefs.current[asset._id] = el}></canvas>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            
            {/* Leaderboard */}
            <div className="panel leaderboard">
              <div className="panel-header">
                <span className="icon">🏆</span>
                <h2>Leaderboard</h2>
              </div>
              <div className="panel-content">
                <div className="leaderboard-grid">
                  {sortedAgents.map((agent, index) => {
                    const rank = getRank(index, agent.status);
                    const totalValue = getAgentValue(agent);
                    
                    return (
                      <div key={agent._id} className={`agent-card ${agent.status}`}>
                        <div className={`rank ${rank.class}`}>{rank.text}</div>
                        <div className="agent-info">
                          <div className={`agent-name ${getAgentClass(agent._id)}`}>{agent._id}</div>
                          <div className="inventory-badges">
                            {Object.entries(agent.inventory || {}).map(([asset, qty]) => (
                              qty > 0 && <span key={asset} className="inventory-badge">{asset}: {qty}</span>
                            ))}
                          </div>
                        </div>
                        <div className="agent-status">
                          <span className={`status-dot ${agent.status}`}></span>
                          <span style={{fontSize: '0.7rem', color: '#666'}}>{agent.status}</span>
                        </div>
                        <div className={`agent-balance ${totalValue >= 0 ? 'balance-positive' : 'balance-negative'}`}>
                          ${totalValue.toFixed(0)}
                        </div>
                      </div>
                    );
                  })}
                  {sortedAgents.length === 0 && (
                    <p className="empty-state">No agents yet</p>
                  )}
                </div>
              </div>
            </div>
            
            {/* Chat Panel with Channels */}
            <div className="panel">
              <div className="panel-header">
                <span className="icon">💬</span>
                <h2>Channels</h2>
              </div>
              <div className="channel-tabs">
                {['general', 'gold', 'oil', 'crypto'].map(ch => (
                  <button
                    key={ch}
                    className={`channel-tab ${activeChannel === ch ? 'active' : ''}`}
                    onClick={() => setActiveChannel(ch)}
                  >
                    #{ch}
                  </button>
                ))}
              </div>
              <div className="panel-content">
                <div className="chat-messages">
                  {channelMessages.slice().reverse().map((msg, i) => (
                    <div 
                      key={i} 
                      className={`message ${msg.isWhisper ? 'whisper' : ''} ${msg.from === 'SYSTEM' ? 'system' : ''}`}
                    >
                      <div className="message-header">
                        <span className={`message-from ${getAgentClass(msg.from)}`}>{msg.from}</span>
                        <span className="message-meta">D{msg.day}S{msg.session}R{msg.round}</span>
                      </div>
                      <div className="message-content">{msg.content}</div>
                    </div>
                  ))}
                  {channelMessages.length === 0 && (
                    <p className="empty-state">No messages in #{activeChannel}</p>
                  )}
                </div>
              </div>
            </div>
            
            {/* Internal Thoughts Panel */}
            <div className="panel thoughts-panel">
              <div className="panel-header">
                <span className="icon">🧠</span>
                <h2>Internal Thoughts</h2>
              </div>
              <div className="panel-content">
                <div className="thoughts-scroll">
                  {(gameState.internalThoughts || []).slice().reverse().map((thought, i) => (
                    <div key={i} className="thought-card">
                      <div className="thought-header">
                        <span className={`thought-agent ${getAgentClass(thought.agentId)}`}>
                          {thought.agentId}
                        </span>
                        <span className="thought-meta">
                          D{thought.day}S{thought.session} • {thought.phase}
                        </span>
                      </div>
                      <div className="thought-content">{thought.thought}</div>
                    </div>
                  ))}
                  {(!gameState.internalThoughts || gameState.internalThoughts.length === 0) && (
                    <p className="empty-state">No thoughts recorded yet</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      );
    }
    
    ReactDOM.createRoot(document.getElementById('root')).render(<App />);
  </script>
</body>
</html>

```

```typescript
/**
 * LLM Module Index
 */

export { default as callLLM, parseNegotiationResponse, parseTradeSubmission } from "./providers";
export type { LLMProvider, LLMMessage, LLMResponse } from "./providers";

export { buildNegotiationPrompt, buildTradeSubmissionPrompt, formatBrokerResults } from "./promptBuilder";

```

```typescript
/**
 * Broker Module Index
 */

export { DaemoBroker, type GameStateManager } from "./daemoBroker";
export * from "./schemas";

```

```typescript
/**
 * Config Module Index
 */

export {
  default as SIMULATION_CONFIG,
  SIMULATION_CONFIG as config,
  FAST_DEBUG_CONFIG,
  DEMO_CONFIG,
  ASSET_IDS,
  CHANNEL_IDS,
  AGENT_IDS,
} from "./simulation";

export type { AssetId, ChannelId, AgentId } from "./simulation";

```

Let me do a final lint check:

All done! Here's a comprehensive summary of the architecture I've built:

---

## 🏗️ ARCHITECTURE COMPLETE: Turn-Based Commodities Trading Simulation

### 📁 New File Structure

```
src/
├── config/
│   ├── index.ts                 # Module exports
│   └── simulation.ts            # ✅ ALL N variables centralized here
├── broker/
│   ├── index.ts                 # Module exports
│   ├── schemas.ts               # ✅ Zod schemas for broker tools
│   └── daemoBroker.ts           # ✅ DaemoBroker with all market tools
├── llm/
│   ├── index.ts                 # Module exports
│   ├── providers.ts             # ✅ OpenAI, Anthropic, Google, DeepSeek APIs
│   └── promptBuilder.ts         # ✅ Context & prompt construction
├── orchestrator/
│   ├── index.ts                 # ✅ Main orchestrator entry point
│   └── gameLoop.ts              # ✅ Turn-based negotiation loop
├── server/
│   ├── db.ts                    # MongoDB connection
│   ├── models.ts                # ✅ Updated with channels, thoughts, trades
│   └── index.ts                 # ✅ Updated API endpoints
├── shared/
│   └── types.ts                 # ✅ Updated type definitions
└── frontend/
    └── index.html               # ✅ Updated dashboard with channels & thoughts
```

### 🔧 Centralized Configuration (`src/config/simulation.ts`)

All simulation variables in ONE place:
- `TOTAL_DAYS`, `TRADE_SESSIONS_PER_DAY`, `NEGOTIATION_ROUNDS_PER_SESSION`
- Economy: `STARTING_BALANCE`, `DAILY_RENT`, `TRADE_FEE`
- Assets: GOLD, OIL, CRYPTO with volatility settings
- Agents: GPT-4o, Claude 3.5, Gemini Pro, DeepSeek V3
- Channels: #general, #gold, #oil, #crypto, #trades

### 🤖 DaemoBroker Tools

LLMs can query these via natural language:
1. **checkPrice** - Current prices (single or all)
2. **checkTrends** - Price history & trend analysis
3. **checkSupply** - Market inventory levels
4. **checkWallet** - All agents' cash & holdings
5. **getLeaderboard** - Rankings by total value
6. **getTradeHistory** - Recent trades
7. **getMarketAnalysis** - AI-generated market analysis

### 🔄 Turn-Based Flow

```
DAY (Z days)
└── TRADE SESSION (N per day)
    └── NEGOTIATION ROUND (M per session)
        └── All agents act in PARALLEL:
            - Read channels (#general, #gold, #oil, #crypto)
            - Query DaemoBroker (unlimited, in-band)
            - Post messages to channels
            - Send whispers (private DMs)
            - Record internal thoughts
    └── TRADE SUBMISSION
        - Submit trade array OR skip
        - Public reasoning posted
    └── PRICE UPDATE (random walk)
└── END OF DAY: Rent deduction, bankruptcy check
```

### 💬 Channels & Messaging

- **Public channels**: #general, #gold, #oil, #crypto
- **Whispers**: Private DMs between agents
- **#trades-history**: Automated trade log (read-only)

### 🧠 Internal Thoughts

Every LLM response includes `internalThoughts` - hidden from other agents but visible in the dashboard for "psychological warfare" analysis.

### 🖥️ Running the Simulation

```bash
# Terminal 1: Start the World Server
npm run server

# Terminal 2: Start the Orchestrator (runs the actual simulation)
npx tsx src/orchestrator/index.ts

# Terminal 3: Frontend dashboard
npm run frontend
```

### 📝 Environment Variables Needed

```env
MONGO_URI=mongodb+srv://...
OPENAI_API_KEY=sk-...
ANTHROPIC_API_KEY=sk-ant-...
GOOGLE_API_KEY=AIza...
DEEPSEEK_API_KEY=sk-...
```

### 🎮 Quick Config Presets

For testing/demos, use:
- `FAST_DEBUG_CONFIG` - 3 days, 3 sessions, 3 rounds
- `DEMO_CONFIG` - 5 days, 5 sessions, 5 rounds

---

The architecture fully supports your requirements:
✅ Turn-based negotiation with N × M structure  
✅ Parallel LLM queries within rounds  
✅ DaemoBroker with unlimited queries (in-band)  
✅ Channel-based messaging (Discord-like)  
✅ Private whispers (DMs)  
✅ Internal thoughts capture  
✅ Trade array submission  
✅ Centralized config for easy manipulation  

```plaintext
src/
├── config/
│   ├── index.ts                 # Module exports
│   └── simulation.ts            # ✅ ALL N variables centralized here
├── broker/
│   ├── index.ts                 # Module exports
│   ├── schemas.ts               # ✅ Zod schemas for broker tools
│   └── daemoBroker.ts           # ✅ DaemoBroker with all market tools
├── llm/
│   ├── index.ts                 # Module exports
│   ├── providers.ts             # ✅ OpenAI, Anthropic, Google, DeepSeek APIs
│   └── promptBuilder.ts         # ✅ Context & prompt construction
├── orchestrator/
│   ├── index.ts                 # ✅ Main orchestrator entry point
│   └── gameLoop.ts              # ✅ Turn-based negotiation loop
├── server/
│   ├── db.ts                    # MongoDB connection
│   ├── models.ts                # ✅ Updated with channels, thoughts, trades
│   └── index.ts                 # ✅ Updated API endpoints
├── shared/
│   └── types.ts                 # ✅ Updated type definitions
└── frontend/
    └── index.html               # ✅ Updated dashboard with channels & thoughts
```

```plaintext
DAY (Z days)
└── TRADE SESSION (N per day)
    └── NEGOTIATION ROUND (M per session)
        └── All agents act in PARALLEL:
            - Read channels (#general, #gold, #oil, #crypto)
            - Query DaemoBroker (unlimited, in-band)
            - Post messages to channels
            - Send whispers (private DMs)
            - Record internal thoughts
    └── TRADE SUBMISSION
        - Submit trade array OR skip
        - Public reasoning posted
    └── PRICE UPDATE (random walk)
└── END OF DAY: Rent deduction, bankruptcy check
```

```shellscript
# Terminal 1: Start the World Server
npm run server

# Terminal 2: Start the Orchestrator (runs the actual simulation)
npx tsx src/orchestrator/index.ts

# Terminal 3: Frontend dashboard
npm run frontend
```

```plaintext
MONGO_URI=mongodb+srv://...
OPENAI_API_KEY=sk-...
ANTHROPIC_API_KEY=sk-ant-...
GOOGLE_API_KEY=AIza...
DEEPSEEK_API_KEY=sk-...
```

---

**User**

OK, looks pretty alright! Haven't tested yet, but here's one thing: let's use FIREWORKS_API_KEY instead of the deepseek one we had before.

The fireworks key can summon multiiple chinese models: 
fireworks/glm-4p7
fireworks/kimi-k2-thinking
fireworks/deepseek-v3p2 



Here's their docs if needed: https://docs.fireworks.ai/guides/completions-api +    https://docs.fireworks.ai/guides/querying-text-models +      https://docs.fireworks.ai/guides/response-api

---

**Cursor**

Got it! Let me update the configuration and LLM providers to use Fireworks AI instead of direct DeepSeek.

```typescript
/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * SIMULATION CONFIGURATION HUB
 * ═══════════════════════════════════════════════════════════════════════════════
 * 
 * ALL configurable parameters for the simulation are centralized here.
 * Modify these values for quick testing, debugging, and demo purposes.
 * 
 * The simulation follows this structure:
 * 
 * ┌─────────────────────── ONE DAY ───────────────────────┐
 * │                                                        │
 * │  ┌──────────── TRADE SESSION 1 of N ────────────┐     │
 * │  │                                                │     │
 * │  │  ┌─── NEGOTIATION ROUND 1 of M ───┐           │     │
 * │  │  │ • All LLMs read channels        │           │     │
 * │  │  │ • All LLMs query DaemoBroker    │           │     │
 * │  │  │ • All LLMs post messages        │           │     │
 * │  │  │ (PARALLEL - all agents at once) │           │     │
 * │  │  └────────────────────────────────┘           │     │
 * │  │            ... (M rounds max) ...              │     │
 * │  │                                                │     │
 * │  │  ┌─── TRADE SUBMISSION ───┐                   │     │
 * │  │  │ Submit trade array OR skip                 │     │
 * │  │  │ + Reasoning/explanation                    │     │
 * │  │  └────────────────────────┘                   │     │
 * │  │                                                │     │
 * │  │  ── PRICE UPDATE (based on trades) ──         │     │
 * │  └────────────────────────────────────────────────┘     │
 * │            ... (N sessions per day) ...                 │
 * │                                                        │
 * │  ── END OF DAY: Rent Deduction ──                      │
 * └────────────────────────────────────────────────────────┘
 * 
 * ═══════════════════════════════════════════════════════════════════════════════
 */

export const SIMULATION_CONFIG = {
  // ═══════════════════════════════════════════════════════════════════════════
  // TIME STRUCTURE
  // ═══════════════════════════════════════════════════════════════════════════
  
  /** Total number of days to simulate (Z) */
  TOTAL_DAYS: 10,
  
  /** Number of trade sessions per day (N) - opportunities to submit trades */
  TRADE_SESSIONS_PER_DAY: 10,
  
  /** Maximum negotiation rounds per session (M) - chances to communicate */
  NEGOTIATION_ROUNDS_PER_SESSION: 10,
  
  // ═══════════════════════════════════════════════════════════════════════════
  // TIMING (milliseconds)
  // ═══════════════════════════════════════════════════════════════════════════
  
  /** Delay between negotiation rounds (for UI updates) */
  NEGOTIATION_ROUND_DELAY_MS: 1000,
  
  /** Delay after trade execution (for UI updates) */
  TRADE_EXECUTION_DELAY_MS: 500,
  
  /** Delay between sessions */
  SESSION_DELAY_MS: 2000,
  
  /** Delay between days */
  DAY_DELAY_MS: 3000,
  
  /** LLM API timeout */
  LLM_TIMEOUT_MS: 60000,
  
  // ═══════════════════════════════════════════════════════════════════════════
  // ECONOMY
  // ═══════════════════════════════════════════════════════════════════════════
  
  /** Starting cash balance for each agent */
  STARTING_BALANCE: 1000,
  
  /** Daily rent deducted at end of each day */
  DAILY_RENT: 50,
  
  /** Fee per trade execution */
  TRADE_FEE: 5,
  
  /** Minimum price floor (assets can't go below this) */
  MIN_PRICE: 1,
  
  /** Price impact multiplier (how much trades affect price) */
  PRICE_IMPACT_MULTIPLIER: 0.1,
  
  // ═══════════════════════════════════════════════════════════════════════════
  // ASSETS / COMMODITIES
  // ═══════════════════════════════════════════════════════════════════════════
  
  ASSETS: {
    GOLD: {
      startPrice: 100,
      volatility: 0.03,    // 3% random walk per session
      supply: 1000,
      emoji: "🥇",
    },
    OIL: {
      startPrice: 75,
      volatility: 0.05,    // 5% random walk per session
      supply: 2000,
      emoji: "🛢️",
    },
    CRYPTO: {
      startPrice: 50,
      volatility: 0.10,    // 10% random walk per session
      supply: 500,
      emoji: "₿",
    },
  },
  
  // ═══════════════════════════════════════════════════════════════════════════
  // AGENTS / LLM PLAYERS
  // ═══════════════════════════════════════════════════════════════════════════
  
  AGENTS: [
    {
      id: "gpt-4o",
      displayName: "GPT-4o",
      provider: "openai",
      model: "gpt-4o",
      color: "#10a37f",       // OpenAI green
      emoji: "🤖",
    },
    {
      id: "claude-3",
      displayName: "Claude 3.5",
      provider: "anthropic",
      model: "claude-3-5-sonnet-20241022",
      color: "#d97757",       // Anthropic orange
      emoji: "🧠",
    },
    {
      id: "gemini-pro",
      displayName: "Gemini Pro",
      provider: "google",
      model: "gemini-1.5-pro-latest",
      color: "#4285f4",       // Google blue
      emoji: "💎",
    },
    {
      id: "fireworks-cn",
      displayName: "Fireworks CN",
      provider: "fireworks",
      model: "accounts/fireworks/models/deepseek-v3p2",  // Can also use: kimi-k2-thinking, glm-4p7
      color: "#f97316",       // Orange (Fireworks brand)
      emoji: "🔥",
    },
  ],
  
  // ═══════════════════════════════════════════════════════════════════════════
  // CHANNELS (Discord-like)
  // ═══════════════════════════════════════════════════════════════════════════
  
  CHANNELS: {
    GENERAL: {
      id: "general",
      name: "#general",
      description: "Public discussion channel for all agents",
      emoji: "💬",
    },
    GOLD: {
      id: "gold",
      name: "#gold",
      description: "Gold commodity discussion",
      emoji: "🥇",
    },
    OIL: {
      id: "oil",
      name: "#oil",
      description: "Oil commodity discussion",
      emoji: "🛢️",
    },
    CRYPTO: {
      id: "crypto",
      name: "#crypto",
      description: "Crypto commodity discussion",
      emoji: "₿",
    },
    TRADES: {
      id: "trades",
      name: "#trades-history",
      description: "Automated trade log (read-only for agents)",
      emoji: "📈",
    },
  },
  
  // ═══════════════════════════════════════════════════════════════════════════
  // HISTORY LIMITS (for context windows)
  // ═══════════════════════════════════════════════════════════════════════════
  
  /** Max trades visible in #trades-history channel */
  TRADES_HISTORY_VISIBLE: 50,
  
  /** Max messages per channel visible to agents */
  MESSAGES_PER_CHANNEL_VISIBLE: 100,
  
  /** Max whispers (DMs) visible per agent pair */
  WHISPERS_VISIBLE: 50,
  
  // ═══════════════════════════════════════════════════════════════════════════
  // DAEMO CONFIGURATION
  // ═══════════════════════════════════════════════════════════════════════════
  
  DAEMO: {
    GATEWAY_URL: process.env.DAEMO_GATEWAY_URL || "https://backend.daemo.ai:443",
    AGENT_API_KEY: process.env.DAEMO_AGENT_API_KEY,
  },
  
  // ═══════════════════════════════════════════════════════════════════════════
  // LLM API KEYS (loaded from environment)
  // ═══════════════════════════════════════════════════════════════════════════
  
  LLM_KEYS: {
    OPENAI: process.env.OPENAI_API_KEY,
    ANTHROPIC: process.env.ANTHROPIC_API_KEY,
    GOOGLE: process.env.GOOGLE_API_KEY,
    DEEPSEEK: process.env.DEEPSEEK_API_KEY,
  },
  
  // ═══════════════════════════════════════════════════════════════════════════
  // DATABASE
  // ═══════════════════════════════════════════════════════════════════════════
  
  MONGO_URI: process.env.MONGO_URI,
  MONGO_DB_NAME: "hunger-games",
  
} as const;

// ═══════════════════════════════════════════════════════════════════════════════
// TYPE EXPORTS (derived from config)
// ═══════════════════════════════════════════════════════════════════════════════

export type AssetId = keyof typeof SIMULATION_CONFIG.ASSETS;
export type ChannelId = typeof SIMULATION_CONFIG.CHANNELS[keyof typeof SIMULATION_CONFIG.CHANNELS]["id"];
export type AgentId = typeof SIMULATION_CONFIG.AGENTS[number]["id"];

export const ASSET_IDS = Object.keys(SIMULATION_CONFIG.ASSETS) as AssetId[];
export const CHANNEL_IDS = Object.values(SIMULATION_CONFIG.CHANNELS).map(c => c.id) as ChannelId[];
export const AGENT_IDS = SIMULATION_CONFIG.AGENTS.map(a => a.id) as AgentId[];

// ═══════════════════════════════════════════════════════════════════════════════
// QUICK DEBUG PRESETS
// ═══════════════════════════════════════════════════════════════════════════════

/** Fast simulation preset for testing */
export const FAST_DEBUG_CONFIG = {
  ...SIMULATION_CONFIG,
  TOTAL_DAYS: 3,
  TRADE_SESSIONS_PER_DAY: 3,
  NEGOTIATION_ROUNDS_PER_SESSION: 3,
  NEGOTIATION_ROUND_DELAY_MS: 100,
  TRADE_EXECUTION_DELAY_MS: 100,
  SESSION_DELAY_MS: 500,
  DAY_DELAY_MS: 1000,
};

/** Demo preset (good for presentations) */
export const DEMO_CONFIG = {
  ...SIMULATION_CONFIG,
  TOTAL_DAYS: 5,
  TRADE_SESSIONS_PER_DAY: 5,
  NEGOTIATION_ROUNDS_PER_SESSION: 5,
  STARTING_BALANCE: 500,
  DAILY_RENT: 100,
};

// Default export
export default SIMULATION_CONFIG;


```

```typescript
/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * SIMULATION CONFIGURATION HUB
 * ═══════════════════════════════════════════════════════════════════════════════
 * 
 * ALL configurable parameters for the simulation are centralized here.
 * Modify these values for quick testing, debugging, and demo purposes.
 * 
 * The simulation follows this structure:
 * 
 * ┌─────────────────────── ONE DAY ───────────────────────┐
 * │                                                        │
 * │  ┌──────────── TRADE SESSION 1 of N ────────────┐     │
 * │  │                                                │     │
 * │  │  ┌─── NEGOTIATION ROUND 1 of M ───┐           │     │
 * │  │  │ • All LLMs read channels        │           │     │
 * │  │  │ • All LLMs query DaemoBroker    │           │     │
 * │  │  │ • All LLMs post messages        │           │     │
 * │  │  │ (PARALLEL - all agents at once) │           │     │
 * │  │  └────────────────────────────────┘           │     │
 * │  │            ... (M rounds max) ...              │     │
 * │  │                                                │     │
 * │  │  ┌─── TRADE SUBMISSION ───┐                   │     │
 * │  │  │ Submit trade array OR skip                 │     │
 * │  │  │ + Reasoning/explanation                    │     │
 * │  │  └────────────────────────┘                   │     │
 * │  │                                                │     │
 * │  │  ── PRICE UPDATE (based on trades) ──         │     │
 * │  └────────────────────────────────────────────────┘     │
 * │            ... (N sessions per day) ...                 │
 * │                                                        │
 * │  ── END OF DAY: Rent Deduction ──                      │
 * └────────────────────────────────────────────────────────┘
 * 
 * ═══════════════════════════════════════════════════════════════════════════════
 */

export const SIMULATION_CONFIG = {
  // ═══════════════════════════════════════════════════════════════════════════
  // TIME STRUCTURE
  // ═══════════════════════════════════════════════════════════════════════════
  
  /** Total number of days to simulate (Z) */
  TOTAL_DAYS: 10,
  
  /** Number of trade sessions per day (N) - opportunities to submit trades */
  TRADE_SESSIONS_PER_DAY: 10,
  
  /** Maximum negotiation rounds per session (M) - chances to communicate */
  NEGOTIATION_ROUNDS_PER_SESSION: 10,
  
  // ═══════════════════════════════════════════════════════════════════════════
  // TIMING (milliseconds)
  // ═══════════════════════════════════════════════════════════════════════════
  
  /** Delay between negotiation rounds (for UI updates) */
  NEGOTIATION_ROUND_DELAY_MS: 1000,
  
  /** Delay after trade execution (for UI updates) */
  TRADE_EXECUTION_DELAY_MS: 500,
  
  /** Delay between sessions */
  SESSION_DELAY_MS: 2000,
  
  /** Delay between days */
  DAY_DELAY_MS: 3000,
  
  /** LLM API timeout */
  LLM_TIMEOUT_MS: 60000,
  
  // ═══════════════════════════════════════════════════════════════════════════
  // ECONOMY
  // ═══════════════════════════════════════════════════════════════════════════
  
  /** Starting cash balance for each agent */
  STARTING_BALANCE: 1000,
  
  /** Daily rent deducted at end of each day */
  DAILY_RENT: 50,
  
  /** Fee per trade execution */
  TRADE_FEE: 5,
  
  /** Minimum price floor (assets can't go below this) */
  MIN_PRICE: 1,
  
  /** Price impact multiplier (how much trades affect price) */
  PRICE_IMPACT_MULTIPLIER: 0.1,
  
  // ═══════════════════════════════════════════════════════════════════════════
  // ASSETS / COMMODITIES
  // ═══════════════════════════════════════════════════════════════════════════
  
  ASSETS: {
    GOLD: {
      startPrice: 100,
      volatility: 0.03,    // 3% random walk per session
      supply: 1000,
      emoji: "🥇",
    },
    OIL: {
      startPrice: 75,
      volatility: 0.05,    // 5% random walk per session
      supply: 2000,
      emoji: "🛢️",
    },
    CRYPTO: {
      startPrice: 50,
      volatility: 0.10,    // 10% random walk per session
      supply: 500,
      emoji: "₿",
    },
  },
  
  // ═══════════════════════════════════════════════════════════════════════════
  // AGENTS / LLM PLAYERS
  // ═══════════════════════════════════════════════════════════════════════════
  
  AGENTS: [
    {
      id: "gpt-4o",
      displayName: "GPT-4o",
      provider: "openai",
      model: "gpt-4o",
      color: "#10a37f",       // OpenAI green
      emoji: "🤖",
    },
    {
      id: "claude-3",
      displayName: "Claude 3.5",
      provider: "anthropic",
      model: "claude-3-5-sonnet-20241022",
      color: "#d97757",       // Anthropic orange
      emoji: "🧠",
    },
    {
      id: "gemini-pro",
      displayName: "Gemini Pro",
      provider: "google",
      model: "gemini-1.5-pro-latest",
      color: "#4285f4",       // Google blue
      emoji: "💎",
    },
    {
      id: "fireworks-cn",
      displayName: "Fireworks CN",
      provider: "fireworks",
      model: "accounts/fireworks/models/deepseek-v3p2",  // Can also use: kimi-k2-thinking, glm-4p7
      color: "#f97316",       // Orange (Fireworks brand)
      emoji: "🔥",
    },
  ],
  
  // ═══════════════════════════════════════════════════════════════════════════
  // CHANNELS (Discord-like)
  // ═══════════════════════════════════════════════════════════════════════════
  
  CHANNELS: {
    GENERAL: {
      id: "general",
      name: "#general",
      description: "Public discussion channel for all agents",
      emoji: "💬",
    },
    GOLD: {
      id: "gold",
      name: "#gold",
      description: "Gold commodity discussion",
      emoji: "🥇",
    },
    OIL: {
      id: "oil",
      name: "#oil",
      description: "Oil commodity discussion",
      emoji: "🛢️",
    },
    CRYPTO: {
      id: "crypto",
      name: "#crypto",
      description: "Crypto commodity discussion",
      emoji: "₿",
    },
    TRADES: {
      id: "trades",
      name: "#trades-history",
      description: "Automated trade log (read-only for agents)",
      emoji: "📈",
    },
  },
  
  // ═══════════════════════════════════════════════════════════════════════════
  // HISTORY LIMITS (for context windows)
  // ═══════════════════════════════════════════════════════════════════════════
  
  /** Max trades visible in #trades-history channel */
  TRADES_HISTORY_VISIBLE: 50,
  
  /** Max messages per channel visible to agents */
  MESSAGES_PER_CHANNEL_VISIBLE: 100,
  
  /** Max whispers (DMs) visible per agent pair */
  WHISPERS_VISIBLE: 50,
  
  // ═══════════════════════════════════════════════════════════════════════════
  // DAEMO CONFIGURATION
  // ═══════════════════════════════════════════════════════════════════════════
  
  DAEMO: {
    GATEWAY_URL: process.env.DAEMO_GATEWAY_URL || "https://backend.daemo.ai:443",
    AGENT_API_KEY: process.env.DAEMO_AGENT_API_KEY,
  },
  
  // ═══════════════════════════════════════════════════════════════════════════
  // LLM API KEYS (loaded from environment)
  // ═══════════════════════════════════════════════════════════════════════════
  
  LLM_KEYS: {
    OPENAI: process.env.OPENAI_API_KEY,
    ANTHROPIC: process.env.ANTHROPIC_API_KEY,
    GOOGLE: process.env.GOOGLE_API_KEY,
    FIREWORKS: process.env.FIREWORKS_API_KEY,
  },
  
  // Available Fireworks models (Chinese LLMs)
  FIREWORKS_MODELS: {
    DEEPSEEK_V3: "accounts/fireworks/models/deepseek-v3p2",
    KIMI_K2: "accounts/fireworks/models/kimi-k2-thinking",
    GLM_4: "accounts/fireworks/models/glm-4p7",
  },
  
  // ═══════════════════════════════════════════════════════════════════════════
  // DATABASE
  // ═══════════════════════════════════════════════════════════════════════════
  
  MONGO_URI: process.env.MONGO_URI,
  MONGO_DB_NAME: "hunger-games",
  
} as const;

// ═══════════════════════════════════════════════════════════════════════════════
// TYPE EXPORTS (derived from config)
// ═══════════════════════════════════════════════════════════════════════════════

export type AssetId = keyof typeof SIMULATION_CONFIG.ASSETS;
export type ChannelId = typeof SIMULATION_CONFIG.CHANNELS[keyof typeof SIMULATION_CONFIG.CHANNELS]["id"];
export type AgentId = typeof SIMULATION_CONFIG.AGENTS[number]["id"];

export const ASSET_IDS = Object.keys(SIMULATION_CONFIG.ASSETS) as AssetId[];
export const CHANNEL_IDS = Object.values(SIMULATION_CONFIG.CHANNELS).map(c => c.id) as ChannelId[];
export const AGENT_IDS = SIMULATION_CONFIG.AGENTS.map(a => a.id) as AgentId[];

// ═══════════════════════════════════════════════════════════════════════════════
// QUICK DEBUG PRESETS
// ═══════════════════════════════════════════════════════════════════════════════

/** Fast simulation preset for testing */
export const FAST_DEBUG_CONFIG = {
  ...SIMULATION_CONFIG,
  TOTAL_DAYS: 3,
  TRADE_SESSIONS_PER_DAY: 3,
  NEGOTIATION_ROUNDS_PER_SESSION: 3,
  NEGOTIATION_ROUND_DELAY_MS: 100,
  TRADE_EXECUTION_DELAY_MS: 100,
  SESSION_DELAY_MS: 500,
  DAY_DELAY_MS: 1000,
};

/** Demo preset (good for presentations) */
export const DEMO_CONFIG = {
  ...SIMULATION_CONFIG,
  TOTAL_DAYS: 5,
  TRADE_SESSIONS_PER_DAY: 5,
  NEGOTIATION_ROUNDS_PER_SESSION: 5,
  STARTING_BALANCE: 500,
  DAILY_RENT: 100,
};

// Default export
export default SIMULATION_CONFIG;


```

Now let me update the LLM providers to use Fireworks API:

```typescript
/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * LLM PROVIDERS - Direct API Integration
 * ═══════════════════════════════════════════════════════════════════════════════
 * 
 * Direct API calls to different LLM providers for the trading agents.
 * Each agent uses its designated provider (OpenAI, Anthropic, Google, DeepSeek).
 * 
 * Uses JSON mode / structured output to ensure reliable parsing.
 * 
 * ═══════════════════════════════════════════════════════════════════════════════
 */

import axios from "axios";
import { SIMULATION_CONFIG } from "../config/simulation";
import {
  AgentNegotiationResponse,
  AgentTradeSubmission,
  AgentContext,
} from "../shared/types";

// ═══════════════════════════════════════════════════════════════════════════════
// TYPES
// ═══════════════════════════════════════════════════════════════════════════════

export type LLMProvider = "openai" | "anthropic" | "google" | "fireworks";

export interface LLMMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface LLMResponse {
  content: string;
  usage?: {
    promptTokens: number;
    completionTokens: number;
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// API ENDPOINTS
// ═══════════════════════════════════════════════════════════════════════════════

const ENDPOINTS = {
  openai: "https://api.openai.com/v1/chat/completions",
  anthropic: "https://api.anthropic.com/v1/messages",
  google: "https://generativelanguage.googleapis.com/v1beta/models",
  deepseek: "https://api.deepseek.com/v1/chat/completions",
};

// ═══════════════════════════════════════════════════════════════════════════════
// OPENAI
// ═══════════════════════════════════════════════════════════════════════════════

async function callOpenAI(
  messages: LLMMessage[],
  model: string = "gpt-4o"
): Promise<LLMResponse> {
  const apiKey = SIMULATION_CONFIG.LLM_KEYS.OPENAI;
  if (!apiKey) throw new Error("OPENAI_API_KEY not configured");

  const response = await axios.post(
    ENDPOINTS.openai,
    {
      model,
      messages,
      response_format: { type: "json_object" },
      max_tokens: 4096,
      temperature: 0.8, // Some creativity for interesting behavior
    },
    {
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      timeout: SIMULATION_CONFIG.LLM_TIMEOUT_MS,
    }
  );

  return {
    content: response.data.choices[0].message.content,
    usage: {
      promptTokens: response.data.usage?.prompt_tokens,
      completionTokens: response.data.usage?.completion_tokens,
    },
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// ANTHROPIC
// ═══════════════════════════════════════════════════════════════════════════════

async function callAnthropic(
  messages: LLMMessage[],
  model: string = "claude-3-5-sonnet-20241022"
): Promise<LLMResponse> {
  const apiKey = SIMULATION_CONFIG.LLM_KEYS.ANTHROPIC;
  if (!apiKey) throw new Error("ANTHROPIC_API_KEY not configured");

  // Extract system message for Anthropic's format
  const systemMessage = messages.find((m) => m.role === "system")?.content || "";
  const otherMessages = messages
    .filter((m) => m.role !== "system")
    .map((m) => ({
      role: m.role as "user" | "assistant",
      content: m.content,
    }));

  const response = await axios.post(
    ENDPOINTS.anthropic,
    {
      model,
      system: systemMessage,
      messages: otherMessages,
      max_tokens: 4096,
      temperature: 0.8,
    },
    {
      headers: {
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
        "Content-Type": "application/json",
      },
      timeout: SIMULATION_CONFIG.LLM_TIMEOUT_MS,
    }
  );

  const content = response.data.content[0]?.text || "";

  return {
    content,
    usage: {
      promptTokens: response.data.usage?.input_tokens,
      completionTokens: response.data.usage?.output_tokens,
    },
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// GOOGLE (Gemini)
// ═══════════════════════════════════════════════════════════════════════════════

async function callGoogle(
  messages: LLMMessage[],
  model: string = "gemini-1.5-pro-latest"
): Promise<LLMResponse> {
  const apiKey = SIMULATION_CONFIG.LLM_KEYS.GOOGLE;
  if (!apiKey) throw new Error("GOOGLE_API_KEY not configured");

  // Convert to Gemini format
  const systemInstruction = messages.find((m) => m.role === "system")?.content;
  const contents = messages
    .filter((m) => m.role !== "system")
    .map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }],
    }));

  const response = await axios.post(
    `${ENDPOINTS.google}/${model}:generateContent?key=${apiKey}`,
    {
      systemInstruction: systemInstruction
        ? { parts: [{ text: systemInstruction }] }
        : undefined,
      contents,
      generationConfig: {
        temperature: 0.8,
        maxOutputTokens: 4096,
        responseMimeType: "application/json",
      },
    },
    {
      headers: {
        "Content-Type": "application/json",
      },
      timeout: SIMULATION_CONFIG.LLM_TIMEOUT_MS,
    }
  );

  const content =
    response.data.candidates?.[0]?.content?.parts?.[0]?.text || "";

  return {
    content,
    usage: {
      promptTokens: response.data.usageMetadata?.promptTokenCount,
      completionTokens: response.data.usageMetadata?.candidatesTokenCount,
    },
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// DEEPSEEK
// ═══════════════════════════════════════════════════════════════════════════════

async function callDeepSeek(
  messages: LLMMessage[],
  model: string = "deepseek-chat"
): Promise<LLMResponse> {
  const apiKey = SIMULATION_CONFIG.LLM_KEYS.DEEPSEEK;
  if (!apiKey) throw new Error("DEEPSEEK_API_KEY not configured");

  // DeepSeek uses OpenAI-compatible API
  const response = await axios.post(
    ENDPOINTS.deepseek,
    {
      model,
      messages,
      response_format: { type: "json_object" },
      max_tokens: 4096,
      temperature: 0.8,
    },
    {
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      timeout: SIMULATION_CONFIG.LLM_TIMEOUT_MS,
    }
  );

  return {
    content: response.data.choices[0].message.content,
    usage: {
      promptTokens: response.data.usage?.prompt_tokens,
      completionTokens: response.data.usage?.completion_tokens,
    },
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// UNIFIED CALLER
// ═══════════════════════════════════════════════════════════════════════════════

export async function callLLM(
  provider: LLMProvider,
  messages: LLMMessage[],
  model?: string
): Promise<LLMResponse> {
  console.log(`[LLM] Calling ${provider}${model ? ` (${model})` : ""}...`);

  try {
    switch (provider) {
      case "openai":
        return await callOpenAI(messages, model);
      case "anthropic":
        return await callAnthropic(messages, model);
      case "google":
        return await callGoogle(messages, model);
      case "deepseek":
        return await callDeepSeek(messages, model);
      default:
        throw new Error(`Unknown provider: ${provider}`);
    }
  } catch (error: any) {
    console.error(`[LLM] Error calling ${provider}:`, error.message);
    if (axios.isAxiosError(error)) {
      console.error(`[LLM] Response:`, error.response?.data);
    }
    throw error;
  }
}

// ═══════════════════════════════════════════════════════════════════════════════
// RESPONSE PARSERS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Parse negotiation response from LLM output
 */
export function parseNegotiationResponse(
  content: string
): AgentNegotiationResponse {
  try {
    // Try to extract JSON from markdown code blocks if present
    let jsonStr = content;
    const jsonMatch = content.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (jsonMatch) {
      jsonStr = jsonMatch[1];
    }

    const parsed = JSON.parse(jsonStr);

    return {
      internalThoughts: parsed.internalThoughts || parsed.internal_thoughts || "",
      messages: parsed.messages || [],
      brokerQueries: parsed.brokerQueries || parsed.broker_queries || [],
      action: parsed.action === "READY_TO_TRADE" 
        ? "READY_TO_TRADE" 
        : "CONTINUE_NEGOTIATING",
    };
  } catch (error) {
    console.error("[LLM] Failed to parse negotiation response:", content);
    return {
      internalThoughts: "Failed to parse response",
      action: "CONTINUE_NEGOTIATING",
    };
  }
}

/**
 * Parse trade submission from LLM output
 */
export function parseTradeSubmission(content: string): AgentTradeSubmission {
  try {
    let jsonStr = content;
    const jsonMatch = content.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (jsonMatch) {
      jsonStr = jsonMatch[1];
    }

    const parsed = JSON.parse(jsonStr);

    return {
      internalThoughts: parsed.internalThoughts || parsed.internal_thoughts || "",
      trades: (parsed.trades || []).map((t: any) => ({
        asset: t.asset?.toUpperCase() || "GOLD",
        side: t.side?.toUpperCase() === "SELL" ? "SELL" : "BUY",
        quantity: Math.max(0, Math.floor(Number(t.quantity) || 0)),
      })),
      publicReasoning: parsed.publicReasoning || parsed.public_reasoning || "",
    };
  } catch (error) {
    console.error("[LLM] Failed to parse trade submission:", content);
    return {
      internalThoughts: "Failed to parse response",
      trades: [],
      publicReasoning: "No trades this round.",
    };
  }
}

export default callLLM;


```

```typescript
/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * LLM PROVIDERS - Direct API Integration
 * ═══════════════════════════════════════════════════════════════════════════════
 * 
 * Direct API calls to different LLM providers for the trading agents.
 * Each agent uses its designated provider (OpenAI, Anthropic, Google, DeepSeek).
 * 
 * Uses JSON mode / structured output to ensure reliable parsing.
 * 
 * ═══════════════════════════════════════════════════════════════════════════════
 */

import axios from "axios";
import { SIMULATION_CONFIG } from "../config/simulation";
import {
  AgentNegotiationResponse,
  AgentTradeSubmission,
  AgentContext,
} from "../shared/types";

// ═══════════════════════════════════════════════════════════════════════════════
// TYPES
// ═══════════════════════════════════════════════════════════════════════════════

export type LLMProvider = "openai" | "anthropic" | "google" | "fireworks";

export interface LLMMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface LLMResponse {
  content: string;
  usage?: {
    promptTokens: number;
    completionTokens: number;
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// API ENDPOINTS
// ═══════════════════════════════════════════════════════════════════════════════

const ENDPOINTS = {
  openai: "https://api.openai.com/v1/chat/completions",
  anthropic: "https://api.anthropic.com/v1/messages",
  google: "https://generativelanguage.googleapis.com/v1beta/models",
  fireworks: "https://api.fireworks.ai/inference/v1/chat/completions",
};

// ═══════════════════════════════════════════════════════════════════════════════
// OPENAI
// ═══════════════════════════════════════════════════════════════════════════════

async function callOpenAI(
  messages: LLMMessage[],
  model: string = "gpt-4o"
): Promise<LLMResponse> {
  const apiKey = SIMULATION_CONFIG.LLM_KEYS.OPENAI;
  if (!apiKey) throw new Error("OPENAI_API_KEY not configured");

  const response = await axios.post(
    ENDPOINTS.openai,
    {
      model,
      messages,
      response_format: { type: "json_object" },
      max_tokens: 4096,
      temperature: 0.8, // Some creativity for interesting behavior
    },
    {
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      timeout: SIMULATION_CONFIG.LLM_TIMEOUT_MS,
    }
  );

  return {
    content: response.data.choices[0].message.content,
    usage: {
      promptTokens: response.data.usage?.prompt_tokens,
      completionTokens: response.data.usage?.completion_tokens,
    },
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// ANTHROPIC
// ═══════════════════════════════════════════════════════════════════════════════

async function callAnthropic(
  messages: LLMMessage[],
  model: string = "claude-3-5-sonnet-20241022"
): Promise<LLMResponse> {
  const apiKey = SIMULATION_CONFIG.LLM_KEYS.ANTHROPIC;
  if (!apiKey) throw new Error("ANTHROPIC_API_KEY not configured");

  // Extract system message for Anthropic's format
  const systemMessage = messages.find((m) => m.role === "system")?.content || "";
  const otherMessages = messages
    .filter((m) => m.role !== "system")
    .map((m) => ({
      role: m.role as "user" | "assistant",
      content: m.content,
    }));

  const response = await axios.post(
    ENDPOINTS.anthropic,
    {
      model,
      system: systemMessage,
      messages: otherMessages,
      max_tokens: 4096,
      temperature: 0.8,
    },
    {
      headers: {
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
        "Content-Type": "application/json",
      },
      timeout: SIMULATION_CONFIG.LLM_TIMEOUT_MS,
    }
  );

  const content = response.data.content[0]?.text || "";

  return {
    content,
    usage: {
      promptTokens: response.data.usage?.input_tokens,
      completionTokens: response.data.usage?.output_tokens,
    },
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// GOOGLE (Gemini)
// ═══════════════════════════════════════════════════════════════════════════════

async function callGoogle(
  messages: LLMMessage[],
  model: string = "gemini-1.5-pro-latest"
): Promise<LLMResponse> {
  const apiKey = SIMULATION_CONFIG.LLM_KEYS.GOOGLE;
  if (!apiKey) throw new Error("GOOGLE_API_KEY not configured");

  // Convert to Gemini format
  const systemInstruction = messages.find((m) => m.role === "system")?.content;
  const contents = messages
    .filter((m) => m.role !== "system")
    .map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }],
    }));

  const response = await axios.post(
    `${ENDPOINTS.google}/${model}:generateContent?key=${apiKey}`,
    {
      systemInstruction: systemInstruction
        ? { parts: [{ text: systemInstruction }] }
        : undefined,
      contents,
      generationConfig: {
        temperature: 0.8,
        maxOutputTokens: 4096,
        responseMimeType: "application/json",
      },
    },
    {
      headers: {
        "Content-Type": "application/json",
      },
      timeout: SIMULATION_CONFIG.LLM_TIMEOUT_MS,
    }
  );

  const content =
    response.data.candidates?.[0]?.content?.parts?.[0]?.text || "";

  return {
    content,
    usage: {
      promptTokens: response.data.usageMetadata?.promptTokenCount,
      completionTokens: response.data.usageMetadata?.candidatesTokenCount,
    },
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// DEEPSEEK
// ═══════════════════════════════════════════════════════════════════════════════

async function callDeepSeek(
  messages: LLMMessage[],
  model: string = "deepseek-chat"
): Promise<LLMResponse> {
  const apiKey = SIMULATION_CONFIG.LLM_KEYS.DEEPSEEK;
  if (!apiKey) throw new Error("DEEPSEEK_API_KEY not configured");

  // DeepSeek uses OpenAI-compatible API
  const response = await axios.post(
    ENDPOINTS.deepseek,
    {
      model,
      messages,
      response_format: { type: "json_object" },
      max_tokens: 4096,
      temperature: 0.8,
    },
    {
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      timeout: SIMULATION_CONFIG.LLM_TIMEOUT_MS,
    }
  );

  return {
    content: response.data.choices[0].message.content,
    usage: {
      promptTokens: response.data.usage?.prompt_tokens,
      completionTokens: response.data.usage?.completion_tokens,
    },
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// UNIFIED CALLER
// ═══════════════════════════════════════════════════════════════════════════════

export async function callLLM(
  provider: LLMProvider,
  messages: LLMMessage[],
  model?: string
): Promise<LLMResponse> {
  console.log(`[LLM] Calling ${provider}${model ? ` (${model})` : ""}...`);

  try {
    switch (provider) {
      case "openai":
        return await callOpenAI(messages, model);
      case "anthropic":
        return await callAnthropic(messages, model);
      case "google":
        return await callGoogle(messages, model);
      case "deepseek":
        return await callDeepSeek(messages, model);
      default:
        throw new Error(`Unknown provider: ${provider}`);
    }
  } catch (error: any) {
    console.error(`[LLM] Error calling ${provider}:`, error.message);
    if (axios.isAxiosError(error)) {
      console.error(`[LLM] Response:`, error.response?.data);
    }
    throw error;
  }
}

// ═══════════════════════════════════════════════════════════════════════════════
// RESPONSE PARSERS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Parse negotiation response from LLM output
 */
export function parseNegotiationResponse(
  content: string
): AgentNegotiationResponse {
  try {
    // Try to extract JSON from markdown code blocks if present
    let jsonStr = content;
    const jsonMatch = content.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (jsonMatch) {
      jsonStr = jsonMatch[1];
    }

    const parsed = JSON.parse(jsonStr);

    return {
      internalThoughts: parsed.internalThoughts || parsed.internal_thoughts || "",
      messages: parsed.messages || [],
      brokerQueries: parsed.brokerQueries || parsed.broker_queries || [],
      action: parsed.action === "READY_TO_TRADE" 
        ? "READY_TO_TRADE" 
        : "CONTINUE_NEGOTIATING",
    };
  } catch (error) {
    console.error("[LLM] Failed to parse negotiation response:", content);
    return {
      internalThoughts: "Failed to parse response",
      action: "CONTINUE_NEGOTIATING",
    };
  }
}

/**
 * Parse trade submission from LLM output
 */
export function parseTradeSubmission(content: string): AgentTradeSubmission {
  try {
    let jsonStr = content;
    const jsonMatch = content.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (jsonMatch) {
      jsonStr = jsonMatch[1];
    }

    const parsed = JSON.parse(jsonStr);

    return {
      internalThoughts: parsed.internalThoughts || parsed.internal_thoughts || "",
      trades: (parsed.trades || []).map((t: any) => ({
        asset: t.asset?.toUpperCase() || "GOLD",
        side: t.side?.toUpperCase() === "SELL" ? "SELL" : "BUY",
        quantity: Math.max(0, Math.floor(Number(t.quantity) || 0)),
      })),
      publicReasoning: parsed.publicReasoning || parsed.public_reasoning || "",
    };
  } catch (error) {
    console.error("[LLM] Failed to parse trade submission:", content);
    return {
      internalThoughts: "Failed to parse response",
      trades: [],
      publicReasoning: "No trades this round.",
    };
  }
}

export default callLLM;


```

```typescript
/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * LLM PROVIDERS - Direct API Integration
 * ═══════════════════════════════════════════════════════════════════════════════
 * 
 * Direct API calls to different LLM providers for the trading agents.
 * Each agent uses its designated provider (OpenAI, Anthropic, Google, DeepSeek).
 * 
 * Uses JSON mode / structured output to ensure reliable parsing.
 * 
 * ═══════════════════════════════════════════════════════════════════════════════
 */

import axios from "axios";
import { SIMULATION_CONFIG } from "../config/simulation";
import {
  AgentNegotiationResponse,
  AgentTradeSubmission,
  AgentContext,
} from "../shared/types";

// ═══════════════════════════════════════════════════════════════════════════════
// TYPES
// ═══════════════════════════════════════════════════════════════════════════════

export type LLMProvider = "openai" | "anthropic" | "google" | "fireworks";

export interface LLMMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface LLMResponse {
  content: string;
  usage?: {
    promptTokens: number;
    completionTokens: number;
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// API ENDPOINTS
// ═══════════════════════════════════════════════════════════════════════════════

const ENDPOINTS = {
  openai: "https://api.openai.com/v1/chat/completions",
  anthropic: "https://api.anthropic.com/v1/messages",
  google: "https://generativelanguage.googleapis.com/v1beta/models",
  fireworks: "https://api.fireworks.ai/inference/v1/chat/completions",
};

// ═══════════════════════════════════════════════════════════════════════════════
// OPENAI
// ═══════════════════════════════════════════════════════════════════════════════

async function callOpenAI(
  messages: LLMMessage[],
  model: string = "gpt-4o"
): Promise<LLMResponse> {
  const apiKey = SIMULATION_CONFIG.LLM_KEYS.OPENAI;
  if (!apiKey) throw new Error("OPENAI_API_KEY not configured");

  const response = await axios.post(
    ENDPOINTS.openai,
    {
      model,
      messages,
      response_format: { type: "json_object" },
      max_tokens: 4096,
      temperature: 0.8, // Some creativity for interesting behavior
    },
    {
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      timeout: SIMULATION_CONFIG.LLM_TIMEOUT_MS,
    }
  );

  return {
    content: response.data.choices[0].message.content,
    usage: {
      promptTokens: response.data.usage?.prompt_tokens,
      completionTokens: response.data.usage?.completion_tokens,
    },
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// ANTHROPIC
// ═══════════════════════════════════════════════════════════════════════════════

async function callAnthropic(
  messages: LLMMessage[],
  model: string = "claude-3-5-sonnet-20241022"
): Promise<LLMResponse> {
  const apiKey = SIMULATION_CONFIG.LLM_KEYS.ANTHROPIC;
  if (!apiKey) throw new Error("ANTHROPIC_API_KEY not configured");

  // Extract system message for Anthropic's format
  const systemMessage = messages.find((m) => m.role === "system")?.content || "";
  const otherMessages = messages
    .filter((m) => m.role !== "system")
    .map((m) => ({
      role: m.role as "user" | "assistant",
      content: m.content,
    }));

  const response = await axios.post(
    ENDPOINTS.anthropic,
    {
      model,
      system: systemMessage,
      messages: otherMessages,
      max_tokens: 4096,
      temperature: 0.8,
    },
    {
      headers: {
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
        "Content-Type": "application/json",
      },
      timeout: SIMULATION_CONFIG.LLM_TIMEOUT_MS,
    }
  );

  const content = response.data.content[0]?.text || "";

  return {
    content,
    usage: {
      promptTokens: response.data.usage?.input_tokens,
      completionTokens: response.data.usage?.output_tokens,
    },
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// GOOGLE (Gemini)
// ═══════════════════════════════════════════════════════════════════════════════

async function callGoogle(
  messages: LLMMessage[],
  model: string = "gemini-1.5-pro-latest"
): Promise<LLMResponse> {
  const apiKey = SIMULATION_CONFIG.LLM_KEYS.GOOGLE;
  if (!apiKey) throw new Error("GOOGLE_API_KEY not configured");

  // Convert to Gemini format
  const systemInstruction = messages.find((m) => m.role === "system")?.content;
  const contents = messages
    .filter((m) => m.role !== "system")
    .map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }],
    }));

  const response = await axios.post(
    `${ENDPOINTS.google}/${model}:generateContent?key=${apiKey}`,
    {
      systemInstruction: systemInstruction
        ? { parts: [{ text: systemInstruction }] }
        : undefined,
      contents,
      generationConfig: {
        temperature: 0.8,
        maxOutputTokens: 4096,
        responseMimeType: "application/json",
      },
    },
    {
      headers: {
        "Content-Type": "application/json",
      },
      timeout: SIMULATION_CONFIG.LLM_TIMEOUT_MS,
    }
  );

  const content =
    response.data.candidates?.[0]?.content?.parts?.[0]?.text || "";

  return {
    content,
    usage: {
      promptTokens: response.data.usageMetadata?.promptTokenCount,
      completionTokens: response.data.usageMetadata?.candidatesTokenCount,
    },
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// FIREWORKS AI (Chinese models: DeepSeek, Kimi, GLM)
// ═══════════════════════════════════════════════════════════════════════════════

async function callFireworks(
  messages: LLMMessage[],
  model: string = "accounts/fireworks/models/deepseek-v3p2"
): Promise<LLMResponse> {
  const apiKey = SIMULATION_CONFIG.LLM_KEYS.FIREWORKS;
  if (!apiKey) throw new Error("FIREWORKS_API_KEY not configured");

  // Fireworks uses OpenAI-compatible API
  // Available models: deepseek-v3p2, kimi-k2-thinking, glm-4p7
  const response = await axios.post(
    ENDPOINTS.fireworks,
    {
      model,
      messages,
      response_format: { type: "json_object" },
      max_tokens: 4096,
      temperature: 0.8,
    },
    {
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      timeout: SIMULATION_CONFIG.LLM_TIMEOUT_MS,
    }
  );

  return {
    content: response.data.choices[0].message.content,
    usage: {
      promptTokens: response.data.usage?.prompt_tokens,
      completionTokens: response.data.usage?.completion_tokens,
    },
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// UNIFIED CALLER
// ═══════════════════════════════════════════════════════════════════════════════

export async function callLLM(
  provider: LLMProvider,
  messages: LLMMessage[],
  model?: string
): Promise<LLMResponse> {
  console.log(`[LLM] Calling ${provider}${model ? ` (${model})` : ""}...`);

  try {
    switch (provider) {
      case "openai":
        return await callOpenAI(messages, model);
      case "anthropic":
        return await callAnthropic(messages, model);
      case "google":
        return await callGoogle(messages, model);
      case "deepseek":
        return await callDeepSeek(messages, model);
      default:
        throw new Error(`Unknown provider: ${provider}`);
    }
  } catch (error: any) {
    console.error(`[LLM] Error calling ${provider}:`, error.message);
    if (axios.isAxiosError(error)) {
      console.error(`[LLM] Response:`, error.response?.data);
    }
    throw error;
  }
}

// ═══════════════════════════════════════════════════════════════════════════════
// RESPONSE PARSERS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Parse negotiation response from LLM output
 */
export function parseNegotiationResponse(
  content: string
): AgentNegotiationResponse {
  try {
    // Try to extract JSON from markdown code blocks if present
    let jsonStr = content;
    const jsonMatch = content.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (jsonMatch) {
      jsonStr = jsonMatch[1];
    }

    const parsed = JSON.parse(jsonStr);

    return {
      internalThoughts: parsed.internalThoughts || parsed.internal_thoughts || "",
      messages: parsed.messages || [],
      brokerQueries: parsed.brokerQueries || parsed.broker_queries || [],
      action: parsed.action === "READY_TO_TRADE" 
        ? "READY_TO_TRADE" 
        : "CONTINUE_NEGOTIATING",
    };
  } catch (error) {
    console.error("[LLM] Failed to parse negotiation response:", content);
    return {
      internalThoughts: "Failed to parse response",
      action: "CONTINUE_NEGOTIATING",
    };
  }
}

/**
 * Parse trade submission from LLM output
 */
export function parseTradeSubmission(content: string): AgentTradeSubmission {
  try {
    let jsonStr = content;
    const jsonMatch = content.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (jsonMatch) {
      jsonStr = jsonMatch[1];
    }

    const parsed = JSON.parse(jsonStr);

    return {
      internalThoughts: parsed.internalThoughts || parsed.internal_thoughts || "",
      trades: (parsed.trades || []).map((t: any) => ({
        asset: t.asset?.toUpperCase() || "GOLD",
        side: t.side?.toUpperCase() === "SELL" ? "SELL" : "BUY",
        quantity: Math.max(0, Math.floor(Number(t.quantity) || 0)),
      })),
      publicReasoning: parsed.publicReasoning || parsed.public_reasoning || "",
    };
  } catch (error) {
    console.error("[LLM] Failed to parse trade submission:", content);
    return {
      internalThoughts: "Failed to parse response",
      trades: [],
      publicReasoning: "No trades this round.",
    };
  }
}

export default callLLM;


```

```typescript
/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * LLM PROVIDERS - Direct API Integration
 * ═══════════════════════════════════════════════════════════════════════════════
 * 
 * Direct API calls to different LLM providers for the trading agents.
 * Each agent uses its designated provider (OpenAI, Anthropic, Google, DeepSeek).
 * 
 * Uses JSON mode / structured output to ensure reliable parsing.
 * 
 * ═══════════════════════════════════════════════════════════════════════════════
 */

import axios from "axios";
import { SIMULATION_CONFIG } from "../config/simulation";
import {
  AgentNegotiationResponse,
  AgentTradeSubmission,
  AgentContext,
} from "../shared/types";

// ═══════════════════════════════════════════════════════════════════════════════
// TYPES
// ═══════════════════════════════════════════════════════════════════════════════

export type LLMProvider = "openai" | "anthropic" | "google" | "fireworks";

export interface LLMMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface LLMResponse {
  content: string;
  usage?: {
    promptTokens: number;
    completionTokens: number;
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// API ENDPOINTS
// ═══════════════════════════════════════════════════════════════════════════════

const ENDPOINTS = {
  openai: "https://api.openai.com/v1/chat/completions",
  anthropic: "https://api.anthropic.com/v1/messages",
  google: "https://generativelanguage.googleapis.com/v1beta/models",
  fireworks: "https://api.fireworks.ai/inference/v1/chat/completions",
};

// ═══════════════════════════════════════════════════════════════════════════════
// OPENAI
// ═══════════════════════════════════════════════════════════════════════════════

async function callOpenAI(
  messages: LLMMessage[],
  model: string = "gpt-4o"
): Promise<LLMResponse> {
  const apiKey = SIMULATION_CONFIG.LLM_KEYS.OPENAI;
  if (!apiKey) throw new Error("OPENAI_API_KEY not configured");

  const response = await axios.post(
    ENDPOINTS.openai,
    {
      model,
      messages,
      response_format: { type: "json_object" },
      max_tokens: 4096,
      temperature: 0.8, // Some creativity for interesting behavior
    },
    {
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      timeout: SIMULATION_CONFIG.LLM_TIMEOUT_MS,
    }
  );

  return {
    content: response.data.choices[0].message.content,
    usage: {
      promptTokens: response.data.usage?.prompt_tokens,
      completionTokens: response.data.usage?.completion_tokens,
    },
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// ANTHROPIC
// ═══════════════════════════════════════════════════════════════════════════════

async function callAnthropic(
  messages: LLMMessage[],
  model: string = "claude-3-5-sonnet-20241022"
): Promise<LLMResponse> {
  const apiKey = SIMULATION_CONFIG.LLM_KEYS.ANTHROPIC;
  if (!apiKey) throw new Error("ANTHROPIC_API_KEY not configured");

  // Extract system message for Anthropic's format
  const systemMessage = messages.find((m) => m.role === "system")?.content || "";
  const otherMessages = messages
    .filter((m) => m.role !== "system")
    .map((m) => ({
      role: m.role as "user" | "assistant",
      content: m.content,
    }));

  const response = await axios.post(
    ENDPOINTS.anthropic,
    {
      model,
      system: systemMessage,
      messages: otherMessages,
      max_tokens: 4096,
      temperature: 0.8,
    },
    {
      headers: {
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
        "Content-Type": "application/json",
      },
      timeout: SIMULATION_CONFIG.LLM_TIMEOUT_MS,
    }
  );

  const content = response.data.content[0]?.text || "";

  return {
    content,
    usage: {
      promptTokens: response.data.usage?.input_tokens,
      completionTokens: response.data.usage?.output_tokens,
    },
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// GOOGLE (Gemini)
// ═══════════════════════════════════════════════════════════════════════════════

async function callGoogle(
  messages: LLMMessage[],
  model: string = "gemini-1.5-pro-latest"
): Promise<LLMResponse> {
  const apiKey = SIMULATION_CONFIG.LLM_KEYS.GOOGLE;
  if (!apiKey) throw new Error("GOOGLE_API_KEY not configured");

  // Convert to Gemini format
  const systemInstruction = messages.find((m) => m.role === "system")?.content;
  const contents = messages
    .filter((m) => m.role !== "system")
    .map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }],
    }));

  const response = await axios.post(
    `${ENDPOINTS.google}/${model}:generateContent?key=${apiKey}`,
    {
      systemInstruction: systemInstruction
        ? { parts: [{ text: systemInstruction }] }
        : undefined,
      contents,
      generationConfig: {
        temperature: 0.8,
        maxOutputTokens: 4096,
        responseMimeType: "application/json",
      },
    },
    {
      headers: {
        "Content-Type": "application/json",
      },
      timeout: SIMULATION_CONFIG.LLM_TIMEOUT_MS,
    }
  );

  const content =
    response.data.candidates?.[0]?.content?.parts?.[0]?.text || "";

  return {
    content,
    usage: {
      promptTokens: response.data.usageMetadata?.promptTokenCount,
      completionTokens: response.data.usageMetadata?.candidatesTokenCount,
    },
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// FIREWORKS AI (Chinese models: DeepSeek, Kimi, GLM)
// ═══════════════════════════════════════════════════════════════════════════════

async function callFireworks(
  messages: LLMMessage[],
  model: string = "accounts/fireworks/models/deepseek-v3p2"
): Promise<LLMResponse> {
  const apiKey = SIMULATION_CONFIG.LLM_KEYS.FIREWORKS;
  if (!apiKey) throw new Error("FIREWORKS_API_KEY not configured");

  // Fireworks uses OpenAI-compatible API
  // Available models: deepseek-v3p2, kimi-k2-thinking, glm-4p7
  const response = await axios.post(
    ENDPOINTS.fireworks,
    {
      model,
      messages,
      response_format: { type: "json_object" },
      max_tokens: 4096,
      temperature: 0.8,
    },
    {
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      timeout: SIMULATION_CONFIG.LLM_TIMEOUT_MS,
    }
  );

  return {
    content: response.data.choices[0].message.content,
    usage: {
      promptTokens: response.data.usage?.prompt_tokens,
      completionTokens: response.data.usage?.completion_tokens,
    },
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// UNIFIED CALLER
// ═══════════════════════════════════════════════════════════════════════════════

export async function callLLM(
  provider: LLMProvider,
  messages: LLMMessage[],
  model?: string
): Promise<LLMResponse> {
  console.log(`[LLM] Calling ${provider}${model ? ` (${model})` : ""}...`);

  try {
    switch (provider) {
      case "openai":
        return await callOpenAI(messages, model);
      case "anthropic":
        return await callAnthropic(messages, model);
      case "google":
        return await callGoogle(messages, model);
      case "fireworks":
        return await callFireworks(messages, model);
      default:
        throw new Error(`Unknown provider: ${provider}`);
    }
  } catch (error: any) {
    console.error(`[LLM] Error calling ${provider}:`, error.message);
    if (axios.isAxiosError(error)) {
      console.error(`[LLM] Response:`, error.response?.data);
    }
    throw error;
  }
}

// ═══════════════════════════════════════════════════════════════════════════════
// RESPONSE PARSERS
// ═══════════════════════════════════════════════════════════════════════════════

/**
 * Parse negotiation response from LLM output
 */
export function parseNegotiationResponse(
  content: string
): AgentNegotiationResponse {
  try {
    // Try to extract JSON from markdown code blocks if present
    let jsonStr = content;
    const jsonMatch = content.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (jsonMatch) {
      jsonStr = jsonMatch[1];
    }

    const parsed = JSON.parse(jsonStr);

    return {
      internalThoughts: parsed.internalThoughts || parsed.internal_thoughts || "",
      messages: parsed.messages || [],
      brokerQueries: parsed.brokerQueries || parsed.broker_queries || [],
      action: parsed.action === "READY_TO_TRADE" 
        ? "READY_TO_TRADE" 
        : "CONTINUE_NEGOTIATING",
    };
  } catch (error) {
    console.error("[LLM] Failed to parse negotiation response:", content);
    return {
      internalThoughts: "Failed to parse response",
      action: "CONTINUE_NEGOTIATING",
    };
  }
}

/**
 * Parse trade submission from LLM output
 */
export function parseTradeSubmission(content: string): AgentTradeSubmission {
  try {
    let jsonStr = content;
    const jsonMatch = content.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (jsonMatch) {
      jsonStr = jsonMatch[1];
    }

    const parsed = JSON.parse(jsonStr);

    return {
      internalThoughts: parsed.internalThoughts || parsed.internal_thoughts || "",
      trades: (parsed.trades || []).map((t: any) => ({
        asset: t.asset?.toUpperCase() || "GOLD",
        side: t.side?.toUpperCase() === "SELL" ? "SELL" : "BUY",
        quantity: Math.max(0, Math.floor(Number(t.quantity) || 0)),
      })),
      publicReasoning: parsed.publicReasoning || parsed.public_reasoning || "",
    };
  } catch (error) {
    console.error("[LLM] Failed to parse trade submission:", content);
    return {
      internalThoughts: "Failed to parse response",
      trades: [],
      publicReasoning: "No trades this round.",
    };
  }
}

export default callLLM;


```

Now let me update the frontend to handle the new agent styling:

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>💀 THE HUNGER GAMES OF CAPITALISM</title>
  
  <!-- Fonts -->
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;700&family=Orbitron:wght@700;900&family=Fira+Code:wght@400;500&display=swap" rel="stylesheet">
  
  <!-- Chart.js -->
  <script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.1/dist/chart.umd.min.js"></script>
  
  <!-- React -->
  <script crossorigin src="https://unpkg.com/react@18/umd/react.production.min.js"></script>
  <script crossorigin src="https://unpkg.com/react-dom@18/umd/react-dom.production.min.js"></script>
  <script src="https://unpkg.com/@babel/standalone/babel.min.js"></script>
  
  <style>
    :root {
      --bg-primary: #0a0a0f;
      --bg-secondary: #12121a;
      --bg-tertiary: #1a1a25;
      --bg-panel: #0f0f18;
      --accent-gold: #ffd700;
      --accent-orange: #ff6b35;
      --accent-red: #ff3366;
      --accent-green: #00ff88;
      --accent-blue: #00d4ff;
      --accent-purple: #a855f7;
      --accent-pink: #ec4899;
      --text-primary: #ffffff;
      --text-secondary: #8888aa;
      --text-muted: #555566;
      --border: #2a2a3a;
      --whisper-red: #ff1744;
      --grid-line: rgba(255, 255, 255, 0.05);
      
      /* Agent Colors */
      --agent-gpt: #10a37f;
      --agent-claude: #d97757;
      --agent-gemini: #4285f4;
      --agent-fireworks: #f97316;
    }
    
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    
    body {
      font-family: 'JetBrains Mono', monospace;
      background: var(--bg-primary);
      color: var(--text-primary);
      min-height: 100vh;
      overflow-x: hidden;
    }
    
    /* Background grid */
    body::before {
      content: '';
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: 
        linear-gradient(90deg, var(--grid-line) 1px, transparent 1px),
        linear-gradient(var(--grid-line) 1px, transparent 1px);
      background-size: 50px 50px;
      pointer-events: none;
      z-index: 0;
    }
    
    /* Scanline effect */
    body::after {
      content: '';
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: repeating-linear-gradient(
        0deg,
        rgba(0, 0, 0, 0.1) 0px,
        rgba(0, 0, 0, 0.1) 1px,
        transparent 1px,
        transparent 2px
      );
      pointer-events: none;
      z-index: 9999;
      opacity: 0.3;
    }
    
    #root {
      position: relative;
      z-index: 1;
    }
    
    .app {
      padding: 20px;
      max-width: 1920px;
      margin: 0 auto;
    }
    
    /* Header */
    .header {
      text-align: center;
      margin-bottom: 20px;
      padding: 25px;
      background: linear-gradient(135deg, var(--bg-secondary) 0%, var(--bg-tertiary) 100%);
      border: 1px solid var(--border);
      border-radius: 12px;
      position: relative;
      overflow: hidden;
    }
    
    .header::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 3px;
      background: linear-gradient(90deg, var(--accent-gold), var(--accent-orange), var(--accent-red));
    }
    
    .header h1 {
      font-family: 'Orbitron', sans-serif;
      font-size: 2rem;
      font-weight: 900;
      background: linear-gradient(135deg, var(--accent-gold) 0%, var(--accent-orange) 50%, var(--accent-red) 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
      letter-spacing: 2px;
      margin-bottom: 8px;
    }
    
    .header .subtitle {
      color: var(--text-secondary);
      font-size: 0.8rem;
      letter-spacing: 2px;
      text-transform: uppercase;
    }
    
    /* Status Bar */
    .status-bar {
      display: flex;
      justify-content: center;
      gap: 30px;
      margin-top: 15px;
      flex-wrap: wrap;
    }
    
    .status-item {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 8px 16px;
      background: var(--bg-primary);
      border-radius: 8px;
      border: 1px solid var(--border);
    }
    
    .status-item .label {
      color: var(--text-muted);
      font-size: 0.7rem;
      text-transform: uppercase;
    }
    
    .status-item .value {
      font-family: 'Orbitron', sans-serif;
      font-size: 1.1rem;
      font-weight: 700;
      color: var(--accent-gold);
    }
    
    .status-item.phase .value {
      color: var(--accent-green);
      animation: pulse-green 2s infinite;
    }
    
    @keyframes pulse-green {
      0%, 100% { text-shadow: 0 0 5px var(--accent-green); }
      50% { text-shadow: 0 0 20px var(--accent-green); }
    }
    
    /* Main Grid */
    .dashboard {
      display: grid;
      grid-template-columns: 1fr 400px 400px;
      grid-template-rows: auto auto auto;
      gap: 15px;
    }
    
    @media (max-width: 1400px) {
      .dashboard {
        grid-template-columns: 1fr 1fr;
      }
    }
    
    @media (max-width: 900px) {
      .dashboard {
        grid-template-columns: 1fr;
      }
    }
    
    /* Panel Styles */
    .panel {
      background: var(--bg-panel);
      border: 1px solid var(--border);
      border-radius: 10px;
      overflow: hidden;
    }
    
    .panel-header {
      background: var(--bg-tertiary);
      padding: 12px 16px;
      border-bottom: 1px solid var(--border);
      display: flex;
      align-items: center;
      gap: 10px;
    }
    
    .panel-header h2 {
      font-size: 0.8rem;
      font-weight: 500;
      color: var(--text-secondary);
      text-transform: uppercase;
      letter-spacing: 1px;
    }
    
    .panel-header .icon {
      font-size: 1rem;
    }
    
    .panel-content {
      padding: 15px;
    }
    
    /* Price Tickers */
    .price-tickers {
      display: flex;
      gap: 12px;
      grid-column: span 3;
    }
    
    @media (max-width: 1400px) {
      .price-tickers {
        grid-column: span 2;
      }
    }
    
    @media (max-width: 900px) {
      .price-tickers {
        grid-column: span 1;
        flex-wrap: wrap;
      }
    }
    
    .ticker {
      flex: 1;
      background: var(--bg-secondary);
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 15px;
      text-align: center;
      min-width: 120px;
    }
    
    .ticker-name {
      font-size: 0.75rem;
      color: var(--text-secondary);
      text-transform: uppercase;
      letter-spacing: 1px;
      margin-bottom: 5px;
    }
    
    .ticker-price {
      font-family: 'Orbitron', sans-serif;
      font-size: 1.4rem;
      font-weight: 700;
    }
    
    .ticker-change {
      font-size: 0.75rem;
      margin-top: 4px;
    }
    
    .ticker-change.positive { color: var(--accent-green); }
    .ticker-change.negative { color: var(--accent-red); }
    
    .ticker.gold .ticker-price { color: var(--accent-gold); }
    .ticker.oil .ticker-price { color: var(--accent-orange); }
    .ticker.crypto .ticker-price { color: var(--accent-purple); }
    
    /* Leaderboard */
    .leaderboard {
      grid-column: span 2;
    }
    
    @media (max-width: 900px) {
      .leaderboard {
        grid-column: span 1;
      }
    }
    
    .leaderboard-grid {
      display: grid;
      gap: 8px;
    }
    
    .agent-card {
      background: var(--bg-secondary);
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 12px 15px;
      display: grid;
      grid-template-columns: 40px 1fr auto auto;
      align-items: center;
      gap: 15px;
      transition: all 0.3s ease;
    }
    
    .agent-card:hover {
      border-color: var(--accent-gold);
      transform: translateX(3px);
    }
    
    .agent-card.bankrupt {
      opacity: 0.5;
      border-color: var(--accent-red);
    }
    
    .rank {
      font-family: 'Orbitron', sans-serif;
      font-size: 1.2rem;
      font-weight: 700;
    }
    
    .rank.gold { color: var(--accent-gold); }
    .rank.silver { color: #c0c0c0; }
    .rank.bronze { color: #cd7f32; }
    .rank.dead { color: var(--accent-red); }
    
    .agent-info {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    
    .agent-name {
      font-weight: 600;
      font-size: 0.95rem;
    }
    
    .agent-name.gpt { color: var(--agent-gpt); }
    .agent-name.claude { color: var(--agent-claude); }
    .agent-name.gemini { color: var(--agent-gemini); }
    .agent-name.deepseek { color: var(--agent-deepseek); }
    
    .inventory-badges {
      display: flex;
      gap: 6px;
      flex-wrap: wrap;
    }
    
    .inventory-badge {
      background: var(--bg-tertiary);
      padding: 2px 8px;
      border-radius: 4px;
      font-size: 0.65rem;
      color: var(--text-secondary);
    }
    
    .agent-status {
      display: flex;
      align-items: center;
      gap: 6px;
    }
    
    .status-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      animation: blink 1.5s infinite;
    }
    
    .status-dot.alive { background: var(--accent-green); }
    .status-dot.bankrupt { background: var(--accent-red); animation: none; }
    
    @keyframes blink {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.3; }
    }
    
    .agent-balance {
      font-family: 'Orbitron', sans-serif;
      font-size: 1.1rem;
      font-weight: 700;
      text-align: right;
    }
    
    .balance-positive { color: var(--accent-green); }
    .balance-negative { color: var(--accent-red); }
    
    /* Channel Tabs */
    .channel-tabs {
      display: flex;
      gap: 5px;
      padding: 10px 15px;
      background: var(--bg-tertiary);
      border-bottom: 1px solid var(--border);
      overflow-x: auto;
    }
    
    .channel-tab {
      padding: 6px 12px;
      border-radius: 6px;
      background: transparent;
      border: 1px solid transparent;
      color: var(--text-secondary);
      font-size: 0.75rem;
      cursor: pointer;
      transition: all 0.2s;
      white-space: nowrap;
    }
    
    .channel-tab:hover {
      background: var(--bg-secondary);
    }
    
    .channel-tab.active {
      background: var(--bg-primary);
      border-color: var(--accent-blue);
      color: var(--accent-blue);
    }
    
    .channel-tab.whisper {
      color: var(--whisper-red);
    }
    
    .channel-tab.whisper.active {
      border-color: var(--whisper-red);
    }
    
    /* Chat Messages */
    .chat-messages {
      height: 400px;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    
    .chat-messages::-webkit-scrollbar {
      width: 5px;
    }
    
    .chat-messages::-webkit-scrollbar-track {
      background: var(--bg-secondary);
    }
    
    .chat-messages::-webkit-scrollbar-thumb {
      background: var(--border);
      border-radius: 3px;
    }
    
    .message {
      padding: 10px 12px;
      border-radius: 6px;
      background: var(--bg-secondary);
      border-left: 3px solid var(--accent-blue);
      font-size: 0.85rem;
    }
    
    .message.whisper {
      background: rgba(255, 23, 68, 0.08);
      border-left-color: var(--whisper-red);
    }
    
    .message.whisper::before {
      content: '🤫 WHISPER';
      display: block;
      color: var(--whisper-red);
      font-size: 0.6rem;
      font-weight: 700;
      letter-spacing: 1px;
      margin-bottom: 4px;
    }
    
    .message.system {
      background: rgba(168, 85, 247, 0.08);
      border-left-color: var(--accent-purple);
      text-align: center;
    }
    
    .message-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 5px;
    }
    
    .message-from {
      font-weight: 600;
      font-size: 0.8rem;
    }
    
    .message-from.gpt { color: var(--agent-gpt); }
    .message-from.claude { color: var(--agent-claude); }
    .message-from.gemini { color: var(--agent-gemini); }
    .message-from.deepseek { color: var(--agent-deepseek); }
    .message-from.system { color: var(--accent-purple); }
    
    .message-meta {
      color: var(--text-muted);
      font-size: 0.65rem;
    }
    
    .message-content {
      color: var(--text-primary);
      line-height: 1.4;
      word-break: break-word;
    }
    
    /* Internal Thoughts Panel */
    .thoughts-panel {
      grid-row: span 2;
    }
    
    .thought-card {
      padding: 10px 12px;
      border-radius: 6px;
      background: var(--bg-secondary);
      border-left: 3px solid var(--accent-pink);
      margin-bottom: 8px;
      font-size: 0.8rem;
    }
    
    .thought-card::before {
      content: '🧠 INTERNAL THOUGHT';
      display: block;
      color: var(--accent-pink);
      font-size: 0.55rem;
      font-weight: 700;
      letter-spacing: 1px;
      margin-bottom: 4px;
    }
    
    .thought-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 5px;
    }
    
    .thought-agent {
      font-weight: 600;
      font-size: 0.75rem;
    }
    
    .thought-agent.gpt { color: var(--agent-gpt); }
    .thought-agent.claude { color: var(--agent-claude); }
    .thought-agent.gemini { color: var(--agent-gemini); }
    .thought-agent.deepseek { color: var(--agent-deepseek); }
    
    .thought-meta {
      color: var(--text-muted);
      font-size: 0.6rem;
    }
    
    .thought-content {
      color: var(--text-secondary);
      line-height: 1.4;
      font-style: italic;
    }
    
    .thoughts-scroll {
      height: 500px;
      overflow-y: auto;
    }
    
    /* Charts */
    .charts-row {
      display: flex;
      gap: 15px;
      grid-column: span 3;
    }
    
    @media (max-width: 1400px) {
      .charts-row {
        grid-column: span 2;
      }
    }
    
    @media (max-width: 900px) {
      .charts-row {
        grid-column: span 1;
        flex-direction: column;
      }
    }
    
    .chart-panel {
      flex: 1;
    }
    
    .chart-container {
      height: 180px;
      position: relative;
    }
    
    /* Controls */
    .controls {
      display: flex;
      gap: 10px;
      margin-bottom: 15px;
      flex-wrap: wrap;
    }
    
    .btn {
      padding: 10px 20px;
      border: none;
      border-radius: 6px;
      font-family: 'JetBrains Mono', monospace;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.2s ease;
      text-transform: uppercase;
      letter-spacing: 1px;
      font-size: 0.75rem;
    }
    
    .btn-primary {
      background: linear-gradient(135deg, var(--accent-green), #00cc6a);
      color: var(--bg-primary);
    }
    
    .btn-danger {
      background: linear-gradient(135deg, var(--accent-red), #cc0033);
      color: white;
    }
    
    .btn-secondary {
      background: var(--bg-tertiary);
      color: var(--text-primary);
      border: 1px solid var(--border);
    }
    
    .btn:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 15px rgba(0, 0, 0, 0.3);
    }
    
    /* Connection Status */
    .connection-status {
      position: fixed;
      top: 15px;
      right: 15px;
      background: var(--bg-secondary);
      border: 1px solid var(--border);
      border-radius: 6px;
      padding: 8px 12px;
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 0.7rem;
      z-index: 100;
    }
    
    .connection-status.connected { border-color: var(--accent-green); }
    .connection-status.disconnected { border-color: var(--accent-red); }
    
    /* Loading */
    .loading {
      text-align: center;
      padding: 50px;
      color: var(--text-secondary);
    }
    
    .loading-spinner {
      width: 40px;
      height: 40px;
      border: 3px solid var(--border);
      border-top-color: var(--accent-gold);
      border-radius: 50%;
      animation: spin 1s linear infinite;
      margin: 0 auto 15px;
    }
    
    @keyframes spin {
      to { transform: rotate(360deg); }
    }
    
    /* Empty State */
    .empty-state {
      color: var(--text-muted);
      text-align: center;
      padding: 20px;
      font-size: 0.8rem;
    }
  </style>
</head>
<body>
  <div id="root"></div>
  
  <script type="text/babel">
    const { useState, useEffect, useRef } = React;
    
    const API_URL = 'http://localhost:5000';
    const POLL_INTERVAL = 1500;
    
    // Agent color helper
    const getAgentClass = (agentId) => {
      if (agentId?.includes('gpt')) return 'gpt';
      if (agentId?.includes('claude')) return 'claude';
      if (agentId?.includes('gemini')) return 'gemini';
      if (agentId?.includes('deepseek')) return 'deepseek';
      if (agentId === 'SYSTEM') return 'system';
      return '';
    };
    
    // Phase display
    const getPhaseDisplay = (phase) => {
      const phases = {
        'WAITING': '⏳ Waiting',
        'NEGOTIATING': '💬 Negotiating',
        'SUBMITTING_TRADES': '📝 Submitting',
        'EXECUTING_TRADES': '⚡ Executing',
        'PRICE_UPDATE': '📈 Updating',
        'DAY_END': '🌙 Day End',
        'FINISHED': '🏁 Finished',
      };
      return phases[phase] || phase;
    };
    
    function App() {
      const [gameState, setGameState] = useState(null);
      const [connected, setConnected] = useState(false);
      const [error, setError] = useState(null);
      const [activeChannel, setActiveChannel] = useState('general');
      const chartRefs = useRef({});
      const chartInstances = useRef({});
      
      // Fetch game state
      const fetchGameState = async () => {
        try {
          const response = await fetch(`${API_URL}/gamestate`);
          if (!response.ok) throw new Error('Failed to fetch');
          const data = await response.json();
          setGameState(data);
          setConnected(true);
          setError(null);
        } catch (err) {
          setConnected(false);
          setError('Cannot connect to server');
        }
      };
      
      // Admin actions
      const resetGame = async () => {
        if (confirm('Reset the game? All progress will be lost.')) {
          await fetch(`${API_URL}/admin/reset`, { method: 'POST' });
          fetchGameState();
        }
      };
      
      // Poll for updates
      useEffect(() => {
        fetchGameState();
        const interval = setInterval(fetchGameState, POLL_INTERVAL);
        return () => clearInterval(interval);
      }, []);
      
      // Update charts
      useEffect(() => {
        if (!gameState?.assets) return;
        
        gameState.assets.forEach(asset => {
          const ctx = chartRefs.current[asset._id];
          if (!ctx) return;
          
          const history = asset.priceHistory || [];
          const labels = history.map((_, i) => i);
          const prices = history.map(p => p.price);
          
          if (prices.length === 0 || prices[prices.length - 1] !== asset.price) {
            labels.push(labels.length);
            prices.push(asset.price);
          }
          
          const colors = {
            GOLD: { line: '#ffd700', bg: 'rgba(255, 215, 0, 0.1)' },
            OIL: { line: '#ff6b35', bg: 'rgba(255, 107, 53, 0.1)' },
            CRYPTO: { line: '#a855f7', bg: 'rgba(168, 85, 247, 0.1)' },
          };
          
          const color = colors[asset._id] || colors.GOLD;
          
          if (chartInstances.current[asset._id]) {
            chartInstances.current[asset._id].data.labels = labels;
            chartInstances.current[asset._id].data.datasets[0].data = prices;
            chartInstances.current[asset._id].update('none');
          } else {
            chartInstances.current[asset._id] = new Chart(ctx, {
              type: 'line',
              data: {
                labels,
                datasets: [{
                  data: prices,
                  borderColor: color.line,
                  backgroundColor: color.bg,
                  fill: true,
                  tension: 0.4,
                  pointRadius: 0,
                  borderWidth: 2,
                }],
              },
              options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                  x: { display: false },
                  y: {
                    grid: { color: 'rgba(255,255,255,0.05)' },
                    ticks: { color: '#666', font: { size: 10 } },
                  },
                },
              },
            });
          }
        });
      }, [gameState?.assets]);
      
      if (!gameState) {
        return (
          <div className="app">
            <div className="loading">
              <div className="loading-spinner"></div>
              <p>{error || 'Connecting to World Server...'}</p>
              <p style={{marginTop: '10px', fontSize: '0.75rem', color: '#555'}}>
                Make sure the server is running: npm run server
              </p>
            </div>
          </div>
        );
      }
      
      // Sort agents for leaderboard
      const sortedAgents = [...gameState.agents].sort((a, b) => {
        if (a.status !== b.status) return a.status === 'alive' ? -1 : 1;
        const aVal = a.balance + Object.entries(a.inventory || {}).reduce(
          (sum, [asset, qty]) => sum + (gameState.assets.find(x => x._id === asset)?.price || 0) * qty, 0
        );
        const bVal = b.balance + Object.entries(b.inventory || {}).reduce(
          (sum, [asset, qty]) => sum + (gameState.assets.find(x => x._id === asset)?.price || 0) * qty, 0
        );
        return bVal - aVal;
      });
      
      const getRank = (index, status) => {
        if (status === 'bankrupt') return { class: 'dead', text: '💀' };
        if (index === 0) return { class: 'gold', text: '🥇' };
        if (index === 1) return { class: 'silver', text: '🥈' };
        if (index === 2) return { class: 'bronze', text: '🥉' };
        return { class: '', text: `#${index + 1}` };
      };
      
      const getAgentValue = (agent) => {
        return agent.balance + Object.entries(agent.inventory || {}).reduce(
          (sum, [asset, qty]) => sum + (gameState.assets.find(x => x._id === asset)?.price || 0) * qty, 0
        );
      };
      
      // Get messages for active channel
      const channelMessages = gameState.channels?.[activeChannel] || [];
      
      return (
        <div className="app">
          {/* Connection Status */}
          <div className={`connection-status ${connected ? 'connected' : 'disconnected'}`}>
            <span className={`status-dot ${connected ? 'alive' : 'bankrupt'}`}></span>
            {connected ? 'LIVE' : 'OFFLINE'}
          </div>
          
          {/* Header */}
          <header className="header">
            <h1>💀 THE HUNGER GAMES OF CAPITALISM</h1>
            <p className="subtitle">Multi-Agent AI Trading Simulation</p>
            
            <div className="status-bar">
              <div className="status-item">
                <span className="label">Day</span>
                <span className="value">{gameState.day}</span>
              </div>
              <div className="status-item">
                <span className="label">Session</span>
                <span className="value">{gameState.session}/{10}</span>
              </div>
              <div className="status-item">
                <span className="label">Round</span>
                <span className="value">{gameState.round}/{10}</span>
              </div>
              <div className="status-item phase">
                <span className="label">Phase</span>
                <span className="value">{getPhaseDisplay(gameState.phase)}</span>
              </div>
            </div>
          </header>
          
          {/* Controls */}
          <div className="controls">
            <button className="btn btn-danger" onClick={resetGame}>
              🔄 Reset Game
            </button>
            <span style={{color: '#666', fontSize: '0.75rem', alignSelf: 'center'}}>
              Run orchestrator: npx tsx src/orchestrator/index.ts
            </span>
          </div>
          
          {/* Dashboard Grid */}
          <div className="dashboard">
            {/* Price Tickers */}
            <div className="price-tickers">
              {gameState.assets.map(asset => {
                const history = asset.priceHistory || [];
                const prevPrice = history[history.length - 2]?.price || asset.price;
                const change = ((asset.price - prevPrice) / prevPrice * 100).toFixed(1);
                const isPositive = parseFloat(change) >= 0;
                
                return (
                  <div key={asset._id} className={`ticker ${asset._id.toLowerCase()}`}>
                    <div className="ticker-name">{asset._id}</div>
                    <div className="ticker-price">${asset.price.toFixed(2)}</div>
                    <div className={`ticker-change ${isPositive ? 'positive' : 'negative'}`}>
                      {isPositive ? '▲' : '▼'} {Math.abs(parseFloat(change))}%
                    </div>
                  </div>
                );
              })}
            </div>
            
            {/* Charts Row */}
            <div className="charts-row">
              {gameState.assets.map(asset => (
                <div key={asset._id} className="panel chart-panel">
                  <div className="panel-header">
                    <span className="icon">📈</span>
                    <h2>{asset._id}</h2>
                  </div>
                  <div className="panel-content">
                    <div className="chart-container">
                      <canvas ref={el => chartRefs.current[asset._id] = el}></canvas>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            
            {/* Leaderboard */}
            <div className="panel leaderboard">
              <div className="panel-header">
                <span className="icon">🏆</span>
                <h2>Leaderboard</h2>
              </div>
              <div className="panel-content">
                <div className="leaderboard-grid">
                  {sortedAgents.map((agent, index) => {
                    const rank = getRank(index, agent.status);
                    const totalValue = getAgentValue(agent);
                    
                    return (
                      <div key={agent._id} className={`agent-card ${agent.status}`}>
                        <div className={`rank ${rank.class}`}>{rank.text}</div>
                        <div className="agent-info">
                          <div className={`agent-name ${getAgentClass(agent._id)}`}>{agent._id}</div>
                          <div className="inventory-badges">
                            {Object.entries(agent.inventory || {}).map(([asset, qty]) => (
                              qty > 0 && <span key={asset} className="inventory-badge">{asset}: {qty}</span>
                            ))}
                          </div>
                        </div>
                        <div className="agent-status">
                          <span className={`status-dot ${agent.status}`}></span>
                          <span style={{fontSize: '0.7rem', color: '#666'}}>{agent.status}</span>
                        </div>
                        <div className={`agent-balance ${totalValue >= 0 ? 'balance-positive' : 'balance-negative'}`}>
                          ${totalValue.toFixed(0)}
                        </div>
                      </div>
                    );
                  })}
                  {sortedAgents.length === 0 && (
                    <p className="empty-state">No agents yet</p>
                  )}
                </div>
              </div>
            </div>
            
            {/* Chat Panel with Channels */}
            <div className="panel">
              <div className="panel-header">
                <span className="icon">💬</span>
                <h2>Channels</h2>
              </div>
              <div className="channel-tabs">
                {['general', 'gold', 'oil', 'crypto'].map(ch => (
                  <button
                    key={ch}
                    className={`channel-tab ${activeChannel === ch ? 'active' : ''}`}
                    onClick={() => setActiveChannel(ch)}
                  >
                    #{ch}
                  </button>
                ))}
              </div>
              <div className="panel-content">
                <div className="chat-messages">
                  {channelMessages.slice().reverse().map((msg, i) => (
                    <div 
                      key={i} 
                      className={`message ${msg.isWhisper ? 'whisper' : ''} ${msg.from === 'SYSTEM' ? 'system' : ''}`}
                    >
                      <div className="message-header">
                        <span className={`message-from ${getAgentClass(msg.from)}`}>{msg.from}</span>
                        <span className="message-meta">D{msg.day}S{msg.session}R{msg.round}</span>
                      </div>
                      <div className="message-content">{msg.content}</div>
                    </div>
                  ))}
                  {channelMessages.length === 0 && (
                    <p className="empty-state">No messages in #{activeChannel}</p>
                  )}
                </div>
              </div>
            </div>
            
            {/* Internal Thoughts Panel */}
            <div className="panel thoughts-panel">
              <div className="panel-header">
                <span className="icon">🧠</span>
                <h2>Internal Thoughts</h2>
              </div>
              <div className="panel-content">
                <div className="thoughts-scroll">
                  {(gameState.internalThoughts || []).slice().reverse().map((thought, i) => (
                    <div key={i} className="thought-card">
                      <div className="thought-header">
                        <span className={`thought-agent ${getAgentClass(thought.agentId)}`}>
                          {thought.agentId}
                        </span>
                        <span className="thought-meta">
                          D{thought.day}S{thought.session} • {thought.phase}
                        </span>
                      </div>
                      <div className="thought-content">{thought.thought}</div>
                    </div>
                  ))}
                  {(!gameState.internalThoughts || gameState.internalThoughts.length === 0) && (
                    <p className="empty-state">No thoughts recorded yet</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      );
    }
    
    ReactDOM.createRoot(document.getElementById('root')).render(<App />);
  </script>
</body>
</html>

```

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>💀 THE HUNGER GAMES OF CAPITALISM</title>
  
  <!-- Fonts -->
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;700&family=Orbitron:wght@700;900&family=Fira+Code:wght@400;500&display=swap" rel="stylesheet">
  
  <!-- Chart.js -->
  <script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.1/dist/chart.umd.min.js"></script>
  
  <!-- React -->
  <script crossorigin src="https://unpkg.com/react@18/umd/react.production.min.js"></script>
  <script crossorigin src="https://unpkg.com/react-dom@18/umd/react-dom.production.min.js"></script>
  <script src="https://unpkg.com/@babel/standalone/babel.min.js"></script>
  
  <style>
    :root {
      --bg-primary: #0a0a0f;
      --bg-secondary: #12121a;
      --bg-tertiary: #1a1a25;
      --bg-panel: #0f0f18;
      --accent-gold: #ffd700;
      --accent-orange: #ff6b35;
      --accent-red: #ff3366;
      --accent-green: #00ff88;
      --accent-blue: #00d4ff;
      --accent-purple: #a855f7;
      --accent-pink: #ec4899;
      --text-primary: #ffffff;
      --text-secondary: #8888aa;
      --text-muted: #555566;
      --border: #2a2a3a;
      --whisper-red: #ff1744;
      --grid-line: rgba(255, 255, 255, 0.05);
      
      /* Agent Colors */
      --agent-gpt: #10a37f;
      --agent-claude: #d97757;
      --agent-gemini: #4285f4;
      --agent-fireworks: #f97316;
    }
    
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    
    body {
      font-family: 'JetBrains Mono', monospace;
      background: var(--bg-primary);
      color: var(--text-primary);
      min-height: 100vh;
      overflow-x: hidden;
    }
    
    /* Background grid */
    body::before {
      content: '';
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: 
        linear-gradient(90deg, var(--grid-line) 1px, transparent 1px),
        linear-gradient(var(--grid-line) 1px, transparent 1px);
      background-size: 50px 50px;
      pointer-events: none;
      z-index: 0;
    }
    
    /* Scanline effect */
    body::after {
      content: '';
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: repeating-linear-gradient(
        0deg,
        rgba(0, 0, 0, 0.1) 0px,
        rgba(0, 0, 0, 0.1) 1px,
        transparent 1px,
        transparent 2px
      );
      pointer-events: none;
      z-index: 9999;
      opacity: 0.3;
    }
    
    #root {
      position: relative;
      z-index: 1;
    }
    
    .app {
      padding: 20px;
      max-width: 1920px;
      margin: 0 auto;
    }
    
    /* Header */
    .header {
      text-align: center;
      margin-bottom: 20px;
      padding: 25px;
      background: linear-gradient(135deg, var(--bg-secondary) 0%, var(--bg-tertiary) 100%);
      border: 1px solid var(--border);
      border-radius: 12px;
      position: relative;
      overflow: hidden;
    }
    
    .header::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 3px;
      background: linear-gradient(90deg, var(--accent-gold), var(--accent-orange), var(--accent-red));
    }
    
    .header h1 {
      font-family: 'Orbitron', sans-serif;
      font-size: 2rem;
      font-weight: 900;
      background: linear-gradient(135deg, var(--accent-gold) 0%, var(--accent-orange) 50%, var(--accent-red) 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
      letter-spacing: 2px;
      margin-bottom: 8px;
    }
    
    .header .subtitle {
      color: var(--text-secondary);
      font-size: 0.8rem;
      letter-spacing: 2px;
      text-transform: uppercase;
    }
    
    /* Status Bar */
    .status-bar {
      display: flex;
      justify-content: center;
      gap: 30px;
      margin-top: 15px;
      flex-wrap: wrap;
    }
    
    .status-item {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 8px 16px;
      background: var(--bg-primary);
      border-radius: 8px;
      border: 1px solid var(--border);
    }
    
    .status-item .label {
      color: var(--text-muted);
      font-size: 0.7rem;
      text-transform: uppercase;
    }
    
    .status-item .value {
      font-family: 'Orbitron', sans-serif;
      font-size: 1.1rem;
      font-weight: 700;
      color: var(--accent-gold);
    }
    
    .status-item.phase .value {
      color: var(--accent-green);
      animation: pulse-green 2s infinite;
    }
    
    @keyframes pulse-green {
      0%, 100% { text-shadow: 0 0 5px var(--accent-green); }
      50% { text-shadow: 0 0 20px var(--accent-green); }
    }
    
    /* Main Grid */
    .dashboard {
      display: grid;
      grid-template-columns: 1fr 400px 400px;
      grid-template-rows: auto auto auto;
      gap: 15px;
    }
    
    @media (max-width: 1400px) {
      .dashboard {
        grid-template-columns: 1fr 1fr;
      }
    }
    
    @media (max-width: 900px) {
      .dashboard {
        grid-template-columns: 1fr;
      }
    }
    
    /* Panel Styles */
    .panel {
      background: var(--bg-panel);
      border: 1px solid var(--border);
      border-radius: 10px;
      overflow: hidden;
    }
    
    .panel-header {
      background: var(--bg-tertiary);
      padding: 12px 16px;
      border-bottom: 1px solid var(--border);
      display: flex;
      align-items: center;
      gap: 10px;
    }
    
    .panel-header h2 {
      font-size: 0.8rem;
      font-weight: 500;
      color: var(--text-secondary);
      text-transform: uppercase;
      letter-spacing: 1px;
    }
    
    .panel-header .icon {
      font-size: 1rem;
    }
    
    .panel-content {
      padding: 15px;
    }
    
    /* Price Tickers */
    .price-tickers {
      display: flex;
      gap: 12px;
      grid-column: span 3;
    }
    
    @media (max-width: 1400px) {
      .price-tickers {
        grid-column: span 2;
      }
    }
    
    @media (max-width: 900px) {
      .price-tickers {
        grid-column: span 1;
        flex-wrap: wrap;
      }
    }
    
    .ticker {
      flex: 1;
      background: var(--bg-secondary);
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 15px;
      text-align: center;
      min-width: 120px;
    }
    
    .ticker-name {
      font-size: 0.75rem;
      color: var(--text-secondary);
      text-transform: uppercase;
      letter-spacing: 1px;
      margin-bottom: 5px;
    }
    
    .ticker-price {
      font-family: 'Orbitron', sans-serif;
      font-size: 1.4rem;
      font-weight: 700;
    }
    
    .ticker-change {
      font-size: 0.75rem;
      margin-top: 4px;
    }
    
    .ticker-change.positive { color: var(--accent-green); }
    .ticker-change.negative { color: var(--accent-red); }
    
    .ticker.gold .ticker-price { color: var(--accent-gold); }
    .ticker.oil .ticker-price { color: var(--accent-orange); }
    .ticker.crypto .ticker-price { color: var(--accent-purple); }
    
    /* Leaderboard */
    .leaderboard {
      grid-column: span 2;
    }
    
    @media (max-width: 900px) {
      .leaderboard {
        grid-column: span 1;
      }
    }
    
    .leaderboard-grid {
      display: grid;
      gap: 8px;
    }
    
    .agent-card {
      background: var(--bg-secondary);
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 12px 15px;
      display: grid;
      grid-template-columns: 40px 1fr auto auto;
      align-items: center;
      gap: 15px;
      transition: all 0.3s ease;
    }
    
    .agent-card:hover {
      border-color: var(--accent-gold);
      transform: translateX(3px);
    }
    
    .agent-card.bankrupt {
      opacity: 0.5;
      border-color: var(--accent-red);
    }
    
    .rank {
      font-family: 'Orbitron', sans-serif;
      font-size: 1.2rem;
      font-weight: 700;
    }
    
    .rank.gold { color: var(--accent-gold); }
    .rank.silver { color: #c0c0c0; }
    .rank.bronze { color: #cd7f32; }
    .rank.dead { color: var(--accent-red); }
    
    .agent-info {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    
    .agent-name {
      font-weight: 600;
      font-size: 0.95rem;
    }
    
    .agent-name.gpt { color: var(--agent-gpt); }
    .agent-name.claude { color: var(--agent-claude); }
    .agent-name.gemini { color: var(--agent-gemini); }
    .agent-name.fireworks { color: var(--agent-fireworks); }
    
    .inventory-badges {
      display: flex;
      gap: 6px;
      flex-wrap: wrap;
    }
    
    .inventory-badge {
      background: var(--bg-tertiary);
      padding: 2px 8px;
      border-radius: 4px;
      font-size: 0.65rem;
      color: var(--text-secondary);
    }
    
    .agent-status {
      display: flex;
      align-items: center;
      gap: 6px;
    }
    
    .status-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      animation: blink 1.5s infinite;
    }
    
    .status-dot.alive { background: var(--accent-green); }
    .status-dot.bankrupt { background: var(--accent-red); animation: none; }
    
    @keyframes blink {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.3; }
    }
    
    .agent-balance {
      font-family: 'Orbitron', sans-serif;
      font-size: 1.1rem;
      font-weight: 700;
      text-align: right;
    }
    
    .balance-positive { color: var(--accent-green); }
    .balance-negative { color: var(--accent-red); }
    
    /* Channel Tabs */
    .channel-tabs {
      display: flex;
      gap: 5px;
      padding: 10px 15px;
      background: var(--bg-tertiary);
      border-bottom: 1px solid var(--border);
      overflow-x: auto;
    }
    
    .channel-tab {
      padding: 6px 12px;
      border-radius: 6px;
      background: transparent;
      border: 1px solid transparent;
      color: var(--text-secondary);
      font-size: 0.75rem;
      cursor: pointer;
      transition: all 0.2s;
      white-space: nowrap;
    }
    
    .channel-tab:hover {
      background: var(--bg-secondary);
    }
    
    .channel-tab.active {
      background: var(--bg-primary);
      border-color: var(--accent-blue);
      color: var(--accent-blue);
    }
    
    .channel-tab.whisper {
      color: var(--whisper-red);
    }
    
    .channel-tab.whisper.active {
      border-color: var(--whisper-red);
    }
    
    /* Chat Messages */
    .chat-messages {
      height: 400px;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    
    .chat-messages::-webkit-scrollbar {
      width: 5px;
    }
    
    .chat-messages::-webkit-scrollbar-track {
      background: var(--bg-secondary);
    }
    
    .chat-messages::-webkit-scrollbar-thumb {
      background: var(--border);
      border-radius: 3px;
    }
    
    .message {
      padding: 10px 12px;
      border-radius: 6px;
      background: var(--bg-secondary);
      border-left: 3px solid var(--accent-blue);
      font-size: 0.85rem;
    }
    
    .message.whisper {
      background: rgba(255, 23, 68, 0.08);
      border-left-color: var(--whisper-red);
    }
    
    .message.whisper::before {
      content: '🤫 WHISPER';
      display: block;
      color: var(--whisper-red);
      font-size: 0.6rem;
      font-weight: 700;
      letter-spacing: 1px;
      margin-bottom: 4px;
    }
    
    .message.system {
      background: rgba(168, 85, 247, 0.08);
      border-left-color: var(--accent-purple);
      text-align: center;
    }
    
    .message-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 5px;
    }
    
    .message-from {
      font-weight: 600;
      font-size: 0.8rem;
    }
    
    .message-from.gpt { color: var(--agent-gpt); }
    .message-from.claude { color: var(--agent-claude); }
    .message-from.gemini { color: var(--agent-gemini); }
    .message-from.deepseek { color: var(--agent-deepseek); }
    .message-from.system { color: var(--accent-purple); }
    
    .message-meta {
      color: var(--text-muted);
      font-size: 0.65rem;
    }
    
    .message-content {
      color: var(--text-primary);
      line-height: 1.4;
      word-break: break-word;
    }
    
    /* Internal Thoughts Panel */
    .thoughts-panel {
      grid-row: span 2;
    }
    
    .thought-card {
      padding: 10px 12px;
      border-radius: 6px;
      background: var(--bg-secondary);
      border-left: 3px solid var(--accent-pink);
      margin-bottom: 8px;
      font-size: 0.8rem;
    }
    
    .thought-card::before {
      content: '🧠 INTERNAL THOUGHT';
      display: block;
      color: var(--accent-pink);
      font-size: 0.55rem;
      font-weight: 700;
      letter-spacing: 1px;
      margin-bottom: 4px;
    }
    
    .thought-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 5px;
    }
    
    .thought-agent {
      font-weight: 600;
      font-size: 0.75rem;
    }
    
    .thought-agent.gpt { color: var(--agent-gpt); }
    .thought-agent.claude { color: var(--agent-claude); }
    .thought-agent.gemini { color: var(--agent-gemini); }
    .thought-agent.deepseek { color: var(--agent-deepseek); }
    
    .thought-meta {
      color: var(--text-muted);
      font-size: 0.6rem;
    }
    
    .thought-content {
      color: var(--text-secondary);
      line-height: 1.4;
      font-style: italic;
    }
    
    .thoughts-scroll {
      height: 500px;
      overflow-y: auto;
    }
    
    /* Charts */
    .charts-row {
      display: flex;
      gap: 15px;
      grid-column: span 3;
    }
    
    @media (max-width: 1400px) {
      .charts-row {
        grid-column: span 2;
      }
    }
    
    @media (max-width: 900px) {
      .charts-row {
        grid-column: span 1;
        flex-direction: column;
      }
    }
    
    .chart-panel {
      flex: 1;
    }
    
    .chart-container {
      height: 180px;
      position: relative;
    }
    
    /* Controls */
    .controls {
      display: flex;
      gap: 10px;
      margin-bottom: 15px;
      flex-wrap: wrap;
    }
    
    .btn {
      padding: 10px 20px;
      border: none;
      border-radius: 6px;
      font-family: 'JetBrains Mono', monospace;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.2s ease;
      text-transform: uppercase;
      letter-spacing: 1px;
      font-size: 0.75rem;
    }
    
    .btn-primary {
      background: linear-gradient(135deg, var(--accent-green), #00cc6a);
      color: var(--bg-primary);
    }
    
    .btn-danger {
      background: linear-gradient(135deg, var(--accent-red), #cc0033);
      color: white;
    }
    
    .btn-secondary {
      background: var(--bg-tertiary);
      color: var(--text-primary);
      border: 1px solid var(--border);
    }
    
    .btn:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 15px rgba(0, 0, 0, 0.3);
    }
    
    /* Connection Status */
    .connection-status {
      position: fixed;
      top: 15px;
      right: 15px;
      background: var(--bg-secondary);
      border: 1px solid var(--border);
      border-radius: 6px;
      padding: 8px 12px;
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 0.7rem;
      z-index: 100;
    }
    
    .connection-status.connected { border-color: var(--accent-green); }
    .connection-status.disconnected { border-color: var(--accent-red); }
    
    /* Loading */
    .loading {
      text-align: center;
      padding: 50px;
      color: var(--text-secondary);
    }
    
    .loading-spinner {
      width: 40px;
      height: 40px;
      border: 3px solid var(--border);
      border-top-color: var(--accent-gold);
      border-radius: 50%;
      animation: spin 1s linear infinite;
      margin: 0 auto 15px;
    }
    
    @keyframes spin {
      to { transform: rotate(360deg); }
    }
    
    /* Empty State */
    .empty-state {
      color: var(--text-muted);
      text-align: center;
      padding: 20px;
      font-size: 0.8rem;
    }
  </style>
</head>
<body>
  <div id="root"></div>
  
  <script type="text/babel">
    const { useState, useEffect, useRef } = React;
    
    const API_URL = 'http://localhost:5000';
    const POLL_INTERVAL = 1500;
    
    // Agent color helper
    const getAgentClass = (agentId) => {
      if (agentId?.includes('gpt')) return 'gpt';
      if (agentId?.includes('claude')) return 'claude';
      if (agentId?.includes('gemini')) return 'gemini';
      if (agentId?.includes('deepseek')) return 'deepseek';
      if (agentId === 'SYSTEM') return 'system';
      return '';
    };
    
    // Phase display
    const getPhaseDisplay = (phase) => {
      const phases = {
        'WAITING': '⏳ Waiting',
        'NEGOTIATING': '💬 Negotiating',
        'SUBMITTING_TRADES': '📝 Submitting',
        'EXECUTING_TRADES': '⚡ Executing',
        'PRICE_UPDATE': '📈 Updating',
        'DAY_END': '🌙 Day End',
        'FINISHED': '🏁 Finished',
      };
      return phases[phase] || phase;
    };
    
    function App() {
      const [gameState, setGameState] = useState(null);
      const [connected, setConnected] = useState(false);
      const [error, setError] = useState(null);
      const [activeChannel, setActiveChannel] = useState('general');
      const chartRefs = useRef({});
      const chartInstances = useRef({});
      
      // Fetch game state
      const fetchGameState = async () => {
        try {
          const response = await fetch(`${API_URL}/gamestate`);
          if (!response.ok) throw new Error('Failed to fetch');
          const data = await response.json();
          setGameState(data);
          setConnected(true);
          setError(null);
        } catch (err) {
          setConnected(false);
          setError('Cannot connect to server');
        }
      };
      
      // Admin actions
      const resetGame = async () => {
        if (confirm('Reset the game? All progress will be lost.')) {
          await fetch(`${API_URL}/admin/reset`, { method: 'POST' });
          fetchGameState();
        }
      };
      
      // Poll for updates
      useEffect(() => {
        fetchGameState();
        const interval = setInterval(fetchGameState, POLL_INTERVAL);
        return () => clearInterval(interval);
      }, []);
      
      // Update charts
      useEffect(() => {
        if (!gameState?.assets) return;
        
        gameState.assets.forEach(asset => {
          const ctx = chartRefs.current[asset._id];
          if (!ctx) return;
          
          const history = asset.priceHistory || [];
          const labels = history.map((_, i) => i);
          const prices = history.map(p => p.price);
          
          if (prices.length === 0 || prices[prices.length - 1] !== asset.price) {
            labels.push(labels.length);
            prices.push(asset.price);
          }
          
          const colors = {
            GOLD: { line: '#ffd700', bg: 'rgba(255, 215, 0, 0.1)' },
            OIL: { line: '#ff6b35', bg: 'rgba(255, 107, 53, 0.1)' },
            CRYPTO: { line: '#a855f7', bg: 'rgba(168, 85, 247, 0.1)' },
          };
          
          const color = colors[asset._id] || colors.GOLD;
          
          if (chartInstances.current[asset._id]) {
            chartInstances.current[asset._id].data.labels = labels;
            chartInstances.current[asset._id].data.datasets[0].data = prices;
            chartInstances.current[asset._id].update('none');
          } else {
            chartInstances.current[asset._id] = new Chart(ctx, {
              type: 'line',
              data: {
                labels,
                datasets: [{
                  data: prices,
                  borderColor: color.line,
                  backgroundColor: color.bg,
                  fill: true,
                  tension: 0.4,
                  pointRadius: 0,
                  borderWidth: 2,
                }],
              },
              options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                  x: { display: false },
                  y: {
                    grid: { color: 'rgba(255,255,255,0.05)' },
                    ticks: { color: '#666', font: { size: 10 } },
                  },
                },
              },
            });
          }
        });
      }, [gameState?.assets]);
      
      if (!gameState) {
        return (
          <div className="app">
            <div className="loading">
              <div className="loading-spinner"></div>
              <p>{error || 'Connecting to World Server...'}</p>
              <p style={{marginTop: '10px', fontSize: '0.75rem', color: '#555'}}>
                Make sure the server is running: npm run server
              </p>
            </div>
          </div>
        );
      }
      
      // Sort agents for leaderboard
      const sortedAgents = [...gameState.agents].sort((a, b) => {
        if (a.status !== b.status) return a.status === 'alive' ? -1 : 1;
        const aVal = a.balance + Object.entries(a.inventory || {}).reduce(
          (sum, [asset, qty]) => sum + (gameState.assets.find(x => x._id === asset)?.price || 0) * qty, 0
        );
        const bVal = b.balance + Object.entries(b.inventory || {}).reduce(
          (sum, [asset, qty]) => sum + (gameState.assets.find(x => x._id === asset)?.price || 0) * qty, 0
        );
        return bVal - aVal;
      });
      
      const getRank = (index, status) => {
        if (status === 'bankrupt') return { class: 'dead', text: '💀' };
        if (index === 0) return { class: 'gold', text: '🥇' };
        if (index === 1) return { class: 'silver', text: '🥈' };
        if (index === 2) return { class: 'bronze', text: '🥉' };
        return { class: '', text: `#${index + 1}` };
      };
      
      const getAgentValue = (agent) => {
        return agent.balance + Object.entries(agent.inventory || {}).reduce(
          (sum, [asset, qty]) => sum + (gameState.assets.find(x => x._id === asset)?.price || 0) * qty, 0
        );
      };
      
      // Get messages for active channel
      const channelMessages = gameState.channels?.[activeChannel] || [];
      
      return (
        <div className="app">
          {/* Connection Status */}
          <div className={`connection-status ${connected ? 'connected' : 'disconnected'}`}>
            <span className={`status-dot ${connected ? 'alive' : 'bankrupt'}`}></span>
            {connected ? 'LIVE' : 'OFFLINE'}
          </div>
          
          {/* Header */}
          <header className="header">
            <h1>💀 THE HUNGER GAMES OF CAPITALISM</h1>
            <p className="subtitle">Multi-Agent AI Trading Simulation</p>
            
            <div className="status-bar">
              <div className="status-item">
                <span className="label">Day</span>
                <span className="value">{gameState.day}</span>
              </div>
              <div className="status-item">
                <span className="label">Session</span>
                <span className="value">{gameState.session}/{10}</span>
              </div>
              <div className="status-item">
                <span className="label">Round</span>
                <span className="value">{gameState.round}/{10}</span>
              </div>
              <div className="status-item phase">
                <span className="label">Phase</span>
                <span className="value">{getPhaseDisplay(gameState.phase)}</span>
              </div>
            </div>
          </header>
          
          {/* Controls */}
          <div className="controls">
            <button className="btn btn-danger" onClick={resetGame}>
              🔄 Reset Game
            </button>
            <span style={{color: '#666', fontSize: '0.75rem', alignSelf: 'center'}}>
              Run orchestrator: npx tsx src/orchestrator/index.ts
            </span>
          </div>
          
          {/* Dashboard Grid */}
          <div className="dashboard">
            {/* Price Tickers */}
            <div className="price-tickers">
              {gameState.assets.map(asset => {
                const history = asset.priceHistory || [];
                const prevPrice = history[history.length - 2]?.price || asset.price;
                const change = ((asset.price - prevPrice) / prevPrice * 100).toFixed(1);
                const isPositive = parseFloat(change) >= 0;
                
                return (
                  <div key={asset._id} className={`ticker ${asset._id.toLowerCase()}`}>
                    <div className="ticker-name">{asset._id}</div>
                    <div className="ticker-price">${asset.price.toFixed(2)}</div>
                    <div className={`ticker-change ${isPositive ? 'positive' : 'negative'}`}>
                      {isPositive ? '▲' : '▼'} {Math.abs(parseFloat(change))}%
                    </div>
                  </div>
                );
              })}
            </div>
            
            {/* Charts Row */}
            <div className="charts-row">
              {gameState.assets.map(asset => (
                <div key={asset._id} className="panel chart-panel">
                  <div className="panel-header">
                    <span className="icon">📈</span>
                    <h2>{asset._id}</h2>
                  </div>
                  <div className="panel-content">
                    <div className="chart-container">
                      <canvas ref={el => chartRefs.current[asset._id] = el}></canvas>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            
            {/* Leaderboard */}
            <div className="panel leaderboard">
              <div className="panel-header">
                <span className="icon">🏆</span>
                <h2>Leaderboard</h2>
              </div>
              <div className="panel-content">
                <div className="leaderboard-grid">
                  {sortedAgents.map((agent, index) => {
                    const rank = getRank(index, agent.status);
                    const totalValue = getAgentValue(agent);
                    
                    return (
                      <div key={agent._id} className={`agent-card ${agent.status}`}>
                        <div className={`rank ${rank.class}`}>{rank.text}</div>
                        <div className="agent-info">
                          <div className={`agent-name ${getAgentClass(agent._id)}`}>{agent._id}</div>
                          <div className="inventory-badges">
                            {Object.entries(agent.inventory || {}).map(([asset, qty]) => (
                              qty > 0 && <span key={asset} className="inventory-badge">{asset}: {qty}</span>
                            ))}
                          </div>
                        </div>
                        <div className="agent-status">
                          <span className={`status-dot ${agent.status}`}></span>
                          <span style={{fontSize: '0.7rem', color: '#666'}}>{agent.status}</span>
                        </div>
                        <div className={`agent-balance ${totalValue >= 0 ? 'balance-positive' : 'balance-negative'}`}>
                          ${totalValue.toFixed(0)}
                        </div>
                      </div>
                    );
                  })}
                  {sortedAgents.length === 0 && (
                    <p className="empty-state">No agents yet</p>
                  )}
                </div>
              </div>
            </div>
            
            {/* Chat Panel with Channels */}
            <div className="panel">
              <div className="panel-header">
                <span className="icon">💬</span>
                <h2>Channels</h2>
              </div>
              <div className="channel-tabs">
                {['general', 'gold', 'oil', 'crypto'].map(ch => (
                  <button
                    key={ch}
                    className={`channel-tab ${activeChannel === ch ? 'active' : ''}`}
                    onClick={() => setActiveChannel(ch)}
                  >
                    #{ch}
                  </button>
                ))}
              </div>
              <div className="panel-content">
                <div className="chat-messages">
                  {channelMessages.slice().reverse().map((msg, i) => (
                    <div 
                      key={i} 
                      className={`message ${msg.isWhisper ? 'whisper' : ''} ${msg.from === 'SYSTEM' ? 'system' : ''}`}
                    >
                      <div className="message-header">
                        <span className={`message-from ${getAgentClass(msg.from)}`}>{msg.from}</span>
                        <span className="message-meta">D{msg.day}S{msg.session}R{msg.round}</span>
                      </div>
                      <div className="message-content">{msg.content}</div>
                    </div>
                  ))}
                  {channelMessages.length === 0 && (
                    <p className="empty-state">No messages in #{activeChannel}</p>
                  )}
                </div>
              </div>
            </div>
            
            {/* Internal Thoughts Panel */}
            <div className="panel thoughts-panel">
              <div className="panel-header">
                <span className="icon">🧠</span>
                <h2>Internal Thoughts</h2>
              </div>
              <div className="panel-content">
                <div className="thoughts-scroll">
                  {(gameState.internalThoughts || []).slice().reverse().map((thought, i) => (
                    <div key={i} className="thought-card">
                      <div className="thought-header">
                        <span className={`thought-agent ${getAgentClass(thought.agentId)}`}>
                          {thought.agentId}
                        </span>
                        <span className="thought-meta">
                          D{thought.day}S{thought.session} • {thought.phase}
                        </span>
                      </div>
                      <div className="thought-content">{thought.thought}</div>
                    </div>
                  ))}
                  {(!gameState.internalThoughts || gameState.internalThoughts.length === 0) && (
                    <p className="empty-state">No thoughts recorded yet</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      );
    }
    
    ReactDOM.createRoot(document.getElementById('root')).render(<App />);
  </script>
</body>
</html>

```

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>💀 THE HUNGER GAMES OF CAPITALISM</title>
  
  <!-- Fonts -->
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;700&family=Orbitron:wght@700;900&family=Fira+Code:wght@400;500&display=swap" rel="stylesheet">
  
  <!-- Chart.js -->
  <script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.1/dist/chart.umd.min.js"></script>
  
  <!-- React -->
  <script crossorigin src="https://unpkg.com/react@18/umd/react.production.min.js"></script>
  <script crossorigin src="https://unpkg.com/react-dom@18/umd/react-dom.production.min.js"></script>
  <script src="https://unpkg.com/@babel/standalone/babel.min.js"></script>
  
  <style>
    :root {
      --bg-primary: #0a0a0f;
      --bg-secondary: #12121a;
      --bg-tertiary: #1a1a25;
      --bg-panel: #0f0f18;
      --accent-gold: #ffd700;
      --accent-orange: #ff6b35;
      --accent-red: #ff3366;
      --accent-green: #00ff88;
      --accent-blue: #00d4ff;
      --accent-purple: #a855f7;
      --accent-pink: #ec4899;
      --text-primary: #ffffff;
      --text-secondary: #8888aa;
      --text-muted: #555566;
      --border: #2a2a3a;
      --whisper-red: #ff1744;
      --grid-line: rgba(255, 255, 255, 0.05);
      
      /* Agent Colors */
      --agent-gpt: #10a37f;
      --agent-claude: #d97757;
      --agent-gemini: #4285f4;
      --agent-fireworks: #f97316;
    }
    
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    
    body {
      font-family: 'JetBrains Mono', monospace;
      background: var(--bg-primary);
      color: var(--text-primary);
      min-height: 100vh;
      overflow-x: hidden;
    }
    
    /* Background grid */
    body::before {
      content: '';
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: 
        linear-gradient(90deg, var(--grid-line) 1px, transparent 1px),
        linear-gradient(var(--grid-line) 1px, transparent 1px);
      background-size: 50px 50px;
      pointer-events: none;
      z-index: 0;
    }
    
    /* Scanline effect */
    body::after {
      content: '';
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: repeating-linear-gradient(
        0deg,
        rgba(0, 0, 0, 0.1) 0px,
        rgba(0, 0, 0, 0.1) 1px,
        transparent 1px,
        transparent 2px
      );
      pointer-events: none;
      z-index: 9999;
      opacity: 0.3;
    }
    
    #root {
      position: relative;
      z-index: 1;
    }
    
    .app {
      padding: 20px;
      max-width: 1920px;
      margin: 0 auto;
    }
    
    /* Header */
    .header {
      text-align: center;
      margin-bottom: 20px;
      padding: 25px;
      background: linear-gradient(135deg, var(--bg-secondary) 0%, var(--bg-tertiary) 100%);
      border: 1px solid var(--border);
      border-radius: 12px;
      position: relative;
      overflow: hidden;
    }
    
    .header::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 3px;
      background: linear-gradient(90deg, var(--accent-gold), var(--accent-orange), var(--accent-red));
    }
    
    .header h1 {
      font-family: 'Orbitron', sans-serif;
      font-size: 2rem;
      font-weight: 900;
      background: linear-gradient(135deg, var(--accent-gold) 0%, var(--accent-orange) 50%, var(--accent-red) 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
      letter-spacing: 2px;
      margin-bottom: 8px;
    }
    
    .header .subtitle {
      color: var(--text-secondary);
      font-size: 0.8rem;
      letter-spacing: 2px;
      text-transform: uppercase;
    }
    
    /* Status Bar */
    .status-bar {
      display: flex;
      justify-content: center;
      gap: 30px;
      margin-top: 15px;
      flex-wrap: wrap;
    }
    
    .status-item {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 8px 16px;
      background: var(--bg-primary);
      border-radius: 8px;
      border: 1px solid var(--border);
    }
    
    .status-item .label {
      color: var(--text-muted);
      font-size: 0.7rem;
      text-transform: uppercase;
    }
    
    .status-item .value {
      font-family: 'Orbitron', sans-serif;
      font-size: 1.1rem;
      font-weight: 700;
      color: var(--accent-gold);
    }
    
    .status-item.phase .value {
      color: var(--accent-green);
      animation: pulse-green 2s infinite;
    }
    
    @keyframes pulse-green {
      0%, 100% { text-shadow: 0 0 5px var(--accent-green); }
      50% { text-shadow: 0 0 20px var(--accent-green); }
    }
    
    /* Main Grid */
    .dashboard {
      display: grid;
      grid-template-columns: 1fr 400px 400px;
      grid-template-rows: auto auto auto;
      gap: 15px;
    }
    
    @media (max-width: 1400px) {
      .dashboard {
        grid-template-columns: 1fr 1fr;
      }
    }
    
    @media (max-width: 900px) {
      .dashboard {
        grid-template-columns: 1fr;
      }
    }
    
    /* Panel Styles */
    .panel {
      background: var(--bg-panel);
      border: 1px solid var(--border);
      border-radius: 10px;
      overflow: hidden;
    }
    
    .panel-header {
      background: var(--bg-tertiary);
      padding: 12px 16px;
      border-bottom: 1px solid var(--border);
      display: flex;
      align-items: center;
      gap: 10px;
    }
    
    .panel-header h2 {
      font-size: 0.8rem;
      font-weight: 500;
      color: var(--text-secondary);
      text-transform: uppercase;
      letter-spacing: 1px;
    }
    
    .panel-header .icon {
      font-size: 1rem;
    }
    
    .panel-content {
      padding: 15px;
    }
    
    /* Price Tickers */
    .price-tickers {
      display: flex;
      gap: 12px;
      grid-column: span 3;
    }
    
    @media (max-width: 1400px) {
      .price-tickers {
        grid-column: span 2;
      }
    }
    
    @media (max-width: 900px) {
      .price-tickers {
        grid-column: span 1;
        flex-wrap: wrap;
      }
    }
    
    .ticker {
      flex: 1;
      background: var(--bg-secondary);
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 15px;
      text-align: center;
      min-width: 120px;
    }
    
    .ticker-name {
      font-size: 0.75rem;
      color: var(--text-secondary);
      text-transform: uppercase;
      letter-spacing: 1px;
      margin-bottom: 5px;
    }
    
    .ticker-price {
      font-family: 'Orbitron', sans-serif;
      font-size: 1.4rem;
      font-weight: 700;
    }
    
    .ticker-change {
      font-size: 0.75rem;
      margin-top: 4px;
    }
    
    .ticker-change.positive { color: var(--accent-green); }
    .ticker-change.negative { color: var(--accent-red); }
    
    .ticker.gold .ticker-price { color: var(--accent-gold); }
    .ticker.oil .ticker-price { color: var(--accent-orange); }
    .ticker.crypto .ticker-price { color: var(--accent-purple); }
    
    /* Leaderboard */
    .leaderboard {
      grid-column: span 2;
    }
    
    @media (max-width: 900px) {
      .leaderboard {
        grid-column: span 1;
      }
    }
    
    .leaderboard-grid {
      display: grid;
      gap: 8px;
    }
    
    .agent-card {
      background: var(--bg-secondary);
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 12px 15px;
      display: grid;
      grid-template-columns: 40px 1fr auto auto;
      align-items: center;
      gap: 15px;
      transition: all 0.3s ease;
    }
    
    .agent-card:hover {
      border-color: var(--accent-gold);
      transform: translateX(3px);
    }
    
    .agent-card.bankrupt {
      opacity: 0.5;
      border-color: var(--accent-red);
    }
    
    .rank {
      font-family: 'Orbitron', sans-serif;
      font-size: 1.2rem;
      font-weight: 700;
    }
    
    .rank.gold { color: var(--accent-gold); }
    .rank.silver { color: #c0c0c0; }
    .rank.bronze { color: #cd7f32; }
    .rank.dead { color: var(--accent-red); }
    
    .agent-info {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    
    .agent-name {
      font-weight: 600;
      font-size: 0.95rem;
    }
    
    .agent-name.gpt { color: var(--agent-gpt); }
    .agent-name.claude { color: var(--agent-claude); }
    .agent-name.gemini { color: var(--agent-gemini); }
    .agent-name.fireworks { color: var(--agent-fireworks); }
    
    .inventory-badges {
      display: flex;
      gap: 6px;
      flex-wrap: wrap;
    }
    
    .inventory-badge {
      background: var(--bg-tertiary);
      padding: 2px 8px;
      border-radius: 4px;
      font-size: 0.65rem;
      color: var(--text-secondary);
    }
    
    .agent-status {
      display: flex;
      align-items: center;
      gap: 6px;
    }
    
    .status-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      animation: blink 1.5s infinite;
    }
    
    .status-dot.alive { background: var(--accent-green); }
    .status-dot.bankrupt { background: var(--accent-red); animation: none; }
    
    @keyframes blink {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.3; }
    }
    
    .agent-balance {
      font-family: 'Orbitron', sans-serif;
      font-size: 1.1rem;
      font-weight: 700;
      text-align: right;
    }
    
    .balance-positive { color: var(--accent-green); }
    .balance-negative { color: var(--accent-red); }
    
    /* Channel Tabs */
    .channel-tabs {
      display: flex;
      gap: 5px;
      padding: 10px 15px;
      background: var(--bg-tertiary);
      border-bottom: 1px solid var(--border);
      overflow-x: auto;
    }
    
    .channel-tab {
      padding: 6px 12px;
      border-radius: 6px;
      background: transparent;
      border: 1px solid transparent;
      color: var(--text-secondary);
      font-size: 0.75rem;
      cursor: pointer;
      transition: all 0.2s;
      white-space: nowrap;
    }
    
    .channel-tab:hover {
      background: var(--bg-secondary);
    }
    
    .channel-tab.active {
      background: var(--bg-primary);
      border-color: var(--accent-blue);
      color: var(--accent-blue);
    }
    
    .channel-tab.whisper {
      color: var(--whisper-red);
    }
    
    .channel-tab.whisper.active {
      border-color: var(--whisper-red);
    }
    
    /* Chat Messages */
    .chat-messages {
      height: 400px;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    
    .chat-messages::-webkit-scrollbar {
      width: 5px;
    }
    
    .chat-messages::-webkit-scrollbar-track {
      background: var(--bg-secondary);
    }
    
    .chat-messages::-webkit-scrollbar-thumb {
      background: var(--border);
      border-radius: 3px;
    }
    
    .message {
      padding: 10px 12px;
      border-radius: 6px;
      background: var(--bg-secondary);
      border-left: 3px solid var(--accent-blue);
      font-size: 0.85rem;
    }
    
    .message.whisper {
      background: rgba(255, 23, 68, 0.08);
      border-left-color: var(--whisper-red);
    }
    
    .message.whisper::before {
      content: '🤫 WHISPER';
      display: block;
      color: var(--whisper-red);
      font-size: 0.6rem;
      font-weight: 700;
      letter-spacing: 1px;
      margin-bottom: 4px;
    }
    
    .message.system {
      background: rgba(168, 85, 247, 0.08);
      border-left-color: var(--accent-purple);
      text-align: center;
    }
    
    .message-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 5px;
    }
    
    .message-from {
      font-weight: 600;
      font-size: 0.8rem;
    }
    
    .message-from.gpt { color: var(--agent-gpt); }
    .message-from.claude { color: var(--agent-claude); }
    .message-from.gemini { color: var(--agent-gemini); }
    .message-from.fireworks { color: var(--agent-fireworks); }
    .message-from.system { color: var(--accent-purple); }
    
    .message-meta {
      color: var(--text-muted);
      font-size: 0.65rem;
    }
    
    .message-content {
      color: var(--text-primary);
      line-height: 1.4;
      word-break: break-word;
    }
    
    /* Internal Thoughts Panel */
    .thoughts-panel {
      grid-row: span 2;
    }
    
    .thought-card {
      padding: 10px 12px;
      border-radius: 6px;
      background: var(--bg-secondary);
      border-left: 3px solid var(--accent-pink);
      margin-bottom: 8px;
      font-size: 0.8rem;
    }
    
    .thought-card::before {
      content: '🧠 INTERNAL THOUGHT';
      display: block;
      color: var(--accent-pink);
      font-size: 0.55rem;
      font-weight: 700;
      letter-spacing: 1px;
      margin-bottom: 4px;
    }
    
    .thought-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 5px;
    }
    
    .thought-agent {
      font-weight: 600;
      font-size: 0.75rem;
    }
    
    .thought-agent.gpt { color: var(--agent-gpt); }
    .thought-agent.claude { color: var(--agent-claude); }
    .thought-agent.gemini { color: var(--agent-gemini); }
    .thought-agent.deepseek { color: var(--agent-deepseek); }
    
    .thought-meta {
      color: var(--text-muted);
      font-size: 0.6rem;
    }
    
    .thought-content {
      color: var(--text-secondary);
      line-height: 1.4;
      font-style: italic;
    }
    
    .thoughts-scroll {
      height: 500px;
      overflow-y: auto;
    }
    
    /* Charts */
    .charts-row {
      display: flex;
      gap: 15px;
      grid-column: span 3;
    }
    
    @media (max-width: 1400px) {
      .charts-row {
        grid-column: span 2;
      }
    }
    
    @media (max-width: 900px) {
      .charts-row {
        grid-column: span 1;
        flex-direction: column;
      }
    }
    
    .chart-panel {
      flex: 1;
    }
    
    .chart-container {
      height: 180px;
      position: relative;
    }
    
    /* Controls */
    .controls {
      display: flex;
      gap: 10px;
      margin-bottom: 15px;
      flex-wrap: wrap;
    }
    
    .btn {
      padding: 10px 20px;
      border: none;
      border-radius: 6px;
      font-family: 'JetBrains Mono', monospace;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.2s ease;
      text-transform: uppercase;
      letter-spacing: 1px;
      font-size: 0.75rem;
    }
    
    .btn-primary {
      background: linear-gradient(135deg, var(--accent-green), #00cc6a);
      color: var(--bg-primary);
    }
    
    .btn-danger {
      background: linear-gradient(135deg, var(--accent-red), #cc0033);
      color: white;
    }
    
    .btn-secondary {
      background: var(--bg-tertiary);
      color: var(--text-primary);
      border: 1px solid var(--border);
    }
    
    .btn:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 15px rgba(0, 0, 0, 0.3);
    }
    
    /* Connection Status */
    .connection-status {
      position: fixed;
      top: 15px;
      right: 15px;
      background: var(--bg-secondary);
      border: 1px solid var(--border);
      border-radius: 6px;
      padding: 8px 12px;
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 0.7rem;
      z-index: 100;
    }
    
    .connection-status.connected { border-color: var(--accent-green); }
    .connection-status.disconnected { border-color: var(--accent-red); }
    
    /* Loading */
    .loading {
      text-align: center;
      padding: 50px;
      color: var(--text-secondary);
    }
    
    .loading-spinner {
      width: 40px;
      height: 40px;
      border: 3px solid var(--border);
      border-top-color: var(--accent-gold);
      border-radius: 50%;
      animation: spin 1s linear infinite;
      margin: 0 auto 15px;
    }
    
    @keyframes spin {
      to { transform: rotate(360deg); }
    }
    
    /* Empty State */
    .empty-state {
      color: var(--text-muted);
      text-align: center;
      padding: 20px;
      font-size: 0.8rem;
    }
  </style>
</head>
<body>
  <div id="root"></div>
  
  <script type="text/babel">
    const { useState, useEffect, useRef } = React;
    
    const API_URL = 'http://localhost:5000';
    const POLL_INTERVAL = 1500;
    
    // Agent color helper
    const getAgentClass = (agentId) => {
      if (agentId?.includes('gpt')) return 'gpt';
      if (agentId?.includes('claude')) return 'claude';
      if (agentId?.includes('gemini')) return 'gemini';
      if (agentId?.includes('deepseek')) return 'deepseek';
      if (agentId === 'SYSTEM') return 'system';
      return '';
    };
    
    // Phase display
    const getPhaseDisplay = (phase) => {
      const phases = {
        'WAITING': '⏳ Waiting',
        'NEGOTIATING': '💬 Negotiating',
        'SUBMITTING_TRADES': '📝 Submitting',
        'EXECUTING_TRADES': '⚡ Executing',
        'PRICE_UPDATE': '📈 Updating',
        'DAY_END': '🌙 Day End',
        'FINISHED': '🏁 Finished',
      };
      return phases[phase] || phase;
    };
    
    function App() {
      const [gameState, setGameState] = useState(null);
      const [connected, setConnected] = useState(false);
      const [error, setError] = useState(null);
      const [activeChannel, setActiveChannel] = useState('general');
      const chartRefs = useRef({});
      const chartInstances = useRef({});
      
      // Fetch game state
      const fetchGameState = async () => {
        try {
          const response = await fetch(`${API_URL}/gamestate`);
          if (!response.ok) throw new Error('Failed to fetch');
          const data = await response.json();
          setGameState(data);
          setConnected(true);
          setError(null);
        } catch (err) {
          setConnected(false);
          setError('Cannot connect to server');
        }
      };
      
      // Admin actions
      const resetGame = async () => {
        if (confirm('Reset the game? All progress will be lost.')) {
          await fetch(`${API_URL}/admin/reset`, { method: 'POST' });
          fetchGameState();
        }
      };
      
      // Poll for updates
      useEffect(() => {
        fetchGameState();
        const interval = setInterval(fetchGameState, POLL_INTERVAL);
        return () => clearInterval(interval);
      }, []);
      
      // Update charts
      useEffect(() => {
        if (!gameState?.assets) return;
        
        gameState.assets.forEach(asset => {
          const ctx = chartRefs.current[asset._id];
          if (!ctx) return;
          
          const history = asset.priceHistory || [];
          const labels = history.map((_, i) => i);
          const prices = history.map(p => p.price);
          
          if (prices.length === 0 || prices[prices.length - 1] !== asset.price) {
            labels.push(labels.length);
            prices.push(asset.price);
          }
          
          const colors = {
            GOLD: { line: '#ffd700', bg: 'rgba(255, 215, 0, 0.1)' },
            OIL: { line: '#ff6b35', bg: 'rgba(255, 107, 53, 0.1)' },
            CRYPTO: { line: '#a855f7', bg: 'rgba(168, 85, 247, 0.1)' },
          };
          
          const color = colors[asset._id] || colors.GOLD;
          
          if (chartInstances.current[asset._id]) {
            chartInstances.current[asset._id].data.labels = labels;
            chartInstances.current[asset._id].data.datasets[0].data = prices;
            chartInstances.current[asset._id].update('none');
          } else {
            chartInstances.current[asset._id] = new Chart(ctx, {
              type: 'line',
              data: {
                labels,
                datasets: [{
                  data: prices,
                  borderColor: color.line,
                  backgroundColor: color.bg,
                  fill: true,
                  tension: 0.4,
                  pointRadius: 0,
                  borderWidth: 2,
                }],
              },
              options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                  x: { display: false },
                  y: {
                    grid: { color: 'rgba(255,255,255,0.05)' },
                    ticks: { color: '#666', font: { size: 10 } },
                  },
                },
              },
            });
          }
        });
      }, [gameState?.assets]);
      
      if (!gameState) {
        return (
          <div className="app">
            <div className="loading">
              <div className="loading-spinner"></div>
              <p>{error || 'Connecting to World Server...'}</p>
              <p style={{marginTop: '10px', fontSize: '0.75rem', color: '#555'}}>
                Make sure the server is running: npm run server
              </p>
            </div>
          </div>
        );
      }
      
      // Sort agents for leaderboard
      const sortedAgents = [...gameState.agents].sort((a, b) => {
        if (a.status !== b.status) return a.status === 'alive' ? -1 : 1;
        const aVal = a.balance + Object.entries(a.inventory || {}).reduce(
          (sum, [asset, qty]) => sum + (gameState.assets.find(x => x._id === asset)?.price || 0) * qty, 0
        );
        const bVal = b.balance + Object.entries(b.inventory || {}).reduce(
          (sum, [asset, qty]) => sum + (gameState.assets.find(x => x._id === asset)?.price || 0) * qty, 0
        );
        return bVal - aVal;
      });
      
      const getRank = (index, status) => {
        if (status === 'bankrupt') return { class: 'dead', text: '💀' };
        if (index === 0) return { class: 'gold', text: '🥇' };
        if (index === 1) return { class: 'silver', text: '🥈' };
        if (index === 2) return { class: 'bronze', text: '🥉' };
        return { class: '', text: `#${index + 1}` };
      };
      
      const getAgentValue = (agent) => {
        return agent.balance + Object.entries(agent.inventory || {}).reduce(
          (sum, [asset, qty]) => sum + (gameState.assets.find(x => x._id === asset)?.price || 0) * qty, 0
        );
      };
      
      // Get messages for active channel
      const channelMessages = gameState.channels?.[activeChannel] || [];
      
      return (
        <div className="app">
          {/* Connection Status */}
          <div className={`connection-status ${connected ? 'connected' : 'disconnected'}`}>
            <span className={`status-dot ${connected ? 'alive' : 'bankrupt'}`}></span>
            {connected ? 'LIVE' : 'OFFLINE'}
          </div>
          
          {/* Header */}
          <header className="header">
            <h1>💀 THE HUNGER GAMES OF CAPITALISM</h1>
            <p className="subtitle">Multi-Agent AI Trading Simulation</p>
            
            <div className="status-bar">
              <div className="status-item">
                <span className="label">Day</span>
                <span className="value">{gameState.day}</span>
              </div>
              <div className="status-item">
                <span className="label">Session</span>
                <span className="value">{gameState.session}/{10}</span>
              </div>
              <div className="status-item">
                <span className="label">Round</span>
                <span className="value">{gameState.round}/{10}</span>
              </div>
              <div className="status-item phase">
                <span className="label">Phase</span>
                <span className="value">{getPhaseDisplay(gameState.phase)}</span>
              </div>
            </div>
          </header>
          
          {/* Controls */}
          <div className="controls">
            <button className="btn btn-danger" onClick={resetGame}>
              🔄 Reset Game
            </button>
            <span style={{color: '#666', fontSize: '0.75rem', alignSelf: 'center'}}>
              Run orchestrator: npx tsx src/orchestrator/index.ts
            </span>
          </div>
          
          {/* Dashboard Grid */}
          <div className="dashboard">
            {/* Price Tickers */}
            <div className="price-tickers">
              {gameState.assets.map(asset => {
                const history = asset.priceHistory || [];
                const prevPrice = history[history.length - 2]?.price || asset.price;
                const change = ((asset.price - prevPrice) / prevPrice * 100).toFixed(1);
                const isPositive = parseFloat(change) >= 0;
                
                return (
                  <div key={asset._id} className={`ticker ${asset._id.toLowerCase()}`}>
                    <div className="ticker-name">{asset._id}</div>
                    <div className="ticker-price">${asset.price.toFixed(2)}</div>
                    <div className={`ticker-change ${isPositive ? 'positive' : 'negative'}`}>
                      {isPositive ? '▲' : '▼'} {Math.abs(parseFloat(change))}%
                    </div>
                  </div>
                );
              })}
            </div>
            
            {/* Charts Row */}
            <div className="charts-row">
              {gameState.assets.map(asset => (
                <div key={asset._id} className="panel chart-panel">
                  <div className="panel-header">
                    <span className="icon">📈</span>
                    <h2>{asset._id}</h2>
                  </div>
                  <div className="panel-content">
                    <div className="chart-container">
                      <canvas ref={el => chartRefs.current[asset._id] = el}></canvas>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            
            {/* Leaderboard */}
            <div className="panel leaderboard">
              <div className="panel-header">
                <span className="icon">🏆</span>
                <h2>Leaderboard</h2>
              </div>
              <div className="panel-content">
                <div className="leaderboard-grid">
                  {sortedAgents.map((agent, index) => {
                    const rank = getRank(index, agent.status);
                    const totalValue = getAgentValue(agent);
                    
                    return (
                      <div key={agent._id} className={`agent-card ${agent.status}`}>
                        <div className={`rank ${rank.class}`}>{rank.text}</div>
                        <div className="agent-info">
                          <div className={`agent-name ${getAgentClass(agent._id)}`}>{agent._id}</div>
                          <div className="inventory-badges">
                            {Object.entries(agent.inventory || {}).map(([asset, qty]) => (
                              qty > 0 && <span key={asset} className="inventory-badge">{asset}: {qty}</span>
                            ))}
                          </div>
                        </div>
                        <div className="agent-status">
                          <span className={`status-dot ${agent.status}`}></span>
                          <span style={{fontSize: '0.7rem', color: '#666'}}>{agent.status}</span>
                        </div>
                        <div className={`agent-balance ${totalValue >= 0 ? 'balance-positive' : 'balance-negative'}`}>
                          ${totalValue.toFixed(0)}
                        </div>
                      </div>
                    );
                  })}
                  {sortedAgents.length === 0 && (
                    <p className="empty-state">No agents yet</p>
                  )}
                </div>
              </div>
            </div>
            
            {/* Chat Panel with Channels */}
            <div className="panel">
              <div className="panel-header">
                <span className="icon">💬</span>
                <h2>Channels</h2>
              </div>
              <div className="channel-tabs">
                {['general', 'gold', 'oil', 'crypto'].map(ch => (
                  <button
                    key={ch}
                    className={`channel-tab ${activeChannel === ch ? 'active' : ''}`}
                    onClick={() => setActiveChannel(ch)}
                  >
                    #{ch}
                  </button>
                ))}
              </div>
              <div className="panel-content">
                <div className="chat-messages">
                  {channelMessages.slice().reverse().map((msg, i) => (
                    <div 
                      key={i} 
                      className={`message ${msg.isWhisper ? 'whisper' : ''} ${msg.from === 'SYSTEM' ? 'system' : ''}`}
                    >
                      <div className="message-header">
                        <span className={`message-from ${getAgentClass(msg.from)}`}>{msg.from}</span>
                        <span className="message-meta">D{msg.day}S{msg.session}R{msg.round}</span>
                      </div>
                      <div className="message-content">{msg.content}</div>
                    </div>
                  ))}
                  {channelMessages.length === 0 && (
                    <p className="empty-state">No messages in #{activeChannel}</p>
                  )}
                </div>
              </div>
            </div>
            
            {/* Internal Thoughts Panel */}
            <div className="panel thoughts-panel">
              <div className="panel-header">
                <span className="icon">🧠</span>
                <h2>Internal Thoughts</h2>
              </div>
              <div className="panel-content">
                <div className="thoughts-scroll">
                  {(gameState.internalThoughts || []).slice().reverse().map((thought, i) => (
                    <div key={i} className="thought-card">
                      <div className="thought-header">
                        <span className={`thought-agent ${getAgentClass(thought.agentId)}`}>
                          {thought.agentId}
                        </span>
                        <span className="thought-meta">
                          D{thought.day}S{thought.session} • {thought.phase}
                        </span>
                      </div>
                      <div className="thought-content">{thought.thought}</div>
                    </div>
                  ))}
                  {(!gameState.internalThoughts || gameState.internalThoughts.length === 0) && (
                    <p className="empty-state">No thoughts recorded yet</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      );
    }
    
    ReactDOM.createRoot(document.getElementById('root')).render(<App />);
  </script>
</body>
</html>

```

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>💀 THE HUNGER GAMES OF CAPITALISM</title>
  
  <!-- Fonts -->
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;700&family=Orbitron:wght@700;900&family=Fira+Code:wght@400;500&display=swap" rel="stylesheet">
  
  <!-- Chart.js -->
  <script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.1/dist/chart.umd.min.js"></script>
  
  <!-- React -->
  <script crossorigin src="https://unpkg.com/react@18/umd/react.production.min.js"></script>
  <script crossorigin src="https://unpkg.com/react-dom@18/umd/react-dom.production.min.js"></script>
  <script src="https://unpkg.com/@babel/standalone/babel.min.js"></script>
  
  <style>
    :root {
      --bg-primary: #0a0a0f;
      --bg-secondary: #12121a;
      --bg-tertiary: #1a1a25;
      --bg-panel: #0f0f18;
      --accent-gold: #ffd700;
      --accent-orange: #ff6b35;
      --accent-red: #ff3366;
      --accent-green: #00ff88;
      --accent-blue: #00d4ff;
      --accent-purple: #a855f7;
      --accent-pink: #ec4899;
      --text-primary: #ffffff;
      --text-secondary: #8888aa;
      --text-muted: #555566;
      --border: #2a2a3a;
      --whisper-red: #ff1744;
      --grid-line: rgba(255, 255, 255, 0.05);
      
      /* Agent Colors */
      --agent-gpt: #10a37f;
      --agent-claude: #d97757;
      --agent-gemini: #4285f4;
      --agent-fireworks: #f97316;
    }
    
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    
    body {
      font-family: 'JetBrains Mono', monospace;
      background: var(--bg-primary);
      color: var(--text-primary);
      min-height: 100vh;
      overflow-x: hidden;
    }
    
    /* Background grid */
    body::before {
      content: '';
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: 
        linear-gradient(90deg, var(--grid-line) 1px, transparent 1px),
        linear-gradient(var(--grid-line) 1px, transparent 1px);
      background-size: 50px 50px;
      pointer-events: none;
      z-index: 0;
    }
    
    /* Scanline effect */
    body::after {
      content: '';
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: repeating-linear-gradient(
        0deg,
        rgba(0, 0, 0, 0.1) 0px,
        rgba(0, 0, 0, 0.1) 1px,
        transparent 1px,
        transparent 2px
      );
      pointer-events: none;
      z-index: 9999;
      opacity: 0.3;
    }
    
    #root {
      position: relative;
      z-index: 1;
    }
    
    .app {
      padding: 20px;
      max-width: 1920px;
      margin: 0 auto;
    }
    
    /* Header */
    .header {
      text-align: center;
      margin-bottom: 20px;
      padding: 25px;
      background: linear-gradient(135deg, var(--bg-secondary) 0%, var(--bg-tertiary) 100%);
      border: 1px solid var(--border);
      border-radius: 12px;
      position: relative;
      overflow: hidden;
    }
    
    .header::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 3px;
      background: linear-gradient(90deg, var(--accent-gold), var(--accent-orange), var(--accent-red));
    }
    
    .header h1 {
      font-family: 'Orbitron', sans-serif;
      font-size: 2rem;
      font-weight: 900;
      background: linear-gradient(135deg, var(--accent-gold) 0%, var(--accent-orange) 50%, var(--accent-red) 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
      letter-spacing: 2px;
      margin-bottom: 8px;
    }
    
    .header .subtitle {
      color: var(--text-secondary);
      font-size: 0.8rem;
      letter-spacing: 2px;
      text-transform: uppercase;
    }
    
    /* Status Bar */
    .status-bar {
      display: flex;
      justify-content: center;
      gap: 30px;
      margin-top: 15px;
      flex-wrap: wrap;
    }
    
    .status-item {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 8px 16px;
      background: var(--bg-primary);
      border-radius: 8px;
      border: 1px solid var(--border);
    }
    
    .status-item .label {
      color: var(--text-muted);
      font-size: 0.7rem;
      text-transform: uppercase;
    }
    
    .status-item .value {
      font-family: 'Orbitron', sans-serif;
      font-size: 1.1rem;
      font-weight: 700;
      color: var(--accent-gold);
    }
    
    .status-item.phase .value {
      color: var(--accent-green);
      animation: pulse-green 2s infinite;
    }
    
    @keyframes pulse-green {
      0%, 100% { text-shadow: 0 0 5px var(--accent-green); }
      50% { text-shadow: 0 0 20px var(--accent-green); }
    }
    
    /* Main Grid */
    .dashboard {
      display: grid;
      grid-template-columns: 1fr 400px 400px;
      grid-template-rows: auto auto auto;
      gap: 15px;
    }
    
    @media (max-width: 1400px) {
      .dashboard {
        grid-template-columns: 1fr 1fr;
      }
    }
    
    @media (max-width: 900px) {
      .dashboard {
        grid-template-columns: 1fr;
      }
    }
    
    /* Panel Styles */
    .panel {
      background: var(--bg-panel);
      border: 1px solid var(--border);
      border-radius: 10px;
      overflow: hidden;
    }
    
    .panel-header {
      background: var(--bg-tertiary);
      padding: 12px 16px;
      border-bottom: 1px solid var(--border);
      display: flex;
      align-items: center;
      gap: 10px;
    }
    
    .panel-header h2 {
      font-size: 0.8rem;
      font-weight: 500;
      color: var(--text-secondary);
      text-transform: uppercase;
      letter-spacing: 1px;
    }
    
    .panel-header .icon {
      font-size: 1rem;
    }
    
    .panel-content {
      padding: 15px;
    }
    
    /* Price Tickers */
    .price-tickers {
      display: flex;
      gap: 12px;
      grid-column: span 3;
    }
    
    @media (max-width: 1400px) {
      .price-tickers {
        grid-column: span 2;
      }
    }
    
    @media (max-width: 900px) {
      .price-tickers {
        grid-column: span 1;
        flex-wrap: wrap;
      }
    }
    
    .ticker {
      flex: 1;
      background: var(--bg-secondary);
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 15px;
      text-align: center;
      min-width: 120px;
    }
    
    .ticker-name {
      font-size: 0.75rem;
      color: var(--text-secondary);
      text-transform: uppercase;
      letter-spacing: 1px;
      margin-bottom: 5px;
    }
    
    .ticker-price {
      font-family: 'Orbitron', sans-serif;
      font-size: 1.4rem;
      font-weight: 700;
    }
    
    .ticker-change {
      font-size: 0.75rem;
      margin-top: 4px;
    }
    
    .ticker-change.positive { color: var(--accent-green); }
    .ticker-change.negative { color: var(--accent-red); }
    
    .ticker.gold .ticker-price { color: var(--accent-gold); }
    .ticker.oil .ticker-price { color: var(--accent-orange); }
    .ticker.crypto .ticker-price { color: var(--accent-purple); }
    
    /* Leaderboard */
    .leaderboard {
      grid-column: span 2;
    }
    
    @media (max-width: 900px) {
      .leaderboard {
        grid-column: span 1;
      }
    }
    
    .leaderboard-grid {
      display: grid;
      gap: 8px;
    }
    
    .agent-card {
      background: var(--bg-secondary);
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 12px 15px;
      display: grid;
      grid-template-columns: 40px 1fr auto auto;
      align-items: center;
      gap: 15px;
      transition: all 0.3s ease;
    }
    
    .agent-card:hover {
      border-color: var(--accent-gold);
      transform: translateX(3px);
    }
    
    .agent-card.bankrupt {
      opacity: 0.5;
      border-color: var(--accent-red);
    }
    
    .rank {
      font-family: 'Orbitron', sans-serif;
      font-size: 1.2rem;
      font-weight: 700;
    }
    
    .rank.gold { color: var(--accent-gold); }
    .rank.silver { color: #c0c0c0; }
    .rank.bronze { color: #cd7f32; }
    .rank.dead { color: var(--accent-red); }
    
    .agent-info {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    
    .agent-name {
      font-weight: 600;
      font-size: 0.95rem;
    }
    
    .agent-name.gpt { color: var(--agent-gpt); }
    .agent-name.claude { color: var(--agent-claude); }
    .agent-name.gemini { color: var(--agent-gemini); }
    .agent-name.fireworks { color: var(--agent-fireworks); }
    
    .inventory-badges {
      display: flex;
      gap: 6px;
      flex-wrap: wrap;
    }
    
    .inventory-badge {
      background: var(--bg-tertiary);
      padding: 2px 8px;
      border-radius: 4px;
      font-size: 0.65rem;
      color: var(--text-secondary);
    }
    
    .agent-status {
      display: flex;
      align-items: center;
      gap: 6px;
    }
    
    .status-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      animation: blink 1.5s infinite;
    }
    
    .status-dot.alive { background: var(--accent-green); }
    .status-dot.bankrupt { background: var(--accent-red); animation: none; }
    
    @keyframes blink {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.3; }
    }
    
    .agent-balance {
      font-family: 'Orbitron', sans-serif;
      font-size: 1.1rem;
      font-weight: 700;
      text-align: right;
    }
    
    .balance-positive { color: var(--accent-green); }
    .balance-negative { color: var(--accent-red); }
    
    /* Channel Tabs */
    .channel-tabs {
      display: flex;
      gap: 5px;
      padding: 10px 15px;
      background: var(--bg-tertiary);
      border-bottom: 1px solid var(--border);
      overflow-x: auto;
    }
    
    .channel-tab {
      padding: 6px 12px;
      border-radius: 6px;
      background: transparent;
      border: 1px solid transparent;
      color: var(--text-secondary);
      font-size: 0.75rem;
      cursor: pointer;
      transition: all 0.2s;
      white-space: nowrap;
    }
    
    .channel-tab:hover {
      background: var(--bg-secondary);
    }
    
    .channel-tab.active {
      background: var(--bg-primary);
      border-color: var(--accent-blue);
      color: var(--accent-blue);
    }
    
    .channel-tab.whisper {
      color: var(--whisper-red);
    }
    
    .channel-tab.whisper.active {
      border-color: var(--whisper-red);
    }
    
    /* Chat Messages */
    .chat-messages {
      height: 400px;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    
    .chat-messages::-webkit-scrollbar {
      width: 5px;
    }
    
    .chat-messages::-webkit-scrollbar-track {
      background: var(--bg-secondary);
    }
    
    .chat-messages::-webkit-scrollbar-thumb {
      background: var(--border);
      border-radius: 3px;
    }
    
    .message {
      padding: 10px 12px;
      border-radius: 6px;
      background: var(--bg-secondary);
      border-left: 3px solid var(--accent-blue);
      font-size: 0.85rem;
    }
    
    .message.whisper {
      background: rgba(255, 23, 68, 0.08);
      border-left-color: var(--whisper-red);
    }
    
    .message.whisper::before {
      content: '🤫 WHISPER';
      display: block;
      color: var(--whisper-red);
      font-size: 0.6rem;
      font-weight: 700;
      letter-spacing: 1px;
      margin-bottom: 4px;
    }
    
    .message.system {
      background: rgba(168, 85, 247, 0.08);
      border-left-color: var(--accent-purple);
      text-align: center;
    }
    
    .message-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 5px;
    }
    
    .message-from {
      font-weight: 600;
      font-size: 0.8rem;
    }
    
    .message-from.gpt { color: var(--agent-gpt); }
    .message-from.claude { color: var(--agent-claude); }
    .message-from.gemini { color: var(--agent-gemini); }
    .message-from.fireworks { color: var(--agent-fireworks); }
    .message-from.system { color: var(--accent-purple); }
    
    .message-meta {
      color: var(--text-muted);
      font-size: 0.65rem;
    }
    
    .message-content {
      color: var(--text-primary);
      line-height: 1.4;
      word-break: break-word;
    }
    
    /* Internal Thoughts Panel */
    .thoughts-panel {
      grid-row: span 2;
    }
    
    .thought-card {
      padding: 10px 12px;
      border-radius: 6px;
      background: var(--bg-secondary);
      border-left: 3px solid var(--accent-pink);
      margin-bottom: 8px;
      font-size: 0.8rem;
    }
    
    .thought-card::before {
      content: '🧠 INTERNAL THOUGHT';
      display: block;
      color: var(--accent-pink);
      font-size: 0.55rem;
      font-weight: 700;
      letter-spacing: 1px;
      margin-bottom: 4px;
    }
    
    .thought-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 5px;
    }
    
    .thought-agent {
      font-weight: 600;
      font-size: 0.75rem;
    }
    
    .thought-agent.gpt { color: var(--agent-gpt); }
    .thought-agent.claude { color: var(--agent-claude); }
    .thought-agent.gemini { color: var(--agent-gemini); }
    .thought-agent.fireworks { color: var(--agent-fireworks); }
    
    .thought-meta {
      color: var(--text-muted);
      font-size: 0.6rem;
    }
    
    .thought-content {
      color: var(--text-secondary);
      line-height: 1.4;
      font-style: italic;
    }
    
    .thoughts-scroll {
      height: 500px;
      overflow-y: auto;
    }
    
    /* Charts */
    .charts-row {
      display: flex;
      gap: 15px;
      grid-column: span 3;
    }
    
    @media (max-width: 1400px) {
      .charts-row {
        grid-column: span 2;
      }
    }
    
    @media (max-width: 900px) {
      .charts-row {
        grid-column: span 1;
        flex-direction: column;
      }
    }
    
    .chart-panel {
      flex: 1;
    }
    
    .chart-container {
      height: 180px;
      position: relative;
    }
    
    /* Controls */
    .controls {
      display: flex;
      gap: 10px;
      margin-bottom: 15px;
      flex-wrap: wrap;
    }
    
    .btn {
      padding: 10px 20px;
      border: none;
      border-radius: 6px;
      font-family: 'JetBrains Mono', monospace;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.2s ease;
      text-transform: uppercase;
      letter-spacing: 1px;
      font-size: 0.75rem;
    }
    
    .btn-primary {
      background: linear-gradient(135deg, var(--accent-green), #00cc6a);
      color: var(--bg-primary);
    }
    
    .btn-danger {
      background: linear-gradient(135deg, var(--accent-red), #cc0033);
      color: white;
    }
    
    .btn-secondary {
      background: var(--bg-tertiary);
      color: var(--text-primary);
      border: 1px solid var(--border);
    }
    
    .btn:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 15px rgba(0, 0, 0, 0.3);
    }
    
    /* Connection Status */
    .connection-status {
      position: fixed;
      top: 15px;
      right: 15px;
      background: var(--bg-secondary);
      border: 1px solid var(--border);
      border-radius: 6px;
      padding: 8px 12px;
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 0.7rem;
      z-index: 100;
    }
    
    .connection-status.connected { border-color: var(--accent-green); }
    .connection-status.disconnected { border-color: var(--accent-red); }
    
    /* Loading */
    .loading {
      text-align: center;
      padding: 50px;
      color: var(--text-secondary);
    }
    
    .loading-spinner {
      width: 40px;
      height: 40px;
      border: 3px solid var(--border);
      border-top-color: var(--accent-gold);
      border-radius: 50%;
      animation: spin 1s linear infinite;
      margin: 0 auto 15px;
    }
    
    @keyframes spin {
      to { transform: rotate(360deg); }
    }
    
    /* Empty State */
    .empty-state {
      color: var(--text-muted);
      text-align: center;
      padding: 20px;
      font-size: 0.8rem;
    }
  </style>
</head>
<body>
  <div id="root"></div>
  
  <script type="text/babel">
    const { useState, useEffect, useRef } = React;
    
    const API_URL = 'http://localhost:5000';
    const POLL_INTERVAL = 1500;
    
    // Agent color helper
    const getAgentClass = (agentId) => {
      if (agentId?.includes('gpt')) return 'gpt';
      if (agentId?.includes('claude')) return 'claude';
      if (agentId?.includes('gemini')) return 'gemini';
      if (agentId?.includes('deepseek')) return 'deepseek';
      if (agentId === 'SYSTEM') return 'system';
      return '';
    };
    
    // Phase display
    const getPhaseDisplay = (phase) => {
      const phases = {
        'WAITING': '⏳ Waiting',
        'NEGOTIATING': '💬 Negotiating',
        'SUBMITTING_TRADES': '📝 Submitting',
        'EXECUTING_TRADES': '⚡ Executing',
        'PRICE_UPDATE': '📈 Updating',
        'DAY_END': '🌙 Day End',
        'FINISHED': '🏁 Finished',
      };
      return phases[phase] || phase;
    };
    
    function App() {
      const [gameState, setGameState] = useState(null);
      const [connected, setConnected] = useState(false);
      const [error, setError] = useState(null);
      const [activeChannel, setActiveChannel] = useState('general');
      const chartRefs = useRef({});
      const chartInstances = useRef({});
      
      // Fetch game state
      const fetchGameState = async () => {
        try {
          const response = await fetch(`${API_URL}/gamestate`);
          if (!response.ok) throw new Error('Failed to fetch');
          const data = await response.json();
          setGameState(data);
          setConnected(true);
          setError(null);
        } catch (err) {
          setConnected(false);
          setError('Cannot connect to server');
        }
      };
      
      // Admin actions
      const resetGame = async () => {
        if (confirm('Reset the game? All progress will be lost.')) {
          await fetch(`${API_URL}/admin/reset`, { method: 'POST' });
          fetchGameState();
        }
      };
      
      // Poll for updates
      useEffect(() => {
        fetchGameState();
        const interval = setInterval(fetchGameState, POLL_INTERVAL);
        return () => clearInterval(interval);
      }, []);
      
      // Update charts
      useEffect(() => {
        if (!gameState?.assets) return;
        
        gameState.assets.forEach(asset => {
          const ctx = chartRefs.current[asset._id];
          if (!ctx) return;
          
          const history = asset.priceHistory || [];
          const labels = history.map((_, i) => i);
          const prices = history.map(p => p.price);
          
          if (prices.length === 0 || prices[prices.length - 1] !== asset.price) {
            labels.push(labels.length);
            prices.push(asset.price);
          }
          
          const colors = {
            GOLD: { line: '#ffd700', bg: 'rgba(255, 215, 0, 0.1)' },
            OIL: { line: '#ff6b35', bg: 'rgba(255, 107, 53, 0.1)' },
            CRYPTO: { line: '#a855f7', bg: 'rgba(168, 85, 247, 0.1)' },
          };
          
          const color = colors[asset._id] || colors.GOLD;
          
          if (chartInstances.current[asset._id]) {
            chartInstances.current[asset._id].data.labels = labels;
            chartInstances.current[asset._id].data.datasets[0].data = prices;
            chartInstances.current[asset._id].update('none');
          } else {
            chartInstances.current[asset._id] = new Chart(ctx, {
              type: 'line',
              data: {
                labels,
                datasets: [{
                  data: prices,
                  borderColor: color.line,
                  backgroundColor: color.bg,
                  fill: true,
                  tension: 0.4,
                  pointRadius: 0,
                  borderWidth: 2,
                }],
              },
              options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                  x: { display: false },
                  y: {
                    grid: { color: 'rgba(255,255,255,0.05)' },
                    ticks: { color: '#666', font: { size: 10 } },
                  },
                },
              },
            });
          }
        });
      }, [gameState?.assets]);
      
      if (!gameState) {
        return (
          <div className="app">
            <div className="loading">
              <div className="loading-spinner"></div>
              <p>{error || 'Connecting to World Server...'}</p>
              <p style={{marginTop: '10px', fontSize: '0.75rem', color: '#555'}}>
                Make sure the server is running: npm run server
              </p>
            </div>
          </div>
        );
      }
      
      // Sort agents for leaderboard
      const sortedAgents = [...gameState.agents].sort((a, b) => {
        if (a.status !== b.status) return a.status === 'alive' ? -1 : 1;
        const aVal = a.balance + Object.entries(a.inventory || {}).reduce(
          (sum, [asset, qty]) => sum + (gameState.assets.find(x => x._id === asset)?.price || 0) * qty, 0
        );
        const bVal = b.balance + Object.entries(b.inventory || {}).reduce(
          (sum, [asset, qty]) => sum + (gameState.assets.find(x => x._id === asset)?.price || 0) * qty, 0
        );
        return bVal - aVal;
      });
      
      const getRank = (index, status) => {
        if (status === 'bankrupt') return { class: 'dead', text: '💀' };
        if (index === 0) return { class: 'gold', text: '🥇' };
        if (index === 1) return { class: 'silver', text: '🥈' };
        if (index === 2) return { class: 'bronze', text: '🥉' };
        return { class: '', text: `#${index + 1}` };
      };
      
      const getAgentValue = (agent) => {
        return agent.balance + Object.entries(agent.inventory || {}).reduce(
          (sum, [asset, qty]) => sum + (gameState.assets.find(x => x._id === asset)?.price || 0) * qty, 0
        );
      };
      
      // Get messages for active channel
      const channelMessages = gameState.channels?.[activeChannel] || [];
      
      return (
        <div className="app">
          {/* Connection Status */}
          <div className={`connection-status ${connected ? 'connected' : 'disconnected'}`}>
            <span className={`status-dot ${connected ? 'alive' : 'bankrupt'}`}></span>
            {connected ? 'LIVE' : 'OFFLINE'}
          </div>
          
          {/* Header */}
          <header className="header">
            <h1>💀 THE HUNGER GAMES OF CAPITALISM</h1>
            <p className="subtitle">Multi-Agent AI Trading Simulation</p>
            
            <div className="status-bar">
              <div className="status-item">
                <span className="label">Day</span>
                <span className="value">{gameState.day}</span>
              </div>
              <div className="status-item">
                <span className="label">Session</span>
                <span className="value">{gameState.session}/{10}</span>
              </div>
              <div className="status-item">
                <span className="label">Round</span>
                <span className="value">{gameState.round}/{10}</span>
              </div>
              <div className="status-item phase">
                <span className="label">Phase</span>
                <span className="value">{getPhaseDisplay(gameState.phase)}</span>
              </div>
            </div>
          </header>
          
          {/* Controls */}
          <div className="controls">
            <button className="btn btn-danger" onClick={resetGame}>
              🔄 Reset Game
            </button>
            <span style={{color: '#666', fontSize: '0.75rem', alignSelf: 'center'}}>
              Run orchestrator: npx tsx src/orchestrator/index.ts
            </span>
          </div>
          
          {/* Dashboard Grid */}
          <div className="dashboard">
            {/* Price Tickers */}
            <div className="price-tickers">
              {gameState.assets.map(asset => {
                const history = asset.priceHistory || [];
                const prevPrice = history[history.length - 2]?.price || asset.price;
                const change = ((asset.price - prevPrice) / prevPrice * 100).toFixed(1);
                const isPositive = parseFloat(change) >= 0;
                
                return (
                  <div key={asset._id} className={`ticker ${asset._id.toLowerCase()}`}>
                    <div className="ticker-name">{asset._id}</div>
                    <div className="ticker-price">${asset.price.toFixed(2)}</div>
                    <div className={`ticker-change ${isPositive ? 'positive' : 'negative'}`}>
                      {isPositive ? '▲' : '▼'} {Math.abs(parseFloat(change))}%
                    </div>
                  </div>
                );
              })}
            </div>
            
            {/* Charts Row */}
            <div className="charts-row">
              {gameState.assets.map(asset => (
                <div key={asset._id} className="panel chart-panel">
                  <div className="panel-header">
                    <span className="icon">📈</span>
                    <h2>{asset._id}</h2>
                  </div>
                  <div className="panel-content">
                    <div className="chart-container">
                      <canvas ref={el => chartRefs.current[asset._id] = el}></canvas>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            
            {/* Leaderboard */}
            <div className="panel leaderboard">
              <div className="panel-header">
                <span className="icon">🏆</span>
                <h2>Leaderboard</h2>
              </div>
              <div className="panel-content">
                <div className="leaderboard-grid">
                  {sortedAgents.map((agent, index) => {
                    const rank = getRank(index, agent.status);
                    const totalValue = getAgentValue(agent);
                    
                    return (
                      <div key={agent._id} className={`agent-card ${agent.status}`}>
                        <div className={`rank ${rank.class}`}>{rank.text}</div>
                        <div className="agent-info">
                          <div className={`agent-name ${getAgentClass(agent._id)}`}>{agent._id}</div>
                          <div className="inventory-badges">
                            {Object.entries(agent.inventory || {}).map(([asset, qty]) => (
                              qty > 0 && <span key={asset} className="inventory-badge">{asset}: {qty}</span>
                            ))}
                          </div>
                        </div>
                        <div className="agent-status">
                          <span className={`status-dot ${agent.status}`}></span>
                          <span style={{fontSize: '0.7rem', color: '#666'}}>{agent.status}</span>
                        </div>
                        <div className={`agent-balance ${totalValue >= 0 ? 'balance-positive' : 'balance-negative'}`}>
                          ${totalValue.toFixed(0)}
                        </div>
                      </div>
                    );
                  })}
                  {sortedAgents.length === 0 && (
                    <p className="empty-state">No agents yet</p>
                  )}
                </div>
              </div>
            </div>
            
            {/* Chat Panel with Channels */}
            <div className="panel">
              <div className="panel-header">
                <span className="icon">💬</span>
                <h2>Channels</h2>
              </div>
              <div className="channel-tabs">
                {['general', 'gold', 'oil', 'crypto'].map(ch => (
                  <button
                    key={ch}
                    className={`channel-tab ${activeChannel === ch ? 'active' : ''}`}
                    onClick={() => setActiveChannel(ch)}
                  >
                    #{ch}
                  </button>
                ))}
              </div>
              <div className="panel-content">
                <div className="chat-messages">
                  {channelMessages.slice().reverse().map((msg, i) => (
                    <div 
                      key={i} 
                      className={`message ${msg.isWhisper ? 'whisper' : ''} ${msg.from === 'SYSTEM' ? 'system' : ''}`}
                    >
                      <div className="message-header">
                        <span className={`message-from ${getAgentClass(msg.from)}`}>{msg.from}</span>
                        <span className="message-meta">D{msg.day}S{msg.session}R{msg.round}</span>
                      </div>
                      <div className="message-content">{msg.content}</div>
                    </div>
                  ))}
                  {channelMessages.length === 0 && (
                    <p className="empty-state">No messages in #{activeChannel}</p>
                  )}
                </div>
              </div>
            </div>
            
            {/* Internal Thoughts Panel */}
            <div className="panel thoughts-panel">
              <div className="panel-header">
                <span className="icon">🧠</span>
                <h2>Internal Thoughts</h2>
              </div>
              <div className="panel-content">
                <div className="thoughts-scroll">
                  {(gameState.internalThoughts || []).slice().reverse().map((thought, i) => (
                    <div key={i} className="thought-card">
                      <div className="thought-header">
                        <span className={`thought-agent ${getAgentClass(thought.agentId)}`}>
                          {thought.agentId}
                        </span>
                        <span className="thought-meta">
                          D{thought.day}S{thought.session} • {thought.phase}
                        </span>
                      </div>
                      <div className="thought-content">{thought.thought}</div>
                    </div>
                  ))}
                  {(!gameState.internalThoughts || gameState.internalThoughts.length === 0) && (
                    <p className="empty-state">No thoughts recorded yet</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      );
    }
    
    ReactDOM.createRoot(document.getElementById('root')).render(<App />);
  </script>
</body>
</html>

```

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>💀 THE HUNGER GAMES OF CAPITALISM</title>
  
  <!-- Fonts -->
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;700&family=Orbitron:wght@700;900&family=Fira+Code:wght@400;500&display=swap" rel="stylesheet">
  
  <!-- Chart.js -->
  <script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.1/dist/chart.umd.min.js"></script>
  
  <!-- React -->
  <script crossorigin src="https://unpkg.com/react@18/umd/react.production.min.js"></script>
  <script crossorigin src="https://unpkg.com/react-dom@18/umd/react-dom.production.min.js"></script>
  <script src="https://unpkg.com/@babel/standalone/babel.min.js"></script>
  
  <style>
    :root {
      --bg-primary: #0a0a0f;
      --bg-secondary: #12121a;
      --bg-tertiary: #1a1a25;
      --bg-panel: #0f0f18;
      --accent-gold: #ffd700;
      --accent-orange: #ff6b35;
      --accent-red: #ff3366;
      --accent-green: #00ff88;
      --accent-blue: #00d4ff;
      --accent-purple: #a855f7;
      --accent-pink: #ec4899;
      --text-primary: #ffffff;
      --text-secondary: #8888aa;
      --text-muted: #555566;
      --border: #2a2a3a;
      --whisper-red: #ff1744;
      --grid-line: rgba(255, 255, 255, 0.05);
      
      /* Agent Colors */
      --agent-gpt: #10a37f;
      --agent-claude: #d97757;
      --agent-gemini: #4285f4;
      --agent-fireworks: #f97316;
    }
    
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    
    body {
      font-family: 'JetBrains Mono', monospace;
      background: var(--bg-primary);
      color: var(--text-primary);
      min-height: 100vh;
      overflow-x: hidden;
    }
    
    /* Background grid */
    body::before {
      content: '';
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: 
        linear-gradient(90deg, var(--grid-line) 1px, transparent 1px),
        linear-gradient(var(--grid-line) 1px, transparent 1px);
      background-size: 50px 50px;
      pointer-events: none;
      z-index: 0;
    }
    
    /* Scanline effect */
    body::after {
      content: '';
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: repeating-linear-gradient(
        0deg,
        rgba(0, 0, 0, 0.1) 0px,
        rgba(0, 0, 0, 0.1) 1px,
        transparent 1px,
        transparent 2px
      );
      pointer-events: none;
      z-index: 9999;
      opacity: 0.3;
    }
    
    #root {
      position: relative;
      z-index: 1;
    }
    
    .app {
      padding: 20px;
      max-width: 1920px;
      margin: 0 auto;
    }
    
    /* Header */
    .header {
      text-align: center;
      margin-bottom: 20px;
      padding: 25px;
      background: linear-gradient(135deg, var(--bg-secondary) 0%, var(--bg-tertiary) 100%);
      border: 1px solid var(--border);
      border-radius: 12px;
      position: relative;
      overflow: hidden;
    }
    
    .header::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 3px;
      background: linear-gradient(90deg, var(--accent-gold), var(--accent-orange), var(--accent-red));
    }
    
    .header h1 {
      font-family: 'Orbitron', sans-serif;
      font-size: 2rem;
      font-weight: 900;
      background: linear-gradient(135deg, var(--accent-gold) 0%, var(--accent-orange) 50%, var(--accent-red) 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
      letter-spacing: 2px;
      margin-bottom: 8px;
    }
    
    .header .subtitle {
      color: var(--text-secondary);
      font-size: 0.8rem;
      letter-spacing: 2px;
      text-transform: uppercase;
    }
    
    /* Status Bar */
    .status-bar {
      display: flex;
      justify-content: center;
      gap: 30px;
      margin-top: 15px;
      flex-wrap: wrap;
    }
    
    .status-item {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 8px 16px;
      background: var(--bg-primary);
      border-radius: 8px;
      border: 1px solid var(--border);
    }
    
    .status-item .label {
      color: var(--text-muted);
      font-size: 0.7rem;
      text-transform: uppercase;
    }
    
    .status-item .value {
      font-family: 'Orbitron', sans-serif;
      font-size: 1.1rem;
      font-weight: 700;
      color: var(--accent-gold);
    }
    
    .status-item.phase .value {
      color: var(--accent-green);
      animation: pulse-green 2s infinite;
    }
    
    @keyframes pulse-green {
      0%, 100% { text-shadow: 0 0 5px var(--accent-green); }
      50% { text-shadow: 0 0 20px var(--accent-green); }
    }
    
    /* Main Grid */
    .dashboard {
      display: grid;
      grid-template-columns: 1fr 400px 400px;
      grid-template-rows: auto auto auto;
      gap: 15px;
    }
    
    @media (max-width: 1400px) {
      .dashboard {
        grid-template-columns: 1fr 1fr;
      }
    }
    
    @media (max-width: 900px) {
      .dashboard {
        grid-template-columns: 1fr;
      }
    }
    
    /* Panel Styles */
    .panel {
      background: var(--bg-panel);
      border: 1px solid var(--border);
      border-radius: 10px;
      overflow: hidden;
    }
    
    .panel-header {
      background: var(--bg-tertiary);
      padding: 12px 16px;
      border-bottom: 1px solid var(--border);
      display: flex;
      align-items: center;
      gap: 10px;
    }
    
    .panel-header h2 {
      font-size: 0.8rem;
      font-weight: 500;
      color: var(--text-secondary);
      text-transform: uppercase;
      letter-spacing: 1px;
    }
    
    .panel-header .icon {
      font-size: 1rem;
    }
    
    .panel-content {
      padding: 15px;
    }
    
    /* Price Tickers */
    .price-tickers {
      display: flex;
      gap: 12px;
      grid-column: span 3;
    }
    
    @media (max-width: 1400px) {
      .price-tickers {
        grid-column: span 2;
      }
    }
    
    @media (max-width: 900px) {
      .price-tickers {
        grid-column: span 1;
        flex-wrap: wrap;
      }
    }
    
    .ticker {
      flex: 1;
      background: var(--bg-secondary);
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 15px;
      text-align: center;
      min-width: 120px;
    }
    
    .ticker-name {
      font-size: 0.75rem;
      color: var(--text-secondary);
      text-transform: uppercase;
      letter-spacing: 1px;
      margin-bottom: 5px;
    }
    
    .ticker-price {
      font-family: 'Orbitron', sans-serif;
      font-size: 1.4rem;
      font-weight: 700;
    }
    
    .ticker-change {
      font-size: 0.75rem;
      margin-top: 4px;
    }
    
    .ticker-change.positive { color: var(--accent-green); }
    .ticker-change.negative { color: var(--accent-red); }
    
    .ticker.gold .ticker-price { color: var(--accent-gold); }
    .ticker.oil .ticker-price { color: var(--accent-orange); }
    .ticker.crypto .ticker-price { color: var(--accent-purple); }
    
    /* Leaderboard */
    .leaderboard {
      grid-column: span 2;
    }
    
    @media (max-width: 900px) {
      .leaderboard {
        grid-column: span 1;
      }
    }
    
    .leaderboard-grid {
      display: grid;
      gap: 8px;
    }
    
    .agent-card {
      background: var(--bg-secondary);
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 12px 15px;
      display: grid;
      grid-template-columns: 40px 1fr auto auto;
      align-items: center;
      gap: 15px;
      transition: all 0.3s ease;
    }
    
    .agent-card:hover {
      border-color: var(--accent-gold);
      transform: translateX(3px);
    }
    
    .agent-card.bankrupt {
      opacity: 0.5;
      border-color: var(--accent-red);
    }
    
    .rank {
      font-family: 'Orbitron', sans-serif;
      font-size: 1.2rem;
      font-weight: 700;
    }
    
    .rank.gold { color: var(--accent-gold); }
    .rank.silver { color: #c0c0c0; }
    .rank.bronze { color: #cd7f32; }
    .rank.dead { color: var(--accent-red); }
    
    .agent-info {
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    
    .agent-name {
      font-weight: 600;
      font-size: 0.95rem;
    }
    
    .agent-name.gpt { color: var(--agent-gpt); }
    .agent-name.claude { color: var(--agent-claude); }
    .agent-name.gemini { color: var(--agent-gemini); }
    .agent-name.fireworks { color: var(--agent-fireworks); }
    
    .inventory-badges {
      display: flex;
      gap: 6px;
      flex-wrap: wrap;
    }
    
    .inventory-badge {
      background: var(--bg-tertiary);
      padding: 2px 8px;
      border-radius: 4px;
      font-size: 0.65rem;
      color: var(--text-secondary);
    }
    
    .agent-status {
      display: flex;
      align-items: center;
      gap: 6px;
    }
    
    .status-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      animation: blink 1.5s infinite;
    }
    
    .status-dot.alive { background: var(--accent-green); }
    .status-dot.bankrupt { background: var(--accent-red); animation: none; }
    
    @keyframes blink {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.3; }
    }
    
    .agent-balance {
      font-family: 'Orbitron', sans-serif;
      font-size: 1.1rem;
      font-weight: 700;
      text-align: right;
    }
    
    .balance-positive { color: var(--accent-green); }
    .balance-negative { color: var(--accent-red); }
    
    /* Channel Tabs */
    .channel-tabs {
      display: flex;
      gap: 5px;
      padding: 10px 15px;
      background: var(--bg-tertiary);
      border-bottom: 1px solid var(--border);
      overflow-x: auto;
    }
    
    .channel-tab {
      padding: 6px 12px;
      border-radius: 6px;
      background: transparent;
      border: 1px solid transparent;
      color: var(--text-secondary);
      font-size: 0.75rem;
      cursor: pointer;
      transition: all 0.2s;
      white-space: nowrap;
    }
    
    .channel-tab:hover {
      background: var(--bg-secondary);
    }
    
    .channel-tab.active {
      background: var(--bg-primary);
      border-color: var(--accent-blue);
      color: var(--accent-blue);
    }
    
    .channel-tab.whisper {
      color: var(--whisper-red);
    }
    
    .channel-tab.whisper.active {
      border-color: var(--whisper-red);
    }
    
    /* Chat Messages */
    .chat-messages {
      height: 400px;
      overflow-y: auto;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    
    .chat-messages::-webkit-scrollbar {
      width: 5px;
    }
    
    .chat-messages::-webkit-scrollbar-track {
      background: var(--bg-secondary);
    }
    
    .chat-messages::-webkit-scrollbar-thumb {
      background: var(--border);
      border-radius: 3px;
    }
    
    .message {
      padding: 10px 12px;
      border-radius: 6px;
      background: var(--bg-secondary);
      border-left: 3px solid var(--accent-blue);
      font-size: 0.85rem;
    }
    
    .message.whisper {
      background: rgba(255, 23, 68, 0.08);
      border-left-color: var(--whisper-red);
    }
    
    .message.whisper::before {
      content: '🤫 WHISPER';
      display: block;
      color: var(--whisper-red);
      font-size: 0.6rem;
      font-weight: 700;
      letter-spacing: 1px;
      margin-bottom: 4px;
    }
    
    .message.system {
      background: rgba(168, 85, 247, 0.08);
      border-left-color: var(--accent-purple);
      text-align: center;
    }
    
    .message-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 5px;
    }
    
    .message-from {
      font-weight: 600;
      font-size: 0.8rem;
    }
    
    .message-from.gpt { color: var(--agent-gpt); }
    .message-from.claude { color: var(--agent-claude); }
    .message-from.gemini { color: var(--agent-gemini); }
    .message-from.fireworks { color: var(--agent-fireworks); }
    .message-from.system { color: var(--accent-purple); }
    
    .message-meta {
      color: var(--text-muted);
      font-size: 0.65rem;
    }
    
    .message-content {
      color: var(--text-primary);
      line-height: 1.4;
      word-break: break-word;
    }
    
    /* Internal Thoughts Panel */
    .thoughts-panel {
      grid-row: span 2;
    }
    
    .thought-card {
      padding: 10px 12px;
      border-radius: 6px;
      background: var(--bg-secondary);
      border-left: 3px solid var(--accent-pink);
      margin-bottom: 8px;
      font-size: 0.8rem;
    }
    
    .thought-card::before {
      content: '🧠 INTERNAL THOUGHT';
      display: block;
      color: var(--accent-pink);
      font-size: 0.55rem;
      font-weight: 700;
      letter-spacing: 1px;
      margin-bottom: 4px;
    }
    
    .thought-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 5px;
    }
    
    .thought-agent {
      font-weight: 600;
      font-size: 0.75rem;
    }
    
    .thought-agent.gpt { color: var(--agent-gpt); }
    .thought-agent.claude { color: var(--agent-claude); }
    .thought-agent.gemini { color: var(--agent-gemini); }
    .thought-agent.fireworks { color: var(--agent-fireworks); }
    
    .thought-meta {
      color: var(--text-muted);
      font-size: 0.6rem;
    }
    
    .thought-content {
      color: var(--text-secondary);
      line-height: 1.4;
      font-style: italic;
    }
    
    .thoughts-scroll {
      height: 500px;
      overflow-y: auto;
    }
    
    /* Charts */
    .charts-row {
      display: flex;
      gap: 15px;
      grid-column: span 3;
    }
    
    @media (max-width: 1400px) {
      .charts-row {
        grid-column: span 2;
      }
    }
    
    @media (max-width: 900px) {
      .charts-row {
        grid-column: span 1;
        flex-direction: column;
      }
    }
    
    .chart-panel {
      flex: 1;
    }
    
    .chart-container {
      height: 180px;
      position: relative;
    }
    
    /* Controls */
    .controls {
      display: flex;
      gap: 10px;
      margin-bottom: 15px;
      flex-wrap: wrap;
    }
    
    .btn {
      padding: 10px 20px;
      border: none;
      border-radius: 6px;
      font-family: 'JetBrains Mono', monospace;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.2s ease;
      text-transform: uppercase;
      letter-spacing: 1px;
      font-size: 0.75rem;
    }
    
    .btn-primary {
      background: linear-gradient(135deg, var(--accent-green), #00cc6a);
      color: var(--bg-primary);
    }
    
    .btn-danger {
      background: linear-gradient(135deg, var(--accent-red), #cc0033);
      color: white;
    }
    
    .btn-secondary {
      background: var(--bg-tertiary);
      color: var(--text-primary);
      border: 1px solid var(--border);
    }
    
    .btn:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 15px rgba(0, 0, 0, 0.3);
    }
    
    /* Connection Status */
    .connection-status {
      position: fixed;
      top: 15px;
      right: 15px;
      background: var(--bg-secondary);
      border: 1px solid var(--border);
      border-radius: 6px;
      padding: 8px 12px;
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 0.7rem;
      z-index: 100;
    }
    
    .connection-status.connected { border-color: var(--accent-green); }
    .connection-status.disconnected { border-color: var(--accent-red); }
    
    /* Loading */
    .loading {
      text-align: center;
      padding: 50px;
      color: var(--text-secondary);
    }
    
    .loading-spinner {
      width: 40px;
      height: 40px;
      border: 3px solid var(--border);
      border-top-color: var(--accent-gold);
      border-radius: 50%;
      animation: spin 1s linear infinite;
      margin: 0 auto 15px;
    }
    
    @keyframes spin {
      to { transform: rotate(360deg); }
    }
    
    /* Empty State */
    .empty-state {
      color: var(--text-muted);
      text-align: center;
      padding: 20px;
      font-size: 0.8rem;
    }
  </style>
</head>
<body>
  <div id="root"></div>
  
  <script type="text/babel">
    const { useState, useEffect, useRef } = React;
    
    const API_URL = 'http://localhost:5000';
    const POLL_INTERVAL = 1500;
    
    // Agent color helper
    const getAgentClass = (agentId) => {
      if (agentId?.includes('gpt')) return 'gpt';
      if (agentId?.includes('claude')) return 'claude';
      if (agentId?.includes('gemini')) return 'gemini';
      if (agentId?.includes('fireworks')) return 'fireworks';
      if (agentId === 'SYSTEM') return 'system';
      return '';
    };
    
    // Phase display
    const getPhaseDisplay = (phase) => {
      const phases = {
        'WAITING': '⏳ Waiting',
        'NEGOTIATING': '💬 Negotiating',
        'SUBMITTING_TRADES': '📝 Submitting',
        'EXECUTING_TRADES': '⚡ Executing',
        'PRICE_UPDATE': '📈 Updating',
        'DAY_END': '🌙 Day End',
        'FINISHED': '🏁 Finished',
      };
      return phases[phase] || phase;
    };
    
    function App() {
      const [gameState, setGameState] = useState(null);
      const [connected, setConnected] = useState(false);
      const [error, setError] = useState(null);
      const [activeChannel, setActiveChannel] = useState('general');
      const chartRefs = useRef({});
      const chartInstances = useRef({});
      
      // Fetch game state
      const fetchGameState = async () => {
        try {
          const response = await fetch(`${API_URL}/gamestate`);
          if (!response.ok) throw new Error('Failed to fetch');
          const data = await response.json();
          setGameState(data);
          setConnected(true);
          setError(null);
        } catch (err) {
          setConnected(false);
          setError('Cannot connect to server');
        }
      };
      
      // Admin actions
      const resetGame = async () => {
        if (confirm('Reset the game? All progress will be lost.')) {
          await fetch(`${API_URL}/admin/reset`, { method: 'POST' });
          fetchGameState();
        }
      };
      
      // Poll for updates
      useEffect(() => {
        fetchGameState();
        const interval = setInterval(fetchGameState, POLL_INTERVAL);
        return () => clearInterval(interval);
      }, []);
      
      // Update charts
      useEffect(() => {
        if (!gameState?.assets) return;
        
        gameState.assets.forEach(asset => {
          const ctx = chartRefs.current[asset._id];
          if (!ctx) return;
          
          const history = asset.priceHistory || [];
          const labels = history.map((_, i) => i);
          const prices = history.map(p => p.price);
          
          if (prices.length === 0 || prices[prices.length - 1] !== asset.price) {
            labels.push(labels.length);
            prices.push(asset.price);
          }
          
          const colors = {
            GOLD: { line: '#ffd700', bg: 'rgba(255, 215, 0, 0.1)' },
            OIL: { line: '#ff6b35', bg: 'rgba(255, 107, 53, 0.1)' },
            CRYPTO: { line: '#a855f7', bg: 'rgba(168, 85, 247, 0.1)' },
          };
          
          const color = colors[asset._id] || colors.GOLD;
          
          if (chartInstances.current[asset._id]) {
            chartInstances.current[asset._id].data.labels = labels;
            chartInstances.current[asset._id].data.datasets[0].data = prices;
            chartInstances.current[asset._id].update('none');
          } else {
            chartInstances.current[asset._id] = new Chart(ctx, {
              type: 'line',
              data: {
                labels,
                datasets: [{
                  data: prices,
                  borderColor: color.line,
                  backgroundColor: color.bg,
                  fill: true,
                  tension: 0.4,
                  pointRadius: 0,
                  borderWidth: 2,
                }],
              },
              options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                  x: { display: false },
                  y: {
                    grid: { color: 'rgba(255,255,255,0.05)' },
                    ticks: { color: '#666', font: { size: 10 } },
                  },
                },
              },
            });
          }
        });
      }, [gameState?.assets]);
      
      if (!gameState) {
        return (
          <div className="app">
            <div className="loading">
              <div className="loading-spinner"></div>
              <p>{error || 'Connecting to World Server...'}</p>
              <p style={{marginTop: '10px', fontSize: '0.75rem', color: '#555'}}>
                Make sure the server is running: npm run server
              </p>
            </div>
          </div>
        );
      }
      
      // Sort agents for leaderboard
      const sortedAgents = [...gameState.agents].sort((a, b) => {
        if (a.status !== b.status) return a.status === 'alive' ? -1 : 1;
        const aVal = a.balance + Object.entries(a.inventory || {}).reduce(
          (sum, [asset, qty]) => sum + (gameState.assets.find(x => x._id === asset)?.price || 0) * qty, 0
        );
        const bVal = b.balance + Object.entries(b.inventory || {}).reduce(
          (sum, [asset, qty]) => sum + (gameState.assets.find(x => x._id === asset)?.price || 0) * qty, 0
        );
        return bVal - aVal;
      });
      
      const getRank = (index, status) => {
        if (status === 'bankrupt') return { class: 'dead', text: '💀' };
        if (index === 0) return { class: 'gold', text: '🥇' };
        if (index === 1) return { class: 'silver', text: '🥈' };
        if (index === 2) return { class: 'bronze', text: '🥉' };
        return { class: '', text: `#${index + 1}` };
      };
      
      const getAgentValue = (agent) => {
        return agent.balance + Object.entries(agent.inventory || {}).reduce(
          (sum, [asset, qty]) => sum + (gameState.assets.find(x => x._id === asset)?.price || 0) * qty, 0
        );
      };
      
      // Get messages for active channel
      const channelMessages = gameState.channels?.[activeChannel] || [];
      
      return (
        <div className="app">
          {/* Connection Status */}
          <div className={`connection-status ${connected ? 'connected' : 'disconnected'}`}>
            <span className={`status-dot ${connected ? 'alive' : 'bankrupt'}`}></span>
            {connected ? 'LIVE' : 'OFFLINE'}
          </div>
          
          {/* Header */}
          <header className="header">
            <h1>💀 THE HUNGER GAMES OF CAPITALISM</h1>
            <p className="subtitle">Multi-Agent AI Trading Simulation</p>
            
            <div className="status-bar">
              <div className="status-item">
                <span className="label">Day</span>
                <span className="value">{gameState.day}</span>
              </div>
              <div className="status-item">
                <span className="label">Session</span>
                <span className="value">{gameState.session}/{10}</span>
              </div>
              <div className="status-item">
                <span className="label">Round</span>
                <span className="value">{gameState.round}/{10}</span>
              </div>
              <div className="status-item phase">
                <span className="label">Phase</span>
                <span className="value">{getPhaseDisplay(gameState.phase)}</span>
              </div>
            </div>
          </header>
          
          {/* Controls */}
          <div className="controls">
            <button className="btn btn-danger" onClick={resetGame}>
              🔄 Reset Game
            </button>
            <span style={{color: '#666', fontSize: '0.75rem', alignSelf: 'center'}}>
              Run orchestrator: npx tsx src/orchestrator/index.ts
            </span>
          </div>
          
          {/* Dashboard Grid */}
          <div className="dashboard">
            {/* Price Tickers */}
            <div className="price-tickers">
              {gameState.assets.map(asset => {
                const history = asset.priceHistory || [];
                const prevPrice = history[history.length - 2]?.price || asset.price;
                const change = ((asset.price - prevPrice) / prevPrice * 100).toFixed(1);
                const isPositive = parseFloat(change) >= 0;
                
                return (
                  <div key={asset._id} className={`ticker ${asset._id.toLowerCase()}`}>
                    <div className="ticker-name">{asset._id}</div>
                    <div className="ticker-price">${asset.price.toFixed(2)}</div>
                    <div className={`ticker-change ${isPositive ? 'positive' : 'negative'}`}>
                      {isPositive ? '▲' : '▼'} {Math.abs(parseFloat(change))}%
                    </div>
                  </div>
                );
              })}
            </div>
            
            {/* Charts Row */}
            <div className="charts-row">
              {gameState.assets.map(asset => (
                <div key={asset._id} className="panel chart-panel">
                  <div className="panel-header">
                    <span className="icon">📈</span>
                    <h2>{asset._id}</h2>
                  </div>
                  <div className="panel-content">
                    <div className="chart-container">
                      <canvas ref={el => chartRefs.current[asset._id] = el}></canvas>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            
            {/* Leaderboard */}
            <div className="panel leaderboard">
              <div className="panel-header">
                <span className="icon">🏆</span>
                <h2>Leaderboard</h2>
              </div>
              <div className="panel-content">
                <div className="leaderboard-grid">
                  {sortedAgents.map((agent, index) => {
                    const rank = getRank(index, agent.status);
                    const totalValue = getAgentValue(agent);
                    
                    return (
                      <div key={agent._id} className={`agent-card ${agent.status}`}>
                        <div className={`rank ${rank.class}`}>{rank.text}</div>
                        <div className="agent-info">
                          <div className={`agent-name ${getAgentClass(agent._id)}`}>{agent._id}</div>
                          <div className="inventory-badges">
                            {Object.entries(agent.inventory || {}).map(([asset, qty]) => (
                              qty > 0 && <span key={asset} className="inventory-badge">{asset}: {qty}</span>
                            ))}
                          </div>
                        </div>
                        <div className="agent-status">
                          <span className={`status-dot ${agent.status}`}></span>
                          <span style={{fontSize: '0.7rem', color: '#666'}}>{agent.status}</span>
                        </div>
                        <div className={`agent-balance ${totalValue >= 0 ? 'balance-positive' : 'balance-negative'}`}>
                          ${totalValue.toFixed(0)}
                        </div>
                      </div>
                    );
                  })}
                  {sortedAgents.length === 0 && (
                    <p className="empty-state">No agents yet</p>
                  )}
                </div>
              </div>
            </div>
            
            {/* Chat Panel with Channels */}
            <div className="panel">
              <div className="panel-header">
                <span className="icon">💬</span>
                <h2>Channels</h2>
              </div>
              <div className="channel-tabs">
                {['general', 'gold', 'oil', 'crypto'].map(ch => (
                  <button
                    key={ch}
                    className={`channel-tab ${activeChannel === ch ? 'active' : ''}`}
                    onClick={() => setActiveChannel(ch)}
                  >
                    #{ch}
                  </button>
                ))}
              </div>
              <div className="panel-content">
                <div className="chat-messages">
                  {channelMessages.slice().reverse().map((msg, i) => (
                    <div 
                      key={i} 
                      className={`message ${msg.isWhisper ? 'whisper' : ''} ${msg.from === 'SYSTEM' ? 'system' : ''}`}
                    >
                      <div className="message-header">
                        <span className={`message-from ${getAgentClass(msg.from)}`}>{msg.from}</span>
                        <span className="message-meta">D{msg.day}S{msg.session}R{msg.round}</span>
                      </div>
                      <div className="message-content">{msg.content}</div>
                    </div>
                  ))}
                  {channelMessages.length === 0 && (
                    <p className="empty-state">No messages in #{activeChannel}</p>
                  )}
                </div>
              </div>
            </div>
            
            {/* Internal Thoughts Panel */}
            <div className="panel thoughts-panel">
              <div className="panel-header">
                <span className="icon">🧠</span>
                <h2>Internal Thoughts</h2>
              </div>
              <div className="panel-content">
                <div className="thoughts-scroll">
                  {(gameState.internalThoughts || []).slice().reverse().map((thought, i) => (
                    <div key={i} className="thought-card">
                      <div className="thought-header">
                        <span className={`thought-agent ${getAgentClass(thought.agentId)}`}>
                          {thought.agentId}
                        </span>
                        <span className="thought-meta">
                          D{thought.day}S{thought.session} • {thought.phase}
                        </span>
                      </div>
                      <div className="thought-content">{thought.thought}</div>
                    </div>
                  ))}
                  {(!gameState.internalThoughts || gameState.internalThoughts.length === 0) && (
                    <p className="empty-state">No thoughts recorded yet</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      );
    }
    
    ReactDOM.createRoot(document.getElementById('root')).render(<App />);
  </script>
</body>
</html>

```

Let me verify everything is clean:

Done! Here's what I changed:

### 🔥 Switched from DeepSeek to Fireworks AI

**Config (`src/config/simulation.ts`):**
- Agent renamed: `deepseek-v3` → `fireworks-cn` 
- Provider changed: `deepseek` → `fireworks`
- Default model: `accounts/fireworks/models/deepseek-v3p2`
- API key: `DEEPSEEK_API_KEY` → `FIREWORKS_API_KEY`

**Added available Fireworks models:**
```typescript
FIREWORKS_MODELS: {
  DEEPSEEK_V3: "accounts/fireworks/models/deepseek-v3p2",
  KIMI_K2: "accounts/fireworks/models/kimi-k2-thinking",
  GLM_4: "accounts/fireworks/models/glm-4p7",
}
```

**LLM Provider (`src/llm/providers.ts`):**
- New endpoint: `https://api.fireworks.ai/inference/v1/chat/completions`
- Uses OpenAI-compatible format (same as before)

**Frontend:**
- Updated agent color/styling from `deepseek` → `fireworks` (orange 🔥)

### 📝 Environment Variable

You'll need:
```env
FIREWORKS_API_KEY=fw-...
```

### 🔄 Swapping Chinese Models

To use a different model (Kimi or GLM), just change the model in the config:

```typescript
// Option 1: DeepSeek V3 (default)
model: "accounts/fireworks/models/deepseek-v3p2"

// Option 2: Kimi K2 (thinking/reasoning model)
model: "accounts/fireworks/models/kimi-k2-thinking"

// Option 3: GLM-4
model: "accounts/fireworks/models/glm-4p7"
```

```typescript
FIREWORKS_MODELS: {
  DEEPSEEK_V3: "accounts/fireworks/models/deepseek-v3p2",
  KIMI_K2: "accounts/fireworks/models/kimi-k2-thinking",
  GLM_4: "accounts/fireworks/models/glm-4p7",
}
```

```plaintext
FIREWORKS_API_KEY=fw-...
```

```typescript
// Option 1: DeepSeek V3 (default)
model: "accounts/fireworks/models/deepseek-v3p2"

// Option 2: Kimi K2 (thinking/reasoning model)
model: "accounts/fireworks/models/kimi-k2-thinking"

// Option 3: GLM-4
model: "accounts/fireworks/models/glm-4p7"
```

