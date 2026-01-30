'use client';

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@nexus/ui';
import { useAuth } from '@/hooks/useAuth';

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
          <Link href="/" className="text-xl font-bold">
            🔧 Nexus Admin
          </Link>
          <div className="flex gap-4">
            <Link
              href="/"
              className={`text-sm ${pathname === '/' ? 'font-semibold' : 'text-muted-foreground'}`}
            >
              Dashboard
            </Link>
            <Link
              href="/users"
              className={`text-sm ${pathname.startsWith('/users') ? 'font-semibold' : 'text-muted-foreground'}`}
            >
              Usuários
            </Link>
            <Link
              href="/credits"
              className={`text-sm ${pathname.startsWith('/credits') ? 'font-semibold' : 'text-muted-foreground'}`}
            >
              Créditos
            </Link>
            <Link
              href="/transactions"
              className={`text-sm ${pathname.startsWith('/transactions') ? 'font-semibold' : 'text-muted-foreground'}`}
            >
              Transações
            </Link>
          </div>
        </div>
        <div className="flex items-center gap-4">
          {user && (
            <div className="text-sm">
              <span className="text-muted-foreground">Admin: </span>
              <span className="font-semibold">{user.email}</span>
            </div>
          )}
          <Button variant="outline" size="sm" onClick={logout}>
            Sair
          </Button>
        </div>
      </div>
    </nav>
  );
}
