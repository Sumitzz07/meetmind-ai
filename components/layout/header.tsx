'use client';

import { useTheme } from '@/components/providers/theme-provider';
import { Moon, Sun, Bell, Search } from 'lucide-react';
import { useSession } from 'next-auth/react';
import { getInitials } from '@/lib/utils';

export function Header({ title }: { title?: string }) {
  const { theme, toggleTheme } = useTheme();
  const { data: session } = useSession();

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between px-6 py-4 bg-background/80 backdrop-blur-xl border-b border-border">
      <div className="flex items-center gap-4 pl-12 lg:pl-0">
        {title && <h2 className="text-xl font-semibold text-foreground">{title}</h2>}
      </div>

      <div className="flex items-center gap-2">
        {/* Search */}
        <div className="hidden md:flex items-center gap-2 px-3 py-2 rounded-lg bg-muted/50 border border-border/50 text-muted-foreground text-sm">
          <Search className="w-4 h-4" />
          <span>Search meetings...</span>
          <kbd className="ml-4 px-1.5 py-0.5 rounded bg-background border border-border text-[10px] font-mono">⌘K</kbd>
        </div>

        {/* Notifications */}
        <button className="relative p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors">
          <Bell className="w-[18px] h-[18px]" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-indigo-500" />
        </button>

        {/* Theme toggle */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
          title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
        >
          {theme === 'dark' ? <Sun className="w-[18px] h-[18px]" /> : <Moon className="w-[18px] h-[18px]" />}
        </button>

        {/* User avatar */}
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-xs font-bold ml-1">
          {getInitials(session?.user?.name || 'U')}
        </div>
      </div>
    </header>
  );
}
