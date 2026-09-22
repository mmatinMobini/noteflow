import { createContext, useContext, useReducer, useCallback, useEffect, type ReactNode } from 'react';
import type { Note, Folder, Tag, UserPreferences } from '@/types';
import { generateId } from '@/utils';
import * as storage from '@/services/storage';

interface AppState {
  notes: Note[];
  folders: Folder[];
  tags: Tag[];
  preferences: UserPreferences;
  searchQuery: string;
  selectedNoteId: string | null;
  selectedFolderId: string | null;
  selectedTagId: string | null;
  sidebarOpen: boolean;
  commandPaletteOpen: boolean;
}

type AppAction =
  | { type: 'INIT_DATA'; notes: Note[]; folders: Folder[]; tags: Tag[]; preferences: UserPreferences }
  | { type: 'ADD_NOTE'; note: Note }
  | { type: 'UPDATE_NOTE'; id: string; updates: Partial<Note> }
  | { type: 'DELETE_NOTE'; id: string }
  | { type: 'MOVE_NOTE'; noteId: string; folderId: string | null }
  | { type: 'TOGGLE_FAVORITE'; id: string }
  | { type: 'ADD_TAG_TO_NOTE'; noteId: string; tagName: string }
  | { type: 'REMOVE_TAG_FROM_NOTE'; noteId: string; tagName: string }
  | { type: 'ADD_FOLDER'; folder: Folder }
  | { type: 'UPDATE_FOLDER'; id: string; updates: Partial<Folder> }
  | { type: 'DELETE_FOLDER'; id: string }
  | { type: 'ADD_TAG'; tag: Tag }
  | { type: 'DELETE_TAG'; id: string }
  | { type: 'SET_SEARCH_QUERY'; query: string }
  | { type: 'SELECT_NOTE'; id: string | null }
  | { type: 'SELECT_FOLDER'; id: string | null }
  | { type: 'SELECT_TAG'; id: string | null }
  | { type: 'TOGGLE_SIDEBAR' }
  | { type: 'SET_SIDEBAR_OPEN'; open: boolean }
  | { type: 'TOGGLE_COMMAND_PALETTE' }
  | { type: 'UPDATE_PREFERENCES'; updates: Partial<UserPreferences> };

