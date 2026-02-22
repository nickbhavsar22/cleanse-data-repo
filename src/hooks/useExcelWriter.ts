import { useCallback } from 'react';
import { utils, writeFile } from 'xlsx';
import type { AnonymizedWorkbook } from '../types';

export function useExcelWriter() {
  const writeWorkbook = useCallback((data: AnonymizedWorkbook, originalFileName: string) => {
    const wb = utils.book_new();

    for (const sheet of data.sheets) {
      const ws = utils.aoa_to_sheet(sheet.data);
      utils.book_append_sheet(wb, ws, sheet.name);
    }

    const outputName = originalFileName.replace(/\.xlsx$/i, '_anonymized.xlsx');
    writeFile(wb, outputName, { compression: true });
  }, []);

  return { writeWorkbook };
}
