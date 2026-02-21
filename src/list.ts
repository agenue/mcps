import { intro, outro } from '@clack/prompts';
import chalk from 'chalk';

// ─── Mock data (replace with real implementation) ────────────────────────────

const MOCK_INSTALLED = [
  {
    name: 'test-mcp',
    source: 'https://github.com/test/test-mcp',
    path: '~/.mcps/test-mcp',
    clients: ['Claude Code', 'Cursor', 'Windsurf'],
  },
  {
    name: 'postgres-mcp',
    source: 'https://github.com/org/postgres-mcp',
    path: '~/.mcps/postgres-mcp',
    clients: ['Claude Code'],
  },
];

// ─── Helpers ─────────────────────────────────────────────────────────────────

function parseArgs(args: string[]) {
  return {
    global: args.includes('--global') || args.includes('-g'),
    client: (() => {
      const idx = args.findIndex(a => a === '--client' || a === '-c');
      return idx !== -1 ? args[idx + 1] : undefined;
    })(),
  };
}

// ─── Command ─────────────────────────────────────────────────────────────────

export async function runList(args: string[]): Promise<void> {
  const { global: isGlobal, client } = parseArgs(args);

  intro(chalk.hex('#a78bfa').bold(' mcps '));

  // TODO: load from real lock file / registry
  const installed = MOCK_INSTALLED;

  if (installed.length === 0) {
    console.log(chalk.dim('  No MCP servers installed yet.'));
    console.log();
    console.log(
      `  Run ${chalk.hex('#a78bfa')('npx mcps add')} ${chalk.dim('<source>')} to get started.`,
    );
    console.log();
    outro('Done');
    return;
  }

  const scope = isGlobal ? 'global' : 'local';
  const clientFilter = client ? ` · client: ${client}` : '';
  console.log(
    chalk.dim(`  ${installed.length} MCP server${installed.length !== 1 ? 's' : ''} installed (${scope}${clientFilter})`),
  );
  console.log();

  for (const mcp of installed) {
    // Name + path
    console.log(
      `  ${chalk.hex('#a78bfa').bold(mcp.name)}  ${chalk.dim(mcp.path)}`,
    );
    // Source
    console.log(`  ${chalk.dim('source:')} ${chalk.dim(mcp.source)}`);
    // Clients
    console.log(
      `  ${chalk.dim('clients:')} ${mcp.clients.map(c => chalk.cyan(c)).join(chalk.dim(', '))}`,
    );
    console.log();
  }

  outro('Done');
}
