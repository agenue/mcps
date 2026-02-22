/**
 * Interactive search-multiselect prompt.
 * Ported from skills-main/src/prompts/search-multiselect.ts
 * — picocolors replaced with chalk, "agents" language replaced with "clients".
 */

import * as readline from 'node:readline';
import { Writable } from 'node:stream';
import chalk from 'chalk';

// Suppress readline echoing input to the terminal
const silentOutput = new Writable({
  write(_chunk, _encoding, callback) {
    callback();
  },
});

// ─── Types ────────────────────────────────────────────────────────────────────

export interface SearchItem<T> {
  value: T;
  label: string;
  hint?: string;
}

export interface LockedSection<T> {
  title: string;
  items: SearchItem<T>[];
}

export interface SearchMultiselectOptions<T> {
  message: string;
  items: SearchItem<T>[];
  maxVisible?: number;
  initialSelected?: T[];
  /** Require at least one item selected before confirming */
  required?: boolean;
  /** Items always included — shown as a fixed header, cannot be toggled */
  lockedSection?: LockedSection<T>;
}

// ─── Symbols ─────────────────────────────────────────────────────────────────

const S_STEP_ACTIVE = chalk.green('◆');
const S_STEP_CANCEL = chalk.red('■');
const S_STEP_SUBMIT = chalk.green('◇');
const S_RADIO_ACTIVE = chalk.green('●');
const S_RADIO_INACTIVE = chalk.dim('○');
const S_BULLET = chalk.green('•');
const S_BAR = chalk.dim('│');
const S_BAR_H = chalk.dim('─');

export const cancelSymbol = Symbol('cancel');

// ─── Component ────────────────────────────────────────────────────────────────

