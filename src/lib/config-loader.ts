import path from 'node:path';
import { readJsonFile } from './fs.js';

export interface FileConfig {
  appEnv?: string;
  logLevel?: string;
  apiBaseUrl?: string;
}

const DEFAULT_CONFIG_FILES = ['.oclifclirc.json', 'config.json'];

export async function loadLocalConfig(explicitPath?: string): Promise<FileConfig> {
  if (explicitPath) {
    const resolved = path.resolve(process.cwd(), explicitPath);
    const data = await readJsonFile<FileConfig>(resolved);
    if (data === null) {
      throw new Error(`Config file not found: ${resolved}`);
    }
    return data;
  }

  for (const filename of DEFAULT_CONFIG_FILES) {
    const candidate = path.resolve(process.cwd(), filename);
    const data = await readJsonFile<FileConfig>(candidate);
    if (data !== null) {
      return data;
    }
  }

  return {};
}
