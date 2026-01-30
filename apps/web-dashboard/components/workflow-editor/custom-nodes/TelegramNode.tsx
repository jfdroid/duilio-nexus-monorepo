'use client';

import { Handle, Position } from 'reactflow';
import type { NodeProps } from 'reactflow';

export function TelegramNode({ data }: NodeProps) {
  return (
    <div className="px-4 py-2 shadow-md rounded-md bg-cyan-500 text-white min-w-[150px]">
      <div className="font-bold">{data.label || 'Telegram'}</div>
      <div className="text-xs mt-1 opacity-90">
        {data.chatId ? `Chat: ${data.chatId.substring(0, 20)}...` : 'Enviar mensagem'}
      </div>
      <Handle type="target" position={Position.Top} />
      <Handle type="source" position={Position.Bottom} />
    </div>
  );
}
