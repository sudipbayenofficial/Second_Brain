import Dexie, { type Table } from 'dexie';

export interface Document {
  id: string; // UUID
  title: string;
  content: any; // BlockNote content (JSON)
  parentId: string | null;
  properties: {
    [key: string]: any; // Key-value pairs for properties like tags, status, etc.
  };
  createdAt: number;
  updatedAt: number;
}

export class SecondBrainDB extends Dexie {
  documents!: Table<Document>;

  constructor() {
    super('SecondBrainDB');
    this.version(1).stores({
      documents: 'id, title, parentId, createdAt, updatedAt, *properties' // *properties allows indexing keys inside properties object if needed, though Dexie support for this varies.
      // Actually standard Dexie indexing on object fields: 'properties.tags' etc.
      // For now 'id' is primary. 'parentId' for hierarchy. 'title' for search.
    });
  }
}

export const db = new SecondBrainDB();
