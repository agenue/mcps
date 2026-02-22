import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import chalk from 'chalk';
import { runAdd } from './add.js';
import { runFind } from './find.js';
import { runList } from './list.js';
import { runRemove } from './remove.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const pkg = JSON.parse(readFileSync(join(__dirname, '../package.json'), 'utf-8')) as {
  version: string;
};

// MCPS ASCII art — ANSI Shadow font
const LOGO_LINES = [
  '███╗   ███╗ ██████╗██████╗ ███████╗',
  '████╗ ████║██╔════╝██╔══██╗██╔════╝',
  '██╔████╔██║██║     ██████╔╝███████╗',
  '██║╚██╔╝██║██║     ██╔═══╝ ╚════██║',
  '██║ ╚═╝ ██║╚██████╗██║     ███████║',
  '╚═╝     ╚═╝ ╚═════╝╚═╝     ╚══════╝',
];

// Purple → indigo gradient, one shade per line
const GRADIENT = [
  '#c1eadd',
  '#96dbc6',
  '#80d3bb',
  '#67ccb0',
  '#49c4a6',
  '#1bbc9b',
];

function showLogo(): void {
  console.log();
  LOGO_LINES.forEach((line, i) => {
    console.log(chalk.hex(GRADIENT[i] as string)(line));
  });
  console.log();
}

function showBanner(): void {
  showLogo();
  console.log(
    `  ${chalk.bold('mcps')} ${chalk.dim(`v${pkg.version} · The open MCP server ecosystem`)}`,
  );
  console.log();
  console.log(chalk.dim('  Usage:'));
  console.log(`    ${chalk.hex('#a78bfa')('npx mcps add')}    ${chalk.dim('<source>')}`);
  console.log(`    ${chalk.hex('#a78bfa')('npx mcps list')}`);
  console.log(`    ${chalk.hex('#a78bfa')('npx mcps remove')}  ${chalk.dim('<mcp>')}`);
  console.log(`    ${chalk.hex('#a78bfa')('npx mcps find')}    ${chalk.dim('[query]')}`);
  console.log();
}

const args = process.argv.slice(2);
const command = args[0];

switch (command) {
  case 'add':
  case 'a':
  case 'install':
  case 'i':
    showLogo();
    await runAdd(args.slice(1));
    break;

  case 'remove':
  case 'rm':
  case 'r':
    showLogo();
    await runRemove(args.slice(1));
    break;

  case 'list':
  case 'ls':
    showLogo();
    await runList(args.slice(1));
    break;

  case 'find':
  case 'search':
  case 'f':
  case 's':
    showLogo();
    await runFind(args.slice(1));
    break;

  case '--version':
  case '-v':
    console.log(pkg.version);
    break;

  case '--help':
  case '-h':
  default:
    showBanner();
    break;
}
