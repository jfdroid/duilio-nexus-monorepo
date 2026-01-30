/**
 * File Operations Node - Read, write, append, or delete files
 */

import * as fs from 'fs/promises';
// import * as path from 'path'; // Not used currently
import { BaseNode } from './base';
import type { NodeContext, NodeResult } from '../state/types';
import type { FileNode as FileNodeType } from '@nexus/shared-types';
import { interpolateTemplate } from '../utils/template';

export class FileNode extends BaseNode {
  async execute(context: NodeContext): Promise<NodeResult> {
    const nodeData = this.getNodeData<FileNodeType['data']>(context);
    
    try {
      // Interpolate file path and content
      const filePath = interpolateTemplate(nodeData.filePath, {
        ...context.state.nodeResults,
        input: context.state.input,
      });
      const content = nodeData.content 
        ? interpolateTemplate(nodeData.content, {
            ...context.state.nodeResults,
            input: context.state.input,
          })
        : undefined;
      
      const encoding = nodeData.encoding || 'utf8';

      switch (nodeData.operation) {
        case 'read':
          const readData = await fs.readFile(filePath, encoding);
          return this.createSuccessResult({
            content: readData,
            filePath: filePath,
            size: (await fs.stat(filePath)).size,
          });
          
        case 'write':
          if (!content) {
            throw new Error('Content is required for write operation');
          }
          await fs.writeFile(filePath, content, encoding);
          return this.createSuccessResult({
            written: true,
            filePath: filePath,
            size: content.length,
          });
          
        case 'append':
          if (!content) {
            throw new Error('Content is required for append operation');
          }
          await fs.appendFile(filePath, content, encoding);
          return this.createSuccessResult({
            appended: true,
            filePath: filePath,
            appendedSize: content.length,
          });
          
        case 'delete':
          await fs.unlink(filePath);
          return this.createSuccessResult({
            deleted: true,
            filePath: filePath,
          });
          
        default:
          throw new Error(`Unsupported file operation: ${nodeData.operation}`);
      }
    } catch (error) {
      return this.createErrorResult(
        `File operation error: ${error instanceof Error ? error.message : 'Unknown error'}`,
        error instanceof Error ? error.stack : undefined
      );
    }
  }
}
