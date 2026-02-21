import {
  cancel,
  confirm,
  intro,
  isCancel,
  log,
  multiselect,
  outro,
  spinner,
  text,
} from '@clack/prompts';
import chalk from 'chalk';

// ─── Mock data (replace with real implementation) ────────────────────────────

const MOCK_MCP_SERVERS = ['test-mcp', 'test-mcp-tools', 'test-mcp-resources'];

/** Clients always included, shown as a fixed header in the selector */
const UNIVERSAL_CLIENTS = [
  { value: 'claude-code', label: 'Claude Code', hint: '.claude/mcps' },
  { value: 'cursor', label: 'Cursor', hint: '.cursor/mcps' },
  { value: 'windsurf', label: 'Windsurf', hint: '.windsurf/mcps' },
  { value: 'codex', label: 'Codex', hint: '.codex/mcps' },
  { value: 'copilot', label: 'GitHub Copilot', hint: '.copilot/mcps' },
];

/** Additional optional clients the user can search & pick */
const ADDITIONAL_CLIENTS = [
  { value: 'amp', label: 'Amp', hint: '.amp/mcps' },
  { value: 'augment', label: 'Augment', hint: '.augment/mcps' },
  { value: 'cline', label: 'Cline', hint: '.cline/mcps' },
  { value: 'continue', label: 'Continue', hint: '.continue/mcps' },
  { value: 'goose', label: 'Goose', hint: '.goose/mcps' },
  { value: 'opencode', label: 'OpenCode', hint: 'mcps' },
  { value: 'roo', label: 'Roo', hint: '.roo/mcps' },
  { value: 'zencoder', label: 'Zencoder', hint: '.zencoder/mcps' },
];

/** Shown after install as "you might also want these" */
const MOCK_RECOMMENDATIONS = [
  {
    value: 'postgres-mcp',
    label: 'postgres-mcp',
    hint: '↑ 1.2k installs · pairs well with test-mcp',
  },
  {
    value: 'redis-mcp',
    label: 'redis-mcp',
    hint: '↑ 856 installs · often used alongside',
  },
  {
    value: 'filesystem-mcp',
    label: 'filesystem-mcp',
    hint: '↑ 3.4k installs · file system access',
  },
];

// ─── Helpers ─────────────────────────────────────────────────────────────────

function sleep(ms: number) {
  return new Promise(r => setTimeout(r, ms));
}

function parseArgs(args: string[]) {
  const flags: Record<string, string | boolean> = {};
  const positional: string[] = [];

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === '--pure') {
      flags['pure'] = true;
    } else if (arg === '--name' || arg === '-n') {
      flags['name'] = args[++i] ?? '';
    } else if (arg === '--global' || arg === '-g') {
      flags['global'] = true;
    } else if (arg === '--yes' || arg === '-y') {
      flags['yes'] = true;
    } else if (!arg.startsWith('-')) {
      positional.push(arg);
    }
  }

  return { flags, source: positional[0] ?? '' };
}

// ─── Command ─────────────────────────────────────────────────────────────────

export async function runAdd(args: string[]): Promise<void> {
  const { flags, source: argSource } = parseArgs(args);

  intro(chalk.hex('#a78bfa').bold(' mcps '));

  // ── 1. Source URL ──────────────────────────────────────────────────────────
  let source = argSource;
  if (!source) {
    const input = await text({
      message: 'MCP server source:',
      placeholder: 'https://github.com/org/repo',
    });
    if (isCancel(input)) {
      cancel('Cancelled');
      process.exit(0);
    }
    source = input;
  }

  const normalizedUrl = source.endsWith('.git') ? source : `${source}.git`;
  log.step(`Source: ${chalk.dim(normalizedUrl)}`);

  // ── 2. Clone ───────────────────────────────────────────────────────────────
  const cloneSpinner = spinner();
  cloneSpinner.start('Cloning repository');
  await sleep(900); // TODO: replace with real git clone
  cloneSpinner.stop('Repository cloned');

  // ── 3. Discover MCP servers in repo ───────────────────────────────────────
  log.step(`Found ${chalk.bold(MOCK_MCP_SERVERS.length)} MCP servers`); // TODO: real discovery

  // ── 4. Select which MCP(s) to install ────────────────────────────────────
  let selectedMcps: string[];

  if (flags['name']) {
    selectedMcps = [flags['name'] as string];
    log.step(`Selected 1 MCP: ${chalk.hex('#a78bfa')(selectedMcps[0])}`);
  } else {
    const picked = await multiselect({
      message: 'Which MCP servers do you want to install?',
      options: MOCK_MCP_SERVERS.map(m => ({ value: m, label: m })),
      required: true,
    });
    if (isCancel(picked)) {
      cancel('Cancelled');
      process.exit(0);
    }
    selectedMcps = picked as string[];
    log.step(
      `Selected ${selectedMcps.length} MCP${selectedMcps.length !== 1 ? 's' : ''}: ${selectedMcps.map(m => chalk.hex('#a78bfa')(m)).join(', ')}`,
    );
  }

  if (flags['pure']) {
    log.info(`Mode: ${chalk.hex('#a78bfa')('pure')}  (standalone server, no wrapper)`);
  }

  // ── 5. Pick target clients ────────────────────────────────────────────────
  const totalClients = UNIVERSAL_CLIENTS.length + ADDITIONAL_CLIENTS.length;
  log.step(`${totalClients} clients detected`);

  const allClientOptions = [
    ...UNIVERSAL_CLIENTS.map(c => ({ ...c, hint: `universal · ${c.hint}` })),
    ...ADDITIONAL_CLIENTS,
  ];

  const selectedClients = await multiselect({
    message: 'Which clients do you want to install to?',
    options: allClientOptions,
    // Pre-select universal clients
    initialValues: UNIVERSAL_CLIENTS.map(c => c.value),
  });
  if (isCancel(selectedClients)) {
    cancel('Cancelled');
    process.exit(0);
  }

  const clientList = selectedClients as string[];

  // ── 6. Confirm ────────────────────────────────────────────────────────────
  const ok = await confirm({
    message: `Install ${chalk.hex('#a78bfa')(selectedMcps.join(', '))} to ${chalk.bold(String(clientList.length))} client${clientList.length !== 1 ? 's' : ''}?`,
  });
  if (isCancel(ok) || !ok) {
    cancel('Cancelled');
    process.exit(0);
  }

  // ── 7. Install ────────────────────────────────────────────────────────────
  const installSpinner = spinner();
  installSpinner.start('Installing');
  await sleep(700); // TODO: real install logic
  installSpinner.stop(
    `Installed ${selectedMcps.map(m => chalk.hex('#a78bfa')(m)).join(', ')}`,
  );

  // ── 8. Recommendations ────────────────────────────────────────────────────
  const extras = await multiselect({
    message: 'Recommended — install any?',
    options: MOCK_RECOMMENDATIONS,
    required: false,
  });

  if (!isCancel(extras) && (extras as string[]).length > 0) {
    const extraList = extras as string[];
    log.step(`Queued for install: ${extraList.map(e => chalk.hex('#a78bfa')(e)).join(', ')}`);
    // TODO: run install for each queued item
  }

  outro(chalk.green('Done'));
}
