import { z } from 'zod';
import type { AppConfig } from '../config/env.js';

export const ExampleInputSchema = z.object({
  name: z.string().trim().min(1, 'Name must not be empty'),
  count: z.number().int().min(1, 'Count must be >= 1').max(10, 'Count must be <= 10'),
  target: z.string().trim().optional(),
});

export type ExampleInput = z.infer<typeof ExampleInputSchema>;

export interface ExampleResult {
  greetings: string[];
  environment: AppConfig['APP_ENV'];
  logLevel: AppConfig['LOG_LEVEL'];
  apiBaseUrl: AppConfig['API_BASE_URL'];
}

export function runExampleService(rawInput: ExampleInput, config: AppConfig): ExampleResult {
  const input = ExampleInputSchema.parse(rawInput);
  const subject = input.target ? `${input.name} (${input.target})` : input.name;
  const greetings = Array.from({ length: input.count }, () => `Hello, ${subject}!`);

  return {
    greetings,
    environment: config.APP_ENV,
    logLevel: config.LOG_LEVEL,
    apiBaseUrl: config.API_BASE_URL,
  };
}
