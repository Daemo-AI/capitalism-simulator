import { DaemoFunction } from "../types/metadata";

export class DaemoFunctionHandler {
  private functions: Map<string, DaemoFunction> = new Map();

  registerDaemoFunction(func: DaemoFunction): void {
    this.functions.set(func.name, func);
  }

  async executeFunction(
    functionName: string,
    inputJson: string,
  ): Promise<{ success: boolean; resultJson: string; errorMessage: string }> {
    console.log(
      `[Daemo SDK] Executing '${functionName}' with input: ${inputJson}`,
    );
    try {
      const func = this.functions.get(functionName);
      if (!func) {
        throw new Error(`Function '${functionName}' not found.`);
      }

      const parsedArgs = JSON.parse(inputJson);
      const validationResult = func.inputSchema.safeParse(parsedArgs);

      if (!validationResult.success) {
        throw new Error(`Invalid input: ${validationResult.error.message}`);
      }

      const result = await func.handler(validationResult.data);

      func.outputSchema.parse(result); // Validate output as well

      const resultJson = result === undefined ? "null" : JSON.stringify(result);
      return { success: true, resultJson, errorMessage: "" };
    } catch (error: any) {
      console.error(
        `[Daemo SDK] Error executing function '${functionName}':`,
        error,
      );
      return {
        success: false,
        resultJson: "",
        errorMessage: error.message || String(error),
      };
    }
  }
}

// Global handler instance
let globalFunctionHandler: DaemoFunctionHandler | null = null;
export function getGlobalFunctionHandler(): DaemoFunctionHandler {
  if (!globalFunctionHandler) {
    globalFunctionHandler = new DaemoFunctionHandler();
  }
  return globalFunctionHandler;
}

