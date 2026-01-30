/**
 * Email Node - Send email via SMTP
 */

import nodemailer from 'nodemailer';
import { BaseNode } from './base';
import type { NodeContext, NodeResult } from '../state/types';
import type { EmailNode as EmailNodeType } from '@nexus/shared-types';
import { interpolateTemplate } from '../utils/template';

export class EmailNode extends BaseNode {
  async execute(context: NodeContext): Promise<NodeResult> {
    const nodeData = this.getNodeData<EmailNodeType['data']>(context);
    
    try {
      // Interpolate variables
      const smtpPassword = interpolateTemplate(nodeData.smtpPassword, {
        ...context.state.nodeResults,
        input: context.state.input,
      });
      const to = interpolateTemplate(nodeData.to, {
        ...context.state.nodeResults,
        input: context.state.input,
      });
      const subject = interpolateTemplate(nodeData.subject, {
        ...context.state.nodeResults,
        input: context.state.input,
      });
      const body = interpolateTemplate(nodeData.body, {
        ...context.state.nodeResults,
        input: context.state.input,
      });

      // Create transporter
      const transporter = nodemailer.createTransport({
        host: nodeData.smtpHost,
        port: nodeData.smtpPort,
        secure: nodeData.smtpPort === 465, // true for 465, false for other ports
        auth: {
          user: nodeData.smtpUser,
          pass: smtpPassword,
        },
      });

      // Send email
      const info = await transporter.sendMail({
        from: nodeData.from,
        to: to,
        subject: subject,
        text: nodeData.isHtml ? undefined : body,
        html: nodeData.isHtml ? body : undefined,
      });

      return this.createSuccessResult({
        messageId: info.messageId,
        sent: true,
        response: info.response,
      });
    } catch (error) {
      return this.createErrorResult(
        `Email error: ${error instanceof Error ? error.message : 'Unknown error'}`,
        error instanceof Error ? error.stack : undefined
      );
    }
  }
}
