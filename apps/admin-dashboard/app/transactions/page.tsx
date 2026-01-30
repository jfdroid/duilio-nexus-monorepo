'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, Badge } from '@nexus/ui';
import { useAuth } from '@/hooks/useAuth';

interface Transaction {
  id: string;
  type: string;
  amount: number;
  description: string | null;
  executionId: string | null;
  createdAt: string;
  user: {
    id: string;
    email: string;
    name: string | null;
  };
}

export default function TransactionsPage() {
  useAuth(); // Ensure user is authenticated
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterUserId, setFilterUserId] = useState<string>('');

  useEffect(() => {
    fetchTransactions();
  }, [filterUserId]);

  const fetchTransactions = async () => {
    try {
      const params = filterUserId ? { userId: filterUserId } : {};
      const response = await api.get('/api/admin/transactions', { params });
      setTransactions(response.data.transactions);
    } catch (error: any) {
      console.error('Error fetching transactions:', error);
      if (error.response?.status === 403) {
        alert('❌ Acesso negado. Você precisa ser um administrador.');
      }
    } finally {
      setLoading(false);
    }
  };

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
          <h1 className="text-3xl font-bold">📊 Histórico de Transações</h1>
          <p className="text-muted-foreground mt-1">
            Visualize todas as transações de créditos do sistema
          </p>
        </div>
        <div className="flex gap-2">
          <input
            type="text"
            value={filterUserId}
            onChange={(e) => setFilterUserId(e.target.value)}
            placeholder="Filtrar por User ID..."
            className="px-3 py-2 border rounded-md"
          />
          <button
            onClick={fetchTransactions}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            🔄 Atualizar
          </button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Transações ({transactions.length})</CardTitle>
          <CardDescription>
            {filterUserId ? `Filtrado por User ID: ${filterUserId}` : 'Todas as transações'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {transactions.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">
                Nenhuma transação encontrada.
              </p>
            ) : (
              transactions.map((transaction) => (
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
                      <p className="text-sm text-muted-foreground mb-1">
                        <strong>Usuário:</strong> {transaction.user.name || transaction.user.email}
                      </p>
                      {transaction.description && (
                        <p className="text-sm">{transaction.description}</p>
                      )}
                      {transaction.executionId && (
                        <p className="text-xs text-muted-foreground mt-1">
                          Execution ID: <code className="bg-muted px-1 rounded">{transaction.executionId}</code>
                        </p>
                      )}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {new Date(transaction.createdAt).toLocaleString('pt-BR')}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
