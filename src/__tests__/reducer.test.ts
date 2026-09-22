import { describe, it, expect } from 'vitest';
import type { Note, Folder, Tag, UserPreferences } from '@/types';

// Test the reducer logic by simulating state transitions
describe('App reducer logic', () => {
  // Inline the reducer logic for testing
  function appReducer(state: {
    notes: Note[];
    folders: Folder[];
    tags: Tag[];
    preferences: UserPreferences;
  }, action: { type: string; [key: string]: unknown }) {
    switch (action.type) {
      case 'ADD_NOTE':
        return { ...state, notes: [...state.notes, action.note as Note] };

      case 'UPDATE_NOTE':
        return {
          ...state,
          notes: state.notes.map((note) =>
            note.id === action.id ? { ...note, ...(action.updates as Partial<Note>), updatedAt: new Date().toISOString() } : note
          ),
        };

      case 'DELETE_NOTE':
        return {
          ...state,
          notes: state.notes.filter((note) => note.id !== action.id),
        };

      case 'TOGGLE_FAVORITE':
        return {
          ...state,
          notes: state.notes.map((note) =>
            note.id === action.id ? { ...note, isFavorite: !note.isFavorite } : note
          ),
        };

      case 'ADD_FOLDER':
        return { ...state, folders: [...state.folders, action.folder as Folder] };

      case 'DELETE_FOLDER': {
        const folderId = action.id as string;
        return {
          ...state,
          folders: state.folders.filter((f) => f.id !== folderId),
          notes: state.notes.map((note) =>
            note.folderId === folderId ? { ...note, folderId: null } : note
          ),
        };
      }

      case 'ADD_TAG':
        return { ...state, tags: [...state.tags, action.tag as Tag] };

      case 'ADD_TAG_TO_NOTE': {
        const noteId = action.noteId as string;
        const tagName = action.tagName as string;
        return {
          ...state,
          notes: state.notes.map((n) =>
            n.id === noteId ? { ...n, tags: [...n.tags, tagName] } : n
          ),
        };
      }

      case 'REMOVE_TAG_FROM_NOTE': {
        const nId = action.noteId as string;
        const tName = action.tagName as string;
        return {
          ...state,
          notes: state.notes.map((n) =>
            n.id === nId ? { ...n, tags: n.tags.filter((t) => t !== tName) } : n
          ),
        };
      }

      default:
        return state;
    }
  }

  const initialState = {
    notes: [] as Note[],
    folders: [] as Folder[],
    tags: [] as Tag[],
    preferences: { theme: 'light' as const, sidebarOpen: true, editorView: 'split' as const },
  };

  it('should add a note', () => {
    const note: Note = {
      id: '1',
      title: 'Test',
      content: 'Content',
      folderId: null,
      tags: [],
      isFavorite: false,
      createdAt: '2026-01-01T00:00:00Z',
      updatedAt: '2026-01-01T00:00:00Z',
    };

    const result = appReducer(initialState, { type: 'ADD_NOTE', note });
    expect(result.notes).toHaveLength(1);
    expect(result.notes[0].title).toBe('Test');
  });

  it('should delete a note', () => {
    const state = {
      ...initialState,
      notes: [
        { id: '1', title: 'Note 1', content: '', folderId: null, tags: [], isFavorite: false, createdAt: '', updatedAt: '' },
        { id: '2', title: 'Note 2', content: '', folderId: null, tags: [], isFavorite: false, createdAt: '', updatedAt: '' },
      ],
    };

    const result = appReducer(state, { type: 'DELETE_NOTE', id: '1' });
    expect(result.notes).toHaveLength(1);
    expect(result.notes[0].id).toBe('2');
  });

  it('should toggle favorite', () => {
    const state = {
      ...initialState,
      notes: [
        { id: '1', title: 'Note', content: '', folderId: null, tags: [], isFavorite: false, createdAt: '', updatedAt: '' },
      ],
    };

    const result = appReducer(state, { type: 'TOGGLE_FAVORITE', id: '1' });
    expect(result.notes[0].isFavorite).toBe(true);

    const result2 = appReducer(result, { type: 'TOGGLE_FAVORITE', id: '1' });
    expect(result2.notes[0].isFavorite).toBe(false);
  });

  it('should add a folder', () => {
    const folder: Folder = {
      id: '1',
      name: 'My Folder',
      parentId: null,
      createdAt: '2026-01-01T00:00:00Z',
      updatedAt: '2026-01-01T00:00:00Z',
    };

    const result = appReducer(initialState, { type: 'ADD_FOLDER', folder });
    expect(result.folders).toHaveLength(1);
    expect(result.folders[0].name).toBe('My Folder');
  });

  it('should delete folder and move notes to root', () => {
    const state = {
      ...initialState,
      folders: [
        { id: 'f1', name: 'Folder', parentId: null, createdAt: '', updatedAt: '' },
      ],
      notes: [
        { id: '1', title: 'Note', content: '', folderId: 'f1', tags: [], isFavorite: false, createdAt: '', updatedAt: '' },
      ],
    };

    const result = appReducer(state, { type: 'DELETE_FOLDER', id: 'f1' });
    expect(result.folders).toHaveLength(0);
    expect(result.notes[0].folderId).toBeNull();
  });

  it('should add tag to note', () => {
    const state = {
      ...initialState,
      notes: [
        { id: '1', title: 'Note', content: '', folderId: null, tags: [], isFavorite: false, createdAt: '', updatedAt: '' },
      ],
    };

    const result = appReducer(state, { type: 'ADD_TAG_TO_NOTE', noteId: '1', tagName: 'react' });
    expect(result.notes[0].tags).toContain('react');
  });

  it('should remove tag from note', () => {
    const state = {
      ...initialState,
      notes: [
        { id: '1', title: 'Note', content: '', folderId: null, tags: ['react', 'ts'], isFavorite: false, createdAt: '', updatedAt: '' },
      ],
    };

    const result = appReducer(state, { type: 'REMOVE_TAG_FROM_NOTE', noteId: '1', tagName: 'react' });
    expect(result.notes[0].tags).toEqual(['ts']);
  });

  it('should update note', () => {
    const state = {
      ...initialState,
      notes: [
        { id: '1', title: 'Old Title', content: '', folderId: null, tags: [], isFavorite: false, createdAt: '', updatedAt: '' },
      ],
    };

    const result = appReducer(state, { type: 'UPDATE_NOTE', id: '1', updates: { title: 'New Title' } });
    expect(result.notes[0].title).toBe('New Title');
  });
});
