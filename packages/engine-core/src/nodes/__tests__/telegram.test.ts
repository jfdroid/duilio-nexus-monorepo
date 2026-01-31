/**
 * Telegram Node Tests
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { TelegramNode } from '../telegram';
import type { NodeContext, ExecutionState } from '../../state/types';
import type { TelegramNode as TelegramNodeType } from '@nexus/shared-types';
import axios from 'axios';

vi.mock('axios');
const mockedAxios = vi.mocked(axios);

describe('TelegramNode', () => {
  let node: TelegramNode;
  let context: NodeContext;

  beforeEach(() => {
    node = new TelegramNode();
    context = {
      node: {
        id: 'telegram1',
        type: 'telegram',
        position: { x: 0, y: 0 },
        data: {
          label: 'Send Telegram',
          botToken: '123456:ABC-DEF',
          chatId: '123456789',
          message: 'Hello {{input.name}}',
          parseMode: 'HTML',
        },
      },
      state: {
        input: { name: 'World' },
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

  it('should send message successfully', async () => {
    mockedAxios.post.mockResolvedValueOnce({
      data: {
        ok: true,
        result: {
          message_id: 123,
          chat: { id: 123456789, type: 'private' },
        },
      },
    });

    const result = await node.execute(context);

    expect(result.success).toBe(true);
    expect(mockedAxios.post).toHaveBeenCalledWith(
      'https://api.telegram.org/bot123456:ABC-DEF/sendMessage',
      {
        chat_id: '123456789',
        text: 'Hello World',
        parse_mode: 'HTML',
      },
      { timeout: 10000 }
    );
  });

  it('should interpolate variables in message', async () => {
    mockedAxios.post.mockResolvedValueOnce({
      data: { ok: true, result: { message_id: 123 } },
    });

    context.state.nodeResults = {
      httpRequest1: { data: { user: 'John' } },
    };
    (context.node.data as TelegramNodeType['data']).message = 'User: {{httpRequest1.data.user}}';

    await node.execute(context);

    expect(mockedAxios.post).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({
        text: 'User: John',
      }),
      expect.any(Object)
    );
  });

  it('should handle API errors', async () => {
    mockedAxios.post.mockRejectedValueOnce({
      response: {
        data: { description: 'Invalid bot token' },
      },
      message: 'Request failed',
    });

    const result = await node.execute(context);

    expect(result.success).toBe(false);
    expect(result.error?.message).toContain('Invalid bot token');
  });
});
