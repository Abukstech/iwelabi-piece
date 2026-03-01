import { createAction, Property } from '@activepieces/pieces-framework';
import { readFileSync, existsSync, unlinkSync } from 'fs';
import { basename, resolve } from 'path';

export const getResultFile = createAction({
  name: 'get_result_file',
  displayName: 'Get Result File',
  description: 'Retrieves the reconciliation result Excel file',
  props: {
    matchResult: Property.Json({
      displayName: 'Match Records Result',
      description: 'Output from "Match Records" action',
      required: true,
    }),
  },
  async run(context) {
    try {
      const matchResult = context.propsValue.matchResult as any;
      
      if (!matchResult.success || !matchResult.result?.outcome?.filePath) {
        throw new Error('Invalid match result or no file path found');
      }

      let filePath = matchResult.result.outcome.filePath;
      
      // Resolve relative paths
      if (!filePath.startsWith('/')) {
        filePath = resolve(process.cwd(), filePath);
      }
      
      // Check if file exists
      if (!existsSync(filePath)) {
        throw new Error(`File not found: ${filePath}`);
      }

      // 1. Read the file into a Buffer
      const fileBuffer = readFileSync(filePath);
      const fileName = basename(filePath);

      // 2. USE THE ACTIVEPIECES FILE SERVICE
      // This stores the file in Activepieces and returns a reference
      // that Google Drive understands perfectly.
      const fileReference = await context.files.write({
        fileName: fileName,
        data: fileBuffer,
      });

      // 3. Clean up the temporary local file on disk
      try {
        unlinkSync(filePath);
      } catch (cleanupError) {
        console.warn('Failed to cleanup result file:', cleanupError);
      }

      // 4. Return the file reference directly
      return fileReference;

    } catch (error: any) {
      // It is better to throw or return a structured error
      return {
        success: false,
        error: error.message,
      };
    }
  },
});