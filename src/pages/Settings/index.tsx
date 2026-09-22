import { useApp } from '@/context/AppContext';
import { cn } from '@/lib/utils';
import { Moon, Sun, Monitor, Trash2, Database } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { useState } from 'react';
import { clearAllData } from '@/services/storage';

export function SettingsPage() {
  const { state, dispatch } = useApp();
  const [showClearDialog, setShowClearDialog] = useState(false);

  const handleThemeChange = (theme: 'light' | 'dark' | 'system') => {
    dispatch({ type: 'UPDATE_PREFERENCES', updates: { theme } });
  };

  const handleClearData = () => {
    clearAllData();
    window.location.reload();
  };

  const themeOptions = [
    { value: 'light' as const, label: 'Light', icon: Sun },
    { value: 'dark' as const, label: 'Dark', icon: Moon },
    { value: 'system' as const, label: 'System', icon: Monitor },
  ];

  return (
    <div className="p-6 max-w-2xl">
      <h1 className="text-2xl font-bold mb-6">Settings</h1>

      {/* Theme */}
      <div className="space-y-4 mb-8">
        <div>
          <h2 className="text-lg font-semibold mb-1">Appearance</h2>
          <p className="text-sm text-muted-foreground">Customize the look and feel of NoteFlow.</p>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {themeOptions.map(({ value, label, icon: Icon }) => (
            <button
              key={value}
              className={cn(
                'flex flex-col items-center gap-2 p-4 rounded-lg border transition-all',
                state.preferences.theme === value
                  ? 'border-primary bg-primary/5 text-primary'
                  : 'border-border hover:border-primary/30 text-muted-foreground hover:text-foreground'
              )}
              onClick={() => handleThemeChange(value)}
            >
              <Icon className="h-5 w-5" />
              <span className="text-sm font-medium">{label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Keyboard Shortcuts */}
      <div className="space-y-4 mb-8">
        <div>
          <h2 className="text-lg font-semibold mb-1">Keyboard Shortcuts</h2>
          <p className="text-sm text-muted-foreground">Quick actions you can perform with keyboard shortcuts.</p>
        </div>

        <div className="border border-border rounded-lg divide-y divide-border">
          {[
            { keys: 'Ctrl/Cmd + K', description: 'Open command palette' },
            { keys: 'Ctrl/Cmd + N', description: 'Create new note' },
            { keys: 'Ctrl/Cmd + S', description: 'Save current note' },
            { keys: 'Escape', description: 'Close dialogs' },
          ].map(({ keys, description }) => (
            <div key={keys} className="flex items-center justify-between px-4 py-3">
              <span className="text-sm text-muted-foreground">{description}</span>
              <kbd className="px-2 py-1 rounded bg-muted text-xs font-mono text-muted-foreground border border-border">
                {keys}
              </kbd>
            </div>
          ))}
        </div>
      </div>

      {/* Data */}
      <div className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold mb-1">Data</h2>
          <p className="text-sm text-muted-foreground">Manage your local data.</p>
        </div>

        <div className="border border-border rounded-lg p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Local Storage</p>
              <p className="text-xs text-muted-foreground">
                {state.notes.length} notes, {state.folders.length} folders, {state.tags.length} tags
              </p>
            </div>
            <Database className="h-4 w-4 text-muted-foreground" />
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-border">
            <div>
              <p className="text-sm font-medium text-destructive">Clear All Data</p>
              <p className="text-xs text-muted-foreground">
                This will permanently delete all your notes, folders, and tags.
              </p>
            </div>
            <Button
              variant="destructive"
              size="sm"
              onClick={() => setShowClearDialog(true)}
            >
              <Trash2 className="mr-2 h-3.5 w-3.5" />
              Clear
            </Button>
          </div>
        </div>
      </div>

      <Dialog open={showClearDialog} onOpenChange={setShowClearDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Clear All Data</DialogTitle>
            <DialogDescription>
              This action cannot be undone. All your notes, folders, and tags will be permanently deleted.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowClearDialog(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleClearData}>
              Clear All Data
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
