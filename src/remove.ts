import {
  cancel,
  confirm,
  intro,
  isCancel,
  log,
  multiselect,
  outro,
  spinner,
} from '@clack/prompts';
import chalk from 'chalk';

// ─── Mock data (replace with real implementation) ────────────────────────────

const MOCK_INSTALLED = [
  {
    value: 'test-mcp',
    label: 'test-mcp',
    hint: '3 clients · https://github.com/test/test-mcp',
  },
  {
    value: 'postgres-mcp',
    label: 'postgres-mcp',
    hint: '1 client · https://github.com/org/postgres-mcp',
  },
];

// ─── Helpers ─────────────────────────────────────────────────────────────────

function sleep(ms: number) {
  return new Promise(r => setTimeout(r, ms));
}

function parseArgs(args: string[]) {
  const nameIdx = args.findIndex(a => a === '--name' || a === '-n');
  return {
    global: args.includes('--global') || args.includes('-g'),
    yes: args.includes('--yes') || args.includes('-y'),
    name: nameIdx !== -1 ? args[nameIdx + 1] : undefined,
  };
}

// ─── Command ─────────────────────────────────────────────────────────────────

export async function runRemove(args: string[]): Promise<void> {
  const { yes, name } = parseArgs(args);

  intro(chalk.hex('#a78bfa').bold(' mcps '));

  // TODO: load from real lock file / registry
  const installed = MOCK_INSTALLED;

  if (installed.length === 0) {
    log.info('No MCP servers installed.');
    outro('Nothing to remove');
    return;
  }

  // ── 1. Select which MCPs to remove ───────────────────────────────────────
  let toRemove: string[];

  if (name) {
    toRemove = [name];
    log.step(`Selected: ${chalk.hex('#a78bfa')(name)}`);
  } else {
    const picked = await multiselect({
      message: 'Which MCP servers do you want to remove?',
      options: installed,
      required: true,
    });
    if (isCancel(picked)) {
      cancel('Cancelled');
      process.exit(0);
    }
    toRemove = picked as string[];
  }

  // ── 2. Confirm ────────────────────────────────────────────────────────────
  if (!yes) {
    const ok = await confirm({
      message: `Remove ${toRemove.map(r => chalk.hex('#a78bfa')(r)).join(', ')}?`,
    });
    if (isCancel(ok) || !ok) {
      cancel('Cancelled');
      process.exit(0);
    }
  }

  // ── 3. Remove ─────────────────────────────────────────────────────────────
  const s = spinner();
  s.start('Removing');
  await sleep(600); // TODO: real removal logic
  s.stop(`Removed ${toRemove.map(r => chalk.hex('#a78bfa')(r)).join(', ')}`);

  outro(chalk.green('Done'));
}
