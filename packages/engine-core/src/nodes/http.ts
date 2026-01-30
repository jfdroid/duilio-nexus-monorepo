/**
 * HTTP Request node
 */

import axios, { type AxiosRequestConfig } from 'axios';
import { BaseNode } from './base';
import type { NodeContext, NodeResult } from '../state/types';
import type { HttpNode as HttpNodeType } from '@nexus/shared-types';

export class HttpNode extends BaseNode {
  async execute(context: NodeContext): Promise<NodeResult> {
    const nodeData = this.getNodeData<HttpNodeType['data']>(context);
    
    try {
      const config: AxiosRequestConfig = {
        method: nodeData.method,
        url: nodeData.url,
        headers: nodeData.headers || {},
        timeout: nodeData.timeout ? nodeData.timeout * 1000 : 30000, // Convert to ms
      };

      // Handle body for POST, PUT, PATCH
      if (['POST', 'PUT', 'PATCH'].includes(nodeData.method)) {
        if (nodeData.body) {
          if (typeof nodeData.body === 'string') {
            try {
              // Try to parse as JSON
              config.data = JSON.parse(nodeData.body);
            } catch {
              // If not JSON, use as string
              config.data = nodeData.body;
            }
          } else {
            config.data = nodeData.body;
          }
        }
      }

      const response = await axios(config);

      return this.createSuccessResult({
        status: response.status,
        statusText: response.statusText,
        headers: response.headers,
        data: response.data,
      });
    } catch (error) {
      if (axios.isAxiosError(error)) {
        return this.createErrorResult(
          error.message,
          error.stack
        );
      }
      
      return this.createErrorResult(
        'Unknown HTTP error',
        error instanceof Error ? error.stack : undefined
      );
    }
  }
}
