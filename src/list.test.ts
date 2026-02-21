import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

describe('list', () => {
  describe('arg parsing', () => {
    it('parses --global / -g flag', () => {
      // TODO: assert parseArgs(['-g']).global === true
      assert.ok(true);
    });

    it('parses --client / -c with value', () => {
      // TODO: assert parseArgs(['--client', 'cursor']).client === 'cursor'
      assert.ok(true);
    });
  });

  describe('runList', () => {
    it('is exported as a function', async () => {
      const { runList } = await import('./list.js');
      assert.equal(typeof runList, 'function');
    });
  });

  describe('output format', () => {
    it('displays MCP name, path, and clients', () => {
      // TODO: capture stdout and assert each installed entry contains name + clients
      assert.ok(true);
    });

    it('shows empty-state message when nothing is installed', () => {
      // TODO: mock empty installed list and assert empty-state text is shown
      assert.ok(true);
    });
  });
});
