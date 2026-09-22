import { useNavigate } from 'react-router-dom';
import { useApp } from '@/context/AppContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Menu,
  Plus,
  Search,
  Command,
} from 'lucide-react';
import { useState } from 'react';
import { useDebounce } from '@/hooks';
import { cn } from '@/lib/utils';

interface HeaderProps {
  className?: string;
}

export function Header({ className }: HeaderProps) {
  const { state, dispatch, createNote } = useApp();
  const navigate = useNavigate();
  const [searchInput, setSearchInput] = useState('');
  const debouncedSearch = useDebounce(searchInput, 300);

  const handleNewNote = () => {
    const note = createNote();
    dispatch({ type: 'SELECT_NOTE', id: note.id });
    navigate(`/notes/${note.id}`);
  };

  const handleSearchChange = (value: string) => {
    setSearchInput(value);
    dispatch({ type: 'SET_SEARCH_QUERY', query: value });
    if (value.trim()) {
      navigate('/search');
    }
  };

  return (
    <header className={cn('flex items-center gap-2 h-12 px-4 border-b border-border bg-card/50 backdrop-blur-sm', className)}>
      <Button
        variant="ghost"
        size="icon"
        className="md:hidden h-8 w-8"
        onClick={() => dispatch({ type: 'TOGGLE_SIDEBAR' })}
      >
        <Menu className="h-4 w-4" />
      </Button>

      <div className="flex-1 flex items-center gap-2 max-w-md">
        <div className="relative flex-1">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
          <Input
            placeholder="Search notes..."
            value={searchInput}
            onChange={(e) => handleSearchChange(e.target.value)}
            className="h-8 pl-8 pr-12 text-sm bg-muted/50 border-transparent focus:border-border"
          />
          <kbd className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none hidden sm:inline-flex h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground">
            <Command className="h-2.5 w-2.5" />K
          </kbd>
        </div>
      </div>

      <div className="flex items-center gap-1">
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          onClick={() => dispatch({ type: 'TOGGLE_COMMAND_PALETTE' })}
        >
          <Command className="h-4 w-4" />
        </Button>
        <Button size="sm" className="h-8 gap-1.5" onClick={handleNewNote}>
          <Plus className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">New Note</span>
        </Button>
      </div>
    </header>
  );
}
