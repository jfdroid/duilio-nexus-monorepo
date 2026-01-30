import { describe, it, expect, vi, beforeEach } from 'vitest';
import { EmailNode } from '../email';
import type { NodeContext } from '../../state/types';

// Mock nodemailer
vi.mock('nodemailer', () => {
  const mockTransporter = {
    sendMail: vi.fn(),
  };
  
  return {
    default: {
      createTransport: vi.fn(() => mockTransporter),
    },
    mockTransporter,
  };
});

import nodemailer from 'nodemailer';

describe('EmailNode', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should send email successfully', async () => {
    const { mockTransporter } = nodemailer as any;
    mockTransporter.sendMail.mockResolvedValue({ messageId: 'test-id' });

    const node = new EmailNode();
    const context: NodeContext = {
      node: {
        id: 'email-1',
        type: 'email',
        position: { x: 0, y: 0 },
        data: {
          label: 'Test Email',
          smtpHost: 'smtp.gmail.com',
          smtpPort: 587,
          smtpUser: 'test@example.com',
          smtpPassword: 'password',
          from: 'test@example.com',
          to: 'recipient@example.com',
          subject: 'Test Subject',
          body: 'Test Body',
          isHtml: false,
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
    expect(mockTransporter.sendMail).toHaveBeenCalledWith({
      from: 'test@example.com',
      to: 'recipient@example.com',
      subject: 'Test Subject',
      text: 'Test Body',
    });
  });

  it('should interpolate template variables', async () => {
    const { mockTransporter } = nodemailer as any;
    mockTransporter.sendMail.mockResolvedValue({ messageId: 'test-id' });

    const node = new EmailNode();
    const context: NodeContext = {
      node: {
        id: 'email-1',
        type: 'email',
        position: { x: 0, y: 0 },
        data: {
          label: 'Test Email',
          smtpHost: 'smtp.gmail.com',
          smtpPort: 587,
          smtpUser: 'test@example.com',
          smtpPassword: 'password',
          from: 'test@example.com',
          to: '{{input.email}}',
          subject: 'Hello {{input.name}}',
          body: 'Your order {{input.orderId}} is ready',
          isHtml: false,
        },
      },
      state: {
        input: {
          email: 'user@example.com',
          name: 'John',
          orderId: '12345',
        },
        nodeResults: {},
      },
      previousResults: {},
    };

    const result = await node.execute(context);

    expect(result.success).toBe(true);
    expect(mockTransporter.sendMail).toHaveBeenCalledWith({
      from: 'test@example.com',
      to: 'user@example.com',
      subject: 'Hello John',
      text: 'Your order 12345 is ready',
    });
  });

  it('should handle HTML emails', async () => {
    const { mockTransporter } = nodemailer as any;
    mockTransporter.sendMail.mockResolvedValue({ messageId: 'test-id' });

    const node = new EmailNode();
    const context: NodeContext = {
      node: {
        id: 'email-1',
        type: 'email',
        position: { x: 0, y: 0 },
        data: {
          label: 'Test Email',
          smtpHost: 'smtp.gmail.com',
          smtpPort: 587,
          smtpUser: 'test@example.com',
          smtpPassword: 'password',
          from: 'test@example.com',
          to: 'recipient@example.com',
          subject: 'Test Subject',
          body: '<h1>Test HTML</h1>',
          isHtml: true,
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
    expect(mockTransporter.sendMail).toHaveBeenCalledWith({
      from: 'test@example.com',
      to: 'recipient@example.com',
      subject: 'Test Subject',
      html: '<h1>Test HTML</h1>',
    });
  });

  it('should handle email errors', async () => {
    const { mockTransporter } = nodemailer as any;
    mockTransporter.sendMail.mockRejectedValue(new Error('SMTP Error'));

    const node = new EmailNode();
    const context: NodeContext = {
      node: {
        id: 'email-1',
        type: 'email',
        position: { x: 0, y: 0 },
        data: {
          label: 'Test Email',
          smtpHost: 'smtp.gmail.com',
          smtpPort: 587,
          smtpUser: 'test@example.com',
          smtpPassword: 'password',
          from: 'test@example.com',
          to: 'recipient@example.com',
          subject: 'Test Subject',
          body: 'Test Body',
          isHtml: false,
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
    expect(result.error?.message).toContain('SMTP Error');
  });
});
