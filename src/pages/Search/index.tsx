import { useState, useEffect } from 'react';
import { useApp } from '@/context/AppContext';
import { NoteList } from '@/components/notes/note-list';
import { useDebounce } from '@/hooks';
import { Search, X } from 'lucide-react';
import { Input } from '@/components/ui/input';

export function SearchPage() {
  const { state, dispatch, searchNotes } = useApp();
  const [query, setQuery] = useState(state.searchQuery);
  const debouncedQuery = useDebounce(query, 300);

  useEffect(() => {
    dispatch({ type: 'SET_SEARCH_QUERY', query: debouncedQuery });
  }, [debouncedQuery, dispatch]);

  const results = query.trim() ? searchNotes(query) : [];

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold mb-1">Search</h1>
        <p className="text-sm text-muted-foreground mb-4">
          Search through your notes by title, content, or tags.
        </p>

        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search notes..."
            className="pl-10 pr-10"
            autoFocus
          />
          {query && (
            <button
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              onClick={() => setQuery('')}
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {query.trim() ? (
        <>
          <p className="text-sm text-muted-foreground mb-4">
            {results.length} result{results.length !== 1 ? 's' : ''} found
          </p>
          <NoteList
            notes={results}
            emptyTitle="No results found"
            emptyDescription={`No notes match "${query}". Try a different search term.`}
            showNewButton={false}
          />
        </>
      ) : (
        <div className="text-center py-12">
          <Search className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
          <p className="text-sm text-muted-foreground">
            Type to search through your notes
          </p>
        </div>
      )}
    </div>
  );
}
