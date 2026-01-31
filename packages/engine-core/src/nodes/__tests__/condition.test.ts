import { describe, it, expect } from 'vitest';
import { ConditionNode } from '../condition';
import type { NodeContext } from '../../state/types';

describe('ConditionNode', () => {
  it('should evaluate simple condition with valid identifiers', async () => {
    const node = new ConditionNode();
    const context: NodeContext = {
      node: {
        id: 'condition1',
        type: 'condition',
        position: { x: 0, y: 0 },
        data: {
          label: 'Test Condition',
          condition: 'Math.max(1, 2) === 2',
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
      condition: 'Math.max(1, 2) === 2',
      result: true,
      evaluated: true,
    });
  });

  it('should evaluate condition with camelCase identifiers - THE BUG FIX', async () => {
    const node = new ConditionNode();
    const context: NodeContext = {
      node: {
        id: 'condition1',
        type: 'condition',
        position: { x: 0, y: 0 },
        data: {
          label: 'Test Condition',
          condition: 'googleSheets1.hasNewData === true',
        },
      },
      state: {
        input: {},
        nodeResults: {},
      },
      previousResults: {
        googleSheets1: {
          success: true,
          output: {
            hasNewData: true,
          },
        },
      },
    };

    const result = await node.execute(context);

    expect(result.success).toBe(true);
    expect(result.output).toEqual({
      condition: 'googleSheets1.hasNewData === true',
      result: true,
      evaluated: true,
    });
  });

  it('should evaluate condition with multiple invalid identifiers', async () => {
    const node = new ConditionNode();
    const context: NodeContext = {
      node: {
        id: 'condition1',
        type: 'condition',
        position: { x: 0, y: 0 },
        data: {
          label: 'Test Condition',
          condition: 'httpRequest1.status === 200 && jsonTransform1.data.length > 0',
        },
      },
      state: {
        input: {},
        nodeResults: {},
      },
      previousResults: {
        httpRequest1: {
          success: true,
          output: {
            status: 200,
          },
        },
        jsonTransform1: {
          success: true,
          output: {
            data: [1, 2, 3],
          },
        },
      },
    };

    const result = await node.execute(context);

    expect(result.success).toBe(true);
    expect(result.output).toEqual({
      condition: 'httpRequest1.status === 200 && jsonTransform1.data.length > 0',
      result: true,
      evaluated: true,
    });
  });

  it('should evaluate condition with nested properties and invalid identifiers', async () => {
    const node = new ConditionNode();
    const context: NodeContext = {
      node: {
        id: 'condition1',
        type: 'condition',
        position: { x: 0, y: 0 },
        data: {
          label: 'Test Condition',
          condition: 'googleSheets1.data.rows.length > 5',
        },
      },
      state: {
        input: {},
        nodeResults: {},
      },
      previousResults: {
        googleSheets1: {
          success: true,
          output: {
            data: {
              rows: [1, 2, 3, 4, 5, 6, 7],
            },
          },
        },
      },
    };

    const result = await node.execute(context);

    expect(result.success).toBe(true);
    expect(result.output).toEqual({
      condition: 'googleSheets1.data.rows.length > 5',
      result: true,
      evaluated: true,
    });
  });

  it('should evaluate condition with input variables', async () => {
    const node = new ConditionNode();
    const context: NodeContext = {
      node: {
        id: 'condition1',
        type: 'condition',
        position: { x: 0, y: 0 },
        data: {
          label: 'Test Condition',
          condition: 'input.count > 10',
        },
      },
      state: {
        input: {
          count: 15,
        },
        nodeResults: {},
      },
      previousResults: {},
    };

    const result = await node.execute(context);

    expect(result.success).toBe(true);
    expect(result.output).toEqual({
      condition: 'input.count > 10',
      result: true,
      evaluated: true,
    });
  });

  it('should evaluate false condition correctly', async () => {
    const node = new ConditionNode();
    const context: NodeContext = {
      node: {
        id: 'condition1',
        type: 'condition',
        position: { x: 0, y: 0 },
        data: {
          label: 'Test Condition',
          condition: 'googleSheets1.hasNewData === false',
        },
      },
      state: {
        input: {},
        nodeResults: {},
      },
      previousResults: {
        googleSheets1: {
          success: true,
          output: {
            hasNewData: true,
          },
        },
      },
    };

    const result = await node.execute(context);

    expect(result.success).toBe(true);
    expect(result.output).toEqual({
      condition: 'googleSheets1.hasNewData === false',
      result: false,
      evaluated: false,
    });
  });

  it('should handle complex conditions with Math and other helpers', async () => {
    const node = new ConditionNode();
    const context: NodeContext = {
      node: {
        id: 'condition1',
        type: 'condition',
        position: { x: 0, y: 0 },
        data: {
          label: 'Test Condition',
          condition: 'Math.max(httpRequest1.status, 300) > 200 && JSON.stringify(googleSheets1.data).length > 0',
        },
      },
      state: {
        input: {},
        nodeResults: {},
      },
      previousResults: {
        httpRequest1: {
          success: true,
          output: {
            status: 200,
          },
        },
        googleSheets1: {
          success: true,
          output: {
            data: { test: 'value' },
          },
        },
      },
    };

    const result = await node.execute(context);

    expect(result.success).toBe(true);
    expect(result.output).toEqual({
      condition: 'Math.max(httpRequest1.status, 300) > 200 && JSON.stringify(googleSheets1.data).length > 0',
      result: true,
      evaluated: true,
    });
  });

  it('should handle condition with array operations', async () => {
    const node = new ConditionNode();
    const context: NodeContext = {
      node: {
        id: 'condition1',
        type: 'condition',
        position: { x: 0, y: 0 },
        data: {
          label: 'Test Condition',
          condition: 'Array.isArray(jsonTransform1.items) && jsonTransform1.items.length > 0',
        },
      },
      state: {
        input: {},
        nodeResults: {},
      },
      previousResults: {
        jsonTransform1: {
          success: true,
          output: {
            items: [1, 2, 3],
          },
        },
      },
    };

    const result = await node.execute(context);

    expect(result.success).toBe(true);
    expect(result.output).toEqual({
      condition: 'Array.isArray(jsonTransform1.items) && jsonTransform1.items.length > 0',
      result: true,
      evaluated: true,
    });
  });

  it('should return error for invalid condition syntax', async () => {
    const node = new ConditionNode();
    const context: NodeContext = {
      node: {
        id: 'condition1',
        type: 'condition',
        position: { x: 0, y: 0 },
        data: {
          label: 'Test Condition',
          condition: 'invalid syntax ((',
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
    expect(result.error?.message).toContain('Condition evaluation error');
  });

  it('should handle condition with undefined values gracefully', async () => {
    const node = new ConditionNode();
    const context: NodeContext = {
      node: {
        id: 'condition1',
        type: 'condition',
        position: { x: 0, y: 0 },
        data: {
          label: 'Test Condition',
          // Using optional chaining: when googleSheets1 is undefined, 
          // googleSheets1?.hasNewData returns undefined, and undefined === true is false
          // But googleSheets1 === undefined is true, so the || should short-circuit
          condition: 'googleSheets1 === undefined || googleSheets1?.hasNewData === true',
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
    // The first part (googleSheets1 === undefined) is true, so || short-circuits to true
    expect(result.output).toEqual({
      condition: 'googleSheets1 === undefined || googleSheets1?.hasNewData === true',
      result: true,
      evaluated: true,
    });
  });

  it('should handle condition with string comparison', async () => {
    const node = new ConditionNode();
    const context: NodeContext = {
      node: {
        id: 'condition1',
        type: 'condition',
        position: { x: 0, y: 0 },
        data: {
          label: 'Test Condition',
          condition: 'httpRequest1.statusText === "OK"',
        },
      },
      state: {
        input: {},
        nodeResults: {},
      },
      previousResults: {
        httpRequest1: {
          success: true,
          output: {
            statusText: 'OK',
          },
        },
      },
    };

    const result = await node.execute(context);

    expect(result.success).toBe(true);
    expect(result.output).toEqual({
      condition: 'httpRequest1.statusText === "OK"',
      result: true,
      evaluated: true,
    });
  });

  it('should handle condition with template interpolation {{variable}}', async () => {
    const node = new ConditionNode();
    const context: NodeContext = {
      node: {
        id: 'condition1',
        type: 'condition',
        position: { x: 0, y: 0 },
        data: {
          label: 'Test Condition',
          condition: '{{httpRequest1.status}} === 200',
        },
      },
      state: {
        input: {},
        nodeResults: {},
      },
      previousResults: {
        httpRequest1: {
          success: true,
          output: {
            status: 200,
          },
        },
      },
    };

    const result = await node.execute(context);

    expect(result.success).toBe(true);
    expect(result.output).toEqual({
      condition: '{{httpRequest1.status}} === 200',
      result: true,
      evaluated: true,
    });
  });

  it('should handle condition with template interpolation and nested property', async () => {
    const node = new ConditionNode();
    const context: NodeContext = {
      node: {
        id: 'condition1',
        type: 'condition',
        position: { x: 0, y: 0 },
        data: {
          label: 'Test Condition',
          condition: '{{googleSheets1.hasNewData}} === true',
        },
      },
      state: {
        input: {},
        nodeResults: {},
      },
      previousResults: {
        googleSheets1: {
          success: true,
          output: {
            hasNewData: true,
          },
        },
      },
    };

    const result = await node.execute(context);

    expect(result.success).toBe(true);
    expect(result.output).toEqual({
      condition: '{{googleSheets1.hasNewData}} === true',
      result: true,
      evaluated: true,
    });
  });
});
