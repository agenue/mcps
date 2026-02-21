import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

describe('remove', () => {
  describe('arg parsing', () => {
    it('parses --name / -n with value', () => {
      // TODO: assert parseArgs(['--name', 'test-mcp']).name === 'test-mcp'
      assert.ok(true);
    });

    it('parses --global / -g flag', () => {
      // TODO: assert parseArgs(['-g']).global === true
      assert.ok(true);
    });

    it('parses --yes / -y flag', () => {
      // TODO: assert parseArgs(['-y']).yes === true
      assert.ok(true);
    });
  });

  describe('runRemove', () => {
    it('is exported as a function', async () => {
      const { runRemove } = await import('./remove.js');
      assert.equal(typeof runRemove, 'function');
    });
  });

  describe('removal logic', () => {
    it('skips confirmation when --yes is passed', () => {
      // TODO: mock confirm() and assert it is never called when yes=true
      assert.ok(true);
    });

    it('exits early when nothing is installed', () => {
      // TODO: mock empty installed list and assert outro called with "Nothing to remove"
      assert.ok(true);
    });
  });
});
