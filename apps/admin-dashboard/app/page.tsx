'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@nexus/ui';
import { useAuth } from '@/hooks/useAuth';
import Link from 'next/link';

export default function AdminDashboard() {
  const { user, loading: authLoading } = useAuth();
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalCredits: 0,
    totalWorkflows: 0,
    totalExecutions: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && user) {
      fetchStats();
    }
  }, [authLoading, user]);

  const fetchStats = async () => {
    try {
      const [usersRes] = await Promise.all([
        api.get('/api/admin/users'),
      ]);

      const users = usersRes.data.users;
      const totalUsers = users.length;
      const totalCredits = users.reduce((sum: number, u: any) => sum + u.credits, 0);
      const totalWorkflows = users.reduce((sum: number, u: any) => sum + u._count.workflows, 0);

      setStats({
        totalUsers,
        totalCredits,
        totalWorkflows,
        totalExecutions: 0, // TODO: Add executions count endpoint
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="container mx-auto p-8">
        <p>Carregando...</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-8 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Painel Administrativo</h1>
        <p className="text-muted-foreground mt-1">
          Gerencie usuários, créditos, pagamentos e acessos
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader>
            <CardTitle>Usuários</CardTitle>
            <CardDescription>Total de usuários cadastrados</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats.totalUsers}</div>
            <Link href="/users" className="text-sm text-blue-600 hover:underline mt-2 inline-block">
              Ver todos →
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Créditos Totais</CardTitle>
            <CardDescription>Saldo total de créditos</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats.totalCredits.toLocaleString('pt-BR')}</div>
            <Link href="/credits" className="text-sm text-blue-600 hover:underline mt-2 inline-block">
              Gerenciar →
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Workflows</CardTitle>
            <CardDescription>Total de workflows criados</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats.totalWorkflows}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Execuções</CardTitle>
            <CardDescription>Total de execuções</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats.totalExecutions}</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>⚡ Ações Rápidas</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <Link href="/users">
              <Card className="hover:bg-muted cursor-pointer">
                <CardContent className="p-4">
                  <div className="font-semibold">👥 Gerenciar Usuários</div>
                  <div className="text-sm text-muted-foreground">
                    Ver, editar e gerenciar usuários do sistema
                  </div>
                </CardContent>
              </Card>
            </Link>
            <Link href="/credits">
              <Card className="hover:bg-muted cursor-pointer">
                <CardContent className="p-4">
                  <div className="font-semibold">💰 Gerenciar Créditos</div>
                  <div className="text-sm text-muted-foreground">
                    Adicionar, remover ou definir créditos dos usuários
                  </div>
                </CardContent>
              </Card>
            </Link>
            <Link href="/transactions">
              <Card className="hover:bg-muted cursor-pointer">
                <CardContent className="p-4">
                  <div className="font-semibold">📊 Histórico de Transações</div>
                  <div className="text-sm text-muted-foreground">
                    Ver todas as transações de créditos
                  </div>
                </CardContent>
              </Card>
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>ℹ️ Informações do Sistema</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div>
              <span className="text-muted-foreground">Custo por LLM:</span>{' '}
              <strong>{process.env.NEXT_PUBLIC_LLM_CREDIT_COST || '1'} crédito(s)</strong>
            </div>
            <div>
              <span className="text-muted-foreground">Créditos padrão:</span>{' '}
              <strong>{process.env.NEXT_PUBLIC_DEFAULT_CREDITS || '100'}</strong>
            </div>
            <div>
              <span className="text-muted-foreground">API Gateway:</span>{' '}
              <strong>{process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000'}</strong>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
