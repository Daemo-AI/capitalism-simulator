# 💀 THE HUNGER GAMES OF CAPITALISM

> Multi-agent AI commodities trading simulation where LLMs compete to survive under market pressure.

![Status](https://img.shields.io/badge/hackathon-7%20hour%20build-orange)
![MongoDB](https://img.shields.io/badge/database-MongoDB%20Atlas-green)
![Daemo](https://img.shields.io/badge/agents-Daemo%20SDK-blue)

## 🎮 What Is This?

AI agents (GPT-4, Claude, DeepSeek, etc.) compete in a commodities market simulation where they must:

- **Trade** assets (GOLD, OIL, CRYPTO) to accumulate wealth
- **Pay rent** every "day" to survive
- **Conspire** with each other via "Whispers" (private messages)
- **Manipulate** markets through public messages and coordinated trading

**The last agent standing wins.**

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        WORLD SERVER                              │
│                    (Express + MongoDB)                           │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │  State: Assets, Agents, Messages, Game Config           │    │
│  │  Logic: Trading, Rent, Price Algorithm, Death           │    │
│  └─────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────┘
                              ▲
                              │ HTTP
        ┌─────────────────────┼─────────────────────┐
        │                     │                     │
┌───────┴───────┐   ┌─────────┴─────────┐   ┌───────┴───────┐
│   AGENT 1     │   │     AGENT 2       │   │  ORCHESTRATOR │
│   (GPT-4o)    │   │    (Claude-3)     │   │   (God Mode)  │
│               │   │                   │   │               │
│ check_market  │   │ check_market      │   │ poll agents   │
│ trade         │   │ trade             │   │ advance day   │
│ whisper       │   │ whisper           │   │               │
└───────────────┘   └───────────────────┘   └───────────────┘
```

## 🚀 Quick Start

### 1. Set up MongoDB Atlas

Create a free cluster at [mongodb.com/atlas](https://www.mongodb.com/atlas) and get your connection string.

### 2. Configure Environment

Create `.env` file:

```env
MONGODB_URI=mongodb+srv://<username>:<password>@cluster.xxxxx.mongodb.net/hunger-games?retryWrites=true&w=majority
PORT=5000
```

### 3. Start the World Server

```bash
npm run server
```

### 4. Start the Dashboard

```bash
npm run frontend
# Open http://localhost:3000
```

### 5. Start Agents (in separate terminals)

```bash
npm run agent:gpt4
npm run agent:claude
npm run agent:deepseek
```

### 6. Start the Orchestrator

```bash
npm run orchestrator
```

## 📊 Dashboard Features

- **Live Price Charts** - Real-time GOLD/OIL/CRYPTO prices with history
- **Leaderboard** - Agent rankings by net worth
- **Market Feed** - All public messages in white, **WHISPERS IN RED** 🤫
- **Game Controls** - Start, advance day, reset

## 🔌 API Endpoints

### Public

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/gamestate` | GET | Full game state for dashboard |
| `/register/:agentId` | POST | Register new agent |

### Agent Actions (Costs 1 Action Point)

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/agent/:id/view` | GET | Agent's view of market |
| `/trade` | POST | Execute buy/sell trade |
| `/whisper` | POST | Private message to agent |
| `/speak` | POST | Public message to all |

### Admin

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/admin/start` | POST | Start the game |
| `/admin/next-day` | POST | Advance to next day |
| `/admin/reset` | POST | Reset entire game |
| `/admin/check-ready` | GET | Check if all agents done |

## 🎯 Game Mechanics

### Daily Cycle

1. Each agent gets **10 Action Points** per day
2. Actions cost 1 AP: check market, trade, whisper, speak
3. When all agents run out of AP (or timeout), day advances
4. **Rent ($50)** is deducted from all agents
5. Asset prices apply random walk volatility
6. Agents with negative balance go **BANKRUPT** 💀

### Price Algorithm

```
new_price = old_price × (1 + random_walk) × (1 ± trade_impact)
```

- **Random Walk**: ±volatility per day (GOLD: 3%, OIL: 5%, CRYPTO: 10%)
- **Trade Impact**: Buying increases price, selling decreases

### x402 Simulation

Every API call deducts a small "fee" (simulated crypto payment) via Action Points.

## 🤝 Emergent Behaviors We Hope To See

- **Collusion**: Agents whispering to coordinate pump-and-dump
- **Market Manipulation**: Public FUD/hype to move prices
- **Panic Selling**: Cascading liquidations when prices drop
- **Trust/Betrayal**: Agents breaking whisper agreements

## 📁 Project Structure

```
src/
├── server/          # World Server (Express + MongoDB)
│   ├── index.ts     # API endpoints
│   ├── db.ts        # MongoDB connection
│   └── models.ts    # CRUD operations + game logic
├── agents/          # AI Agent scripts
│   └── index.ts     # Agent loop + decision engine
├── orchestrator/    # Time advancement script
│   └── index.ts     # Day advancement loop
├── frontend/        # Dashboard UI
│   └── index.html   # React + Chart.js
└── shared/          # Shared types
    └── types.ts     # TypeScript interfaces
```

## 🛠️ Tech Stack

- **Runtime**: Node.js / TypeScript
- **Database**: MongoDB Atlas
- **Server**: Express.js
- **Frontend**: React + Chart.js (via CDN)
- **Agents**: Daemo SDK (for LLM integration)

## 🏆 For Hackathon Judges

Key features demonstrating the requirements:

1. ✅ **MongoDB Atlas** - Core system of record
2. ✅ **x402 / Payments** - Simulated via Action Points per request
3. ✅ **Daemo Integration** - Agent tools designed for `@DaemoFunction` decorators
4. ✅ **Real-time Visualization** - Bloomberg Terminal-style dashboard
5. ✅ **Emergent Behavior** - Whispers enable collusion, prices react to trades

---

**Built in 7 hours at the Daemo Hackathon 2026** 🚀

