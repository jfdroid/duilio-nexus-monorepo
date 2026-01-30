'use client';

import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@nexus/ui';

export default function CreditsPage() {
  return (
    <div className="container mx-auto p-8 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">💰 Gerenciamento de Créditos</h1>
        <p className="text-muted-foreground mt-1">
          Central de gerenciamento de créditos dos usuários
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Link href="/users">
          <Card className="hover:bg-muted cursor-pointer transition-colors">
            <CardHeader>
              <CardTitle>👥 Gerenciar por Usuário</CardTitle>
              <CardDescription>
                Visualize e edite créditos de usuários específicos
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Acesse a lista de usuários para adicionar, remover ou definir créditos individualmente.
              </p>
            </CardContent>
          </Card>
        </Link>

        <Link href="/transactions">
          <Card className="hover:bg-muted cursor-pointer transition-colors">
            <CardHeader>
              <CardTitle>📊 Histórico de Transações</CardTitle>
              <CardDescription>
                Visualize todas as transações de créditos
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Veja o histórico completo de todas as transações de créditos, incluindo débitos automáticos de LLM.
              </p>
            </CardContent>
          </Card>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>ℹ️ Informações sobre Créditos</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <div>
            <strong>Custo por execução LLM:</strong>{' '}
            {process.env.NEXT_PUBLIC_LLM_CREDIT_COST || '1'} crédito(s)
          </div>
          <div>
            <strong>Créditos padrão para novos usuários:</strong>{' '}
            {process.env.NEXT_PUBLIC_DEFAULT_CREDITS || '100'}
          </div>
          <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-950 rounded-lg">
            <p className="font-semibold mb-1">💡 Como funciona:</p>
            <ul className="list-disc list-inside space-y-1 text-muted-foreground">
              <li>Cada nó LLM executado consome créditos automaticamente</li>
              <li>Os créditos são debitados após a execução bem-sucedida</li>
              <li>Se o usuário não tiver créditos suficientes, o workflow falha antes de executar</li>
              <li>Você pode adicionar créditos manualmente ou definir um valor absoluto</li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
