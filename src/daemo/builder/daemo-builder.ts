import "reflect-metadata";
import {
  DaemoFunction,
  FunctionMetadata,
  SessionData,
} from "../types/metadata";
import {
  getDaemoFunctions,
  getDaemoFunctionMetadata,
} from "../decorators/daemo-function";
import { getGlobalFunctionHandler } from "../handler/function-handler";
import zodToJsonSchema from "zod-to-json-schema";

type JsonSchema = {
  properties?: Record<string, any>;
  required?: string[];
  description?: string;
  [key: string]: any;
};

// Utils
function toCamelCase(str: string): string {
  return str.charAt(0).toLowerCase() + str.slice(1);
}

function isValidTypeScriptIdentifier(name: string): boolean {
  return /^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(name);
}

export class DaemoBuilder {
  private serviceName: string = "MyService";
  private systemPrompt: string = "";
  private functions: DaemoFunction[] = [];

  public withServiceName(serviceName: string): this {
    if (!serviceName || serviceName.trim() === "")
      throw new Error("Service name cannot be null or empty");

    if (!isValidTypeScriptIdentifier(serviceName))
      throw new Error(
        `Service name '${serviceName}' is not a valid TypeScript identifier`,
      );

    this.serviceName = serviceName;
    return this;
  }

  public withSystemPrompt(systemPrompt: string): this {
    this.systemPrompt = systemPrompt;
    return this;
  }

  public registerService<T extends object>(
    serviceInstance: T,
    namePrefix: string = "",
  ): this {
    const servicePrototype = serviceInstance.constructor.prototype;
    const methods = getDaemoFunctions(serviceInstance.constructor);

    for (const methodName of methods) {
      const functionName = namePrefix
        ? `${namePrefix}${methodName.charAt(0).toUpperCase() + methodName.slice(1)}`
        : toCamelCase(methodName);

      const method = (serviceInstance as any)[methodName];
      const boundMethod = method.bind(serviceInstance);
      const metadata: FunctionMetadata =
        getDaemoFunctionMetadata(servicePrototype, methodName) || {};

      if (!metadata.inputSchema || !metadata.outputSchema) {
        throw new Error(
          `DaemoFunction '${methodName}' is missing required 'inputSchema' or 'outputSchema' in its decorator.`,
        );
      }

      const func: DaemoFunction = {
        name: functionName,
        handler: boundMethod,
        description: metadata.description || "",
        tags: metadata.tags || [],
        examples: metadata.examples || [],
        category: metadata.category || "",
        roles: metadata.roles || [],
        inputSchema: metadata.inputSchema,
        outputSchema: metadata.outputSchema,
      };

      this.functions.push(func);
      getGlobalFunctionHandler().registerDaemoFunction(func);
      console.log(
        `[Daemo SDK] ✓ Registered decorated function: ${functionName}`,
      );
    }

    return this;
  }

  public build(): SessionData {
    const sessionData: SessionData = {
      Port: 0,
      ServiceName: this.serviceName,
      SystemPrompt: this.systemPrompt,
      Functions: this.functions.map((func) => {
        const inputJsonSchema = zodToJsonSchema(func.inputSchema, {
          target: "openApi3",
        }) as JsonSchema;
        const outputJsonSchema = zodToJsonSchema(func.outputSchema, {
          target: "openApi3",
        }) as JsonSchema;

        const parameters = Object.entries(inputJsonSchema.properties || {}).map(
          ([name, schema]) => ({
            name,
            description: (schema as any).description || "",
            schema: schema,
            required: inputJsonSchema.required?.includes(name) || false,
            defaultValue: (schema as any).default,
            examples: [],
          }),
        );

        return {
          Name: func.name,
          Description: func.description,
          Examples: [], 
          Tags: func.tags,
          Category: func.category || "",
          ReturnDescription: outputJsonSchema.description || "",
          Roles: func.roles || [],
          Parameters: parameters,
          ReturnType: outputJsonSchema,
        };
      }),
      Definitions: {}, 
    };
    return sessionData;
  }
}

