import { Command, Flags } from '@oclif/core';
import { ZodError } from 'zod';
import { loadConfig, type AppConfig } from '../config/env.js';
import { Printer } from './printer.js';

export abstract class BaseCommand extends Command {
  static baseFlags = {
    json: Flags.boolean({
      description: 'Output result as JSON',
      default: false,
    }),
    yes: Flags.boolean({
      char: 'y',
      description: 'Skip confirmation prompts',
      default: false,
    }),
    'no-input': Flags.boolean({
      description: 'Disable interactive prompts',
      default: false,
    }),
    verbose: Flags.boolean({
      char: 'v',
      description: 'Enable verbose logging',
      default: false,
    }),
    quiet: Flags.boolean({
      char: 'q',
      description: 'Suppress non-essential output',
      default: false,
    }),
    config: Flags.string({
      char: 'c',
      description: 'Path to JSON config file',
    }),
  };

  protected printer!: Printer;
  protected appConfig!: AppConfig;

  override async init(): Promise<void> {
    await super.init();

    process.once('SIGINT', () => {
      process.stderr.write('\nInterrupted.\n');
      process.exit(130);
    });
  }

  protected async setupContext(flags: {
    json?: boolean;
    quiet?: boolean;
    verbose?: boolean;
    config?: string;
  }): Promise<void> {
    this.printer = new Printer({
      json: Boolean(flags.json),
      quiet: Boolean(flags.quiet),
      verbose: Boolean(flags.verbose),
    });

    this.appConfig = await loadConfig({
      configPath: flags.config,
      verbose: flags.verbose,
      quiet: flags.quiet,
    });
  }

  override async catch(err: Error & { oclif?: { exit?: number }; exitCode?: number }): Promise<void> {
    if (err instanceof ZodError) {
      const issues = err.issues.map((i) => `${i.path.join('.') || 'input'}: ${i.message}`).join('; ');
      process.stderr.write(`Validation error: ${issues}\n`);
      process.exitCode = 2;
      return;
    }

    const code = err.oclif?.exit ?? err.exitCode ?? 1;
    process.stderr.write(`${err.message}\n`);
    process.exitCode = code;
  }
}
