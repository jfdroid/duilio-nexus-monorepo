'use client';

import { Handle, Position } from 'reactflow';
import type { NodeProps } from 'reactflow';

export function GoogleSheetsNode({ data }: NodeProps) {
  return (
    <div className="px-4 py-2 shadow-md rounded-md bg-green-500 text-white min-w-[150px]">
      <div className="font-bold">{data.label || 'Google Sheets'}</div>
      <div className="text-xs mt-1 opacity-90">
        {data.spreadsheetUrl ? 'Ler planilha' : 'Configurar URL'}
      </div>
      <Handle type="target" position={Position.Top} />
      <Handle type="source" position={Position.Bottom} />
    </div>
  );
}
