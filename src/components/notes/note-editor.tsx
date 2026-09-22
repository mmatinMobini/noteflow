import { useState, useCallback, useRef, useEffect } from 'react';
import { useApp } from '@/context/AppContext';
import { useDebounce } from '@/hooks';
import { cn } from '@/lib/utils';
import { getWordCount, getCharCount, formatDate } from '@/utils';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Star,
  Eye,
  Pencil,
  Columns2,
  Tag,
  X,
  Check,
  Clock,
  Hash,
  Type,
  Bold,
  Italic,
  Underline,
  List,
  ListOrdered,
  Quote,
  Code,
  Link,
  Heading1,
  Heading2,
  Heading3,
  Minus,
} from 'lucide-react';

interface NoteEditorProps {
  noteId: string;
}

function ToolbarButton({
  icon: Icon,
  label,
  onClick,
  active = false,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  onClick: () => void;
  active?: boolean;
}) {
  return (
    <button
      className={cn(
        'p-1.5 rounded transition-colors',
        active ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground hover:bg-muted'
      )}
      onClick={onClick}
      title={label}
      type="button"
    >
      <Icon className="h-4 w-4" />
    </button>
  );
}

export function NoteEditor({ noteId }: NoteEditorProps) {
  const { getNoteById, updateNote, dispatch } = useApp();
  const note = getNoteById(noteId);

  const [title, setTitle] = useState(note?.title || '');
  const [content, setContent] = useState(note?.content || '');
  const [viewMode, setViewMode] = useState<'split' | 'edit' | 'preview'>('split');
  const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'unsaved'>('saved');
  const [tagInput, setTagInput] = useState('');
  const [showTagInput, setShowTagInput] = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const tagInputRef = useRef<HTMLInputElement>(null);

  const debouncedTitle = useDebounce(title, 500);
  const debouncedContent = useDebounce(content, 500);

  // Sync when note changes
  useEffect(() => {
    if (note) {
      setTitle(note.title);
      setContent(note.content);
    }
  }, [noteId]); // eslint-disable-line react-hooks/exhaustive-deps

  // Autosave title
  useEffect(() => {
    if (note && debouncedTitle !== note.title) {
      setSaveStatus('saving');
      updateNote(noteId, { title: debouncedTitle });
      setSaveStatus('saved');
    }
  }, [debouncedTitle]); // eslint-disable-line react-hooks/exhaustive-deps

  // Autosave content
  useEffect(() => {
    if (note && debouncedContent !== note.content) {
      setSaveStatus('saving');
      updateNote(noteId, { content: debouncedContent });
      setSaveStatus('saved');
    }
  }, [debouncedContent]); // eslint-disable-line react-hooks/exhaustive-deps

  // Mark as unsaved on change
  useEffect(() => {
    if (note && (title !== note.title || content !== note.content)) {
      setSaveStatus('unsaved');
    }
  }, [title, content]); // eslint-disable-line react-hooks/exhaustive-deps

  const insertMarkdown = useCallback(
    (before: string, after: string = '') => {
      const textarea = textareaRef.current;
      if (!textarea) return;

      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const selectedText = content.substring(start, end);
      const newText =
        content.substring(0, start) + before + selectedText + after + content.substring(end);

      setContent(newText);

      // Restore cursor position
      setTimeout(() => {
        textarea.focus();
        const cursorPos = start + before.length + selectedText.length;
        textarea.setSelectionRange(cursorPos, cursorPos);
      }, 0);
    },
    [content]
  );

  const handleAddTag = useCallback(() => {
    if (tagInput.trim() && note) {
      const tagName = tagInput.trim().toLowerCase();
      if (!note.tags.includes(tagName)) {
        dispatch({ type: 'ADD_TAG_TO_NOTE', noteId: note.id, tagName });
      }
      setTagInput('');
      setShowTagInput(false);
    }
  }, [tagInput, note, dispatch, noteId]);

  const handleRemoveTag = useCallback(
    (tagName: string) => {
      if (note) {
        dispatch({ type: 'REMOVE_TAG_FROM_NOTE', noteId: note.id, tagName });
      }
    },
    [note, dispatch, noteId]
  );

  const handleToggleFavorite = useCallback(() => {
    if (note) {
      dispatch({ type: 'TOGGLE_FAVORITE', id: note.id });
    }
  }, [note, dispatch]);

  useEffect(() => {
    if (showTagInput && tagInputRef.current) {
      tagInputRef.current.focus();
    }
  }, [showTagInput]);

  if (!note) {
    return (
      <div className="flex items-center justify-center h-full text-muted-foreground">
        Note not found
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      {/* Toolbar */}
      <div className="flex items-center justify-between px-4 py-2 border-b border-border">
        <div className="flex items-center gap-2">
          <div
            className={cn(
              'flex items-center gap-1.5 text-xs px-2 py-1 rounded-full',
              saveStatus === 'saved' && 'text-success bg-success/10',
              saveStatus === 'saving' && 'text-warning bg-warning/10',
              saveStatus === 'unsaved' && 'text-muted-foreground bg-muted'
            )}
          >
            {saveStatus === 'saved' && <Check className="h-3 w-3" />}
            {saveStatus === 'saving' && <Clock className="h-3 w-3 animate-pulse" />}
            {saveStatus === 'saved' ? 'Saved' : saveStatus === 'saving' ? 'Saving...' : 'Unsaved'}
          </div>

          <div className="hidden sm:flex items-center gap-3 text-xs text-muted-foreground ml-2">
            <span className="flex items-center gap-1">
              <Type className="h-3 w-3" />
              {getWordCount(content)} words
            </span>
            <span className="flex items-center gap-1">
              <Hash className="h-3 w-3" />
              {getCharCount(content)} chars
            </span>
            <span>{formatDate(note.updatedAt)}</span>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            className={cn(
              'p-1.5 rounded-md transition-colors',
              note.isFavorite ? 'text-warning' : 'text-muted-foreground hover:text-foreground'
            )}
            onClick={handleToggleFavorite}
          >
            <Star className={cn('h-4 w-4', note.isFavorite && 'fill-current')} />
          </button>

          <div className="flex items-center rounded-md border border-border overflow-hidden">
            <button
              className={cn(
                'p-1.5 transition-colors',
                viewMode === 'edit' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'
              )}
              onClick={() => setViewMode('edit')}
            >
              <Pencil className="h-3.5 w-3.5" />
            </button>
            <button
              className={cn(
                'p-1.5 transition-colors',
                viewMode === 'split' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'
              )}
              onClick={() => setViewMode('split')}
            >
              <Columns2 className="h-3.5 w-3.5" />
            </button>
            <button
              className={cn(
                'p-1.5 transition-colors',
                viewMode === 'preview' ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'
              )}
              onClick={() => setViewMode('preview')}
            >
              <Eye className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto">
        <div className={cn(
          'h-full',
          viewMode === 'split' ? 'flex' : 'block'
        )}>
          {/* Editor */}
          {(viewMode === 'edit' || viewMode === 'split') && (
            <div className={cn(
              'flex flex-col',
              viewMode === 'split' ? 'w-1/2 border-r border-border' : 'w-full'
            )}>
              <div className="p-4">
                <Input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Note title..."
                  className="text-lg font-semibold border-none focus-visible:ring-0 px-0 h-auto mb-3 bg-transparent"
                />

                {/* Tags */}
                <div className="flex flex-wrap items-center gap-1.5 mb-3">
                  {note.tags.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs bg-muted text-muted-foreground"
                    >
                      <Tag className="h-2.5 w-2.5" />
                      {tag}
                      <button
                        className="hover:text-destructive transition-colors"
                        onClick={() => handleRemoveTag(tag)}
                      >
                        <X className="h-2.5 w-2.5" />
                      </button>
                    </span>
                  ))}

                  {showTagInput ? (
                    <div className="flex items-center gap-1">
                      <Input
                        ref={tagInputRef}
                        value={tagInput}
                        onChange={(e) => setTagInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleAddTag();
                          if (e.key === 'Escape') {
                            setShowTagInput(false);
                            setTagInput('');
                          }
                        }}
                        onBlur={handleAddTag}
                        placeholder="Tag name"
                        className="h-6 w-24 text-xs"
                      />
                    </div>
                  ) : (
                    <button
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs border border-dashed border-border text-muted-foreground hover:text-foreground hover:border-primary transition-colors"
                      onClick={() => setShowTagInput(true)}
                    >
                      <Tag className="h-2.5 w-2.5" />
                      Add tag
                    </button>
                  )}
                </div>

                {/* Formatting toolbar */}
                <div className="flex items-center gap-0.5 pb-2 mb-2 border-b border-border">
                  <ToolbarButton icon={Heading1} label="Heading 1" onClick={() => insertMarkdown('# ')} />
                  <ToolbarButton icon={Heading2} label="Heading 2" onClick={() => insertMarkdown('## ')} />
                  <ToolbarButton icon={Heading3} label="Heading 3" onClick={() => insertMarkdown('### ')} />
                  <div className="w-px h-4 bg-border mx-1" />
                  <ToolbarButton icon={Bold} label="Bold" onClick={() => insertMarkdown('**', '**')} />
                  <ToolbarButton icon={Italic} label="Italic" onClick={() => insertMarkdown('*', '*')} />
                  <ToolbarButton icon={Underline} label="Underline" onClick={() => insertMarkdown('<u>', '</u>')} />
                  <ToolbarButton icon={Code} label="Code" onClick={() => insertMarkdown('`', '`')} />
                  <div className="w-px h-4 bg-border mx-1" />
                  <ToolbarButton icon={List} label="Bullet List" onClick={() => insertMarkdown('- ')} />
                  <ToolbarButton icon={ListOrdered} label="Numbered List" onClick={() => insertMarkdown('1. ')} />
                  <ToolbarButton icon={Quote} label="Quote" onClick={() => insertMarkdown('> ')} />
                  <ToolbarButton icon={Link} label="Link" onClick={() => insertMarkdown('[', '](url)')} />
                  <ToolbarButton icon={Minus} label="Horizontal Rule" onClick={() => insertMarkdown('\n---\n')} />
                </div>

                <textarea
                  ref={textareaRef}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Start writing in Markdown..."
                  className="w-full min-h-[calc(100vh-400px)] resize-none border-none focus:outline-none bg-transparent font-mono text-sm leading-relaxed"
                />
              </div>
            </div>
          )}

          {/* Preview */}
          {(viewMode === 'preview' || viewMode === 'split') && (
            <div className={cn(
              'overflow-auto',
              viewMode === 'split' ? 'w-1/2' : 'w-full'
            )}>
              <div className="p-4 max-w-none">
                <h1 className="text-2xl font-bold mb-4">{title || 'Untitled'}</h1>
                <div className="markdown-preview">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>
                    {content || '*Start writing to see a preview...*'}
                  </ReactMarkdown>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
