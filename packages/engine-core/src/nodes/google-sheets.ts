/**
 * Google Sheets Node - Read data from Google Sheets
 * Supports reading data via Google Sheets API or public CSV export
 */

import axios from 'axios';
import { BaseNode } from './base';
import type { NodeContext, NodeResult } from '../state/types';
import { interpolateTemplate } from '../utils/template';

export interface GoogleSheetsNodeData {
  label?: string;
  spreadsheetUrl: string;
  sheetName?: string;
  range?: string;
  apiKey?: string;
  method: 'api' | 'csv';
  lastRowId?: string;
}

export class GoogleSheetsNode extends BaseNode {
  async execute(context: NodeContext): Promise<NodeResult> {
    const nodeData = this.getNodeData<GoogleSheetsNodeData>(context);
    
    try {
      // Interpolate variables
      const spreadsheetUrl = interpolateTemplate(nodeData.spreadsheetUrl, {
        ...context.state.nodeResults,
        input: context.state.input,
      }).trim();
      
      // Validate URL
      if (!spreadsheetUrl || spreadsheetUrl.length === 0) {
        return this.createErrorResult(
          'URL da planilha Google Sheets não pode estar vazia. Por favor, configure a URL no bloco.',
          undefined
        );
      }
      
      // Validate URL format
      try {
        new URL(spreadsheetUrl);
      } catch {
        return this.createErrorResult(
          `URL da planilha inválida: "${spreadsheetUrl}". Use uma URL completa do Google Sheets (ex: https://docs.google.com/spreadsheets/d/SPREADSHEET_ID/edit)`,
          undefined
        );
      }
      
      const sheetName = nodeData.sheetName 
        ? interpolateTemplate(nodeData.sheetName, {
            ...context.state.nodeResults,
            input: context.state.input,
          }).trim()
        : undefined;
      const range = nodeData.range || 'A:Z';
      const apiKey = nodeData.apiKey 
        ? interpolateTemplate(nodeData.apiKey, {
            ...context.state.nodeResults,
            input: context.state.input,
          }).trim()
        : undefined;

      let newRows: any[] = [];
      let allRows: any[] = [];

      if (nodeData.method === 'api' && apiKey) {
        // Use Google Sheets API
        const spreadsheetId = this.extractSpreadsheetId(spreadsheetUrl);
        const rangeParam = sheetName ? `${sheetName}!${range}` : range;
        
        const apiUrl = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${rangeParam}`;
        
        const response = await axios.get(apiUrl, {
          params: {
            key: apiKey,
          },
          timeout: 30000,
        });

        const values = response.data.values || [];
        
        if (values.length === 0) {
          return this.createSuccessResult({
            rows: [],
            newRows: [],
            rowCount: 0,
            hasNewData: false,
          });
        }

        // First row is headers
        const headers = values[0];
        allRows = values.slice(1).map((row: any[], index: number) => {
          const rowObj: Record<string, any> = {
            _rowIndex: index + 2, // +2 because index starts at 0 and we skip header
            _rowId: `row-${index + 2}`,
          };
          headers.forEach((header: string, colIndex: number) => {
            rowObj[header] = row[colIndex] || '';
          });
          return rowObj;
        });

        // Check for new rows
        const previousResult = context.state.nodeResults[context.node.id] as { lastRowId?: string } | undefined;
        const lastRowId = nodeData.lastRowId || previousResult?.lastRowId;
        
        let detectionInfo = {
          previousLastRowId: lastRowId || 'none',
          currentTotalRows: allRows.length,
          newRowsDetected: 0,
          detectionMethod: 'comparison',
        };
        
        if (lastRowId) {
          const lastRowIndex = allRows.findIndex((row: any) => row._rowId === lastRowId);
          if (lastRowIndex >= 0 && lastRowIndex < allRows.length - 1) {
            newRows = allRows.slice(lastRowIndex + 1);
            detectionInfo.newRowsDetected = newRows.length;
          } else if (lastRowIndex === -1) {
            // Last row ID not found, consider all rows as new
            newRows = allRows;
            detectionInfo.newRowsDetected = allRows.length;
            detectionInfo.detectionMethod = 'full_scan';
          }
        } else {
          // First time, no new rows
          newRows = [];
          detectionInfo.detectionMethod = 'first_run';
        }

        const currentLastRowId = allRows.length > 0 ? allRows[allRows.length - 1]._rowId : undefined;

        // Log detection info for monitoring (will be logged by worker-engine)
        // The detectionInfo is included in the result for monitoring purposes

        return this.createSuccessResult({
          rows: allRows,
          newRows: newRows,
          rowCount: allRows.length,
          newRowCount: newRows.length,
          hasNewData: newRows.length > 0,
          headers: headers,
          lastRowId: currentLastRowId,
          detectionInfo, // Include detection info for monitoring
        });

      } else {
        // Use CSV export (public sheets only)
        let csvUrl: string;
        try {
          // Try to convert to CSV export URL
          if (spreadsheetUrl.includes('/spreadsheets/d/')) {
            // Standard Google Sheets URL format
            csvUrl = spreadsheetUrl.replace(/\/edit.*$/, '/export?format=csv&gid=0');
            // If replace didn't work, try extracting ID
            if (csvUrl === spreadsheetUrl) {
              const spreadsheetId = this.extractSpreadsheetId(spreadsheetUrl);
              csvUrl = `https://docs.google.com/spreadsheets/d/${spreadsheetId}/export?format=csv&gid=0`;
            }
          } else if (spreadsheetUrl.includes('/d/')) {
            // Short format URL
            csvUrl = spreadsheetUrl.replace(/\/edit.*$/, '/export?format=csv&gid=0');
            if (csvUrl === spreadsheetUrl) {
              const spreadsheetId = this.extractSpreadsheetId(spreadsheetUrl);
              csvUrl = `https://docs.google.com/spreadsheets/d/${spreadsheetId}/export?format=csv&gid=0`;
            }
          } else {
            // Try to extract ID and build URL from scratch
            const spreadsheetId = this.extractSpreadsheetId(spreadsheetUrl);
            csvUrl = `https://docs.google.com/spreadsheets/d/${spreadsheetId}/export?format=csv&gid=0`;
          }
          
          // Validate the generated CSV URL
          if (!csvUrl || csvUrl.trim().length === 0) {
            throw new Error('URL CSV gerada está vazia');
          }
          
          // Validate URL format
          const urlObj = new URL(csvUrl);
          if (!urlObj.protocol.startsWith('http')) {
            throw new Error(`URL CSV inválida (protocolo não HTTP): ${csvUrl}`);
          }
        } catch (error) {
          return this.createErrorResult(
            `Erro ao processar URL da planilha: ${error instanceof Error ? error.message : 'URL inválida'}. Verifique se a URL está no formato correto: https://docs.google.com/spreadsheets/d/SPREADSHEET_ID/edit. URL recebida: "${spreadsheetUrl}"`,
            error instanceof Error ? error.stack : undefined
          );
        }
        
