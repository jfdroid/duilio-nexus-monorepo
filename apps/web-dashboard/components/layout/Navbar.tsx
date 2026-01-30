'use client';

import { useState, useRef, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@nexus/ui';
import { useAuth } from '@/hooks/useAuth';
import { ThemeToggle } from './ThemeToggle';

export function Navbar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setShowUserMenu(false);
      }
    };

    if (showUserMenu) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
    return undefined;
  }, [showUserMenu]);

  if (pathname.startsWith('/auth')) {
    return null;
  }

  const userInitials = user?.name 
    ? user.name.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2)
    : user?.email 
    ? user.email[0].toUpperCase()
    : 'U';

  return (
    <nav className="fixed top-0 left-0 right-0 z-[100] border-b bg-background shadow-sm h-[57px]" style={{ overflow: 'visible' }}>
      <div className="container mx-auto px-4 h-full flex items-center justify-between" style={{ overflow: 'visible' }}>
        <div className="flex items-center gap-6">
          <Link href="/workflows" className="text-xl font-bold">
            🤖 DuilioBot
          </Link>
          <div className="flex gap-4">
            <Link
              href="/workflows"
              className={`text-sm ${pathname.startsWith('/workflows') ? 'font-semibold' : 'text-muted-foreground'}`}
            >
              Workflows
            </Link>
            <Link
              href="/executions"
              className={`text-sm ${pathname.startsWith('/executions') && !pathname.includes('/dashboard') ? 'font-semibold' : 'text-muted-foreground'}`}
            >
              Execuções
            </Link>
            <Link
              href="/executions/dashboard"
              className={`text-sm ${pathname.includes('/executions/dashboard') ? 'font-semibold' : 'text-muted-foreground'}`}
            >
              📊 Dashboard
            </Link>
            <Link
              href="/models"
              className={`text-sm ${pathname.startsWith('/models') ? 'font-semibold' : 'text-muted-foreground'}`}
            >
              🤖 Modelos
            </Link>
            <Link
              href="/approvals"
              className={`text-sm relative ${pathname.startsWith('/approvals') ? 'font-semibold' : 'text-muted-foreground'}`}
            >
              ⏸️ Aprovações
            </Link>
            <Link
              href="/workflows/templates"
              className={`text-sm ${pathname.startsWith('/workflows/templates') ? 'font-semibold' : 'text-muted-foreground'}`}
            >
              📋 Templates
            </Link>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <ThemeToggle />
          {user && (
            <div className="relative" ref={menuRef}>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowUserMenu(!showUserMenu)}
                className="flex items-center gap-2"
              >
                <div className="w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-xs font-semibold">
                  {userInitials}
                </div>
                <span className="hidden sm:inline">{user.name || user.email?.split('@')[0] || 'Usuário'}</span>
                <span className="text-muted-foreground">▼</span>
              </Button>
              {showUserMenu && (
                <div 
                  className="absolute right-0 top-full mt-2 w-56 bg-background border rounded-md shadow-lg z-[110]"
                >
                  <div className="p-3 border-b">
                    <div className="font-semibold text-sm">{user.name || 'Usuário'}</div>
                    <div className="text-xs text-muted-foreground">{user.email}</div>
                  </div>
                  <div className="p-1">
                    <button
                      onClick={() => {
                        setShowUserMenu(false);
                        logout();
                      }}
                      className="w-full text-left px-3 py-2 text-sm hover:bg-muted rounded-md flex items-center gap-2"
                    >
                      🚪 Sair
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
