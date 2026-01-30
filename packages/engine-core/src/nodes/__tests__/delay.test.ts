/**
 * Delay Node Tests
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { DelayNode } from '../delay';
import type { NodeContext } from '../../state/types';

describe('DelayNode', () => {
  let node: DelayNode;
  let context: NodeContext;

  beforeEach(() => {
    vi.useFakeTimers();
    node = new DelayNode();
    context = {
      node: {
        id: 'delay-1',
        type: 'delay',
        position: { x: 0, y: 0 },
        data: {
          label: 'Wait',
          delayType: 'seconds',
          amount: 5,
        },
      },
      state: {
        input: {},
        executionId: 'exec-1',
        workflowId: 'workflow-1',
        nodeResults: {},
        metadata: {
          startedAt: new Date(),
          visitedNodes: [],
        },
      },
      previousResults: {},
    };
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('should delay for specified seconds', async () => {
    const promise = node.execute(context);
    
    expect(vi.getTimerCount()).toBe(1);
    vi.advanceTimersByTime(5000);
    
    const result = await promise;
    
    expect(result.success).toBe(true);
    expect(result.output).toMatchObject({
      delayed: true,
      duration: 5000,
      delayType: 'seconds',
      amount: 5,
    });
  });

  it('should delay for minutes', async () => {
    (context.node.data as any).delayType = 'minutes';
    (context.node.data as any).amount = 2;

    const promise = node.execute(context);
    vi.advanceTimersByTime(120000);
    
    const result = await promise;
    
    expect(result.success).toBe(true);
    expect(result.output).toMatchObject({
      duration: 120000,
      delayType: 'minutes',
      amount: 2,
    });
  });
});