        const response = await axios.get(csvUrl, {
          timeout: 30000,
          responseType: 'text',
        });

        const lines = response.data.split('\n').filter((line: string) => line.trim());
        if (lines.length === 0) {
          return this.createSuccessResult({
            rows: [],
            newRows: [],
            rowCount: 0,
            hasNewData: false,
          });
        }

        // Parse CSV
        const headers = this.parseCSVLine(lines[0]);
        allRows = lines.slice(1).map((line: string, index: number) => {
          const values = this.parseCSVLine(line);
          const rowObj: Record<string, any> = {
            _rowIndex: index + 2,
            _rowId: `row-${index + 2}`,
          };
          headers.forEach((header: string, colIndex: number) => {
            rowObj[header] = values[colIndex] || '';
          });
          return rowObj;
        });

        // Check for new rows
        const previousResult = context.state.nodeResults[context.node.id] as { lastRowId?: string } | undefined;
        const lastRowId = nodeData.lastRowId || previousResult?.lastRowId;
        
        let detectionInfo = {
          previousLastRowId: lastRowId || 'none',
          currentTotalRows: allRows.length,
          newRowsDetected: 0,
          detectionMethod: 'comparison',
        };
        
        if (lastRowId) {
          const lastRowIndex = allRows.findIndex((row: any) => row._rowId === lastRowId);
          if (lastRowIndex >= 0 && lastRowIndex < allRows.length - 1) {
            newRows = allRows.slice(lastRowIndex + 1);
            detectionInfo.newRowsDetected = newRows.length;
          } else if (lastRowIndex === -1) {
            newRows = allRows;
            detectionInfo.newRowsDetected = allRows.length;
            detectionInfo.detectionMethod = 'full_scan';
          }
        } else {
          newRows = [];
          detectionInfo.detectionMethod = 'first_run';
        }

        const currentLastRowId = allRows.length > 0 ? allRows[allRows.length - 1]._rowId : undefined;

        // Log detection info for monitoring (will be logged by worker-engine)
        // The detectionInfo is included in the result for monitoring purposes

        return this.createSuccessResult({
          rows: allRows,
          newRows: newRows,
          rowCount: allRows.length,
          newRowCount: newRows.length,
          hasNewData: newRows.length > 0,
          headers: headers,
          lastRowId: currentLastRowId,
          detectionInfo, // Include detection info for monitoring
        });
      }
    } catch (error) {
      if (axios.isAxiosError(error)) {
        return this.createErrorResult(
          `Google Sheets error: ${error.response?.data?.error?.message || error.message}`,
          error.stack
        );
      }
      
      return this.createErrorResult(
        'Unknown Google Sheets error',
        error instanceof Error ? error.stack : undefined
      );
    }
  }

  private extractSpreadsheetId(url: string): string {
    // Extract spreadsheet ID from various Google Sheets URL formats
    const patterns = [
      /\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/,
      /\/d\/([a-zA-Z0-9-_]+)/,
      /id=([a-zA-Z0-9-_]+)/,
    ];

    for (const pattern of patterns) {
      const match = url.match(pattern);
      if (match && match[1]) {
        return match[1];
      }
    }

    throw new Error('Could not extract spreadsheet ID from URL');
  }

  private parseCSVLine(line: string): string[] {
    const result: string[] = [];
    let current = '';
    let inQuotes = false;

    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      
      if (char === '"') {
        if (inQuotes && line[i + 1] === '"') {
          current += '"';
          i++; // Skip next quote
        } else {
          inQuotes = !inQuotes;
        }
      } else if (char === ',' && !inQuotes) {
        result.push(current.trim());
        current = '';
      } else {
        current += char;
      }
    }
    
    result.push(current.trim());
    return result;
  }
}
