import { supabase, isSupabaseConfigured } from './supabase';
import type { Note, Folder, Tag } from '@/types';

// Database schema (run this in Supabase SQL editor):
/*
CREATE TABLE folders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  parent_id UUID REFERENCES folders(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL DEFAULT 'Untitled',
  content TEXT DEFAULT '',
  folder_id UUID REFERENCES folders(id) ON DELETE SET NULL,
  is_favorite BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

CREATE TABLE tags (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  UNIQUE(user_id, name)
);

CREATE TABLE note_tags (
  note_id UUID REFERENCES notes(id) ON DELETE CASCADE,
  tag_id UUID REFERENCES tags(id) ON DELETE CASCADE,
  PRIMARY KEY (note_id, tag_id)
);

-- Row Level Security
ALTER TABLE folders ENABLE ROW LEVEL SECURITY;
ALTER TABLE notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE note_tags ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage their own folders" ON folders
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can manage their own notes" ON notes
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can manage their own tags" ON tags
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Users can manage their own note_tags" ON note_tags
  FOR ALL USING (
    EXISTS (SELECT 1 FROM notes WHERE notes.id = note_tags.note_id AND notes.user_id = auth.uid())
  );
*/

// ---- Folders ----

export async function syncFolders(userId: string, localFolders: Folder[]): Promise<Folder[]> {
  if (!isSupabaseConfigured) return localFolders;

  const { data: remoteFolders, error } = await supabase
    .from('folders')
    .select('*')
    .eq('user_id', userId);

  if (error) {
    console.error('Error fetching folders:', error);
    return localFolders;
  }

  // Simple merge: remote takes precedence for conflicts, local-only folders get uploaded
  const remoteMap = new Map(remoteFolders.map((f: Record<string, unknown>) => [f.id as string, {
    id: f.id as string,
    name: f.name as string,
    parentId: f.parent_id as string | null,
    createdAt: f.created_at as string,
    updatedAt: f.updated_at as string,
  }]));

  // Upload local-only folders
  for (const lf of localFolders) {
    if (!remoteMap.has(lf.id)) {
      await supabase.from('folders').insert({
        id: lf.id,
        user_id: userId,
        name: lf.name,
        parent_id: lf.parentId,
        created_at: lf.createdAt,
        updated_at: lf.updatedAt,
      });
      remoteMap.set(lf.id, lf);
    }
  }

  return Array.from(remoteMap.values());
}

// ---- Notes ----

export async function syncNotes(userId: string, localNotes: Note[]): Promise<Note[]> {
  if (!isSupabaseConfigured) return localNotes;

  const { data: remoteNotes, error } = await supabase
    .from('notes')
    .select('*')
    .eq('user_id', userId);

  if (error) {
    console.error('Error fetching notes:', error);
    return localNotes;
  }

  const remoteMap = new Map(remoteNotes.map((n: Record<string, unknown>) => [n.id as string, {
    id: n.id as string,
    title: n.title as string,
    content: n.content as string,
    folderId: n.folder_id as string | null,
    isFavorite: n.is_favorite as boolean,
    tags: [] as string[],
    createdAt: n.created_at as string,
    updatedAt: n.updated_at as string,
  }]));

  // Upload local-only notes
  for (const ln of localNotes) {
    if (!remoteMap.has(ln.id)) {
      await supabase.from('notes').insert({
        id: ln.id,
        user_id: userId,
        title: ln.title,
        content: ln.content,
        folder_id: ln.folderId,
        is_favorite: ln.isFavorite,
        created_at: ln.createdAt,
        updated_at: ln.updatedAt,
      });
      remoteMap.set(ln.id, ln);
    }
  }

  return Array.from(remoteMap.values());
}

// ---- Tags ----

export async function syncTags(userId: string, localTags: Tag[]): Promise<Tag[]> {
  if (!isSupabaseConfigured) return localTags;

  const { data: remoteTags, error } = await supabase
    .from('tags')
    .select('*')
    .eq('user_id', userId);

  if (error) {
    console.error('Error fetching tags:', error);
    return localTags;
  }

  const remoteMap = new Map(remoteTags.map((t: Record<string, unknown>) => [t.id as string, {
    id: t.id as string,
    name: t.name as string,
  }]));

  for (const lt of localTags) {
    if (!remoteMap.has(lt.id)) {
      await supabase.from('tags').insert({
        id: lt.id,
        user_id: userId,
        name: lt.name,
      });
      remoteMap.set(lt.id, lt);
    }
  }

  return Array.from(remoteMap.values());
}

// ---- Full Sync ----

export async function performFullSync(
  userId: string,
  localNotes: Note[],
  localFolders: Folder[],
  localTags: Tag[]
): Promise<{ notes: Note[]; folders: Folder[]; tags: Tag[] }> {
  const [notes, folders, tags] = await Promise.all([
    syncNotes(userId, localNotes),
    syncFolders(userId, localFolders),
    syncTags(userId, localTags),
  ]);
  return { notes, folders, tags };
}
