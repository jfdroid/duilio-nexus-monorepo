'use client';

import { Handle, Position } from 'reactflow';
import type { NodeProps } from 'reactflow';

export function EvolutionApiNode({ data }: NodeProps) {
  const getChannelIcon = (channel?: string) => {
    switch (channel) {
      case 'whatsapp': return '📱';
      case 'instagram': return '📷';
      case 'telegram': return '✈️';
      case 'email': return '📧';
      default: return '🚀';
    }
  };

  const getChannelName = (channel?: string) => {
    switch (channel) {
      case 'whatsapp': return 'WhatsApp';
      case 'instagram': return 'Instagram';
      case 'telegram': return 'Telegram';
      case 'email': return 'Email';
      default: return 'Evolution API';
    }
  };

  return (
    <div className="px-4 py-2 shadow-md rounded-md bg-gradient-to-r from-green-500 to-green-600 text-white min-w-[150px]">
      <div className="font-bold flex items-center gap-2">
        <span>{getChannelIcon(data.channel)}</span>
        <span>{data.label || getChannelName(data.channel)}</span>
      </div>
      <div className="text-xs mt-1 opacity-90">
        {data.channel ? `Enviar via ${getChannelName(data.channel)}` : 'Configurar canal'}
      </div>
      <div className="text-xs mt-1 opacity-75">
        💰 GRATUITO
      </div>
      <Handle type="target" position={Position.Top} />
      <Handle type="source" position={Position.Bottom} />
    </div>
  );
}
