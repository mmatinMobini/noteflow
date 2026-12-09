# NoteFlow — Complete Project Guide

> A modern Notion-style productivity app built with React, TypeScript, and Tailwind CSS.

**Live demo:** [https://mmatinmobini.github.io/noteflow/](https://mmatinmobini.github.io/noteflow/)

This README is not just documentation — it is a **complete teacher** that walks you through every part of the project, explains **how** and **why** things work the way they do, and teaches you the concepts behind the code.

---

## Table of Contents

1. [What is NoteFlow?](#1-what-is-noteflow)
2. [Tech Stack — Why Each Tool?](#2-tech-stack--why-each-tool)
3. [Project Structure](#3-project-structure)
4. [The Design System](#4-the-design-system)
5. [State Management — useReducer + Context](#5-state-management--usereducer--context)
6. [Custom Hooks](#6-custom-hooks)
7. [The Storage Service Layer](#7-the-storage-service-layer)
8. [Routing](#8-routing)
9. [Layout System](#9-layout-system)
10. [UI Components — The Building Blocks](#10-ui-components--the-building-blocks)
11. [Notes System](#11-notes-system)
12. [Folders — Recursive Data Structure](#12-folders--recursive-data-structure)
13. [Tags](#13-tags)
14. [Favorites](#14-favorites)
15. [Search](#15-search)
16. [Command Palette](#16-command-palette)
17. [Markdown Editor](#17-markdown-editor)
18. [Autosave — How Debouncing Works](#18-autosave--how-debouncing-works)
19. [Drag and Drop](#19-drag-and-drop)
20. [Dark Mode](#20-dark-mode)
21. [Keyboard Shortcuts](#21-keyboard-shortcuts)
22. [Authentication with Supabase](#22-authentication-with-supabase)
23. [Cloud Database & Sync](#23-cloud-database--sync)
24. [Testing](#24-testing)
25. [How to Run](#25-how-to-run)
26. [Deployment (GitHub Pages)](#26-deployment-github-pages)
27. [Key Concepts to Remember](#27-key-concepts-to-remember)

---

## 1. What is NoteFlow?

NoteFlow is a personal knowledge management app. Think of it as a simplified Notion. You can:

- Write notes in Markdown
- Organize notes into folders (nested, like a file system)
- Tag notes with labels
- Favorite important notes
- Search across everything
- Use a command palette for quick actions
- Work offline (data saved in your browser)
- Optionally sync to the cloud with Supabase

The app works **completely offline** by default. Cloud features are optional.

---

## 2. Tech Stack — Why Each Tool?

### React + TypeScript

**React** is a JavaScript library for building user interfaces. Instead of manually updating the DOM (the HTML on screen), you describe what the UI should look like for each state, and React figures out the most efficient way to update the screen.

**TypeScript** adds types to JavaScript. Instead of writing:

```js
function add(a, b) { return a + b; }
```

You write:

```ts
function add(a: number, b: number): number { return a + b; }
```

This catches bugs at compile time. If you accidentally pass a string to `add`, TypeScript tells you immediately instead of waiting until runtime.

**Why these two together?** TypeScript catches mistakes early, and React's component model pairs well with TypeScript's type inference. You get autocomplete in your editor, safer code, and better documentation through types.

### Vite

Vite is a build tool and development server. Before Vite, tools like Webpack were standard. Vite is much faster because:

1. It uses native ES modules (your browser can load them directly during development)
2. It only transforms the code you're actually using (on-demand compilation)
3. It uses esbuild (written in Go) instead of Babel (written in JavaScript) for initial transforms

When you run `npm run dev`, Vite starts a development server. When you run `npm run build`, it creates optimized files for production.

### Tailwind CSS v4

Tailwind CSS is a "utility-first" CSS framework. Instead of writing custom CSS classes like `.card { padding: 16px; border-radius: 8px; }`, you apply utility classes directly in HTML:

```html
<div class="p-4 rounded-lg">...</div>
```

**Why utility-first?** You never have to name CSS classes. You never wonder "did I already write a `.card` class?" You just compose utilities. Tailwind also makes it easy to be consistent — your padding is always from the same scale (`p-1`, `p-2`, `p-3`, `p-4`...).

**Tailwind v4** uses CSS-native configuration with `@theme` blocks instead of a JavaScript config file. This is faster and simpler.

### Radix UI

Radix UI provides **unstyled** accessible UI primitives. When you click a dialog, it should:
- Trap focus inside it
- Close on Escape
- Close when clicking outside
- Be announced properly to screen readers

Radix handles all of this. We style it with Tailwind, but Radix does the hard accessibility work.

### React Router

React Router handles navigation. When the URL is `/notes/abc123`, React Router knows to render the Note page with the `abc123` ID. It provides:

- `useNavigate()` — programmatic navigation
- `useParams()` — read URL parameters
- `<Outlet />` — render child routes inside a layout
- `<Navigate />` — redirect to another route

### Lucide React

Lucide provides beautiful, consistent icons as React components. Instead of importing SVG files, you write:

```tsx
import { Star } from 'lucide-react';
<Star className="h-4 w-4" />
```

Each icon is a tiny component. Tree-shaking means you only bundle the icons you use.

### React Markdown

React Markdown renders Markdown text as React components. It's safer than `dangerouslySetInnerHTML` because it doesn't allow raw HTML injection by default. The `remark-gfm` plugin adds GitHub Flavored Markdown (tables, strikethrough, task lists).

### Supabase (Optional)

Supabase provides authentication and a PostgreSQL database through a simple JavaScript API. It's like having your own backend without writing server code. We use it for:

- User sign up / login
- Cloud storage of notes, folders, and tags
- Row Level Security (users can only see their own data)

---

## 3. Project Structure

```
src/
│
├── app/
│   ├── router/index.tsx        # Route definitions
│   └── providers/index.tsx     # Global providers (TooltipProvider)
│
├── components/
│   ├── ui/                     # Reusable primitives (Button, Input, Dialog...)
│   ├── layout/                 # App shell (Sidebar, Header, Layout)
│   ├── notes/                  # Note-specific components
│   ├── folders/                # Folder-specific components
│   ├── search/                 # Command palette
│   └── common/                 # EmptyState, LoadingState, ErrorState
│
├── pages/                      # Route pages (Dashboard, Note, Favorites...)
├── context/                    # React Context (AppContext, AuthContext)
├── hooks/                      # Custom hooks
├── services/                   # Storage layer, Supabase, Cloud sync
├── types/                      # TypeScript type definitions
├── utils/                      # Pure utility functions
└── lib/                        # Shared utilities (cn function)
```

**Why this structure?**

- **Separation of concerns**: Each directory has one job. `components/ui/` only has reusable primitives. `pages/` only has route-level components.
- **Scalability**: When you add a new feature, you know exactly where files go.
- **Discoverability**: New developers can understand the codebase by reading directory names.

---

## 4. The Design System

### CSS Custom Properties (Theme Tokens)

Open `src/index.css`. You'll see this at the top:

```css
@theme {
  --color-primary: #2563eb;
  --color-background: #ffffff;
  --color-foreground: #0a0a0b;
  --color-muted: #f5f5f5;
  --color-border: #e5e5e5;
  /* ... more tokens ... */
}
```

These are **design tokens** — named values that represent your design decisions. Instead of hardcoding `#2563eb` everywhere, you reference `--color-primary`. When you want to change the primary color, you change it in **one place**.

**How dark mode works**: The `.dark` class redefines these same tokens with different values:

```css
.dark {
  --color-background: #0a0a0b;
  --color-foreground: #fafafa;
  /* ... */
}
```

When the `<html>` element has class `dark`, all components automatically use the dark values because they reference `var(--color-background)`, `var(--color-foreground)`, etc.

### Tailwind Theme Integration

Tailwind v4 maps these CSS variables to utility classes. `bg-primary` becomes `background-color: var(--color-primary)`. `text-foreground` becomes `color: var(--color-foreground)`. This is why you can write `bg-primary` in any component and it works in both light and dark mode.

### The `cn()` Function

Every component uses this utility:

```ts
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
```

**What it does**:
1. `clsx` merges class names: `clsx('foo', condition && 'bar')` → `'foo bar'` (if condition is true)
2. `twMerge` resolves Tailwind conflicts: `twMerge('p-4 p-2')` → `'p-2'` (last one wins)

Without `twMerge`, you'd have conflicting styles. With it, you can safely override classes.

### Button Component (CVA Pattern)

Look at `src/components/ui/button.tsx`:

```ts
const buttonVariants = cva('inline-flex items-center...', {
  variants: {
    variant: {
      default: 'bg-primary text-primary-foreground',
      destructive: 'bg-destructive text-destructive-foreground',
      outline: 'border border-border bg-transparent',
      ghost: 'hover:bg-muted',
    },
    size: {
      default: 'h-9 px-4 py-2',
      sm: 'h-8 rounded-md px-3 text-xs',
      icon: 'h-9 w-9',
    },
  },
});
```

**CVA** (Class Variance Authority) lets you define a component with multiple **variants** (like `variant="destructive"`) and compose them. You get type-safe prop completion in your editor:

```tsx
<Button variant="destructive" size="sm">Delete</Button>
```

If you write `variant="something"`, TypeScript shows an error. This pattern is used by shadcn/ui and is one of the most popular approaches for component variants in React.

### ForwardRef Pattern

```tsx
const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, ...props }, ref) => {
    return <button ref={ref} className={cn(buttonVariants({ variant, size }), className)} {...props} />;
  }
);
```

**Why `forwardRef`?** When a parent needs to access the underlying DOM element (for focus, measurement, etc.), it passes a `ref`. `forwardRef` lets your component forward that ref to the actual HTML element inside.

---

## 5. State Management — useReducer + Context

This is the **most important part** of the architecture. Let me explain it layer by layer.

### The Problem

React components each have their own local state with `useState`. But many components need to share the same data. The notes list, the sidebar, the editor, the search — they all need access to the list of notes.

You could pass props down through multiple levels, but this becomes messy ("prop drilling"). React provides the **Context API** to solve this.

### Context API

Think of Context as a **broadcast system**. A provider at the top wraps the entire app, and any component inside can "tune in" without prop drilling.

```tsx
// 1. Create a context
const AppContext = createContext<AppContextValue | null>(null);

// 2. Provider wraps children
function AppProvider({ children }) {
  return (
    <AppContext.Provider value={someValue}>
      {children}
    </AppContext.Provider>
  );
}

// 3. Any child component can use it
function AnyComponent() {
  const { state, dispatch } = useApp();
  // No prop drilling needed!
}
```

### useReducer — The State Machine

For complex state, `useState` gets messy. Imagine managing notes, folders, tags, selections, and UI state all with separate `useState` calls. You'd have 10+ setters to manage.

`useReducer` is like a **state machine**. You have:

1. **State** — the current data shape
2. **Actions** — descriptions of what happened
3. **Reducer** — a function that decides how state changes in response to each action

```ts
// State shape
interface AppState {
  notes: Note[];
  folders: Folder[];
  tags: Tag[];
  preferences: UserPreferences;
  searchQuery: string;
  selectedNoteId: string | null;
  // ...
}

// Actions (what can happen)
type AppAction =
  | { type: 'ADD_NOTE'; note: Note }
  | { type: 'DELETE_NOTE'; id: string }
  | { type: 'TOGGLE_FAVORITE'; id: string }
  | { type: 'SET_SEARCH_QUERY'; query: string }
  // ...

// Reducer (how state changes)
function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'ADD_NOTE':
      return { ...state, notes: [...state.notes, action.note] };
    case 'DELETE_NOTE':
      return { ...state, notes: state.notes.filter(n => n.id !== action.id) };
    case 'TOGGLE_FAVORITE':
      return {
        ...state,
        notes: state.notes.map(n =>
          n.id === action.id ? { ...n, isFavorite: !n.isFavorite } : n
        ),
      };
    default:
      return state;
  }
}
```

**Why is this better than useState?**

1. **Single source of truth**: All app state lives in one object. You always know where state is.
2. **Predictable updates**: The reducer is a pure function. Given the same state and action, it always returns the same result.
3. **Easy debugging**: You can log every action to see exactly what happened.
4. **No stale closures**: With `useState`, callbacks can capture old state values. With `reducer`, you always get the latest state.
5. **Complex updates are simple**: "Delete a folder and move its notes to root" is one action, not scattered `useState` calls.

### How They Work Together in AppContext

```tsx
function AppProvider({ children }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  // Load data from localStorage on mount
  useEffect(() => {
    const notes = storage.loadNotes();
    dispatch({ type: 'INIT_DATA', notes, ... });
  }, []);

  // Save data whenever it changes
  useEffect(() => {
    storage.saveNotes(state.notes);
  }, [state.notes]);

  // Actions (convenience functions)
  const createNote = useCallback((folderId) => {
    const note = { id: generateId(), title: 'Untitled', ... };
    dispatch({ type: 'ADD_NOTE', note });
    return note;
  }, []);

  const value = { state, dispatch, createNote, ... };
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
```

The flow is:
1. On mount, load saved data from localStorage
2. When user does something (create note, delete folder...), dispatch an action
3. The reducer produces new state
4. React re-renders components that use the new state
5. A `useEffect` saves the new state to localStorage

### The `useCallback` Pattern

You'll see many functions wrapped in `useCallback`:

```ts
const createNote = useCallback((folderId) => {
  // ...
}, [state.selectedFolderId]);
```

**What it does**: `useCallback` memoizes the function — it only creates a new function when its dependencies change. Without it, every render creates a new `createNote` function, which causes all components that receive it to re-render unnecessarily.

---

## 6. Custom Hooks

### `useDebounce`

```ts
function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => clearTimeout(handler);
  }, [value, delay]);

  return debouncedValue;
}
```

**What it does**: When `value` changes rapidly (like typing), this hook waits `delay` milliseconds after the last change before updating. This prevents expensive operations (like searching or saving) from running on every keystroke.

**How it works**:
1. User types → `value` changes
2. `useEffect` sets a timer
3. If user types again before timer finishes, the old timer is cleared
4. Only after the user stops typing for `delay` ms does `debouncedValue` update

### `useTheme`

```ts
function useTheme() {
  const { value: theme, setValue: setTheme } = useLocalStorage('noteflow-theme', 'system');

  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove('light', 'dark');
    if (theme === 'system') {
      const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches
        ? 'dark' : 'light';
      root.classList.add(systemTheme);
    } else {
      root.classList.add(theme);
    }
  }, [theme]);

  return { theme, setTheme };
}
```

This hook:
1. Reads the saved theme preference from localStorage
2. Adds the `light` or `dark` class to `<html>`
3. Returns the current theme and a setter

When the theme changes, the CSS custom properties automatically switch because `.dark { --color-background: #0a0a0b; }` overrides the defaults.

### `useKeyboardShortcuts`

```ts
function useKeyboardShortcuts(handlers: Record<string, () => void>) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const key = [];
      if (event.ctrlKey || event.metaKey) key.push('ctrl');
      if (event.shiftKey) key.push('shift');
      key.push(event.key.toLowerCase());
      const shortcut = key.join('+');

      if (handlers[shortcut]) {
        event.preventDefault();
        handlers[shortcut]();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handlers]);
}
```

This builds a shortcut string like `"ctrl+k"` from the pressed keys, then looks it up in the handlers map. If found, it calls the handler and prevents the browser's default behavior.

---

## 7. The Storage Service Layer

### Why a Service Layer?

You **could** call `localStorage.setItem()` directly in components. But that would:
- Scatter storage logic everywhere
- Make it hard to change the storage mechanism (e.g., switch to IndexedDB)
- Duplicate `JSON.stringify` / `JSON.parse` logic
- Mix concerns (components should handle UI, not persistence)

Instead, we create a clean service layer:

```ts
// services/storage.ts
export function saveNotes(notes: Note[]): void {
  setItem(STORAGE_KEYS.NOTES, notes);
}

export function loadNotes(): Note[] {
  return getItem<Note[]>(STORAGE_KEYS.NOTES, []);
}
```

The generic `getItem` and `setItem` functions handle all the JSON serialization and error recovery:

```ts
function getItem<T>(key: string, fallback: T): T {
  try {
    const item = localStorage.getItem(key);
    if (item === null) return fallback;
    return JSON.parse(item) as T;
  } catch {
    console.error(`Failed to parse ${key} from localStorage`);
    return fallback;
  }
}
```

**Key safety feature**: If localStorage contains corrupted data (e.g., `"not valid json"`), `JSON.parse` throws an error. The `try/catch` catches it and returns the fallback value (empty array). The app never crashes.

### The Data Flow

```
User creates note
     ↓
dispatch({ type: 'ADD_NOTE', note })
     ↓
reducer adds note to state
     ↓
React re-renders components
     ↓
useEffect detects state.notes changed
     ↓
storage.saveNotes(state.notes)
     ↓
localStorage.setItem('noteflow-notes', JSON.stringify(notes))
```

When the app loads:
```
App mounts
     ↓
useEffect runs
     ↓
storage.loadNotes()
     ↓
localStorage.getItem('noteflow-notes')
     ↓
JSON.parse(item)
     ↓
dispatch({ type: 'INIT_DATA', notes })
     ↓
Components render with loaded data
```

---

## 8. Routing

### Route Configuration

```tsx
// app/router/index.tsx
const router = createBrowserRouter([
  {
    path: '/',
    element: <AppLayout />,        // Layout wraps all child routes
    children: [
      { index: true, element: <DashboardPage /> },
      { path: 'notes/:id', element: <NotePage /> },
      { path: 'favorites', element: <FavoritesPage /> },
      { path: 'search', element: <SearchPage /> },
      { path: 'settings', element: <SettingsPage /> },
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
]);
```

### How Layout Routing Works

The `<AppLayout>` component wraps all pages and includes the sidebar, header, and command palette:

```tsx
function AppLayout() {
  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="flex-1">
        <Header />
        <main>
          <Outlet />    {/* <-- Child route renders here */}
        </main>
      </div>
    </div>
  );
}
```

When you visit `/notes/abc123`:
1. React Router matches the `/` route → renders `<AppLayout>`
2. Inside the layout, it matches `/notes/:id` → renders `<NotePage>` inside `<Outlet />`
3. `NotePage` uses `useParams()` to get `id = "abc123"`

### Dynamic Routes with `useParams`

```tsx
function NotePage() {
  const { id } = useParams<{ id: string }>();
  const { getNoteById } = useApp();
  const note = getNoteById(id);

  if (!note) return <EmptyState title="Note not found" />;

  return <NoteEditor noteId={id} />;
}
```

The `:id` in the route is a **URL parameter**. `useParams()` extracts it. This is how we display different notes at different URLs.

---

## 9. Layout System

### Desktop Layout

```
┌─────────────────────────────────────────────────┐
│ Header (search bar, new note button)            │
├──────────┬──────────────────────────────────────┤
│ Sidebar  │ Main Content                         │
│ (60px)   │ (flex-1, takes remaining space)      │
│          │                                      │
│ Nav      │ <Outlet /> renders here              │
│ Folders  │                                      │
│ Tags     │                                      │
└──────────┴──────────────────────────────────────┘
```

The key CSS is:

```tsx
<div className="flex h-screen overflow-hidden">
  <Sidebar className="w-60 shrink-0" />    {/* Fixed width, won't shrink */}
  <div className="flex flex-col flex-1">    {/* Takes remaining space */}
    <Header />
    <main className="flex-1 overflow-auto"> {/* Scrollable content */}
      <Outlet />
    </main>
  </div>
</div>
```

**Why `h-screen overflow-hidden`?** The outer container fills the viewport and prevents body scrolling. Each section (sidebar, main content) scrolls independently. This is the standard pattern for productivity apps — the sidebar stays fixed while you scroll through notes.

### Mobile Layout

On mobile (`md:hidden`), the sidebar becomes a drawer:

```tsx
// MobileSidebar.tsx
<div className={cn(
  'fixed inset-y-0 left-0 z-50 w-64 transform transition-transform',
  state.sidebarOpen ? 'translate-x-0' : '-translate-x-full'
)}>
  <Sidebar />
</div>
```

When `sidebarOpen` is false, the sidebar slides off-screen to the left. When the hamburger menu is clicked, it slides in. The overlay behind it closes the sidebar when tapped.

This is a **responsive** approach — not just shrinking the desktop layout, but using a completely different interaction pattern for mobile.

---

## 10. UI Components — The Building Blocks

### Radix UI + Tailwind Pattern

Our UI components follow the shadcn/ui pattern:

1. Radix provides the **behavior** (accessibility, state management, keyboard handling)
2. Tailwind provides the **styling**
3. We compose them together

Example — Dialog:

```tsx
<Dialog open={isOpen} onOpenChange={setIsOpen}>
  <DialogContent className="max-w-lg">
    <DialogHeader>
      <DialogTitle>Delete Note</DialogTitle>
    </DialogHeader>
    <p>Are you sure?</p>
    <DialogFooter>
      <Button onClick={() => setIsOpen(false)}>Cancel</Button>
      <Button variant="destructive" onClick={onDelete}>Delete</Button>
    </DialogFooter>
  </DialogContent>
</Dialog>
```

Radix handles:
- Focus trapping (Tab cycles inside the dialog)
- Escape to close
- Click outside to close
- Screen reader announcement
- Scroll lock on body

We handle: styling with Tailwind classes.

### Component Composition

Components are designed to be **composable** — you build complex UIs by combining simple pieces:

```tsx
<DropdownMenu>
  <DropdownMenuTrigger asChild>
    <Button variant="ghost" size="icon">
      <MoreHorizontal className="h-4 w-4" />
    </Button>
  </DropdownMenuTrigger>
  <DropdownMenuContent>
    <DropdownMenuItem onClick={onRename}>Rename</DropdownMenuItem>
    <DropdownMenuSeparator />
    <DropdownMenuItem onClick={onDelete}>Delete</DropdownMenuItem>
  </DropdownMenuContent>
</DropdownMenu>
```

Each piece has one job. `<DropdownMenu>` manages open/close. `<DropdownMenuTrigger>` is the button. `<DropdownMenuContent>` is the popup. `<DropdownMenuItem>` is an option.

### asChild Pattern

```tsx
<DropdownMenuTrigger asChild>
  <Button>Click me</Button>
</DropdownMenuTrigger>
```

The `asChild` prop means "don't render your own element, instead merge your behavior into my child." The `<Button>` gets Radix's click/focus behavior, but renders as a button. This avoids unnecessary wrapper elements.

---

## 11. Notes System

### Data Model

```ts
interface Note {
  id: string;            // Unique identifier (UUID)
  title: string;         // Display title
  content: string;       // Markdown content
  folderId: string | null;  // Which folder contains this note (null = root)
  tags: string[];        // Array of tag names
  isFavorite: boolean;   // Starred status
  createdAt: string;     // ISO timestamp
  updatedAt: string;     // ISO timestamp
}
```

### Note Creation Flow

1. User clicks "New Note" button
2. `createNote()` is called, which generates an ID, creates a note object, and dispatches `ADD_NOTE`
3. The reducer adds the note to `state.notes`
4. The user is navigated to `/notes/:id`
5. The `NotePage` component finds the note by ID and renders the editor
6. The editor's `useEffect` autosaves changes after 500ms

### NoteCard Component

Each note in the grid is a `<NoteCard>`. It shows:
- Title (truncated)
- Content preview (markdown stripped, truncated to 120 chars)
- Updated timestamp ("2h ago")
- Tag count
- Favorite indicator
- Delete button (on hover)

The card is **draggable** — you can drag it into a folder in the sidebar.

### NoteEditor Component

The editor has three modes:
- **Edit**: Only the textarea with formatting toolbar
- **Preview**: Only the rendered Markdown
- **Split**: Both side by side

The formatting toolbar inserts Markdown syntax around the selected text:

```ts
const insertMarkdown = (before: string, after: string) => {
  const start = textarea.selectionStart;
  const end = textarea.selectionEnd;
  const selectedText = content.substring(start, end);
  const newText = content.substring(0, start) + before + selectedText + after + content.substring(end);
  setContent(newText);
};
```

For example, clicking "Bold" inserts `**` before and `**` after the cursor position.

---

## 12. Folders — Recursive Data Structure

### The Folder Model

```ts
interface Folder {
  id: string;
  name: string;
  parentId: string | null;  // null = root folder
  createdAt: string;
  updatedAt: string;
}
```

The `parentId` field creates a **tree structure**:
```
Root (parentId: null)
├── Development (parentId: root-id)
│   ├── React (parentId: dev-id)
│   └── TypeScript (parentId: dev-id)
└── Personal (parentId: root-id)
```

### Rendering a Recursive Tree

The `renderFolder` function in the sidebar calls itself for child folders:

```tsx
const renderFolder = (folder, depth = 0) => {
  const children = getChildFolders(folder.id);

  return (
    <div key={folder.id}>
      <div style={{ paddingLeft: `${depth * 16 + 8}px` }}>
        {/* Folder name, expand/collapse, etc. */}
      </div>

      {/* Render children recursively */}
      {isExpanded && children.map(child => renderFolder(child, depth + 1))}
    </div>
  );
};
```

Each level of nesting adds 16px of left padding (`depth * 16`). This creates the visual tree structure.

### Preventing Circular Relationships

When you delete a folder, all its descendants must also be handled. The code finds all descendant folder IDs recursively:

```ts
const getAllDescendantFolderIds = (parentId) => {
  const children = state.folders.filter(f => f.parentId === parentId);
  return [parentId, ...children.flatMap(c => getAllDescendantFolderIds(c.id))];
};
```

Then it deletes all those folders and moves their notes to the root level.

---

## 13. Tags

### How Tags Work

Tags are stored as **strings** on each note:

```ts
// Note
{
  id: '1',
  title: 'My React Notes',
  tags: ['react', 'hooks', 'frontend'],
}
```

Tags also exist as separate objects for the sidebar display:

```ts
interface Tag { id: string; name: string; }
```

When you add a tag to a note, the system:
1. Checks if the tag already exists in `state.tags`
2. If not, creates a new tag
3. Adds the tag name to the note's `tags` array

### Tag Filtering

When you click a tag in the sidebar, it sets `selectedTagId`. The Dashboard page filters notes:

```ts
const notes = state.selectedTagId
  ? state.notes.filter(n => {
      const tag = state.tags.find(t => t.id === state.selectedTagId);
      return tag ? n.tags.includes(tag.name) : false;
    })
  : state.notes;
```

This is **derived state** — the filtered list is computed from existing state, not stored separately. This avoids data synchronization issues.

---

## 14. Favorites

Favorites are simple — each note has an `isFavorite: boolean` field.

```ts
case 'TOGGLE_FAVORITE':
  return {
    ...state,
    notes: state.notes.map(n =>
      n.id === action.id ? { ...n, isFavorite: !n.isFavorite } : n
    ),
  };
```

The Favorites page filters:

```ts
const getFavoriteNotes = useCallback(
  () => state.notes.filter(n => n.isFavorite),
  [state.notes]
);
```

**Why not store favorites separately?** Because favorites are a property of notes, not a separate entity. Storing them on the note object keeps the data model simple and avoids relationship management.

---

## 15. Search

### How Search Works

```ts
const searchNotes = useCallback(
  (query: string) => {
    if (!query.trim()) return [];
    const lowerQuery = query.toLowerCase();
    return state.notes.filter(
      n =>
        n.title.toLowerCase().includes(lowerQuery) ||
        n.content.toLowerCase().includes(lowerQuery) ||
        n.tags.some(t => t.toLowerCase().includes(lowerQuery))
    );
  },
  [state.notes]
);
```

This is a **client-side search** — it filters the in-memory array of notes. For each note, it checks if the query appears in:
1. The title
2. The content
3. Any of the tags

Everything is lowercased for case-insensitive matching.

### Why Debouncing?

When you type in the search box, `useDebounce` delays the search by 300ms. Without debouncing, the search would run on every keystroke (typing "react" triggers 5 searches: "r", "re", "rea", "reac", "react"). With debouncing, it only runs once after you stop typing.

---

## 16. Command Palette

The command palette is triggered by `Ctrl+K`. It's a dialog that shows a search input and a list of commands.

### How It Works

1. Global keyboard listener detects `Ctrl+K`
2. `dispatch({ type: 'TOGGLE_COMMAND_PALETTE' })` opens it
3. The `<CommandPalette>` component renders a `<Dialog>` with an input
4. As you type, it filters commands and note search results
5. Arrow keys navigate, Enter executes, Escape closes

### Keyboard Navigation

```ts
const handleKeyDown = (e) => {
  if (e.key === 'ArrowDown') {
    setSelectedIndex(prev => (prev + 1) % allItems.length);
  } else if (e.key === 'ArrowUp') {
    setSelectedIndex(prev => (prev - 1 + allItems.length) % allItems.length);
  } else if (e.key === 'Enter' && allItems[selectedIndex]) {
    allItems[selectedIndex].action();
  }
};
```

The modulo operator (`%`) wraps around — pressing Down at the last item goes to the first.

---

## 17. Markdown Editor

### Split View

```
┌──────────────────────┬──────────────────────┐
│ Editor (textarea)    │ Preview (rendered)   │
│                      │                      │
│ # Hello              │ Hello                │
│                      │                      │
│ **world**            │ world                │
│                      │                      │
│ - item               │ • item               │
└──────────────────────┴──────────────────────┘
```

The editor uses a plain `<textarea>` for input and `<ReactMarkdown>` for rendering.

### Safe Rendering

React Markdown doesn't use `dangerouslySetInnerHTML`. It parses Markdown into an AST (Abstract Syntax Tree) and renders each node as a React component. This means:
- No XSS attacks through `<script>` tags in Markdown
- Custom renderers can style each element
- The output is React components, not raw HTML

### GFM Support

The `remark-gfm` plugin adds GitHub Flavored Markdown:
- Tables
- Strikethrough (`~~text~~`)
- Task lists (`- [x] Done`)
- Autolinks

---

## 18. Autosave — How Debouncing Works

### The Autosave Flow

```
User types in textarea
     ↓
React state updates (content)
     ↓
useEffect sees content changed
     ↓
Mark status as "unsaved"
     ↓
useDebounce starts a 500ms timer
     ↓
User keeps typing → timer resets
     ↓
User stops typing for 500ms
     ↓
debouncedContent updates
     ↓
useEffect sees debouncedContent changed
     ↓
updateNote(id, { content: debouncedContent })
     ↓
Status shows "Saving..." then "Saved ✓"
```

### Why 500ms?

- **Too fast (100ms)**: Still writes too frequently during fast typing
- **Too slow (2000ms)**: User might switch tabs and lose unsaved work
- **500ms**: Good balance — fast enough to feel instant, slow enough to batch keystrokes

### The Status Indicator

```tsx
<div className={cn(
  saveStatus === 'saved' && 'text-success bg-success/10',
  saveStatus === 'saving' && 'text-warning bg-warning/10',
  saveStatus === 'unsaved' && 'text-muted-foreground bg-muted',
)}>
  {saveStatus === 'saved' ? 'Saved ✓' :
   saveStatus === 'saving' ? 'Saving...' : 'Unsaved'}
</div>
```

This gives the user confidence that their work is being saved.

---

## 19. Drag and Drop

### HTML5 Drag and Drop API

We use the browser's built-in drag and drop API instead of a library:

**Drag source** (NoteCard):
```tsx
const handleDragStart = (e) => {
  e.dataTransfer.setData('text/plain', JSON.stringify({ type: 'note', id: note.id }));
  e.dataTransfer.effectAllowed = 'move';
};
```

**Drop target** (Sidebar folder):
```tsx
<div
  onDragOver={(e) => {
    e.preventDefault();           // Required to allow dropping
    e.dataTransfer.dropEffect = 'move';
    setDragOverFolderId(folder.id);  // Visual feedback
  }}
  onDragLeave={() => setDragOverFolderId(null)}
  onDrop={(e) => {
    e.preventDefault();
    const data = JSON.parse(e.dataTransfer.getData('text/plain'));
    if (data.type === 'note') {
      dispatch({ type: 'MOVE_NOTE', noteId: data.id, folderId: folder.id });
    }
  }}
/>
```

The data transfer carries a JSON payload with the type and ID. The drop target reads it and dispatches the appropriate action.

---

## 20. Dark Mode

### How CSS Variables Enable Dark Mode

```css
/* Light theme (default) */
:root {
  --color-background: #ffffff;
  --color-foreground: #0a0a0b;
}

/* Dark theme (when .dark class is present) */
.dark {
  --color-background: #0a0a0b;
  --color-foreground: #fafafa;
}
```

Every component uses `var(--color-background)` instead of hardcoded colors. When the `.dark` class is added to `<html>`, all variables update instantly.

### The useTheme Hook

```tsx
function useTheme() {
  const { value: theme, setValue: setTheme } = useLocalStorage('noteflow-theme', 'system');

  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove('light', 'dark');

    if (theme === 'system') {
      const isDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      root.classList.add(isDark ? 'dark' : 'light');
    } else {
      root.classList.add(theme);
    }
  }, [theme]);

  return { theme, setTheme };
}
```

Three modes:
- **Light**: Forces `light` class
- **Dark**: Forces `dark` class
- **System**: Follows OS preference using `matchMedia`

---

## 21. Keyboard Shortcuts

### Global Shortcuts in App.tsx

```tsx
useEffect(() => {
  const handleKeyDown = (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
      e.preventDefault();
      document.dispatchEvent(new CustomEvent('toggle-command-palette'));
    }
    if ((e.ctrlKey || e.metaKey) && e.key === 'n') {
      e.preventDefault();
      document.dispatchEvent(new CustomEvent('create-new-note'));
    }
  };
  window.addEventListener('keydown', handleKeyDown);
  return () => window.removeEventListener('keydown', handleKeyDown);
}, []);
```

`e.preventDefault()` stops the browser's default behavior (e.g., `Ctrl+N` normally opens a new browser window).

### Custom Events

We dispatch `CustomEvent` because the keyboard handler is in `App.tsx` but the listeners for those events are in other components. Custom events let components communicate without prop drilling or context.

---

## 22. Authentication with Supabase

### How Auth Works

```tsx
function AppContent() {
  const { user, loading, isConfigured } = useAuth();

  if (loading) return <LoadingState />;
  if (isConfigured && !user) return <AuthPage />;

  return <RouterProvider router={router} />;
}
```

**Three states**:
1. **Loading**: Checking for existing session
2. **Not authenticated**: Shows login/signup page
3. **Authenticated**: Shows the app

### Supabase Configuration Check

```ts
export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);
```

If no environment variables are set, the app works in **local-only mode** — no auth, no cloud sync. This is the default experience.

### Session Persistence

Supabase stores the session in localStorage automatically. On page reload:
1. `supabase.auth.getSession()` checks for a stored session
2. If valid, `user` is set and the app renders
3. If expired or missing, `user` is null and the auth page shows

### Row Level Security (RLS)

The SQL schema includes:

```sql
CREATE POLICY "Users can manage their own notes" ON notes
  FOR ALL USING (auth.uid() = user_id);
```

This means even if someone makes a direct API call to Supabase, they can only access rows where `user_id` matches their auth ID. Security is enforced at the database level, not just in the frontend.

---

## 23. Cloud Database & Sync

### Database Schema

```sql
notes (id, user_id, title, content, folder_id, is_favorite, created_at, updated_at)
folders (id, user_id, name, parent_id, created_at, updated_at)
tags (id, user_id, name)
note_tags (note_id, tag_id)  -- Junction table for many-to-many
```

### Sync Strategy

The sync is a simple "local-first, merge on load" approach:

1. On login, fetch all data from Supabase
2. Merge with local data (remote wins for conflicts, local-only items get uploaded)
3. Save merged result to localStorage and display

This is not real-time sync (that would require Supabase Realtime), but it's simple and reliable for most use cases.

---

## 24. Testing

### Test Categories

1. **Unit tests** (`utils.test.ts`): Test pure functions in isolation
2. **Integration tests** (`storage.test.ts`): Test localStorage interactions
3. **Logic tests** (`reducer.test.ts`): Test state transitions

### Why These Tests?

- `generateId()` must produce unique IDs → critical for data integrity
- `localStorage` must handle corrupted data → prevents crashes
- The reducer must correctly add, update, and delete → core app logic

### Running Tests

```bash
npm run test         # Run once
npm run test:watch   # Run in watch mode (re-runs on file changes)
```

---

## 25. How to Run

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Open in browser
# http://localhost:5173

# Build for production
npm run build

# Preview production build
npm run preview

# Run tests
npm run test
```

### Optional: Enable Cloud Features

Create a `.env` file:

```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

Get these from [app.supabase.com](https://app.supabase.com) → Project Settings → API.

---

## 26. Deployment (GitHub Pages)

NoteFlow is hosted as a static site on GitHub Pages:

**Live URL:** [https://mmatinmobini.github.io/noteflow/](https://mmatinmobini.github.io/noteflow/)

Every push to `master` triggers `.github/workflows/deploy.yml`, which:

1. Installs dependencies with `npm ci`.
2. Builds the app with `VITE_BASE_PATH=/noteflow/` so assets resolve under the project subpath.
3. Copies `dist/index.html` to `dist/404.html` so client-side routes work when visited directly.
4. Uploads `dist/` as a Pages artifact and deploys it.

The router reads `import.meta.env.BASE_URL` and uses it as its `basename`, so navigation stays inside `/noteflow/`.

### Manual deployment

Open **Actions -> Deploy to GitHub Pages -> Run workflow** in the repository, or run:

```bash
gh workflow run deploy.yml
```

### Enable cloud features on the deployed site

The workflow reads `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` from repository secrets. If those secrets are not set, the deployed app runs in local-only mode. To enable auth and cloud sync:

1. Add both values under **Settings -> Secrets and variables -> Actions**.
2. Re-run the deploy workflow.
3. Add `https://mmatinmobini.github.io/noteflow/` to the allowed redirect URLs in your Supabase project.

---

## 27. Key Concepts to Remember

Here are the most important concepts from this project:

### 1. Component Composition
Build complex UIs by combining small, focused components. Each component does one thing well.

### 2. State Management with useReducer
For complex state, `useReducer` + Context is more predictable and debuggable than multiple `useState` calls.

### 3. Derived State
Compute filtered/searched/sorted data from source state, don't store it separately. This avoids data duplication and sync bugs.

### 4. Service Layer Pattern
Keep business logic (storage, API calls) separate from UI components. Components handle rendering; services handle data.

### 5. Debouncing
Delay expensive operations (search, save) until the user stops interacting. This prevents unnecessary work.

### 6. CSS Custom Properties for Theming
Use CSS variables for all colors. Dark mode becomes a class toggle, not a complete style rewrite.

### 7. Progressive Enhancement
The app works without Supabase (local-only). Authentication and cloud sync are optional add-ons, not requirements.

### 8. Error Boundaries
Every data load has a fallback. localStorage can be corrupted, network can fail, notes can be deleted. The app never crashes.

### 9. Type Safety
TypeScript types serve as documentation and catch bugs at compile time. The `AppAction` union type ensures every action has the correct shape.

### 10. Accessibility First
Radix UI handles focus trapping, keyboard navigation, and screen reader announcements. We don't have to implement this from scratch.

---

This project demonstrates how modern React applications are built in production: with strong types, clean architecture, accessible components, and thoughtful state management.
