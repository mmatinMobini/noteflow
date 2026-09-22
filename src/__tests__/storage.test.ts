import { describe, it, expect, beforeEach } from 'vitest';
import { loadNotes, saveNotes, loadFolders, saveFolders, loadTags, saveTags, clearAllData } from '@/services/storage';
import type { Note, Folder, Tag } from '@/types';

describe('localStorage service', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('should save and load notes', () => {
    const notes: Note[] = [
      {
        id: '1',
        title: 'Test Note',
        content: 'Hello world',
        folderId: null,
        tags: ['test'],
        isFavorite: false,
        createdAt: '2026-01-01T00:00:00Z',
        updatedAt: '2026-01-01T00:00:00Z',
      },
    ];

    saveNotes(notes);
    const loaded = loadNotes();
    expect(loaded).toEqual(notes);
  });

  it('should return empty array when no notes exist', () => {
    const loaded = loadNotes();
    expect(loaded).toEqual([]);
  });

  it('should save and load folders', () => {
    const folders: Folder[] = [
      {
        id: '1',
        name: 'My Folder',
        parentId: null,
        createdAt: '2026-01-01T00:00:00Z',
        updatedAt: '2026-01-01T00:00:00Z',
      },
    ];

    saveFolders(folders);
    const loaded = loadFolders();
    expect(loaded).toEqual(folders);
  });

  it('should save and load tags', () => {
    const tags: Tag[] = [
      { id: '1', name: 'react' },
      { id: '2', name: 'typescript' },
    ];

    saveTags(tags);
    const loaded = loadTags();
    expect(loaded).toEqual(tags);
  });

  it('should clear all data', () => {
    saveNotes([{ id: '1', title: 'Note', content: '', folderId: null, tags: [], isFavorite: false, createdAt: '', updatedAt: '' }]);
    saveFolders([{ id: '1', name: 'Folder', parentId: null, createdAt: '', updatedAt: '' }]);
    saveTags([{ id: '1', name: 'tag' }]);

    clearAllData();

    expect(loadNotes()).toEqual([]);
    expect(loadFolders()).toEqual([]);
    expect(loadTags()).toEqual([]);
  });

  it('should handle malformed data gracefully', () => {
    localStorage.setItem('noteflow-notes', 'invalid-json');
    const loaded = loadNotes();
    expect(loaded).toEqual([]);
  });
});
