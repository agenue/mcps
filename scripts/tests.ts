#!/usr/bin/env tsx

/**
 * Test runner — mirrors skills-main/scripts/execute-tests.ts
 *
 * Discovers every *.test.ts file under src/ and runs each one
 * with tsx (Node built-in node:test runner). No external test
 * framework required.
 *
 * Usage:
 *   tsx scripts/tests.ts                    Run all test files
 *   tsx scripts/tests.ts --list             List discovered files and exit
 *   tsx scripts/tests.ts --filter add       Only run files whose path matches "add"
 *   tsx scripts/tests.ts --help             Show this help
 */

import { spawn } from 'node:child_process';
import { readdir } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

// ─── Types ────────────────────────────────────────────────────────────────────

type RunOptions = {
  rootDir: string;
  srcDir: string;
  filter?: RegExp;
  listOnly: boolean;
};

// ─── Arg parsing ──────────────────────────────────────────────────────────────

function parseArgs(argv: string[], rootDir: string): RunOptions {
  const srcDir = path.join(rootDir, 'src');
  let filter: RegExp | undefined;
  let listOnly = false;

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];

    if (arg === '--list' || arg === '-l') {
      listOnly = true;
      continue;
    }

    if (arg === '--filter' || arg === '-f') {
      const pattern = argv[i + 1];
      if (!pattern) throw new Error('Missing value for --filter');
      filter = new RegExp(pattern, 'i');
      i++;
      continue;
    }

    if (arg === '--help' || arg === '-h') {
      console.log(
        [
          'Usage: tsx scripts/tests.ts [options]',
          '',
          'Options:',
          '  -l, --list              List discovered test files and exit',
          '  -f, --filter <regex>    Only run tests whose path matches regex',
          '  -h, --help              Show this help',
          '',
        ].join('\n'),
      );
      process.exit(0);
    }

    throw new Error(`Unknown argument: ${arg}`);
  }

  return { rootDir, srcDir, filter, listOnly };
}

// ─── File discovery ───────────────────────────────────────────────────────────

async function findTestFiles(dir: string): Promise<string[]> {
  const entries = await readdir(dir, { withFileTypes: true });
  const files: string[] = [];

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await findTestFiles(fullPath)));
      continue;
    }
    if (entry.isFile() && entry.name.endsWith('.test.ts')) {
      files.push(fullPath);
    }
  }

  return files.sort((a, b) => a.localeCompare(b));
}

// ─── Test execution ───────────────────────────────────────────────────────────

async function runOneTest(rootDir: string, testFile: string): Promise<number> {
  return new Promise((resolve, reject) => {
    const child = spawn('node_modules/.bin/tsx', [testFile], {
      cwd: rootDir,
      stdio: 'inherit',
    });

    child.on('error', reject);
    child.on('exit', code => resolve(code ?? 1));
  });
}

// ─── Main ─────────────────────────────────────────────────────────────────────

async function main(): Promise<void> {
  const scriptDir = path.dirname(fileURLToPath(import.meta.url));
  const rootDir = path.resolve(scriptDir, '..');
  const opts = parseArgs(process.argv.slice(2), rootDir);

  let testFiles: string[];
  try {
    testFiles = await findTestFiles(opts.srcDir);
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    console.error(`Error discovering test files: ${msg}`);
    process.exit(1);
  }

  if (opts.filter) {
    testFiles = testFiles.filter(f => opts.filter!.test(f));
  }

  if (testFiles.length === 0) {
    console.error('No test files found.');
    process.exit(1);
  }

  if (opts.listOnly) {
    for (const file of testFiles) console.log(path.relative(opts.rootDir, file));
    return;
  }

  let failed = 0;
  for (const testFile of testFiles) {
    console.log(`\n— ${path.relative(opts.rootDir, testFile)} —`);
    const exitCode = await runOneTest(opts.rootDir, testFile);
    if (exitCode !== 0) failed++;
  }

  if (failed > 0) {
    console.error(`\n${failed} test file(s) failed.`);
    process.exit(1);
  }

  console.log(`\nAll ${testFiles.length} test file(s) passed.`);
}

await main();
