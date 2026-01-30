'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, Button, Label, Input, Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@nexus/ui';

interface ScheduleConfigProps {
  triggerType: string;
  scheduleCron: string | null;
  isActive: boolean;
  onUpdate: (data: { triggerType: string; scheduleCron?: string; isActive: boolean }) => void;
}

export function ScheduleConfig({ triggerType, scheduleCron, isActive, onUpdate }: ScheduleConfigProps) {
  const [cronExpression, setCronExpression] = useState(scheduleCron || '');
  const [selectedPreset, setSelectedPreset] = useState<string>('custom');
  const [active, setActive] = useState(isActive);

  const presets = [
    { value: '0 * * * *', label: 'A cada hora', description: 'Executa no minuto 0 de cada hora' },
    { value: '0 0 * * *', label: 'Diariamente (meia-noite)', description: 'Executa todo dia à meia-noite' },
    { value: '0 9 * * *', label: 'Diariamente (9h)', description: 'Executa todo dia às 9h' },
    { value: '0 0 * * 0', label: 'Semanalmente (domingo)', description: 'Executa todo domingo à meia-noite' },
    { value: '0 0 1 * *', label: 'Mensalmente', description: 'Executa no dia 1 de cada mês' },
    { value: '*/5 * * * *', label: 'A cada 5 minutos', description: 'Executa a cada 5 minutos' },
    { value: '*/15 * * * *', label: 'A cada 15 minutos', description: 'Executa a cada 15 minutos' },
    { value: '*/30 * * * *', label: 'A cada 30 minutos', description: 'Executa a cada 30 minutos' },
    { value: '0 0,12 * * *', label: 'Duas vezes ao dia', description: 'Executa às 0h e 12h' },
    { value: '0 9-17 * * 1-5', label: 'Horário comercial', description: 'Executa a cada hora das 9h às 17h, de segunda a sexta' },
  ];

  const handlePresetChange = (preset: string) => {
    setSelectedPreset(preset);
    if (preset !== 'custom') {
      const presetValue = presets.find(p => p.value === preset)?.value || '';
      setCronExpression(presetValue);
    }
  };

  const handleSave = () => {
    if (triggerType === 'schedule' && !cronExpression.trim()) {
      alert('❌ Por favor, configure uma expressão cron ou selecione um preset');
      return;
    }

    onUpdate({
      triggerType,
      scheduleCron: triggerType === 'schedule' ? cronExpression.trim() : undefined,
      isActive: active,
    });
  };

  const validateCron = (cron: string): { valid: boolean; error?: string } => {
    // Basic cron validation (5 fields: minute hour day month weekday)
    const parts = cron.trim().split(/\s+/);
    if (parts.length !== 5) {
      return { valid: false, error: 'Cron deve ter 5 campos: minuto hora dia mês dia-da-semana' };
    }

    // Check each field
    const [minute, hour, day, month, weekday] = parts;
    
    // Minute: 0-59 or */n or range
    if (!/^(\*|\d+(-\d+)?|\*\/\d+|\d+(-\d+)?\/\d+)$/.test(minute)) {
      return { valid: false, error: 'Campo minuto inválido (0-59)' };
    }
    
    // Hour: 0-23
    if (!/^(\*|\d+(-\d+)?|\*\/\d+|\d+(-\d+)?\/\d+)$/.test(hour)) {
      return { valid: false, error: 'Campo hora inválido (0-23)' };
    }
    
    // Day: 1-31
    if (!/^(\*|\d+(-\d+)?|\*\/\d+|\d+(-\d+)?\/\d+)$/.test(day)) {
      return { valid: false, error: 'Campo dia inválido (1-31)' };
    }
    
    // Month: 1-12
    if (!/^(\*|\d+(-\d+)?|\*\/\d+|\d+(-\d+)?\/\d+)$/.test(month)) {
      return { valid: false, error: 'Campo mês inválido (1-12)' };
    }
    
    // Weekday: 0-7 (0 e 7 = domingo)
    if (!/^(\*|\d+(-\d+)?|\*\/\d+|\d+(-\d+)?\/\d+)$/.test(weekday)) {
      return { valid: false, error: 'Campo dia-da-semana inválido (0-7, 0=domingo)' };
    }

    return { valid: true };
  };

  const cronValidation = cronExpression ? validateCron(cronExpression) : { valid: true };

  return (
    <Card>
      <CardHeader>
        <CardTitle>⚙️ Configurações do Workflow</CardTitle>
        <CardDescription>Configure quando e como o workflow será executado</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <Label htmlFor="trigger-type">Tipo de Trigger</Label>
          <Select
            value={triggerType}
            onValueChange={(value) => {
              onUpdate({
                triggerType: value,
                scheduleCron: value === 'schedule' ? cronExpression || undefined : undefined,
                isActive: active,
              });
            }}
          >
            <SelectTrigger id="trigger-type">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="manual">Manual (executar manualmente)</SelectItem>
              <SelectItem value="webhook">Webhook (executar via URL)</SelectItem>
              <SelectItem value="schedule">Agendado (executar automaticamente)</SelectItem>
              <SelectItem value="event">Evento (executar quando evento ocorrer)</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {triggerType === 'schedule' && (
          <div className="space-y-4 border-t pt-4">
            <div>
              <Label htmlFor="cron-preset">Preset Rápido</Label>
              <Select value={selectedPreset} onValueChange={handlePresetChange}>
                <SelectTrigger id="cron-preset">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="custom">Personalizado</SelectItem>
                  {presets.map((preset) => (
                    <SelectItem key={preset.value} value={preset.value}>
                      {preset.label} - {preset.description}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="cron-expression">Expressão Cron</Label>
              <Input
                id="cron-expression"
                type="text"
                placeholder="0 9 * * *"
                value={cronExpression}
                onChange={(e) => {
                  setCronExpression(e.target.value);
                  setSelectedPreset('custom');
                }}
                className={cronValidation.valid ? '' : 'border-red-500'}
              />
              <p className="text-xs text-muted-foreground mt-1">
                Formato: minuto hora dia mês dia-da-semana
                <br />
                Exemplo: <code className="bg-muted px-1 rounded">0 9 * * *</code> = Todo dia às 9h
                <br />
                <code className="bg-muted px-1 rounded">*/5 * * * *</code> = A cada 5 minutos
              </p>
              {!cronValidation.valid && (
                <p className="text-xs text-red-500 mt-1">❌ {cronValidation.error}</p>
              )}
            </div>

            <div className="bg-muted p-3 rounded text-sm">
              <p className="font-medium mb-2">📚 Guia Rápido de Cron:</p>
              <ul className="list-disc list-inside space-y-1 text-xs">
                <li><code>*</code> = qualquer valor</li>
                <li><code>*/5</code> = a cada 5 unidades</li>
                <li><code>0-5</code> = de 0 a 5</li>
                <li><code>0,12</code> = às 0h e 12h</li>
                <li>Dia da semana: 0=domingo, 1=segunda, ..., 7=domingo</li>
              </ul>
            </div>
          </div>
        )}

        {triggerType === 'webhook' && (
          <div className="space-y-2 border-t pt-4">
            <p className="text-sm text-muted-foreground">
              O webhook será gerado automaticamente quando você salvar o workflow.
              <br />
              Você receberá uma URL única para chamar este workflow.
            </p>
          </div>
        )}

        <div className="border-t pt-4">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={active}
              onChange={(e) => setActive(e.target.checked)}
              className="w-4 h-4"
            />
            <span className="text-sm font-medium">Workflow Ativo</span>
          </label>
          <p className="text-xs text-muted-foreground mt-1">
            {active
              ? '✅ O workflow está ativo e será executado conforme o trigger configurado'
              : '⏸️ O workflow está inativo e não será executado automaticamente'}
          </p>
        </div>

        <div className="flex gap-2 pt-2">
          <Button onClick={handleSave} className="flex-1">
            💾 Salvar Configurações
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
