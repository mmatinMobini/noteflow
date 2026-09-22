import { useNavigate } from 'react-router-dom';
import { useApp } from '@/context/AppContext';
import type { Note } from '@/types';
import { cn } from '@/lib/utils';
import { formatDate, truncate, stripMarkdown } from '@/utils';
import { Star, Tag, Trash2 } from 'lucide-react';
import { useState, useCallback } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';

interface NoteCardProps {
  note: Note;
  isActive?: boolean;
}

export function NoteCard({ note, isActive }: NoteCardProps) {
  const navigate = useNavigate();
  const { dispatch } = useApp();
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  const preview = truncate(stripMarkdown(note.content), 120);

  const handleClick = useCallback(() => {
    navigate(`/notes/${note.id}`);
  }, [navigate, note.id]);

  const handleToggleFavorite = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      dispatch({ type: 'TOGGLE_FAVORITE', id: note.id });
    },
    [dispatch, note.id]
  );

  const handleDelete = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      setShowDeleteDialog(true);
    },
    []
  );

  const confirmDelete = useCallback(() => {
    dispatch({ type: 'DELETE_NOTE', id: note.id });
    setShowDeleteDialog(false);
  }, [dispatch, note.id]);

  const handleDragStart = useCallback(
    (e: React.DragEvent) => {
      e.dataTransfer.setData('text/plain', JSON.stringify({ type: 'note', id: note.id }));
      e.dataTransfer.effectAllowed = 'move';
    },
    [note.id]
  );

  return (
    <>
      <div
        className={cn(
          'group p-3 rounded-lg border border-border cursor-pointer transition-all hover:border-primary/30 hover:shadow-sm',
          isActive && 'border-primary bg-primary/5'
        )}
        onClick={handleClick}
        draggable
        onDragStart={handleDragStart}
      >
        <div className="flex items-start justify-between gap-2 mb-1.5">
          <h3 className="font-medium text-sm truncate flex-1">{note.title || 'Untitled'}</h3>
          <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              className="p-1 rounded hover:bg-muted transition-colors"
              onClick={handleToggleFavorite}
            >
              <Star
                className={cn(
                  'h-3.5 w-3.5',
                  note.isFavorite ? 'fill-warning text-warning' : 'text-muted-foreground'
                )}
              />
            </button>
            <button
              className="p-1 rounded hover:bg-destructive/10 transition-colors"
              onClick={handleDelete}
            >
              <Trash2 className="h-3.5 w-3.5 text-muted-foreground hover:text-destructive" />
            </button>
          </div>
        </div>

        {preview && (
          <p className="text-xs text-muted-foreground line-clamp-3 mb-2">{preview}</p>
        )}

        <div className="flex items-center justify-between">
          <span className="text-[10px] text-muted-foreground/60">{formatDate(note.updatedAt)}</span>
          {note.tags.length > 0 && (
            <div className="flex items-center gap-1">
              <Tag className="h-2.5 w-2.5 text-muted-foreground/60" />
              <span className="text-[10px] text-muted-foreground/60">
                {note.tags.length} tag{note.tags.length > 1 ? 's' : ''}
              </span>
            </div>
          )}
        </div>
      </div>

      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Note</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            Are you sure you want to delete "{note.title || 'Untitled'}"? This action cannot be undone.
          </p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDeleteDialog(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={confirmDelete}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
