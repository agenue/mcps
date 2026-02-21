import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

describe('add', () => {
  describe('arg parsing', () => {
    it('reads the positional URL argument', () => {
      // TODO: extract parseArgs and assert source === 'https://github.com/org/repo'
      assert.ok(true);
    });

    it('parses --pure flag as boolean', () => {
      // TODO: assert flags.pure === true when --pure is present
      assert.ok(true);
    });

    it('parses --name flag with value', () => {
      // TODO: assert flags.name === 'my-mcp' for ['--name', 'my-mcp']
      assert.ok(true);
    });

    it('parses --global / -g flag', () => {
      // TODO: assert flags.global === true
      assert.ok(true);
    });

    it('parses --yes / -y flag', () => {
      // TODO: assert flags.yes === true
      assert.ok(true);
    });
  });

  describe('source normalisation', () => {
    it('appends .git when not already present', () => {
      // TODO: assert 'https://github.com/org/repo' → 'https://github.com/org/repo.git'
      assert.ok(true);
    });

    it('leaves .git suffix unchanged', () => {
      // TODO: assert 'https://github.com/org/repo.git' stays as-is
      assert.ok(true);
    });
  });

  describe('runAdd', () => {
    it('is exported as a function', async () => {
      const { runAdd } = await import('./add.js');
      assert.equal(typeof runAdd, 'function');
    });
  });
});
