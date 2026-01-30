'use client';

import { Handle, Position } from 'reactflow';
import type { NodeProps } from 'reactflow';

export function StartNode({ data }: NodeProps) {
  return (
    <div className="px-4 py-2 shadow-md rounded-md bg-green-500 text-white">
      <div className="font-bold">{data.label || 'Start'}</div>
      <Handle type="source" position={Position.Bottom} />
    </div>
  );
}
