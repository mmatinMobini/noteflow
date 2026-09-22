import { useState, useCallback } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useApp } from '@/context/AppContext';
import { cn } from '@/lib/utils';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Home,
  FileText,
  Star,
  Search,
  Settings,
  Plus,
  ChevronRight,
  ChevronDown,
  Folder,
  FolderOpen,
  Trash2,
  MoreHorizontal,
  GripVertical,
  Tag,
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';

interface SidebarProps {
  className?: string;
}

export function Sidebar({ className }: SidebarProps) {
  const { state, dispatch, createFolder, deleteFolder, updateFolder, getChildFolders, getNotesByFolder } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const [expandedFolders, setExpandedFolders] = useState<Set<string>>(new Set());
  const [renamingFolderId, setRenamingFolderId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState('');
  const [deleteDialogFolderId, setDeleteDialogFolderId] = useState<string | null>(null);
  const [dragOverFolderId, setDragOverFolderId] = useState<string | null>(null);

  const toggleFolderExpand = useCallback((folderId: string) => {
    setExpandedFolders((prev) => {
      const next = new Set(prev);
      if (next.has(folderId)) {
        next.delete(folderId);
      } else {
        next.add(folderId);
      }
      return next;
    });
  }, []);

  const startRename = useCallback((folderId: string, currentName: string) => {
    setRenamingFolderId(folderId);
    setRenameValue(currentName);
  }, []);

  const finishRename = useCallback(() => {
    if (renamingFolderId && renameValue.trim()) {
      updateFolder(renamingFolderId, { name: renameValue.trim() });
    }
    setRenamingFolderId(null);
    setRenameValue('');
  }, [renamingFolderId, renameValue, updateFolder]);

  const handleDeleteFolder = useCallback(() => {
    if (deleteDialogFolderId) {
      deleteFolder(deleteDialogFolderId);
      setDeleteDialogFolderId(null);
    }
  }, [deleteDialogFolderId, deleteFolder]);

  const rootFolders = getChildFolders(null);

  const renderFolder = (folder: { id: string; name: string; parentId: string | null }, depth: number = 0) => {
    const children = getChildFolders(folder.id);
    const isExpanded = expandedFolders.has(folder.id);
    const isActive = state.selectedFolderId === folder.id;
    const notesInFolder = getNotesByFolder(folder.id);
    const isRenaming = renamingFolderId === folder.id;

    return (
      <div key={folder.id}>
        <div
          className={cn(
            'group flex items-center gap-1 py-1 px-2 rounded-md text-sm cursor-pointer hover:bg-sidebar-accent transition-colors',
            isActive && 'bg-sidebar-accent text-foreground font-medium',
            dragOverFolderId === folder.id && 'bg-primary/10 border border-primary/30'
          )}
          style={{ paddingLeft: `${depth * 16 + 8}px` }}
          onDragOver={(e) => {
            e.preventDefault();
            e.dataTransfer.dropEffect = 'move';
            setDragOverFolderId(folder.id);
          }}
          onDragLeave={() => setDragOverFolderId(null)}
          onDrop={(e) => {
            e.preventDefault();
            setDragOverFolderId(null);
            try {
              const data = JSON.parse(e.dataTransfer.getData('text/plain'));
              if (data.type === 'note') {
                dispatch({ type: 'MOVE_NOTE', noteId: data.id, folderId: folder.id });
              }
            } catch {}
          }}
        >
          <button
            className="flex items-center gap-1.5 flex-1 min-w-0 text-left"
            onClick={() => {
              toggleFolderExpand(folder.id);
              dispatch({ type: 'SELECT_FOLDER', id: folder.id });
              navigate('/');
            }}
          >
            {children.length > 0 ? (
              isExpanded ? (
                <ChevronDown className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
              ) : (
                <ChevronRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
              )
            ) : (
              <span className="w-3.5" />
            )}
            {isExpanded ? (
              <FolderOpen className="h-4 w-4 shrink-0 text-muted-foreground" />
            ) : (
              <Folder className="h-4 w-4 shrink-0 text-muted-foreground" />
            )}
            {isRenaming ? (
              <Input
                value={renameValue}
                onChange={(e) => setRenameValue(e.target.value)}
                onBlur={finishRename}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') finishRename();
                  if (e.key === 'Escape') {
                    setRenamingFolderId(null);
                    setRenameValue('');
                  }
                }}
                className="h-5 py-0 px-1 text-xs"
                autoFocus
                onClick={(e) => e.stopPropagation()}
              />
            ) : (
              <span className="truncate">{folder.name}</span>
            )}
          </button>

          {!isRenaming && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  className="opacity-0 group-hover:opacity-100 p-0.5 rounded hover:bg-muted transition-opacity"
                  onClick={(e) => e.stopPropagation()}
                >
                  <MoreHorizontal className="h-3.5 w-3.5" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-40">
                <DropdownMenuItem onClick={() => startRename(folder.id, folder.name)}>
                  Rename
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => createFolder(folder.id)}>
                  New subfolder
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  className="text-destructive"
                  onClick={() => setDeleteDialogFolderId(folder.id)}
                >
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>

        {isExpanded && children.map((child) => renderFolder(child, depth + 1))}
      </div>
    );
  };

  const navItems = [
    { icon: Home, label: 'Dashboard', path: '/' },
    { icon: FileText, label: 'All Notes', path: '/' },
    { icon: Star, label: 'Favorites', path: '/favorites' },
    { icon: Search, label: 'Search', path: '/search' },
    { icon: Settings, label: 'Settings', path: '/settings' },
  ];

  return (
    <aside className={cn('flex flex-col h-full bg-sidebar border-r border-sidebar-border', className)}>
      <div className="p-3 border-b border-sidebar-border">
        <div className="flex items-center gap-2 px-2">
          <div className="h-6 w-6 rounded-md bg-primary flex items-center justify-center">
            <FileText className="h-3.5 w-3.5 text-primary-foreground" />
          </div>
          <span className="font-semibold text-sm">NoteFlow</span>
        </div>
      </div>

      <ScrollArea className="flex-1">
        <nav className="p-2 space-y-0.5">
          {navItems.map((item) => (
            <button
              key={item.path + item.label}
              onClick={() => navigate(item.path)}
              className={cn(
                'flex items-center gap-2.5 w-full px-2.5 py-1.5 rounded-md text-sm transition-colors hover:bg-sidebar-accent',
                location.pathname === item.path &&
                  (item.label !== 'Dashboard' || location.pathname === '/') &&
                  'bg-sidebar-accent text-foreground font-medium'
              )}
            >
              <item.icon className="h-4 w-4 text-muted-foreground" />
              {item.label}
            </button>
          ))}
        </nav>

        <div className="px-2 py-3">
          <div className="flex items-center justify-between px-2 mb-1">
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
              Folders
            </span>
            <Button
              variant="ghost"
              size="icon"
              className="h-5 w-5"
              onClick={() => createFolder(null)}
            >
              <Plus className="h-3.5 w-3.5" />
            </Button>
          </div>
          <div className="space-y-0.5">
            {rootFolders.map((folder) => renderFolder(folder))}
            {rootFolders.length === 0 && (
              <p className="text-xs text-muted-foreground px-2 py-2">No folders yet</p>
            )}
          </div>
        </div>

        <div className="px-2 py-2 border-t border-sidebar-border">
          <div className="flex items-center justify-between px-2 mb-1">
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
              Tags
            </span>
          </div>
          <div className="flex flex-wrap gap-1 px-2">
            {state.tags.length === 0 ? (
              <p className="text-xs text-muted-foreground py-1">No tags yet</p>
            ) : (
              state.tags.slice(0, 10).map((tag) => (
                <button
                  key={tag.id}
                  className={cn(
                    'inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs transition-colors',
                    state.selectedTagId === tag.id
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted text-muted-foreground hover:bg-muted/80'
                  )}
                  onClick={() => {
                    dispatch({ type: 'SELECT_TAG', id: tag.id });
                    navigate('/');
                  }}
                >
                  <Tag className="h-2.5 w-2.5" />
                  {tag.name}
                </button>
              ))
            )}
          </div>
        </div>
      </ScrollArea>

      <Dialog open={!!deleteDialogFolderId} onOpenChange={() => setDeleteDialogFolderId(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Folder</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            Are you sure you want to delete this folder? Notes inside will be moved to the root level.
            Subfolders will also be deleted.
          </p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteDialogFolderId(null)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleDeleteFolder}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </aside>
  );
}
