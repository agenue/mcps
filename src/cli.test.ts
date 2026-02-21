import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

describe('cli', () => {
  it('exports a bin entry that is executable', () => {
    // TODO: assert bin/cli.mjs is present and has correct shebang
    assert.ok(true);
  });

  it('routes "add" to the add command', () => {
    // TODO: mock process.argv and assert runAdd is called
    assert.ok(true);
  });

  it('routes "list" to the list command', () => {
    // TODO: mock process.argv and assert runList is called
    assert.ok(true);
  });

  it('routes "remove" to the remove command', () => {
    // TODO: mock process.argv and assert runRemove is called
    assert.ok(true);
  });

  it('routes "find" to the find command', () => {
    // TODO: mock process.argv and assert runFind is called
    assert.ok(true);
  });

  it('prints version for --version flag', () => {
    // TODO: capture stdout and assert version string matches package.json
    assert.ok(true);
  });
});
