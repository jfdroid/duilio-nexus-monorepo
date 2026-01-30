'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { api } from '@/lib/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, Button, Badge } from '@nexus/ui';
import { useAuth } from '@/hooks/useAuth';
import Link from 'next/link';

interface User {
  id: string;
  email: string;
  name: string | null;
  credits: number;
  createdAt: string;
  updatedAt: string;
  transactions: Array<{
    id: string;
    type: string;
    amount: number;
    description: string | null;
    executionId: string | null;
    createdAt: string;
  }>;
  _count: {
    workflows: number;
    transactions: number;
  };
}

export default function UserDetailPage() {
  const params = useParams();
  const router = useRouter();
  useAuth(); // Ensure user is authenticated
  const userId = params.id as string;
  
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    fetchUser();
  }, [userId]);

  const fetchUser = async () => {
    try {
      const response = await api.get(`/api/admin/users/${userId}`);
      setUser(response.data.user);
    } catch (error: any) {
      console.error('Error fetching user:', error);
      if (error.response?.status === 404) {
        alert('❌ Usuário não encontrado');
        router.push('/users');
      } else if (error.response?.status === 403) {
        alert('❌ Acesso negado. Você precisa ser um administrador.');
        router.push('/');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = async () => {
    if (!user) return;

    const confirmed = window.confirm(
      `⚠️ ATENÇÃO: Tem certeza que deseja DELETAR o usuário "${user.email}"?\n\n` +
      `Esta ação é IRREVERSÍVEL e irá:\n` +
      `- Deletar todos os workflows do usuário\n` +
      `- Deletar todas as execuções\n` +
      `- Deletar todo o histórico de transações\n\n` +
      `Digite o email do usuário para confirmar:`
    );

    if (!confirmed) return;

    const emailConfirm = prompt(`Digite o email "${user.email}" para confirmar a exclusão:`);
    
    if (emailConfirm !== user.email) {
      alert('❌ Email não confere. Exclusão cancelada.');
      return;
    }

    setDeleting(true);
    try {
      // Note: We need to add DELETE endpoint in admin routes
      await api.delete(`/api/admin/users/${userId}`);
      alert('✅ Usuário deletado com sucesso!');
      router.push('/users');
    } catch (error: any) {
      console.error('Error deleting user:', error);
      alert(`❌ Erro ao deletar usuário: ${error.response?.data?.error || error.message}`);
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto p-8">
        <div className="flex items-center gap-2">
          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
          <p>Carregando usuário...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="container mx-auto p-8">
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-destructive mb-4">Usuário não encontrado</p>
            <Link href="/users">
              <Button variant="outline">← Voltar para lista de usuários</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const getTransactionTypeColor = (type: string) => {
    switch (type) {
      case 'CREDIT':
      case 'PURCHASE':
      case 'REFUND':
        return 'default';
      case 'DEBIT':
        return 'destructive';
      default:
        return 'outline';
    }
  };

  const getTransactionTypeLabel = (type: string) => {
    switch (type) {
      case 'CREDIT':
        return '💰 Crédito';
      case 'DEBIT':
        return '💸 Débito';
      case 'PURCHASE':
        return '🛒 Compra';
      case 'REFUND':
        return '↩️ Reembolso';
      default:
        return type;
    }
  };

  return (
    <div className="container mx-auto p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <Link href="/users">
            <Button variant="outline" size="sm" className="mb-4">
              ← Voltar
            </Button>
          </Link>
          <h1 className="text-3xl font-bold">Detalhes do Usuário</h1>
          <p className="text-muted-foreground mt-1">{user.email}</p>
        </div>
        <Button
          variant="destructive"
          onClick={handleDeleteUser}
          disabled={deleting}
        >
          {deleting ? '🗑️ Deletando...' : '🗑️ Deletar Usuário'}
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Informações Básicas</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <span className="text-xs font-semibold text-muted-foreground uppercase">ID</span>
              <p className="font-mono text-xs mt-1 break-all">{user.id}</p>
            </div>
            <div>
              <span className="text-xs font-semibold text-muted-foreground uppercase">Email</span>
              <p className="text-sm mt-1 font-semibold">{user.email}</p>
            </div>
            <div>
              <span className="text-xs font-semibold text-muted-foreground uppercase">Nome</span>
              <p className="text-sm mt-1">{user.name || 'Não informado'}</p>
            </div>
            <div>
              <span className="text-xs font-semibold text-muted-foreground uppercase">Criado em</span>
              <p className="text-sm mt-1">{new Date(user.createdAt).toLocaleString('pt-BR')}</p>
            </div>
            <div>
              <span className="text-xs font-semibold text-muted-foreground uppercase">Última atualização</span>
              <p className="text-sm mt-1">{new Date(user.updatedAt).toLocaleString('pt-BR')}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Estatísticas</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="bg-green-50 dark:bg-green-950 p-3 rounded border border-green-200 dark:border-green-800">
              <span className="text-xs font-semibold text-green-700 dark:text-green-300 uppercase">Créditos</span>
              <p className="text-2xl mt-1 font-bold text-green-600 dark:text-green-400">
                {user.credits}
              </p>
            </div>
            <div>
              <span className="text-xs font-semibold text-muted-foreground uppercase">Workflows</span>
              <p className="text-lg mt-1 font-bold">{user._count.workflows}</p>
            </div>
            <div>
              <span className="text-xs font-semibold text-muted-foreground uppercase">Transações</span>
              <p className="text-lg mt-1 font-bold">{user._count.transactions}</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Ações Rápidas</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <Link href={`/users?edit=${user.id}`}>
              <Button variant="outline" className="w-full">
                ✏️ Editar Créditos
              </Button>
            </Link>
            <Link href={`/transactions?userId=${user.id}`}>
              <Button variant="outline" className="w-full">
                📊 Ver Transações
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Histórico de Transações</CardTitle>
          <CardDescription>
            {user.transactions.length} transação(ões) registrada(s)
          </CardDescription>
        </CardHeader>
        <CardContent>
          {user.transactions.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">
              Nenhuma transação registrada para este usuário.
            </p>
          ) : (
            <div className="space-y-3">
              {user.transactions.map((transaction) => (
                <div
                  key={transaction.id}
                  className="border rounded-lg p-4 hover:bg-muted/50 transition-colors"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <Badge variant={getTransactionTypeColor(transaction.type)}>
                          {getTransactionTypeLabel(transaction.type)}
                        </Badge>
                        <span className={`font-semibold ${transaction.amount >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                          {transaction.amount >= 0 ? '+' : ''}{transaction.amount} créditos
                        </span>
                      </div>
                      {transaction.description && (
                        <p className="text-sm mb-1">{transaction.description}</p>
                      )}
                      {transaction.executionId && (
                        <p className="text-xs text-muted-foreground">
                          Execution ID: <code className="bg-muted px-1 rounded">{transaction.executionId}</code>
                        </p>
                      )}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {new Date(transaction.createdAt).toLocaleString('pt-BR')}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