export async function searchMultiselect<T>(
  options: SearchMultiselectOptions<T>,
): Promise<T[] | typeof cancelSymbol> {
  const {
    message,
    items,
    maxVisible = 8,
    initialSelected = [],
    required = false,
    lockedSection,
  } = options;

  return new Promise(resolve => {
    const rl = readline.createInterface({
      input: process.stdin,
      output: silentOutput,
      terminal: false,
    });

    if (process.stdin.isTTY) {
      process.stdin.setRawMode(true);
    }
    readline.emitKeypressEvents(process.stdin, rl);

    let query = '';
    let cursor = 0;
    const selected = new Set<T>(initialSelected);
    let lastRenderHeight = 0;

    const lockedValues = lockedSection ? lockedSection.items.map(i => i.value) : [];

    const filter = (item: SearchItem<T>, q: string): boolean => {
      if (!q) return true;
      const lq = q.toLowerCase();
      return (
        item.label.toLowerCase().includes(lq) || String(item.value).toLowerCase().includes(lq)
      );
    };

    const getFiltered = (): SearchItem<T>[] => items.filter(item => filter(item, query));

    const clearRender = (): void => {
      if (lastRenderHeight > 0) {
        process.stdout.write(`\x1b[${lastRenderHeight}A`);
        for (let i = 0; i < lastRenderHeight; i++) {
          process.stdout.write('\x1b[2K\x1b[1B');
        }
        process.stdout.write(`\x1b[${lastRenderHeight}A`);
      }
    };

    const render = (state: 'active' | 'submit' | 'cancel' = 'active'): void => {
      clearRender();
      const lines: string[] = [];
      const filtered = getFiltered();

      const icon =
        state === 'active' ? S_STEP_ACTIVE : state === 'cancel' ? S_STEP_CANCEL : S_STEP_SUBMIT;
      lines.push(`${icon}  ${chalk.bold(message)}`);

      if (state === 'active') {
        // Locked section
        if (lockedSection && lockedSection.items.length > 0) {
          lines.push(`${S_BAR}`);
          const lockedTitle = `${chalk.bold(lockedSection.title)} ${chalk.dim('── always included')}`;
          lines.push(`${S_BAR}  ${S_BAR_H}${S_BAR_H} ${lockedTitle} ${S_BAR_H.repeat(12)}`);
          for (const item of lockedSection.items) {
            const hint = item.hint ? chalk.dim(` · ${item.hint}`) : '';
            lines.push(`${S_BAR}    ${S_BULLET} ${chalk.bold(item.label)}${hint}`);
          }
          lines.push(`${S_BAR}`);
          lines.push(
            `${S_BAR}  ${S_BAR_H}${S_BAR_H} ${chalk.bold('Additional clients')} ${S_BAR_H.repeat(29)}`,
          );
        }

        // Search input
        lines.push(`${S_BAR}  ${chalk.dim('Search:')}  ${query}${chalk.inverse(' ')}`);
        lines.push(`${S_BAR}  ${chalk.dim('↑↓ move, space select, enter confirm')}`);
        lines.push(`${S_BAR}`);

        // Visible items
        const visibleStart = Math.max(
          0,
          Math.min(cursor - Math.floor(maxVisible / 2), filtered.length - maxVisible),
        );
        const visibleEnd = Math.min(filtered.length, visibleStart + maxVisible);
        const visibleItems = filtered.slice(visibleStart, visibleEnd);

        if (filtered.length === 0) {
          lines.push(`${S_BAR}  ${chalk.dim('No matches found')}`);
        } else {
          for (let i = 0; i < visibleItems.length; i++) {
            const item = visibleItems[i]!;
            const actualIndex = visibleStart + i;
            const isSelected = selected.has(item.value);
            const isCursor = actualIndex === cursor;

            const radio = isSelected ? S_RADIO_ACTIVE : S_RADIO_INACTIVE;
            const label = isCursor ? chalk.underline(item.label) : item.label;
            const hint = item.hint ? chalk.dim(` (${item.hint})`) : '';
            const prefix = isCursor ? chalk.cyan('❯') : ' ';
            lines.push(`${S_BAR} ${prefix} ${radio} ${label}${hint}`);
          }

          const hiddenBefore = visibleStart;
          const hiddenAfter = filtered.length - visibleEnd;
          if (hiddenBefore > 0 || hiddenAfter > 0) {
            const parts: string[] = [];
            if (hiddenBefore > 0) parts.push(`↑ ${hiddenBefore} more`);
            if (hiddenAfter > 0) parts.push(`↓ ${hiddenAfter} more`);
            lines.push(`${S_BAR}  ${chalk.dim(parts.join('  '))}`);
          }
        }

        // Selected summary
        lines.push(`${S_BAR}`);
        const allSelectedLabels = [
          ...(lockedSection ? lockedSection.items.map(i => i.label) : []),
          ...items.filter(item => selected.has(item.value)).map(item => item.label),
        ];
        if (allSelectedLabels.length === 0) {
          lines.push(`${S_BAR}  ${chalk.dim('Selected: (none)')}`);
        } else {
          const summary =
            allSelectedLabels.length <= 3
              ? allSelectedLabels.join(', ')
              : `${allSelectedLabels.slice(0, 3).join(', ')} +${allSelectedLabels.length - 3} more`;
          lines.push(`${S_BAR}  ${chalk.green('Selected:')} ${summary}`);
        }

        lines.push(`${chalk.dim('└')}`);
      } else if (state === 'submit') {
        const allSelectedLabels = [
          ...(lockedSection ? lockedSection.items.map(i => i.label) : []),
          ...items.filter(item => selected.has(item.value)).map(item => item.label),
        ];
        lines.push(`${S_BAR}  ${chalk.dim(allSelectedLabels.join(', '))}`);
      } else if (state === 'cancel') {
        lines.push(`${S_BAR}  ${chalk.strikethrough(chalk.dim('Cancelled'))}`);
      }

      process.stdout.write(lines.join('\n') + '\n');
      lastRenderHeight = lines.length;
    };

    const cleanup = (): void => {
      process.stdin.removeListener('keypress', keypressHandler);
      if (process.stdin.isTTY) {
        process.stdin.setRawMode(false);
      }
      rl.close();
    };

    const submit = (): void => {
      if (required && selected.size === 0 && lockedValues.length === 0) return;
      render('submit');
      cleanup();
      resolve([...lockedValues, ...Array.from(selected)]);
    };

    const doCancel = (): void => {
      render('cancel');
      cleanup();
      resolve(cancelSymbol);
    };

    const keypressHandler = (_str: string, key: readline.Key): void => {
      if (!key) return;
      const filtered = getFiltered();

      if (key.name === 'return') { submit(); return; }
      if (key.name === 'escape' || (key.ctrl && key.name === 'c')) { doCancel(); return; }

      if (key.name === 'up') {
        cursor = Math.max(0, cursor - 1);
        render(); return;
      }
      if (key.name === 'down') {
        cursor = Math.min(filtered.length - 1, cursor + 1);
        render(); return;
      }

      if (key.name === 'space') {
        const item = filtered[cursor];
        if (item) {
          selected.has(item.value) ? selected.delete(item.value) : selected.add(item.value);
        }
        render(); return;
      }

      if (key.name === 'backspace') {
        query = query.slice(0, -1);
        cursor = 0;
        render(); return;
      }

      if (key.sequence && !key.ctrl && !key.meta && key.sequence.length === 1) {
        query += key.sequence;
        cursor = 0;
        render(); return;
      }
    };

    process.stdin.on('keypress', keypressHandler);
    render();
  });
}
