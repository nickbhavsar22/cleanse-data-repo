import { useCallback } from 'react';
import { read, utils } from 'xlsx';
import type { ParsedWorkbook, ParsedSheet, CellValue } from '../types';

export function useExcelParser() {
  const parseFile = useCallback(async (file: File): Promise<ParsedWorkbook> => {
    const buffer = await file.arrayBuffer();
    const wb = read(buffer, { type: 'array' });

    const sheets: ParsedSheet[] = wb.SheetNames.map((name) => {
      const sheet = wb.Sheets[name];
      const jsonData: CellValue[][] = utils.sheet_to_json(sheet, {
        header: 1,
        defval: null,
        raw: false,
      });
      const headers = (jsonData[0] || []).map(String);
      return { name, data: jsonData, headers };
    });

    return { fileName: file.name, sheets };
  }, []);

  return { parseFile };
}
