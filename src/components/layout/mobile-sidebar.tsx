import { useEffect } from 'react';
import { useApp } from '@/context/AppContext';
import { Sidebar } from './sidebar';
import { cn } from '@/lib/utils';

export function MobileSidebar() {
  const { state, dispatch } = useApp();

  useEffect(() => {
    if (state.sidebarOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [state.sidebarOpen]);

  return (
    <>
      {/* Overlay */}
      {state.sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-overlay md:hidden"
          onClick={() => dispatch({ type: 'SET_SIDEBAR_OPEN', open: false })}
        />
      )}

      {/* Sidebar */}
      <div
        className={cn(
          'fixed inset-y-0 left-0 z-50 w-64 transform transition-transform duration-200 ease-in-out md:hidden',
          state.sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <Sidebar className="w-full" />
      </div>
    </>
  );
}
