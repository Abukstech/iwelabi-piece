import { createAction, Property } from '@activepieces/pieces-framework';
import type { ProcessedFileData } from '../types';
import { ensureExcelizeWasmPath } from '../utils/ensure-excelize-wasm';

export const matchRecords = createAction({
  name: 'match_records',
  displayName: 'Match Records (Reconciliation)',
  description: 'Reconciles records between two sheets from an Excel file',
  props: {
    processedFile: Property.Json({
      displayName: 'Processed File Data',
      description: 'Output from "Process Excel File" action',
      required: true,
    }),
    sheet1Name: Property.ShortText({
      displayName: 'First Sheet Name',
      description: 'Name of the first sheet to reconcile',
      required: true,
    }),
    sheet2Name: Property.ShortText({
      displayName: 'Second Sheet Name',
      description: 'Name of the second sheet to reconcile',
      required: true,
    }),
    matchingType: Property.StaticDropdown({
      displayName: 'Matching Type',
      description: 'Type of matching algorithm to use',
      required: true,
      options: {
        options: [
          { label: 'Keywords', value: 'keywords' },
          { label: 'AI Narrations', value: 'narrations' },
        ],
      },
      defaultValue: 'keywords',
    }),
    description: Property.LongText({
      displayName: 'Description',
      description: 'Description of this reconciliation',
      required: false,
    }),
    userSuppliedSignals: Property.LongText({
      displayName: 'Custom Matching Signals',
      description: 'Optional custom signals for matching (advanced)',
      required: false,
    }),
  },
  async run(context) {
    try {
      await ensureExcelizeWasmPath();
      const loadDynamic = new Function('modulePath', 'return import(modulePath)');
      const reconEngine = await loadDynamic('@TechGen-Africa/icl-recon-engine');
      const matchReconRecords = reconEngine.matchRecords;
      
      const { processedFile, sheet1Name, sheet2Name, matchingType, description, userSuppliedSignals } = context.propsValue;
      
      const fileData = processedFile as unknown as ProcessedFileData;
      
      if (!fileData.success || !fileData._internal) {
        throw new Error('Invalid processed file data');
      }
      
      const workbookData = fileData._internal.workbookData;
      const sheet1 = workbookData[sheet1Name];
      const sheet2 = workbookData[sheet2Name];

      if (!sheet1 || !sheet2) {
        throw new Error(`Sheet not found. Available: ${Object.keys(workbookData).join(', ')}`);
      }

      const sheet1Data = sheet1.sheetData || sheet1.rows || [];
      const sheet2Data = sheet2.sheetData || sheet2.rows || [];

      const textCols1 = (sheet1.textColumns || []).filter(c => c.index >= 0);
      const textCols2 = (sheet2.textColumns || []).filter(c => c.index >= 0);
      const numCols1 = (sheet1.numericColumns || []).filter(c => c.index >= 0);
      const numCols2 = (sheet2.numericColumns || []).filter(c => c.index >= 0);
      const dateCols1 = (sheet1.dateColumns || []).filter(c => c.index >= 0);
      const dateCols2 = (sheet2.dateColumns || []).filter(c => c.index >= 0);

      const narrationCol1 = textCols1[0]?.index ?? 1;
      const narrationCol2 = textCols2[0]?.index ?? 1;
      const amountCol1 = numCols1[0]?.index ?? 2;
      const amountCol2 = numCols2[0]?.index ?? 2;
      const dateCol1 = dateCols1[0]?.index ?? -1;
      const dateCol2 = dateCols2[0]?.index ?? -1;

      const hasDoubleMoney1 = numCols1.length >= 2;
      const hasDoubleMoney2 = numCols2.length >= 2;

      const sheetValues = [
        {
          tableName0: sheet1Name,
          tableRange0: sheet1.range,
          gridRange0: sheet1.range,
          colsIndicesOffset0: sheet1.colsIndicesOffset || 0,
          sheetData0: sheet1Data,
          narrationColumn0: narrationCol1,
          singleAmountField0: hasDoubleMoney1 ? -1 : amountCol1,
          creditAmountField0: hasDoubleMoney1 ? numCols1[0]?.index : amountCol1,
          debitAmountField0: hasDoubleMoney1 ? numCols1[1]?.index : -1,
          dateField0: dateCol1,
        },
        {
          tableName1: sheet2Name,
          tableRange1: sheet2.range,
          gridRange1: sheet2.range,
          colsIndicesOffset1: sheet2.colsIndicesOffset || 0,
          sheetData1: sheet2Data,
          narrationColumn1: narrationCol2,
          singleAmountField1: hasDoubleMoney2 ? -1 : amountCol2,
          creditAmountField1: hasDoubleMoney2 ? numCols2[0]?.index : -1,
          debitAmountField1: hasDoubleMoney2 ? numCols2[1]?.index : amountCol2,
          dateField1: dateCol2,
        },
      ];

      const result = await matchReconRecords(sheetValues, {
        workbook: fileData._internal.workbook,
        fileName: fileData.fileName,
        fileExtension: fileData.fileExtension,
        matchingType: matchingType as 'keywords' | 'narrations',
        description: description || 'Activepieces Reconciliation',
        userSuppliedSignals: userSuppliedSignals || '',
        excelizeAPI: fileData._internal.excelizeAPI,
      });

      if (!result) {
        throw new Error('Reconciliation failed');
      }

      return {
        success: true,
        summary: {
          totalRows: result.totalRows,
          sheet1: {
            name: result.table1Name,
            recordsCount: result.table1ResultsCount,
          },
          sheet2: {
            name: result.table2Name,
            recordsCount: result.table2ResultsCount,
          },
        },
        configuration: {
          narrationColumns: [result.narrationIndex1, result.narrationIndex2],
          amountColumns: {
            sheet1: result.amount1Index >= 0 ? result.amount1Index : {
              credit: result.amountIndex1Cr,
              debit: result.amountIndex1Dr,
            },
            sheet2: result.amount2Index >= 0 ? result.amount2Index : {
              credit: result.amountIndex2Cr,
              debit: result.amountIndex2Dr,
            },
          },
          dateColumns: [result.date1Index, result.date2Index],
        },
        result,
      };
    } catch (error: any) {
      return {
        success: false,
        error: error.message,
        stack: error.stack,
      };
    }
  },
});
