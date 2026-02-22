export type ColumnType = 'company' | 'financial' | 'url' | 'email' | 'person' | 'address' | 'phone' | 'composite' | 'freetext';

export type CellValue = string | number | boolean | null;

export interface ParsedSheet {
  name: string;
  data: CellValue[][];
  headers: string[];
}

export interface ParsedWorkbook {
  fileName: string;
  sheets: ParsedSheet[];
}

export interface DetectionResult {
  sheetName: string;
  columnIndex: number;
  columnHeader: string;
  detectedType: ColumnType | 'none';
  confidence: number;
  sampleValues: string[];
  enabled: boolean;
  processingPhase: 1 | 2;
}

export interface AnonymizedSheet {
  name: string;
  data: CellValue[][];
}

export interface AnonymizedWorkbook {
  sheets: AnonymizedSheet[];
}

export type AppStep = 'upload' | 'detecting' | 'preview' | 'download';

export interface AppState {
  step: AppStep;
  workbook: ParsedWorkbook | null;
  detections: DetectionResult[];
  anonymized: AnonymizedWorkbook | null;
  financialOffsetRange: [number, number];
}
