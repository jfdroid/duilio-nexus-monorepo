'use client';

import { useEffect, useState } from 'react';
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
  _count: {
    workflows: number;
    transactions: number;
  };
}

export default function UsersPage() {
  useAuth(); // Ensure user is authenticated
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [creditAmount, setCreditAmount] = useState<string>('');
  const [creditDescription, setCreditDescription] = useState<string>('');
  const [updating, setUpdating] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const response = await api.get('/api/admin/users');
      setUsers(response.data.users);
    } catch (error: any) {
      console.error('Error fetching users:', error);
      if (error.response?.status === 403) {
        alert('❌ Acesso negado. Você precisa ser um administrador.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateCredits = async (userId: string, amount: number) => {
    if (!creditDescription.trim()) {
      alert('Por favor, digite uma descrição para a transação');
      return;
    }

    setUpdating(true);
    try {
      await api.post(`/api/admin/users/${userId}/credits`, {
        userId,
        amount,
        description: creditDescription,
      });
      alert('✅ Créditos atualizados com sucesso!');
      setCreditAmount('');
      setCreditDescription('');
      setSelectedUser(null);
      fetchUsers();
    } catch (error: any) {
      console.error('Error updating credits:', error);
      alert(`❌ Erro ao atualizar créditos: ${error.response?.data?.error || error.message}`);
    } finally {
      setUpdating(false);
    }
  };

  const handleSetCredits = async (userId: string, credits: number) => {
    if (credits < 0) {
      alert('O valor de créditos não pode ser negativo');
      return;
    }

    const confirmed = window.confirm(
      `Tem certeza que deseja definir os créditos para ${credits}?`
    );

    if (!confirmed) return;

    setUpdating(true);
    try {
      await api.put(`/api/admin/users/${userId}/credits`, {
        userId,
        credits,
      });
      alert('✅ Créditos definidos com sucesso!');
      setSelectedUser(null);
      fetchUsers();
    } catch (error: any) {
      console.error('Error setting credits:', error);
      alert(`❌ Erro ao definir créditos: ${error.response?.data?.error || error.message}`);
    } finally {
      setUpdating(false);
    }
  };

  const handleDeleteUser = async (userId: string, userEmail: string) => {
    const confirmed = window.confirm(
      `⚠️ ATENÇÃO: Tem certeza que deseja DELETAR o usuário "${userEmail}"?\n\n` +
      `Esta ação é IRREVERSÍVEL e irá deletar:\n` +
      `- Todos os workflows do usuário\n` +
      `- Todas as execuções\n` +
      `- Todo o histórico de transações\n\n` +
      `Digite o email do usuário para confirmar:`
    );

    if (!confirmed) return;

    const emailConfirm = prompt(`Digite o email "${userEmail}" para confirmar a exclusão:`);
    
    if (emailConfirm !== userEmail) {
      alert('❌ Email não confere. Exclusão cancelada.');
      return;
    }

    setDeletingId(userId);
    try {
      await api.delete(`/api/admin/users/${userId}`);
      alert('✅ Usuário deletado com sucesso!');
      fetchUsers();
    } catch (error: any) {
      console.error('Error deleting user:', error);
      alert(`❌ Erro ao deletar usuário: ${error.response?.data?.error || error.message}`);
    } finally {
      setDeletingId(null);
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto p-8">
        <p>Carregando...</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">👥 Gerenciamento de Usuários</h1>
          <p className="text-muted-foreground mt-1">
            Visualize e gerencie todos os usuários do sistema
          </p>
        </div>
        <Button onClick={fetchUsers} variant="outline">
          🔄 Atualizar
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {users.map((user) => (
          <Card key={user.id}>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>{user.name || user.email}</span>
                <Badge variant={user.credits > 0 ? 'default' : 'destructive'}>
                  {user.credits} créditos
                </Badge>
              </CardTitle>
              <CardDescription>{user.email}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="text-sm space-y-1">
                <p className="text-muted-foreground">
                  Workflows: <strong>{user._count.workflows}</strong>
                </p>
                <p className="text-muted-foreground">
                  Transações: <strong>{user._count.transactions}</strong>
                </p>
                <p className="text-muted-foreground text-xs">
                  Criado em: {new Date(user.createdAt).toLocaleDateString('pt-BR')}
                </p>
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setSelectedUser(user)}
                  className="flex-1"
                >
                  ✏️ Editar Créditos
                </Button>
                <Link href={`/users/${user.id}`}>
                  <Button variant="outline" size="sm">
                    📊 Detalhes
                  </Button>
                </Link>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => handleDeleteUser(user.id, user.email)}
                  disabled={deletingId === user.id}
                  className="px-3"
                >
                  {deletingId === user.id ? '🗑️...' : '🗑️'}
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {selectedUser && (
        <Card className="border-2 border-blue-500">
          <CardHeader>
            <CardTitle>Editar Créditos: {selectedUser.email}</CardTitle>
            <CardDescription>
              Saldo atual: <strong>{selectedUser.credits} créditos</strong>
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-2 block">
                Adicionar/Remover Créditos
              </label>
              <div className="flex gap-2">
                <input
                  type="number"
                  value={creditAmount}
                  onChange={(e) => setCreditAmount(e.target.value)}
                  placeholder="Ex: 100 ou -50"
                  className="flex-1 px-3 py-2 border rounded-md"
                />
                <input
                  type="text"
                  value={creditDescription}
                  onChange={(e) => setCreditDescription(e.target.value)}
                  placeholder="Descrição (obrigatório)"
                  className="flex-1 px-3 py-2 border rounded-md"
                />
                <Button
                  onClick={() => handleUpdateCredits(selectedUser.id, parseInt(creditAmount) || 0)}
                  disabled={updating || !creditAmount || !creditDescription.trim()}
                  variant="outline"
                >
                  {updating ? '...' : 'Aplicar'}
                </Button>
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Use valores positivos para adicionar, negativos para remover
              </p>
            </div>

            <div className="border-t pt-4">
              <label className="text-sm font-medium mb-2 block">
                Definir Créditos (valor absoluto)
              </label>
              <div className="flex gap-2">
                <input
                  type="number"
                  min="0"
                  value={creditAmount}
                  onChange={(e) => setCreditAmount(e.target.value)}
                  placeholder="Ex: 500"
                  className="flex-1 px-3 py-2 border rounded-md"
                />
                <Button
                  onClick={() => handleSetCredits(selectedUser.id, parseInt(creditAmount) || 0)}
                  disabled={updating || !creditAmount}
                  variant="default"
                >
                  {updating ? '...' : 'Definir'}
                </Button>
              </div>
            </div>

            <div className="flex justify-end">
              <Button
                variant="outline"
                onClick={() => {
                  setSelectedUser(null);
                  setCreditAmount('');
                  setCreditDescription('');
                }}
              >
                Cancelar
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {users.length === 0 && (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground">Nenhum usuário encontrado.</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
