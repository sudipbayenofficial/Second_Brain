import { describe, it, expect, beforeEach } from 'vitest';
import { db } from './db';
import "fake-indexeddb/auto";

describe('Second Brain DB', () => {
  beforeEach(async () => {
    // Note: in recent Dexie versions or with fake-indexeddb,
    // db.delete() might need to be called on a closed db or
    // we need to ensure previous connections are closed.

    // However, the error "Cannot read properties of undefined (reading 'deleteDatabase')"
    // suggests that 'indexedDB' global is not correctly polyfilled or Dexie isn't picking it up.

    // fake-indexeddb/auto should patch global.indexedDB.

    // Let's just try to clear table instead of full delete for this test.
    await db.documents.clear();
  });

  it('should create a document', async () => {
    const id = crypto.randomUUID();
    await db.documents.add({
      id,
      title: 'Test Doc',
      content: [],
      parentId: null,
      properties: {},
      createdAt: Date.now(),
      updatedAt: Date.now(),
    });

    const doc = await db.documents.get(id);
    expect(doc).toBeDefined();
    expect(doc?.title).toBe('Test Doc');
  });

  it('should update a document', async () => {
      const id = crypto.randomUUID();
      await db.documents.add({
        id,
        title: 'Original',
        content: [],
        parentId: null,
        properties: {},
        createdAt: Date.now(),
        updatedAt: Date.now(),
      });

      await db.documents.update(id, { title: 'Updated' });
      const doc = await db.documents.get(id);
      expect(doc?.title).toBe('Updated');
  });
});
