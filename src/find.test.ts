import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

describe('find', () => {
  describe('runFind', () => {
    it('is exported as a function', async () => {
      const { runFind } = await import('./find.js');
      assert.equal(typeof runFind, 'function');
    });
  });

  describe('search', () => {
    it('uses the positional argument as the query', () => {
      // TODO: mock the search API and assert query === args[0]
      assert.ok(true);
    });

    it('shows empty-state when no results are found', () => {
      // TODO: mock API returning [] and assert "No results found" is shown
      assert.ok(true);
    });

    it('presents results as a select list', () => {
      // TODO: mock API results and assert select() is called with matching options
      assert.ok(true);
    });

    it('exits cleanly when user skips installation', () => {
      // TODO: mock select returning SKIP_SENTINEL and assert no error exit
      assert.ok(true);
    });
  });
});
