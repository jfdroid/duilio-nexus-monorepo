'use client';

import { useEffect, useState, useCallback } from 'react';
import { api } from '@/lib/api';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@nexus/ui';
import Link from 'next/link';
import { useAuth } from '@/hooks/useAuth';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface ExecutionStats {
  total: number;
  completed: number;
  failed: number;
  running: number;
  pending: number;
  waitingApproval: number;
}

interface WorkflowStats {
  workflowId: string;
  workflowName: string;
  totalExecutions: number;
  successRate: number;
  avgDuration: number;
}

export default function ExecutionsDashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const [stats, setStats] = useState<ExecutionStats | null>(null);
  const [workflowStats, setWorkflowStats] = useState<WorkflowStats[]>([]);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState<'24h' | '7d' | '30d'>('7d');
  const [timelineData, setTimelineData] = useState<Array<{ date: string; completed: number; failed: number; total: number }>>([]);

  const fetchStats = useCallback(async () => {
    try {
      setLoading(true);
      
      // Calculate date range
      const now = new Date();
      const days = timeRange === '24h' ? 1 : timeRange === '7d' ? 7 : 30;
      const startDate = new Date(now.getTime() - days * 24 * 60 * 60 * 1000);

      // Fetch executions
      let executions: any[] = [];
      try {
        const response = await api.get('/api/executions', {
          params: {
            startDate: startDate.toISOString(),
          },
        });
        executions = response.data.executions || [];
      } catch (error) {
        console.error('Error fetching executions:', error);
        // Continue with empty array
      }

      // Calculate stats
      const total = executions.length;
      const completed = executions.filter((e: any) => e.status === 'COMPLETED').length;
      const failed = executions.filter((e: any) => e.status === 'FAILED').length;
      const running = executions.filter((e: any) => e.status === 'RUNNING').length;
      const pending = executions.filter((e: any) => e.status === 'PENDING').length;
      const waitingApproval = executions.filter((e: any) => e.status === 'WAITING_APPROVAL').length;
      
      // Group by date for timeline chart
      const executionsByDate = new Map<string, { date: string; completed: number; failed: number; total: number }>();
      executions.forEach((exec: any) => {
        if (!exec.startedAt) return; // Skip if no start date
        try {
          const date = new Date(exec.startedAt).toLocaleDateString('pt-BR');
          if (!executionsByDate.has(date)) {
            executionsByDate.set(date, { date, completed: 0, failed: 0, total: 0 });
          }
          const dayData = executionsByDate.get(date)!;
          dayData.total++;
          if (exec.status === 'COMPLETED') dayData.completed++;
          if (exec.status === 'FAILED') dayData.failed++;
        } catch (error) {
          console.error('Error processing execution date:', error, exec);
        }
      });
      
      const timelineDataArray = Array.from(executionsByDate.values())
        .sort((a, b) => new Date(a.date.split('/').reverse().join('-')).getTime() - new Date(b.date.split('/').reverse().join('-')).getTime())
        .slice(-7); // Last 7 days
      
      setTimelineData(timelineDataArray);

      setStats({
        total,
        completed,
        failed,
        running,
        pending,
        waitingApproval,
      });

      // Calculate workflow stats
      const workflowMap = new Map<string, { name: string; executions: any[] }>();
      
      executions.forEach((exec: any) => {
        if (exec.workflow && exec.workflowId) {
          const workflowId = exec.workflowId;
          if (!workflowMap.has(workflowId)) {
            workflowMap.set(workflowId, {
              name: exec.workflow?.name || 'Unknown',
              executions: [],
            });
          }
          workflowMap.get(workflowId)!.executions.push(exec);
        }
      });

      const workflowStatsArray: WorkflowStats[] = Array.from(workflowMap.entries()).map(([workflowId, data]) => {
        const completedExecs = data.executions.filter((e: any) => e.status === 'COMPLETED');
        const successRate = data.executions.length > 0 
          ? (completedExecs.length / data.executions.length) * 100 
          : 0;
        
        const durations = completedExecs
          .map((e: any) => e.durationMs)
          .filter((d: number) => d != null && d > 0);
        const avgDuration = durations.length > 0
          ? durations.reduce((a: number, b: number) => a + b, 0) / durations.length
          : 0;

        return {
          workflowId,
          workflowName: data.name,
          totalExecutions: data.executions.length,
          successRate,
          avgDuration,
        };
      }).sort((a, b) => b.totalExecutions - a.totalExecutions);

      setWorkflowStats(workflowStatsArray);
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  }, [timeRange]);

  useEffect(() => {
    if (!authLoading) {
      if (user) {
        fetchStats();
      } else {
        // Se não houver usuário, ainda assim para de carregar
        setLoading(false);
      }
    }
  }, [authLoading, user, fetchStats]);

  if (authLoading || loading) {
    return (
      <div className="container mx-auto p-8" style={{ marginTop: '57px', paddingTop: '2rem' }}>
        <p>Carregando...</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-8 space-y-8" style={{ marginTop: '57px', paddingTop: '2rem' }}>
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">📊 Dashboard de Execuções</h1>
          <p className="text-muted-foreground mt-1">
            Métricas e estatísticas das execuções de workflows
          </p>
        </div>
        <div className="flex gap-2">
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value as '24h' | '7d' | '30d')}
            className="px-4 py-2 border rounded-md"
          >
            <option value="24h">Últimas 24 horas</option>
            <option value="7d">Últimos 7 dias</option>
            <option value="30d">Últimos 30 dias</option>
          </select>
          <Link href="/executions">
            <button className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
              Ver Todas as Execuções
            </button>
          </Link>
        </div>
      </div>

      {stats && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>Total</CardDescription>
              <CardTitle className="text-3xl">{stats.total}</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>✅ Concluídas</CardDescription>
              <CardTitle className="text-3xl text-green-600">{stats.completed}</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>❌ Falhas</CardDescription>
              <CardTitle className="text-3xl text-red-600">{stats.failed}</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>🔄 Em Execução</CardDescription>
              <CardTitle className="text-3xl text-blue-600">{stats.running}</CardTitle>
            </CardHeader>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardDescription>⏸️ Aguardando</CardDescription>
              <CardTitle className="text-3xl text-yellow-600">{stats.waitingApproval}</CardTitle>
            </CardHeader>
          </Card>
        </div>
      )}

      {stats && stats.total > 0 && (
        <>
          <Card>
            <CardHeader>
              <CardTitle>Taxa de Sucesso</CardTitle>
              <CardDescription>Percentual de execuções concluídas com sucesso</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="w-full bg-gray-200 rounded-full h-8">
                <div
                  className="bg-green-600 h-8 rounded-full flex items-center justify-center text-white font-medium"
                  style={{
                    width: `${stats.total > 0 ? (stats.completed / stats.total) * 100 : 0}%`,
                  }}
                >
                  {stats.total > 0 ? ((stats.completed / stats.total) * 100).toFixed(1) : 0}%
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Charts */}
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Status das Execuções</CardTitle>
                <CardDescription>Distribuição por status</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={[
                        { name: 'Concluídas', value: stats.completed, color: '#22c55e' },
                        { name: 'Falhas', value: stats.failed, color: '#ef4444' },
                        { name: 'Em Execução', value: stats.running, color: '#3b82f6' },
                        { name: 'Pendentes', value: stats.pending, color: '#6b7280' },
                        { name: 'Aguardando', value: stats.waitingApproval, color: '#eab308' },
                      ]}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {[
                        { name: 'Concluídas', value: stats.completed, color: '#22c55e' },
                        { name: 'Falhas', value: stats.failed, color: '#ef4444' },
                        { name: 'Em Execução', value: stats.running, color: '#3b82f6' },
                        { name: 'Pendentes', value: stats.pending, color: '#6b7280' },
                        { name: 'Aguardando', value: stats.waitingApproval, color: '#eab308' },
                      ].map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Execuções por Status</CardTitle>
                <CardDescription>Comparação visual</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart
                    data={[
                      { name: 'Concluídas', value: stats.completed },
                      { name: 'Falhas', value: stats.failed },
                      { name: 'Em Execução', value: stats.running },
                      { name: 'Pendentes', value: stats.pending },
                      { name: 'Aguardando', value: stats.waitingApproval },
                    ]}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="value" fill="#3b82f6" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {/* Timeline Chart */}
          {timelineData.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Timeline de Execuções</CardTitle>
                <CardDescription>Últimos 7 dias</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={timelineData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="total" stroke="#3b82f6" name="Total" />
                    <Line type="monotone" dataKey="completed" stroke="#22c55e" name="Concluídas" />
                    <Line type="monotone" dataKey="failed" stroke="#ef4444" name="Falhas" />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          )}
        </>
      )}

      {workflowStats.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Estatísticas por Workflow</CardTitle>
            <CardDescription>Métricas detalhadas de cada workflow</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left p-2">Workflow</th>
                    <th className="text-right p-2">Execuções</th>
                    <th className="text-right p-2">Taxa de Sucesso</th>
                    <th className="text-right p-2">Duração Média</th>
                    <th className="text-right p-2">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {workflowStats.map((ws) => (
                    <tr key={ws.workflowId} className="border-b">
                      <td className="p-2">
                        <Link href={`/workflows/${ws.workflowId}`} className="text-blue-600 hover:underline">
                          {ws.workflowName}
                        </Link>
                      </td>
                      <td className="text-right p-2">{ws.totalExecutions}</td>
                      <td className="text-right p-2">
                        <span className={ws.successRate >= 80 ? 'text-green-600' : ws.successRate >= 50 ? 'text-yellow-600' : 'text-red-600'}>
                          {ws.successRate.toFixed(1)}%
                        </span>
                      </td>
                      <td className="text-right p-2">
                        {ws.avgDuration > 0
                          ? `${(ws.avgDuration / 1000).toFixed(1)}s`
                          : 'N/A'}
                      </td>
                      <td className="text-right p-2">
                        <Link
                          href={`/executions?workflow=${ws.workflowId}`}
                          className="text-blue-600 hover:underline text-sm"
                        >
                          Ver Execuções
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {stats && stats.total === 0 && (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground">
              Nenhuma execução encontrada no período selecionado.
            </p>
            <Link href="/workflows">
              <button className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
                Criar Workflow
              </button>
            </Link>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
