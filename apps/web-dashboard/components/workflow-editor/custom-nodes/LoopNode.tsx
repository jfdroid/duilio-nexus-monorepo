'use client';

import { Handle, Position } from 'reactflow';
import type { NodeProps } from 'reactflow';

export function LoopNode({ data }: NodeProps) {
  return (
    <div className="px-4 py-2 shadow-md rounded-md bg-white border-2 border-purple-500 min-w-[120px]">
      <div className="flex items-center gap-2">
        <div className="text-xl">🔁</div>
        <div className="flex flex-col">
          <div className="text-sm font-bold">{data?.label || 'Loop'}</div>
          <div className="text-xs text-gray-500">Iterar</div>
        </div>
      </div>
      <Handle type="target" position={Position.Top} className="w-3 h-3 !bg-purple-500" />
      <Handle type="source" position={Position.Bottom} className="w-3 h-3 !bg-purple-500" />
    </div>
  );
}
