import { Args } from '@oclif/core';
import { BaseCommand } from '../lib/base-command.js';

const SUPPORTED_SHELLS = ['bash', 'zsh', 'fish', 'powershell'] as const;
type SupportedShell = (typeof SUPPORTED_SHELLS)[number];

function buildCompletionScript(bin: string, shell: SupportedShell): string {
  switch (shell) {
    case 'bash':
      return `# bash completion for ${bin}
_${bin}_completions() {
  local cur="\${COMP_WORDS[COMP_CWORD]}"
  local commands="example completion help"
  if [[ \${COMP_CWORD} -eq 1 ]]; then
    COMPREPLY=( $(compgen -W "\${commands}" -- "\${cur}") )
  fi
}
complete -F _${bin}_completions ${bin}`;

    case 'zsh':
      return `#compdef ${bin}
_arguments '1:command:(example completion help)' '*:option:(--json --yes --no-input --verbose --quiet --config --help --version)'`;

    case 'fish':
      return `# fish completion for ${bin}
complete -c ${bin} -f
complete -c ${bin} -n "__fish_use_subcommand" -a "example completion help"
complete -c ${bin} -l json -d "Output result as JSON"
complete -c ${bin} -s v -l verbose -d "Enable verbose logging"
complete -c ${bin} -s q -l quiet -d "Suppress non-essential output"`;

    case 'powershell':
      return `# PowerShell completion for ${bin}
Register-ArgumentCompleter -Native -CommandName '${bin}' -ScriptBlock {
  param($wordToComplete, $commandAst, $cursorPosition)
  @('example', 'completion', 'help') | Where-Object { $_ -like "$wordToComplete*" } | ForEach-Object {
    [System.Management.Automation.CompletionResult]::new($_, $_, 'ParameterValue', $_)
  }
}`;
  }
}

export default class Completion extends BaseCommand {
  static override description = 'Generate shell completion script';

  static override examples = [
    '<%= config.bin %> <%= command.id %> bash',
    '<%= config.bin %> <%= command.id %> powershell',
  ];

  static override args = {
    shell: Args.string({
      description: 'Target shell',
      required: true,
      options: [...SUPPORTED_SHELLS],
    }),
  };

  static override flags = {
    ...BaseCommand.baseFlags,
  };

  async run(): Promise<void> {
    const { args, flags } = await this.parse(Completion);
    await this.setupContext(flags);

    const script = buildCompletionScript(this.config.bin, args.shell as SupportedShell);
    if (flags.json) {
      this.printer.data({ shell: args.shell, script });
      return;
    }

    this.printer.data(script);
  }
}
