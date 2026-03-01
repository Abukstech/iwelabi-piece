import { createAction, Property } from '@activepieces/pieces-framework';
import { writeFileSync, unlinkSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { ensureExcelizeWasmPath } from '../utils/ensure-excelize-wasm';

export const processExcelFile = createAction({
  name: 'process_excel_file',
  displayName: 'Process Excel File',
  description: 'Processes an XLSX file and extracts sheet data for reconciliation',
  props: {
    file: Property.File({
      displayName: 'Excel File',
      description: 'The XLSX file to process',
      required: true,
    }),
  },
  async run(context) {
    let tempFilePath: string | null = null;
    
    try {
      await ensureExcelizeWasmPath();
      // Dynamic import to load ESM module
      const loadDynamic = new Function('modulePath', 'return import(modulePath)');
      
      const reconEngine = await loadDynamic('@TechGen-Africa/icl-recon-engine');
      
      const handleFile = reconEngine.handleFile;
      
      // Convert base64 to buffer
      const fileBuffer = Buffer.from(context.propsValue.file.base64, 'base64');
      
      // Write buffer to a temporary file
      const tempFileName = `temp-${Date.now()}-${context.propsValue.file.filename || 'file.xlsx'}`;
      tempFilePath = join(tmpdir(), tempFileName);
      writeFileSync(tempFilePath, fileBuffer);
      
      // Now pass the file path to handleFile
      const result = await handleFile(tempFilePath);

      const sheets = Object.keys(result.workbookData).map(sheetName => {
        const sheet = result.workbookData[sheetName];
        const rows = sheet.sheetData || sheet.rows || [];
        
        return {
          name: sheetName,
          rowCount: rows.length,
          range: sheet.range,
          numericColumns: sheet.numericColumns || [],
          textColumns: sheet.textColumns || [],
          dateColumns: sheet.dateColumns || [],
        };
      });

      return {
        success: true,
        fileName: result.fileName,
        fileExtension: result.fileExtension,
        sheets,
        _internal: {
          workbookData: result.workbookData,
          workbook: result.workbook,
          excelizeAPI: result.excelizeAPI,
        },
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.message,
        stack: error.stack,
      };
    } finally {
      // Clean up temporary file
      if (tempFilePath) {
        try {
          unlinkSync(tempFilePath);
        } catch (cleanupError) {
          console.warn('Failed to cleanup temp file:', cleanupError);
        }
      }
    }
  },
});
