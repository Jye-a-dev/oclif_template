import dotenv from 'dotenv';
import { z } from 'zod';
import { loadLocalConfig } from '../lib/config-loader.js';

export const EnvSchema = z.object({
  APP_ENV: z.enum(['development', 'staging', 'production']).default('development'),
  LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error']).default('info'),
  API_BASE_URL: z.string().url().default('http://localhost:3000/api'),
});

export type AppConfig = z.infer<typeof EnvSchema>;

export interface ConfigOverrides {
  configPath?: string;
  verbose?: boolean;
  quiet?: boolean;
}

export async function loadConfig(overrides: ConfigOverrides = {}): Promise<AppConfig> {
  // Load .env without polluting stdout
  dotenv.config({ quiet: true } as Parameters<typeof dotenv.config>[0]);

  const fileCfg = await loadLocalConfig(overrides.configPath);

  // Precedence: CLI Flags > OS Env / .env > local config file > Zod defaults
  const cliLogLevel = overrides.verbose ? 'debug' : overrides.quiet ? 'error' : undefined;

  const merged = {
    APP_ENV: process.env.APP_ENV ?? fileCfg.appEnv,
    LOG_LEVEL: cliLogLevel ?? process.env.LOG_LEVEL ?? fileCfg.logLevel,
    API_BASE_URL: process.env.API_BASE_URL ?? fileCfg.apiBaseUrl,
  };

  return EnvSchema.parse(merged);
}
