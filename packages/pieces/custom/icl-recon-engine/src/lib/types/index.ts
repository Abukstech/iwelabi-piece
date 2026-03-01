// Types matching the handleFile result structure
export interface ColumnInfo {
    title: string;
    index: number;
  }
  
  export interface SheetData {
    sheetData?: any[][];
    rows?: any[][];
    range?: string;
    colsIndicesOffset?: number;
    numericColumns?: ColumnInfo[];
    textColumns?: ColumnInfo[];
    dateColumns?: ColumnInfo[];
  }
  
  export interface ProcessedFileData {
    success: boolean;
    fileName: string;
    fileExtension: string;
    sheets: Array<{
      name: string;
      rowCount: number;
      range?: string;
      numericColumns: ColumnInfo[];
      textColumns: ColumnInfo[];
      dateColumns: ColumnInfo[];
    }>;
    _internal: {
      workbookData: Record<string, SheetData>;
      workbook: any;
      excelizeAPI: any;
    };
    error?: string;
  }