'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@nexus/ui';
import { useAuth } from '@/hooks/useAuth';
import { ThemeToggle } from './ThemeToggle';

export function Navbar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  if (pathname.startsWith('/auth')) {
    return null;
  }

  return (
    <nav className="border-b bg-background">
      <div className="container mx-auto px-4 py-3 flex items-center justify-between">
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
          {user && (
            <div className="text-sm">
              <span className="text-muted-foreground">Credits: </span>
              <span className="font-semibold">{user.credits || 0}</span>
            </div>
          )}
          <ThemeToggle />
          <Button variant="outline" size="sm" onClick={logout}>
            Logout
          </Button>
        </div>
      </div>
    </nav>
  );
}
