/**
 * Loop Node - Iterate over arrays and execute sub-workflow for each item
 */

import { BaseNode } from './base';
import type { NodeContext, NodeResult } from '../state/types';
// import { interpolateTemplate } from '../utils/template'; // Not used currently

export interface LoopNodeData {
  label: string;
  arraySource: string; // Path to array, e.g., "database1.rows" or "input.items"
  itemVariable: string; // Variable name for current item, e.g., "item" or "lead"
  indexVariable?: string; // Variable name for current index, e.g., "index"
}

export class LoopNode extends BaseNode {
  async execute(context: NodeContext): Promise<NodeResult> {
    const nodeData = this.getNodeData<LoopNodeData>(context);
    
    try {
      // Get array from previous results or input
      const arrayPath = nodeData.arraySource.split('.');
      let array: unknown[] = [];
      
      if (arrayPath[0] === 'input') {
        // Get from input
        const input = context.state.input as Record<string, unknown>;
        let current: unknown = input;
        
        for (let i = 1; i < arrayPath.length; i++) {
          if (current && typeof current === 'object' && arrayPath[i] in current) {
            current = (current as Record<string, unknown>)[arrayPath[i]];
          } else {
            throw new Error(`Path ${nodeData.arraySource} not found in input`);
          }
        }
        
        if (Array.isArray(current)) {
          array = current;
        } else {
          throw new Error(`Value at ${nodeData.arraySource} is not an array`);
        }
      } else {
        // Get from previous results
        const nodeId = arrayPath[0];
        const result = context.previousResults[nodeId];
        
        // Check if result is a NodeResult object
        if (!result || (typeof result === 'object' && 'success' in result && !(result as any).success)) {
          throw new Error(`Node ${nodeId} result not found or failed`);
        }
        
        // Extract output from NodeResult if needed
        let current: unknown;
        if (result && typeof result === 'object' && 'output' in result) {
          current = (result as { output?: unknown }).output;
        } else {
          current = result;
        }
        
        for (let i = 1; i < arrayPath.length; i++) {
          if (current && typeof current === 'object' && arrayPath[i] in current) {
            current = (current as Record<string, unknown>)[arrayPath[i]];
          } else {
            throw new Error(`Path ${nodeData.arraySource} not found in node ${nodeId} result`);
          }
        }
        
        if (Array.isArray(current)) {
          array = current;
        } else {
          throw new Error(`Value at ${nodeData.arraySource} is not an array`);
        }
      }
      
      if (array.length === 0) {
        return this.createSuccessResult({
          itemsProcessed: 0,
          results: [],
          message: 'Array is empty, no items to process',
        });
      }
      
      // Process each item
      const results: unknown[] = [];
      const errors: Array<{ index: number; item: unknown; error: string }> = [];
      
      // Store array info in state for reference
      context.state.nodeResults[context.node.id] = {
        arrayLength: array.length,
        arraySource: nodeData.arraySource,
      };
      
      for (let i = 0; i < array.length; i++) {
        const item = array[i];
        
        try {
          // Create context for this iteration - this will be available to next nodes
          const itemContext = {
            ...context.state.input,
            [nodeData.itemVariable]: item,
            ...(nodeData.indexVariable ? { [nodeData.indexVariable]: i } : {}),
          };
          
          // Store item in state for next nodes to access via template interpolation
          // This allows nodes after loop to use {{item}}, {{index}}, etc.
          context.state.nodeResults[nodeData.itemVariable] = item;
          if (nodeData.indexVariable) {
            context.state.nodeResults[nodeData.indexVariable] = i;
          }
          
          // Also store in a loop-specific key for reference
          context.state.nodeResults[`${context.node.id}_item_${i}`] = {
            item,
            index: i,
            itemContext,
          };
          
          results.push({
            index: i,
            item,
            success: true,
          });
        } catch (error) {
          const errorMsg = error instanceof Error ? error.message : 'Unknown error';
          errors.push({
            index: i,
            item,
            error: errorMsg,
          });
          results.push({
            index: i,
            item,
            success: false,
            error: errorMsg,
          });
        }
      }
      
      // Return result with special flag to indicate loop execution
      // The GraphBuilder will handle executing subsequent nodes for each item
      return this.createSuccessResult({
        itemsProcessed: array.length,
        successful: results.filter(r => (r as any).success).length,
        failed: errors.length,
        results,
        errors: errors.length > 0 ? errors : undefined,
        _isLoop: true, // Special flag for GraphBuilder
        _loopArray: array, // Store array for GraphBuilder to iterate
        _loopItemVariable: nodeData.itemVariable,
        _loopIndexVariable: nodeData.indexVariable,
      });
    } catch (error) {
      return this.createErrorResult(
        `Loop execution error: ${error instanceof Error ? error.message : 'Unknown error'}`,
        error instanceof Error ? error.stack : undefined
      );
    }
  }
}
