import { Outlet } from 'react-router-dom';
import { Sidebar } from './sidebar';
import { Header } from './header';
import { MobileSidebar } from './mobile-sidebar';
import { CommandPalette } from '@/components/search/command-palette';
import { useApp } from '@/context/AppContext';
import { cn } from '@/lib/utils';

export function AppLayout() {
  const { state } = useApp();

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* Desktop Sidebar */}
      <Sidebar className="hidden md:flex w-60 shrink-0" />

      {/* Mobile Sidebar */}
      <MobileSidebar />

      <div className="flex flex-col flex-1 min-w-0">
        <Header />
        <main className="flex-1 overflow-auto">
          <Outlet />
        </main>
      </div>

      <CommandPalette />
    </div>
  );
}
