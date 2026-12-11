import pc from 'picocolors';

export interface PrinterOptions {
  json: boolean;
  quiet: boolean;
  verbose: boolean;
}

export class Printer {
  private readonly colors: ReturnType<typeof pc.createColors>;
  private readonly jsonMode: boolean;
  private readonly quietMode: boolean;
  private readonly verboseMode: boolean;

  constructor(options: PrinterOptions) {
    const noColor = Boolean(process.env.NO_COLOR) && process.env.NO_COLOR !== '0';
    const isTty = Boolean(process.stdout.isTTY);
    this.colors = pc.createColors(!noColor && !options.json && isTty);
    this.jsonMode = options.json;
    this.quietMode = options.quiet;
    this.verboseMode = options.verbose;
  }

  data(payload: unknown): void {
    if (this.jsonMode) {
      process.stdout.write(`${JSON.stringify(payload, null, 2)}\n`);
      return;
    }
    if (typeof payload === 'string') {
      process.stdout.write(`${payload}\n`);
      return;
    }
    process.stdout.write(`${JSON.stringify(payload, null, 2)}\n`);
  }

  info(message: string): void {
    if (this.quietMode || this.jsonMode) return;
    process.stdout.write(`${this.colors.cyan('info')} ${message}\n`);
  }

  success(message: string): void {
    if (this.quietMode || this.jsonMode) return;
    process.stdout.write(`${this.colors.green('ok')} ${message}\n`);
  }

  debug(message: string): void {
    if (!this.verboseMode || this.quietMode || this.jsonMode) return;
    process.stderr.write(`${this.colors.dim('debug')} ${message}\n`);
  }

  warn(message: string): void {
    if (this.quietMode) return;
    process.stderr.write(`${this.colors.yellow('warn')} ${message}\n`);
  }

  error(message: string): void {
    process.stderr.write(`${this.colors.red('error')} ${message}\n`);
  }
}
