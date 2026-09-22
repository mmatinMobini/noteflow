import { RouterProvider } from 'react-router-dom';
import { router } from '@/app/router';
import { AppProviders } from '@/app/providers';
import { AppProvider } from '@/context/AppContext';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import { useTheme } from '@/hooks';
import { useEffect } from 'react';
import { AuthPage } from '@/pages/Auth';
import { LoadingState } from '@/components/common/loading-state';

function AppContent() {
  useTheme();
  const { user, loading, isConfigured } = useAuth();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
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

  if (loading) {
    return <LoadingState text="Loading NoteFlow..." className="h-screen" />;
  }

  // If Supabase is not configured, skip auth (local-only mode)
  if (isConfigured && !user) {
    return <AuthPage />;
  }

  return <RouterProvider router={router} />;
}

export default function App() {
  return (
    <AuthProvider>
      <AppProvider>
        <AppProviders>
          <AppContent />
        </AppProviders>
      </AppProvider>
    </AuthProvider>
  );
}
