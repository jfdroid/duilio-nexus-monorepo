import { describe, it, expect } from 'vitest';
import { LoopNode } from '../loop';
import type { NodeContext } from '../../state/types';

describe('LoopNode', () => {
  it('should process array from previous results', async () => {
    const node = new LoopNode();
    const context: NodeContext = {
      node: {
        id: 'loop-1',
        type: 'loop',
        position: { x: 0, y: 0 },
        data: {
          label: 'Process Items',
          arraySource: 'database-1.rows',
          itemVariable: 'item',
          indexVariable: 'index',
        },
      },
      state: {
        input: {},
        nodeResults: {},
      },
      previousResults: {
        'database-1': {
          success: true,
          output: {
            rows: [
              { id: 1, name: 'Item 1' },
              { id: 2, name: 'Item 2' },
              { id: 3, name: 'Item 3' },
            ],
          },
        },
      },
    };

    const result = await node.execute(context);

    expect(result.success).toBe(true);
    expect((result.output as any).itemsProcessed).toBe(3);
    expect((result.output as any).successful).toBe(3);
    expect((result.output as any).results).toHaveLength(3);
  });

  it('should process array from input', async () => {
    const node = new LoopNode();
    const context: NodeContext = {
      node: {
        id: 'loop-1',
        type: 'loop',
        position: { x: 0, y: 0 },
        data: {
          label: 'Process Items',
          arraySource: 'input.items',
          itemVariable: 'item',
        },
      },
      state: {
        input: {
          items: [
            { id: 1, value: 'A' },
            { id: 2, value: 'B' },
          ],
        },
        nodeResults: {},
      },
      previousResults: {},
    };

    const result = await node.execute(context);

    expect(result.success).toBe(true);
    expect((result.output as any).itemsProcessed).toBe(2);
  });

  it('should handle empty array', async () => {
    const node = new LoopNode();
    const context: NodeContext = {
      node: {
        id: 'loop-1',
        type: 'loop',
        position: { x: 0, y: 0 },
        data: {
          label: 'Process Items',
          arraySource: 'input.items',
          itemVariable: 'item',
        },
      },
      state: {
        input: {
          items: [],
        },
        nodeResults: {},
      },
      previousResults: {},
    };

    const result = await node.execute(context);

    expect(result.success).toBe(true);
    expect((result.output as any).itemsProcessed).toBe(0);
    expect((result.output as any).message).toContain('empty');
  });

  it('should handle invalid array source', async () => {
    const node = new LoopNode();
    const context: NodeContext = {
      node: {
        id: 'loop-1',
        type: 'loop',
        position: { x: 0, y: 0 },
        data: {
          label: 'Process Items',
          arraySource: 'nonexistent.rows',
          itemVariable: 'item',
        },
      },
      state: {
        input: {},
        nodeResults: {},
      },
      previousResults: {},
    };

    const result = await node.execute(context);

    expect(result.success).toBe(false);
    expect(result.error?.message).toContain('not found');
  });

  it('should handle non-array value', async () => {
    const node = new LoopNode();
    const context: NodeContext = {
      node: {
        id: 'loop-1',
        type: 'loop',
        position: { x: 0, y: 0 },
        data: {
          label: 'Process Items',
          arraySource: 'database-1.data',
          itemVariable: 'item',
        },
      },
      state: {
        input: {},
        nodeResults: {},
      },
      previousResults: {
        'database-1': {
          success: true,
          output: {
            data: { notAnArray: true },
          },
        },
      },
    };

    const result = await node.execute(context);

    expect(result.success).toBe(false);
    expect(result.error?.message).toContain('not an array');
  });
});
