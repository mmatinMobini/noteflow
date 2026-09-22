import type { Note, Folder, Tag, UserPreferences } from '@/types';

const STORAGE_KEYS = {
  NOTES: 'noteflow-notes',
  FOLDERS: 'noteflow-folders',
  TAGS: 'noteflow-tags',
  PREFERENCES: 'noteflow-preferences',
} as const;

function getItem<T>(key: string, fallback: T): T {
  try {
    const item = localStorage.getItem(key);
    if (item === null) return fallback;
    return JSON.parse(item) as T;
  } catch {
    console.error(`Failed to parse ${key} from localStorage`);
    return fallback;
  }
}

function setItem<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error(`Failed to save ${key} to localStorage:`, error);
  }
}

// Notes
export function loadNotes(): Note[] {
  return getItem<Note[]>(STORAGE_KEYS.NOTES, []);
}

export function saveNotes(notes: Note[]): void {
  setItem(STORAGE_KEYS.NOTES, notes);
}

// Folders
export function loadFolders(): Folder[] {
  return getItem<Folder[]>(STORAGE_KEYS.FOLDERS, []);
}

export function saveFolders(folders: Folder[]): void {
  setItem(STORAGE_KEYS.FOLDERS, folders);
}

// Tags
export function loadTags(): Tag[] {
  return getItem<Tag[]>(STORAGE_KEYS.TAGS, []);
}

export function saveTags(tags: Tag[]): void {
  setItem(STORAGE_KEYS.TAGS, tags);
}

// Preferences
const defaultPreferences: UserPreferences = {
  theme: 'system',
  sidebarOpen: true,
  editorView: 'split',
};

export function loadPreferences(): UserPreferences {
  return getItem<UserPreferences>(STORAGE_KEYS.PREFERENCES, defaultPreferences);
}

export function savePreferences(preferences: UserPreferences): void {
  setItem(STORAGE_KEYS.PREFERENCES, preferences);
}

// Clear all data
export function clearAllData(): void {
  Object.values(STORAGE_KEYS).forEach((key) => {
    localStorage.removeItem(key);
  });
}
