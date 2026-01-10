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

