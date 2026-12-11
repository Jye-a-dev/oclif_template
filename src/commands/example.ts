import { Args, Flags } from '@oclif/core';
import { BaseCommand } from '../lib/base-command.js';
import { confirmAction } from '../lib/prompt.js';
import { runExampleService } from '../services/example-service.js';

export default class Example extends BaseCommand {
  static override description = 'Run an example command with validated flags and config';

  static override examples = [
    '<%= config.bin %> <%= command.id %> --name world --json',
    '<%= config.bin %> <%= command.id %> api --count 2 --verbose',
  ];

  static override args = {
    target: Args.string({
      description: 'Optional target identifier',
      required: false,
    }),
  };

  static override flags = {
    ...BaseCommand.baseFlags,
    name: Flags.string({
      char: 'n',
      description: 'Name to greet',
      default: 'world',
    }),
    count: Flags.integer({
      description: 'Number of greetings (1-10)',
      default: 1,
    }),
  };

  async run(): Promise<void> {
    const { args, flags } = await this.parse(Example);
    await this.setupContext(flags);

    this.printer.debug(`Loaded config for env=${this.appConfig.APP_ENV}`);

    if (flags.count > 5 && !flags.yes && !flags['no-input'] && process.stdin.isTTY) {
      const ok = await confirmAction(`Print ${flags.count} greetings?`, {
        yes: flags.yes,
        noInput: flags['no-input'],
      });
      if (!ok) {
        this.printer.warn('Aborted by user.');
        return;
      }
    }

    const result = runExampleService(
      {
        name: flags.name,
        count: flags.count,
        target: args.target,
      },
      this.appConfig,
    );

    if (flags.json) {
      this.printer.data(result);
      return;
    }

    for (const line of result.greetings) {
      this.printer.success(line);
    }
  }
}
