import { cancel, confirm, intro, isCancel, log, outro, select, spinner, text } from '@clack/prompts';
import chalk from 'chalk';
import { ADDITIONAL_CLIENTS, UNIVERSAL_CLIENTS } from './clients.js';
import { cancelSymbol, searchMultiselect } from './prompts/search-multiselect.js';

// ─── Mock data (replace with real API call) ───────────────────────────────────

const MOCK_SEARCH_RESULTS = [
  {
    value: 'postgres-mcp',
    label: 'postgres-mcp',
    hint: '↑ 1.2k installs · PostgreSQL read/write integration',
  },
  {
    value: 'sqlite-mcp',
    label: 'sqlite-mcp',
    hint: '↑ 856 installs · Lightweight SQLite integration',
  },
  {
    value: 'redis-mcp',
    label: 'redis-mcp',
    hint: '↑ 432 installs · Redis cache & pub/sub',
  },
  {
    value: 'github-mcp',
    label: 'github-mcp',
    hint: '↑ 2.1k installs · GitHub API — issues, PRs, repos',
  },
  {
    value: 'filesystem-mcp',
    label: 'filesystem-mcp',
    hint: '↑ 3.4k installs · Read & write local file system',
  },
  {
    value: 'browser-mcp',
    label: 'browser-mcp',
    hint: '↑ 1.8k installs · Headless browser automation',
  },
];

const SKIP_SENTINEL = '__skip__';

// ─── Helpers ─────────────────────────────────────────────────────────────────

function sleep(ms: number) {
  return new Promise(r => setTimeout(r, ms));
}

// ─── Command ─────────────────────────────────────────────────────────────────

export async function runFind(args: string[]): Promise<void> {
  intro(chalk.hex('#a78bfa').bold(' mcps '));

  // ── 1. Query ──────────────────────────────────────────────────────────────
  let query = args[0];
  if (!query) {
    const input = await text({
      message: 'Search MCP servers:',
      placeholder: 'database, browser, github...',
    });
    if (isCancel(input)) {
      cancel('Cancelled');
      process.exit(0);
    }
    query = input;
  }

  // ── 2. Fetch results ──────────────────────────────────────────────────────
  const s = spinner();
  s.start(`Searching for "${query}"`);
  await sleep(500); // TODO: replace with real API call to mcps registry
  s.stop(`Results for ${chalk.hex('#a78bfa')(query)}`);

  // TODO: filter MOCK_SEARCH_RESULTS by query against real API
  const results = MOCK_SEARCH_RESULTS.slice(0, 6);

  if (results.length === 0) {
    log.info(`No results found for "${query}".`);
    outro('Done');
    return;
  }

  // ── 3. Show results & let user pick one to install ────────────────────────
  const action = await select({
    message: 'Install one?',
    options: [
      ...results,
      { value: SKIP_SENTINEL, label: chalk.dim('Skip — exit without installing') },
    ],
  });

  if (isCancel(action) || action === SKIP_SENTINEL) {
    outro('Done');
    return;
  }

  const chosen = action as string;
  log.step(`Selected: ${chalk.hex('#a78bfa')(chosen)}`);

  // ── 4. Pick target clients (search-multiselect) ───────────────────────────
  const totalClients = UNIVERSAL_CLIENTS.length + ADDITIONAL_CLIENTS.length;
  log.step(`${totalClients} clients detected`);

  const clientResult = await searchMultiselect({
    message: 'Which clients do you want to install to?',
    items: ADDITIONAL_CLIENTS,
    lockedSection: {
      title: 'Universal',
      items: UNIVERSAL_CLIENTS,
    },
  });

  if (clientResult === cancelSymbol) {
    cancel('Cancelled');
    process.exit(0);
  }

  const clientList = clientResult as string[];

  // ── 5. Confirm ────────────────────────────────────────────────────────────
  const ok = await confirm({
    message: `Install ${chalk.hex('#a78bfa')(chosen)} to ${chalk.bold(String(clientList.length))} client${clientList.length !== 1 ? 's' : ''}?`,
  });
  if (isCancel(ok) || !ok) {
    cancel('Cancelled');
    process.exit(0);
  }

  // ── 6. Install ────────────────────────────────────────────────────────────
  const installSpinner = spinner();
  installSpinner.start('Installing');
  await sleep(700); // TODO: real install logic
  installSpinner.stop(`Installed ${chalk.hex('#a78bfa')(chosen)}`);

  outro(chalk.green('Done'));
}
