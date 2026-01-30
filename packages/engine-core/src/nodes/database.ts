/**
 * Database Node - Execute SQL queries
 */

import { Pool } from 'pg';
import { BaseNode } from './base';
import type { NodeContext, NodeResult } from '../state/types';
import type { DatabaseNode as DatabaseNodeType } from '@nexus/shared-types';
import { interpolateTemplate } from '../utils/template';

export class DatabaseNode extends BaseNode {
  async execute(context: NodeContext): Promise<NodeResult> {
    const nodeData = this.getNodeData<DatabaseNodeType['data']>(context);
    
    let pool: Pool | null = null;
    
    try {
      // Interpolate connection string and query
      const connectionString = interpolateTemplate(nodeData.connectionString, {
        ...context.state.nodeResults,
        input: context.state.input,
      });
      const query = interpolateTemplate(nodeData.query, {
        ...context.state.nodeResults,
        input: context.state.input,
      });

      // Create connection pool
      pool = new Pool({
        connectionString: connectionString,
        max: 1, // Use single connection for workflow execution
      });

      // Execute query based on operation type
      let result;
      
      switch (nodeData.operation) {
        case 'select':
          result = await pool.query(query);
          return this.createSuccessResult({
            rows: result.rows,
            rowCount: result.rowCount,
            columns: result.fields?.map(f => f.name) || [],
          });
          
        case 'insert':
        case 'update':
        case 'delete':
          result = await pool.query(query);
          return this.createSuccessResult({
            rowCount: result.rowCount,
            command: result.command,
            affectedRows: result.rowCount || 0,
          });
          
        default:
          throw new Error(`Unsupported database operation: ${nodeData.operation}`);
      }
    } catch (error) {
      return this.createErrorResult(
        `Database error: ${error instanceof Error ? error.message : 'Unknown error'}`,
        error instanceof Error ? error.stack : undefined
      );
    } finally {
      // Close connection pool
      if (pool) {
        await pool.end();
      }
    }
  }
}
