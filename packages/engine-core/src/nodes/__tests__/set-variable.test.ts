import { describe, it, expect } from 'vitest';
import { SetVariableNode } from '../set-variable';
import type { NodeContext } from '../../state/types';

describe('SetVariableNode', () => {
  it('should set variables in nodeResults', async () => {
    const node = new SetVariableNode();
    const context: NodeContext = {
      node: {
        id: 'set-var-1',
        type: 'set-variable',
        position: { x: 0, y: 0 },
        data: {
          label: 'Set Variables',
          variables: [
            { name: 'userName', value: 'John Doe' },
            { name: 'count', value: '42' },
          ],
        },
      },
      state: {
        input: {},
        nodeResults: {},
      },
      previousResults: {},
    };

    const result = await node.execute(context);

    expect(result.success).toBe(true);
    expect(result.output).toEqual({
      userName: 'John Doe',
      count: '42',
    });
  });

  it('should interpolate template variables', async () => {
    const node = new SetVariableNode();
    const context: NodeContext = {
      node: {
        id: 'set-var-1',
        type: 'set-variable',
        position: { x: 0, y: 0 },
        data: {
          label: 'Set Variables',
          variables: [
            { name: 'fullName', value: '{{input.firstName}} {{input.lastName}}' },
            { name: 'total', value: '{{http-1.data.total}}' },
          ],
        },
      },
      state: {
        input: {
          firstName: 'John',
          lastName: 'Doe',
        },
        nodeResults: {},
      },
      previousResults: {
        'http-1': {
          success: true,
          output: {
            data: {
              total: 100,
            },
          },
        },
      },
    };

    const result = await node.execute(context);

    expect(result.success).toBe(true);
    expect(result.output).toEqual({
      fullName: 'John Doe',
      total: '100',
    });
  });

  it('should handle empty variables array', async () => {
    const node = new SetVariableNode();
    const context: NodeContext = {
      node: {
        id: 'set-var-1',
        type: 'set-variable',
        position: { x: 0, y: 0 },
        data: {
          label: 'Set Variables',
          variables: [],
        },
      },
      state: {
        input: {},
        nodeResults: {},
      },
      previousResults: {},
    };

    const result = await node.execute(context);

    expect(result.success).toBe(true);
    expect(result.output).toEqual({});
  });
});
