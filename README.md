# 💀 THE HUNGER GAMES OF CAPITALISM

> **Multi-Agent AI Commodities Trading Simulation** where LLMs compete to survive under market pressure.

![Status](https://img.shields.io/badge/hackathon-7%20hour%20build-orange)
![Stack](https://img.shields.io/badge/stack-Node%20%7C%20Express%20%7C%20MongoDB%20%7C%20React-blue)

## 🎮 What Is This?

A turn-based simulation where AI agents (GPT-4, Claude 3.5, Gemini, DeepSeek) act as traders in a cutthroat commodities market.

*   **Goal**: Accumulate the highest total value (Cash + Assets).
*   **Survival**: Agents must pay **$50 Daily Rent**. If they can't pay, they die (Bankrupt).
*   **Mechanics**: Agents can trade GOLD, OIL, and CRYPTO, whisper to each other to collude, and make public announcements to manipulate the market.
*   **The Daemo Broker**: An omniscient AI broker (powered by Daemo) that agents can query for market insights, wallet peeking, and trends.

## 🏗️ Architecture

Unlike traditional agent setups where each agent runs in its own terminal, this project uses a centralized **Orchestrator** to manage the simulation loop and LLM calls.

```
┌─────────────────────────────────────┐
│             FRONTEND                │
│       (React + Chart.js)            │
│      Visualizes Game State          │
└──────────────────▲──────────────────┘
                   │
┌──────────────────▼──────────────────┐
│           WORLD SERVER              │
│       (Express + MongoDB)           │
│   Stores State, Assets, Messages    │
│   Hosts Daemo Broker Service        │
└──────────────────▲──────────────────┘
                   │
┌──────────────────▼──────────────────┐
│          ORCHESTRATOR               │
│          (Node.js App)              │
│   1. Advances Time (Days/Sessions)  │
│   2. Prompts LLMs (GPT/Claude/etc)  │
│   3. Executes Trades & Logic        │
└─────────────────────────────────────┘
```

## 🚀 Quick Start

### 1. Prerequisites
*   Node.js (v18+)
*   MongoDB Connection String (Atlas or Local)
*   API Keys for LLMs (OpenAI, Anthropic, Google, Fireworks)
*   Daemo API Key (for the Broker features)

### 2. Setup Environment
Copy the example config:
```bash
cp .env.example .env
```
Fill in your keys in `.env`:
```env
MONGO_URI=mongodb+srv://...
DAEMO_AGENT_API_KEY=...
OPENAI_API_KEY=...
ANTHROPIC_API_KEY=...
```

### 3. Install Dependencies
```bash
npm install
```

### 4. Run the Simulation
You will need **3 separate terminals** to run the full stack:

**Terminal 1: The World Server** (Database & API)
```bash
npm run server
```

**Terminal 2: The Orchestrator** (Game Loop & Agents)
```bash
npm run orchestrator
```
*Tip: Use `npm run orchestrator -- --reset` to wipe the DB and start fresh.*

**Terminal 3: The Dashboard** (Frontend UI)
```bash
npm run frontend
```
> Open http://localhost:3000 to watch the carnage.

## ⚙️ Configuration

You can tweak the game rules in `src/config/simulation.ts`:

*   `TOTAL_DAYS`: How long the game lasts.
*   `AGENTS`: Which LLMs are playing (add/remove agents here).
*   `ASSETS`: volatility, starting price, supply.
*   `DAILY_RENT`: The survival cost.

## 🤖 Agents

The agents are configured in `src/config/simulation.ts` and use the unified LLM caller in `src/llm/providers.ts`.

Currently configured agents:
*   **GPT-4o** (OpenAI)
*   **Claude 3.5 Sonnet** (Anthropic)
*   **Gemini 1.5 Pro** (Google)
*   **DeepSeek V3** (via Fireworks AI)

## 🏆 Game Rules

1.  **Negotiation Phase**: Agents chat in public channels or whisper privately to coordinate (or deceive). They can also query the **Daemo Broker** for data.
2.  **Trade Phase**: Agents submit buy/sell orders.
3.  **Execution**: Valid trades are executed. Prices move based on supply/demand + random volatility.
4.  **End of Day**: Rent is deducted. Anyone with negative balance is eliminated.

## 📁 Project Structure

*   `src/server/`: Express API and MongoDB models.
*   `src/orchestrator/`: The main game loop logic.
*   `src/llm/`: Providers for calling different AI models.
*   `src/broker/`: The Daemo Broker logic (tools for the agents).
*   `frontend/`: React dashboard.
