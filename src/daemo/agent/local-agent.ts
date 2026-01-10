import { SessionData } from "../types/metadata";
import { getGlobalFunctionHandler } from "../handler/function-handler";
import callLLM from "../../llm/providers";

export class LocalDaemoAgent {
  constructor(private sessionData: SessionData) {}

  async processQuery(query: string, agentId: string = "system"): Promise<any> {
    // 1. Build system prompt with tools
    const tools = this.sessionData.Functions.map((f) => ({
      name: f.Name,
      description: f.Description,
      parameters: f.Parameters,
    }));

    const systemPrompt = `You are the Daemo Broker, an intelligent market agent.
You have access to the following tools:
${JSON.stringify(tools, null, 2)}

User Query: "${query}"

Select the appropriate tool to answer the query.
Respond with ONLY a JSON object in this format:
{
  "tool": "toolName",
  "arguments": { ... }
}
If no tool is needed or query is unclear, respond with error.`;

    // 2. Call LLM to pick tool
    // We use a smart model for routing (e.g. GPT-4o or the agent's own model)
    // For simplicity, let's use OpenAI or the config default
    try {
      const response = await callLLM("openai", [
        { role: "system", content: systemPrompt },
        { role: "user", content: query },
      ]);

      let toolCall;
      try {
        const content = response.content.replace(/```json/g, "").replace(/```/g, "").trim();
        toolCall = JSON.parse(content);
      } catch (e) {
        return { error: "Failed to parse tool selection" };
      }

      if (!toolCall.tool) {
        return { error: "No tool selected" };
      }

      // 3. Execute tool
      const handler = getGlobalFunctionHandler();
      const result = await handler.executeFunction(
        toolCall.tool,
        JSON.stringify(toolCall.arguments)
      );

      // 4. Return result (the caller expects the raw data usually, or we can summarize)
      // For this system, we return the raw tool result so the Agent can process it
      if (result.success) {
        return JSON.parse(result.resultJson);
      } else {
        return { error: result.errorMessage };
      }
    } catch (error: any) {
      console.error("Local Agent Error:", error);
      return { error: error.message };
    }
  }
}

