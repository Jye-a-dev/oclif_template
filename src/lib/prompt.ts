import { createInterface } from 'node:readline/promises';

export interface PromptOptions {
  yes?: boolean;
  noInput?: boolean;
}

export async function confirmAction(
  question: string,
  options: PromptOptions = {},
): Promise<boolean> {
  if (options.yes) {
    return true;
  }
  if (options.noInput || !process.stdin.isTTY) {
    return false;
  }

  const rl = createInterface({
    input: process.stdin,
    output: process.stderr,
  });

  try {
    const answer = await rl.question(`${question} [y/N] `);
    return answer.trim().toLowerCase() === 'y' || answer.trim().toLowerCase() === 'yes';
  } finally {
    rl.close();
  }
}
