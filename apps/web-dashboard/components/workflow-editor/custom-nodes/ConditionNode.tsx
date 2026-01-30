'use client';

import { Handle, Position } from 'reactflow';
import type { NodeProps } from 'reactflow';

export function ConditionNode({ data }: NodeProps) {
  return (
    <div className="px-4 py-2 shadow-md rounded-md bg-gray-500 text-white min-w-[150px]">
      <div className="font-bold">{data.label || 'Condição'}</div>
      <div className="text-xs mt-1 opacity-90">
        {data.condition || 'Se/Então'}
      </div>
      <Handle type="target" position={Position.Top} />
      <Handle type="source" position={Position.Bottom} id="true" />
      <Handle type="source" position={Position.Right} id="false" />
    </div>
  );
}
