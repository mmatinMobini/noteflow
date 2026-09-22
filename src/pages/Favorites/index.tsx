import { useApp } from '@/context/AppContext';
import { NoteList } from '@/components/notes/note-list';
import { Star } from 'lucide-react';

export function FavoritesPage() {
  const { getFavoriteNotes } = useApp();
  const favoriteNotes = getFavoriteNotes();

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold mb-1">Favorites</h1>
        <p className="text-sm text-muted-foreground">
          {favoriteNotes.length} favorite note{favoriteNotes.length !== 1 ? 's' : ''}
        </p>
      </div>

      <NoteList
        notes={favoriteNotes}
        emptyTitle="No favorites yet"
        emptyDescription="Star notes to add them to your favorites."
        showNewButton={false}
      />
    </div>
  );
}
