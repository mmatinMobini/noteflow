import { useParams, useNavigate } from 'react-router-dom';
import { useApp } from '@/context/AppContext';
import { NoteEditor } from '@/components/notes/note-editor';
import { EmptyState } from '@/components/common/empty-state';
import { Button } from '@/components/ui/button';
import { FileText, ArrowLeft } from 'lucide-react';

export function NotePage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getNoteById } = useApp();

  if (!id) {
    return (
      <EmptyState
        icon={<FileText className="h-12 w-12" />}
        title="No note selected"
        description="Select a note from the sidebar or create a new one."
        action={
          <Button onClick={() => navigate('/')}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Dashboard
          </Button>
        }
      />
    );
  }

  const note = getNoteById(id);

  if (!note) {
    return (
      <EmptyState
        icon={<FileText className="h-12 w-12" />}
        title="Note not found"
        description="This note may have been deleted or doesn't exist."
        action={
          <Button onClick={() => navigate('/')}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Dashboard
          </Button>
        }
      />
    );
  }

  return <NoteEditor noteId={id} />;
}
