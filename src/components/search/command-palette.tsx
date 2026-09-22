import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '@/context/AppContext';
import { cn } from '@/lib/utils';
import {
  Dialog,
  DialogContent,
} from '@/components/ui/dialog';
import {
  Search,
  FileText,
  Star,
  Settings,
  Home,
  Folder,
  Plus,
  Moon,
  Sun,
  ArrowRight,
  Command,
} from 'lucide-react';
import type { ReactNode } from 'react';

interface CommandItem {
  id: string;
  label: string;
  icon: ReactNode;
  description?: string;
  shortcut?: string;
  action: () => void;
}

export function CommandPalette() {
  const { state, dispatch, createNote, searchNotes } = useApp();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const isOpen = state.commandPaletteOpen;

  const results: CommandItem[] = query.trim()
    ? searchNotes(query).slice(0, 5).map((note) => ({
        id: note.id,
        label: note.title || 'Untitled',
        description: note.tags.join(', '),
        icon: <FileText className="h-4 w-4" />,
        action: () => {
          navigate(`/notes/${note.id}`);
          dispatch({ type: 'TOGGLE_COMMAND_PALETTE' });
        },
      }))
    : [];

  const commands: CommandItem[] = [
    {
      id: 'new-note',
      label: 'Create New Note',
      icon: <Plus className="h-4 w-4" />,
      shortcut: 'Ctrl+N',
      action: () => {
        const note = createNote();
        navigate(`/notes/${note.id}`);
        dispatch({ type: 'TOGGLE_COMMAND_PALETTE' });
      },
    },
    {
      id: 'dashboard',
      label: 'Go to Dashboard',
      icon: <Home className="h-4 w-4" />,
      action: () => {
        navigate('/');
        dispatch({ type: 'TOGGLE_COMMAND_PALETTE' });
      },
    },
    {
      id: 'favorites',
      label: 'Go to Favorites',
      icon: <Star className="h-4 w-4" />,
      action: () => {
        navigate('/favorites');
        dispatch({ type: 'TOGGLE_COMMAND_PALETTE' });
      },
    },
    {
      id: 'search',
      label: 'Search Notes',
      icon: <Search className="h-4 w-4" />,
      shortcut: 'Ctrl+/',
      action: () => {
        navigate('/search');
        dispatch({ type: 'TOGGLE_COMMAND_PALETTE' });
      },
    },
    {
      id: 'settings',
      label: 'Go to Settings',
      icon: <Settings className="h-4 w-4" />,
      action: () => {
        navigate('/settings');
        dispatch({ type: 'TOGGLE_COMMAND_PALETTE' });
      },
    },
    {
      id: 'toggle-theme',
      label: 'Toggle Dark Mode',
      icon: state.preferences.theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />,
      action: () => {
        dispatch({
          type: 'UPDATE_PREFERENCES',
          updates: { theme: state.preferences.theme === 'dark' ? 'light' : 'dark' },
        });
        dispatch({ type: 'TOGGLE_COMMAND_PALETTE' });
      },
    },
    ...state.folders.slice(0, 5).map((folder) => ({
      id: `folder-${folder.id}`,
      label: `Folder: ${folder.name}`,
      icon: <Folder className="h-4 w-4" />,
      action: () => {
        dispatch({ type: 'SELECT_FOLDER', id: folder.id });
        navigate('/');
        dispatch({ type: 'TOGGLE_COMMAND_PALETTE' });
      },
    })),
  ];

  const allItems: CommandItem[] = query.trim()
    ? [...commands.filter((c) => c.label.toLowerCase().includes(query.toLowerCase())), ...results]
    : commands;

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
    if (!isOpen) {
      setQuery('');
    }
  }, [isOpen]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev + 1) % allItems.length);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev - 1 + allItems.length) % allItems.length);
      } else if (e.key === 'Enter' && allItems[selectedIndex]) {
        e.preventDefault();
        allItems[selectedIndex].action();
      }
    },
    [allItems, selectedIndex]
  );

  return (
    <Dialog open={isOpen} onOpenChange={() => dispatch({ type: 'TOGGLE_COMMAND_PALETTE' })}>
      <DialogContent className="p-0 max-w-lg overflow-hidden gap-0">
        <div className="flex items-center border-b border-border px-3">
          <Command className="h-4 w-4 text-muted-foreground shrink-0" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type a command or search..."
            className="flex-1 bg-transparent py-3 px-2 text-sm outline-none placeholder:text-muted-foreground"
          />
        </div>

        <div className="max-h-80 overflow-auto p-1">
          {allItems.length === 0 ? (
            <div className="py-6 text-center text-sm text-muted-foreground">
              No results found
            </div>
          ) : (
            <div className="space-y-0.5">
              {query.trim() && results.length > 0 && (
                <div className="px-2 py-1.5">
                  <span className="text-xs font-medium text-muted-foreground">Notes</span>
                </div>
              )}
              {allItems.map((item, index) => (
                <button
                  key={item.id}
                  className={cn(
                    'flex items-center gap-3 w-full px-2 py-2 rounded-md text-sm transition-colors text-left',
                    index === selectedIndex
                      ? 'bg-accent text-accent-foreground'
                      : 'hover:bg-muted'
                  )}
                  onClick={item.action}
                  onMouseEnter={() => setSelectedIndex(index)}
                >
                  <span className="text-muted-foreground">{item.icon}</span>
                  <span className="flex-1 truncate">{item.label}</span>
                  {item.description && (
                    <span className="text-xs text-muted-foreground truncate">{item.description}</span>
                  )}
                  <ArrowRight className="h-3 w-3 text-muted-foreground opacity-0 group-hover:opacity-100" />
                </button>
              ))}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