function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'INIT_DATA':
      return {
        ...state,
        notes: action.notes,
        folders: action.folders,
        tags: action.tags,
        preferences: action.preferences,
      };

    case 'ADD_NOTE':
      return { ...state, notes: [...state.notes, action.note] };

    case 'UPDATE_NOTE':
      return {
        ...state,
        notes: state.notes.map((note) =>
          note.id === action.id ? { ...note, ...action.updates, updatedAt: new Date().toISOString() } : note
        ),
      };

    case 'DELETE_NOTE':
      return {
        ...state,
        notes: state.notes.filter((note) => note.id !== action.id),
        selectedNoteId: state.selectedNoteId === action.id ? null : state.selectedNoteId,
      };

    case 'MOVE_NOTE':
      return {
        ...state,
        notes: state.notes.map((note) =>
          note.id === action.noteId
            ? { ...note, folderId: action.folderId, updatedAt: new Date().toISOString() }
            : note
        ),
      };

    case 'TOGGLE_FAVORITE':
      return {
        ...state,
        notes: state.notes.map((note) =>
          note.id === action.id
            ? { ...note, isFavorite: !note.isFavorite, updatedAt: new Date().toISOString() }
            : note
        ),
      };

    case 'ADD_TAG_TO_NOTE': {
      const note = state.notes.find((n) => n.id === action.noteId);
      if (!note || note.tags.includes(action.tagName)) return state;

      // Create the tag if it doesn't exist
      const tagExists = state.tags.some((t) => t.name === action.tagName);
      const newTags = tagExists
        ? state.tags
        : [...state.tags, { id: generateId(), name: action.tagName }];

      return {
        ...state,
        tags: newTags,
        notes: state.notes.map((n) =>
          n.id === action.noteId
            ? { ...n, tags: [...n.tags, action.tagName], updatedAt: new Date().toISOString() }
            : n
        ),
      };
    }

    case 'REMOVE_TAG_FROM_NOTE':
      return {
        ...state,
        notes: state.notes.map((note) =>
          note.id === action.noteId
            ? { ...note, tags: note.tags.filter((t) => t !== action.tagName), updatedAt: new Date().toISOString() }
            : note
        ),
      };

    case 'ADD_FOLDER':
      return { ...state, folders: [...state.folders, action.folder] };

    case 'UPDATE_FOLDER':
      return {
        ...state,
        folders: state.folders.map((folder) =>
          folder.id === action.id ? { ...folder, ...action.updates, updatedAt: new Date().toISOString() } : folder
        ),
      };

    case 'DELETE_FOLDER': {
      // Move notes in deleted folder (and subfolders) to root
      const getAllDescendantFolderIds = (parentId: string): string[] => {
        const children = state.folders.filter((f) => f.parentId === parentId);
        return [parentId, ...children.flatMap((c) => getAllDescendantFolderIds(c.id))];
      };

      const folderIds = getAllDescendantFolderIds(action.id);

      return {
        ...state,
        folders: state.folders.filter((f) => !folderIds.includes(f.id)),
        notes: state.notes.map((note) =>
          folderIds.includes(note.folderId ?? '')
            ? { ...note, folderId: null, updatedAt: new Date().toISOString() }
            : note
        ),
        selectedFolderId: folderIds.includes(state.selectedFolderId ?? '') ? null : state.selectedFolderId,
      };
    }

    case 'ADD_TAG':
      return { ...state, tags: [...state.tags, action.tag] };

    case 'DELETE_TAG': {
      return {
        ...state,
        tags: state.tags.filter((t) => t.id !== action.id),
        notes: state.notes.map((note) => ({
          ...note,
          tags: note.tags.filter((t) => {
            const tag = state.tags.find((tg) => tg.id === action.id);
            return tag ? t !== tag.name : true;
          }),
        })),
        selectedTagId: state.selectedTagId === action.id ? null : state.selectedTagId,
      };
    }

    case 'SET_SEARCH_QUERY':
      return { ...state, searchQuery: action.query };

    case 'SELECT_NOTE':
      return { ...state, selectedNoteId: action.id };

    case 'SELECT_FOLDER':
      return { ...state, selectedFolderId: action.id };

    case 'SELECT_TAG':
      return { ...state, selectedTagId: action.id };

    case 'TOGGLE_SIDEBAR':
      return { ...state, sidebarOpen: !state.sidebarOpen };

    case 'SET_SIDEBAR_OPEN':
      return { ...state, sidebarOpen: action.open };

    case 'TOGGLE_COMMAND_PALETTE':
      return { ...state, commandPaletteOpen: !state.commandPaletteOpen };

    case 'UPDATE_PREFERENCES':
      return { ...state, preferences: { ...state.preferences, ...action.updates } };

    default:
      return state;
  }
}

