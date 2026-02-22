import type { SearchItem } from './prompts/search-multiselect.js';

/** Always-included clients shown as a locked header in the selector. */
export const UNIVERSAL_CLIENTS: SearchItem<string>[] = [
  { value: 'claude-code', label: 'Claude Code', hint: '.claude/mcps' },
  { value: 'cursor', label: 'Cursor', hint: '.cursor/mcps' },
  { value: 'windsurf', label: 'Windsurf', hint: '.windsurf/mcps' },
  { value: 'codex', label: 'Codex', hint: '.codex/mcps' },
  { value: 'copilot', label: 'GitHub Copilot', hint: '.copilot/mcps' },
];

/** Additional clients the user can search and pick from. */
export const ADDITIONAL_CLIENTS: SearchItem<string>[] = [
  { value: 'amp', label: 'Amp', hint: '.amp/mcps' },
  { value: 'augment', label: 'Augment', hint: '.augment/mcps' },
  { value: 'cline', label: 'Cline', hint: '.cline/mcps' },
  { value: 'continue', label: 'Continue', hint: '.continue/mcps' },
  { value: 'goose', label: 'Goose', hint: '.goose/mcps' },
  { value: 'opencode', label: 'OpenCode', hint: 'mcps' },
  { value: 'roo', label: 'Roo', hint: '.roo/mcps' },
  { value: 'zencoder', label: 'Zencoder', hint: '.zencoder/mcps' },
];
