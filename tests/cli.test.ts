import { execFile } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { describe, expect, it } from 'vitest';

const execFileAsync = promisify(execFile);
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');
const BIN_PATH = path.join(ROOT_DIR, 'bin', 'run.js');

interface RunResult {
  exitCode: number;
  stdout: string;
  stderr: string;
}

async function runCli(
  args: string[],
  env: Record<string, string | undefined> = {},
): Promise<RunResult> {
  try {
    const { stdout, stderr } = await execFileAsync(process.execPath, [BIN_PATH, ...args], {
      cwd: ROOT_DIR,
      encoding: 'utf8',
      env: { ...process.env, ...env },
    });
    return { exitCode: 0, stdout, stderr };
  } catch (err) {
    const e = err as { code?: number; stdout?: string; stderr?: string };
    return {
      exitCode: typeof e.code === 'number' ? e.code : 1,
      stdout: e.stdout ?? '',
      stderr: e.stderr ?? '',
    };
  }
}

describe('oclifcli CLI', () => {
  it('prints help with --help', async () => {
    const res = await runCli(['--help']);
    expect(res.exitCode).toBe(0);
    expect(res.stdout).toContain('example');
    expect(res.stdout).toContain('completion');
  }, 20_000);

  it('prints version with --version', async () => {
    const res = await runCli(['--version']);
    expect(res.exitCode).toBe(0);
    expect(res.stdout).toContain('oclifcli/');
  }, 20_000);

  it('outputs valid JSON for example --json', async () => {
    const res = await runCli(['example', '--name', 'Codex', '--count', '2', '--json']);
    expect(res.exitCode).toBe(0);
    const parsed = JSON.parse(res.stdout) as { greetings: string[]; environment: string };
    expect(parsed.greetings).toEqual(['Hello, Codex!', 'Hello, Codex!']);
    expect(parsed.environment).toBe('development');
  }, 20_000);

  it('respects NO_COLOR=1 without ANSI escape codes', async () => {
    const res = await runCli(['example', '--name', 'Plain'], { NO_COLOR: '1' });
    expect(res.exitCode).toBe(0);
    expect(res.stdout).toContain('Hello, Plain!');
    expect(res.stdout).not.toContain('\u001b[');
  }, 20_000);

  it('generates bash completion script', async () => {
    const res = await runCli(['completion', 'bash']);
    expect(res.exitCode).toBe(0);
    expect(res.stdout).toContain('_oclifcli_completions');
    expect(res.stdout).toContain('complete -F _oclifcli_completions oclifcli');
  }, 20_000);

  it('returns exit code 2 for invalid flag', async () => {
    const res = await runCli(['example', '--non-existent-flag']);
    expect(res.exitCode).toBe(2);
    expect(res.stderr).toContain('Nonexistent flag');
  }, 20_000);

  it('returns exit code 2 for invalid command', async () => {
    const res = await runCli(['unknown-command']);
    expect(res.exitCode).toBe(2);
    expect(res.stderr).toContain('not found');
  }, 20_000);
});