interface AppContextValue {
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
  createNote: (folderId?: string | null) => Note;
  updateNote: (id: string, updates: Partial<Note>) => void;
  deleteNote: (id: string) => void;
  createFolder: (parentId?: string | null) => Folder;
  updateFolder: (id: string, updates: Partial<Folder>) => void;
  deleteFolder: (id: string) => void;
  createTag: (name: string) => Tag;
  deleteTag: (id: string) => void;
  getNoteById: (id: string) => Note | undefined;
  getFolderById: (id: string) => Folder | undefined;
  getNotesByFolder: (folderId: string | null) => Note[];
  getNotesByTag: (tagName: string) => Note[];
  getFavoriteNotes: () => Note[];
  searchNotes: (query: string) => Note[];
  getChildFolders: (parentId: string | null) => Folder[];
  getFolderPath: (folderId: string) => Folder[];
  syncWithCloud: (userId: string) => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, {
    notes: [],
    folders: [],
    tags: [],
    preferences: { theme: 'system' as const, sidebarOpen: true, editorView: 'split' as const },
    searchQuery: '',
    selectedNoteId: null,
    selectedFolderId: null,
    selectedTagId: null,
    sidebarOpen: true,
    commandPaletteOpen: false,
  });

  // Initialize data from localStorage
  useEffect(() => {
    const notes = storage.loadNotes();
    const folders = storage.loadFolders();
    const tags = storage.loadTags();
    const preferences = storage.loadPreferences();
    dispatch({ type: 'INIT_DATA', notes, folders, tags, preferences });
  }, []);

  // Cloud sync function (can be called when user is authenticated)
  const syncWithCloud = useCallback(
    async (userId: string) => {
      const { performFullSync } = await import('@/services/cloud');
      const result = await performFullSync(userId, state.notes, state.folders, state.tags);
      dispatch({ type: 'INIT_DATA', notes: result.notes, folders: result.folders, tags: result.tags, preferences: state.preferences });
    },
    [state.notes, state.folders, state.tags, state.preferences]
  );

  // Persist data on change
  useEffect(() => {
    if (state.notes.length > 0 || state.notes.length === 0) {
      storage.saveNotes(state.notes);
    }
  }, [state.notes]);

  useEffect(() => {
    storage.saveFolders(state.folders);
  }, [state.folders]);

  useEffect(() => {
    storage.saveTags(state.tags);
  }, [state.tags]);

  useEffect(() => {
    storage.savePreferences(state.preferences);
  }, [state.preferences]);

  // Actions
  const createNote = useCallback(
    (folderId: string | null = state.selectedFolderId): Note => {
      const now = new Date().toISOString();
      const note: Note = {
        id: generateId(),
        title: 'Untitled',
        content: '',
        folderId: folderId ?? null,
        tags: [],
        isFavorite: false,
        createdAt: now,
        updatedAt: now,
      };
      dispatch({ type: 'ADD_NOTE', note });
      return note;
    },
    [state.selectedFolderId]
  );

  const updateNote = useCallback((id: string, updates: Partial<Note>) => {
    dispatch({ type: 'UPDATE_NOTE', id, updates });
  }, []);

  const deleteNote = useCallback((id: string) => {
    dispatch({ type: 'DELETE_NOTE', id });
  }, []);

  const createFolder = useCallback(
    (parentId: string | null = state.selectedFolderId): Folder => {
      const now = new Date().toISOString();
      const folder: Folder = {
        id: generateId(),
        name: 'New Folder',
        parentId: parentId ?? null,
        createdAt: now,
        updatedAt: now,
      };
      dispatch({ type: 'ADD_FOLDER', folder });
      return folder;
    },
    [state.selectedFolderId]
  );

  const updateFolder = useCallback((id: string, updates: Partial<Folder>) => {
    dispatch({ type: 'UPDATE_FOLDER', id, updates });
  }, []);

  const deleteFolder = useCallback((id: string) => {
    dispatch({ type: 'DELETE_FOLDER', id });
  }, []);

  const createTag = useCallback(
    (name: string): Tag => {
      const existingTag = state.tags.find((t) => t.name === name);
      if (existingTag) return existingTag;
      const tag: Tag = { id: generateId(), name };
      dispatch({ type: 'ADD_TAG', tag });
      return tag;
    },
    [state.tags]
  );

  const deleteTag = useCallback((id: string) => {
    dispatch({ type: 'DELETE_TAG', id });
  }, []);

  const getNoteById = useCallback((id: string) => state.notes.find((n) => n.id === id), [state.notes]);

  const getFolderById = useCallback((id: string) => state.folders.find((f) => f.id === id), [state.folders]);

  const getNotesByFolder = useCallback(
    (folderId: string | null) => state.notes.filter((n) => n.folderId === folderId),
    [state.notes]
  );

  const getNotesByTag = useCallback(
    (tagName: string) => state.notes.filter((n) => n.tags.includes(tagName)),
    [state.notes]
  );

  const getFavoriteNotes = useCallback(() => state.notes.filter((n) => n.isFavorite), [state.notes]);

  const searchNotes = useCallback(
    (query: string) => {
      if (!query.trim()) return [];
      const lowerQuery = query.toLowerCase();
      return state.notes.filter(
        (n) =>
          n.title.toLowerCase().includes(lowerQuery) ||
          n.content.toLowerCase().includes(lowerQuery) ||
          n.tags.some((t) => t.toLowerCase().includes(lowerQuery))
      );
    },
    [state.notes]
  );

  const getChildFolders = useCallback(
    (parentId: string | null) => state.folders.filter((f) => f.parentId === parentId),
    [state.folders]
  );

  const getFolderPath = useCallback(
    (folderId: string): Folder[] => {
      const path: Folder[] = [];
      let currentId: string | null = folderId;
      while (currentId) {
        const folder = state.folders.find((f) => f.id === currentId);
        if (folder) {
          path.unshift(folder);
          currentId = folder.parentId;
        } else {
          break;
        }
      }
      return path;
    },
    [state.folders]
  );

  const value: AppContextValue = {
    state,
    dispatch,
    createNote,
    updateNote,
    deleteNote,
    createFolder,
    updateFolder,
    deleteFolder,
    createTag,
    deleteTag,
    getNoteById,
    getFolderById,
    getNotesByFolder,
    getNotesByTag,
    getFavoriteNotes,
    searchNotes,
    getChildFolders,
    getFolderPath,
    syncWithCloud,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}
