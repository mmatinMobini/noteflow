import { useApp } from '@/context/AppContext';
import { NoteList } from '@/components/notes/note-list';
import { EmptyState } from '@/components/common/empty-state';
import { Button } from '@/components/ui/button';
import { FileText, Plus, Star, Folder } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export function DashboardPage() {
  const { state, createNote, dispatch, getNotesByFolder, getFavoriteNotes } = useApp();
  const navigate = useNavigate();

  const handleNewNote = () => {
    const note = createNote();
    dispatch({ type: 'SELECT_NOTE', id: note.id });
    navigate(`/notes/${note.id}`);
  };

  const notes = state.selectedFolderId
    ? getNotesByFolder(state.selectedFolderId)
    : state.selectedTagId
    ? state.notes.filter((n) => {
        const tag = state.tags.find((t) => t.id === state.selectedTagId);
        return tag ? n.tags.includes(tag.name) : false;
      })
    : state.notes;

  const recentNotes = [...notes].sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );

  const favoriteNotes = getFavoriteNotes().slice(0, 3);

  const activeFolder = state.selectedFolderId
    ? state.folders.find((f) => f.id === state.selectedFolderId)
    : null;

  const activeTag = state.selectedTagId
    ? state.tags.find((t) => t.id === state.selectedTagId)
    : null;

  return (
    <div className="h-full">
      {state.notes.length === 0 ? (
        <EmptyState
          icon={<FileText className="h-16 w-16" />}
          title="Welcome to NoteFlow"
          description="Your personal knowledge base. Start by creating your first note."
          action={
            <Button onClick={handleNewNote} size="lg">
              <Plus className="mr-2 h-5 w-5" />
              Create your first note
            </Button>
          }
          className="h-full"
        />
      ) : (
        <div className="p-6 space-y-8">
          {/* Header */}
          <div>
            <h1 className="text-2xl font-bold mb-1">
              {activeFolder
                ? activeFolder.name
                : activeTag
                ? `#${activeTag.name}`
                : 'Dashboard'}
            </h1>
            <p className="text-sm text-muted-foreground">
              {activeFolder
                ? `${recentNotes.length} note${recentNotes.length !== 1 ? 's' : ''} in this folder`
                : activeTag
                ? `${recentNotes.length} note${recentNotes.length !== 1 ? 's' : ''} with this tag`
                : `${state.notes.length} note${state.notes.length !== 1 ? 's' : ''} total`}
            </p>
          </div>

          {/* Quick Actions */}
          {!activeFolder && !activeTag && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <button
                onClick={handleNewNote}
                className="flex items-center gap-3 p-4 rounded-lg border border-border hover:border-primary/30 hover:shadow-sm transition-all text-left"
              >
                <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Plus className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-medium">New Note</p>
                  <p className="text-xs text-muted-foreground">Create a blank note</p>
                </div>
              </button>

              <button
                onClick={() => navigate('/favorites')}
                className="flex items-center gap-3 p-4 rounded-lg border border-border hover:border-warning/30 hover:shadow-sm transition-all text-left"
              >
                <div className="h-10 w-10 rounded-lg bg-warning/10 flex items-center justify-center">
                  <Star className="h-5 w-5 text-warning" />
                </div>
                <div>
                  <p className="text-sm font-medium">Favorites</p>
                  <p className="text-xs text-muted-foreground">{favoriteNotes.length} favorite note{favoriteNotes.length !== 1 ? 's' : ''}</p>
                </div>
              </button>

              <button
                onClick={() => dispatch({ type: 'SELECT_FOLDER', id: null })}
                className="flex items-center gap-3 p-4 rounded-lg border border-border hover:border-success/30 hover:shadow-sm transition-all text-left"
              >
                <div className="h-10 w-10 rounded-lg bg-success/10 flex items-center justify-center">
                  <Folder className="h-5 w-5 text-success" />
                </div>
                <div>
                  <p className="text-sm font-medium">Folders</p>
                  <p className="text-xs text-muted-foreground">{state.folders.length} folder{state.folders.length !== 1 ? 's' : ''}</p>
                </div>
              </button>
            </div>
          )}

          {/* Notes */}
          <div>
            <h2 className="text-lg font-semibold mb-3">
              {activeFolder || activeTag ? 'Notes' : 'Recent Notes'}
            </h2>
            <NoteList
              notes={recentNotes}
              emptyTitle="No notes here"
              emptyDescription="Create a note to get started."
            />
          </div>
        </div>
      )}
    </div>
  );
}
