import { z } from "zod";

// --- NEW: Schema Decorator and Types ---

const DAEMO_SCHEMA_KEY = Symbol("daemoSchema");

export interface SchemaProperty {
  type: "string" | "number" | "boolean" | "object" | "array" | "any";
  description: string;
  required?: boolean;
  format?: "date-time";
  items?: SchemaProperty;
  properties?: { [key: string]: SchemaProperty };
}

export interface SchemaDefinition {
  description?: string;
  properties: { [key: string]: SchemaProperty };
}

export function DaemoSchema(schema: SchemaDefinition): ClassDecorator {
  return (target: Function) => {
    Reflect.defineMetadata(DAEMO_SCHEMA_KEY, schema, target);
  };
}

export function getDaemoSchema(target: any): SchemaDefinition | undefined {
  return Reflect.getMetadata(DAEMO_SCHEMA_KEY, target);
}

// --- EXISTING DECORATORS ---

const DAEMO_FUNCTION_KEY = Symbol("daemoFunction");
const DAEMO_PARAMETER_KEY = Symbol("daemoParameter");

export interface FunctionMetadata {
  description?: string;
  examples?: string[];
  tags?: string[];
  category?: string;
  roles?: string[];
  inputSchema?: z.ZodType<any, any>;
  outputSchema?: z.ZodType<any, any>;
}

export function DaemoFunction(
  metadata: FunctionMetadata = {},
): MethodDecorator {
  return (
    target: any,
    propertyKey: string | symbol,
    descriptor: PropertyDescriptor,
  ) => {
    Reflect.defineMetadata(DAEMO_FUNCTION_KEY, metadata, target, propertyKey);
    return descriptor;
  };
}

export function ParameterDescription(description: string): ParameterDecorator {
  return (
    target: any,
    propertyKey: string | symbol | undefined,
    parameterIndex: number,
  ) => {
    const existingParameters: Map<number, string> =
      Reflect.getMetadata(DAEMO_PARAMETER_KEY, target, propertyKey!) ||
      new Map();
    existingParameters.set(parameterIndex, description);
    Reflect.defineMetadata(
      DAEMO_PARAMETER_KEY,
      existingParameters,
      target,
      propertyKey!,
    );
  };
}

export function FromDaemoContext(key: string): ParameterDecorator {
  return (
    target: any,
    propertyKey: string | symbol | undefined,
    parameterIndex: number,
  ) => {
    const contextKey = `${String(propertyKey)}_context_${parameterIndex}`;
    Reflect.defineMetadata(contextKey, key, target);
  };
}

export function getDaemoFunctionMetadata(
  target: any,
  propertyKey: string,
): FunctionMetadata | undefined {
  return Reflect.getMetadata(DAEMO_FUNCTION_KEY, target, propertyKey);
}

export function getParameterDescriptions(
  target: any,
  propertyKey: string,
): Map<number, string> {
  return (
    Reflect.getMetadata(DAEMO_PARAMETER_KEY, target, propertyKey) || new Map()
  );
}

export function hasDaemoFunction(target: any, propertyKey: string): boolean {
  return Reflect.hasMetadata(DAEMO_FUNCTION_KEY, target, propertyKey);
}

export function getDaemoFunctions(target: any): string[] {
  const prototype = target.prototype || target;
  const methods: string[] = [];

  for (const propertyKey of Object.getOwnPropertyNames(prototype)) {
    if (propertyKey === "constructor") continue;

    const descriptor = Object.getOwnPropertyDescriptor(prototype, propertyKey);
    if (descriptor && typeof descriptor.value === "function") {
      if (hasDaemoFunction(prototype, propertyKey)) {
        methods.push(propertyKey);
      }
    }
  }

  return methods;
}

