import { useApp } from '@/context/AppContext';
import { NoteCard } from './note-card';
import { EmptyState } from '@/components/common/empty-state';
import { FileText, Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';
import type { Note } from '@/types';

interface NoteListProps {
  notes: Note[];
  emptyTitle?: string;
  emptyDescription?: string;
  showNewButton?: boolean;
}

export function NoteList({
  notes,
  emptyTitle = 'No notes yet',
  emptyDescription = 'Create a note to get started.',
  showNewButton = true,
}: NoteListProps) {
  const { state, createNote, dispatch } = useApp();
  const navigate = useNavigate();

  const handleNewNote = () => {
    const note = createNote();
    dispatch({ type: 'SELECT_NOTE', id: note.id });
    navigate(`/notes/${note.id}`);
  };

  if (notes.length === 0) {
    return (
      <EmptyState
        icon={<FileText className="h-12 w-12" />}
        title={emptyTitle}
        description={emptyDescription}
        action={
          showNewButton ? (
            <Button onClick={handleNewNote}>
              <Plus className="mr-2 h-4 w-4" />
              New Note
            </Button>
          ) : undefined
        }
      />
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 p-4">
      {notes.map((note) => (
        <NoteCard key={note.id} note={note} isActive={state.selectedNoteId === note.id} />
      ))}
    </div>
  );
}
