import { useState } from 'react';
import type { ParsedWorkbook, AnonymizedWorkbook, DetectionResult } from '../types';

interface PreviewTableProps {
  original: ParsedWorkbook;
  anonymized: AnonymizedWorkbook;
  detections: DetectionResult[];
}

const MAX_PREVIEW_ROWS = 20;

export function PreviewTable({ original, anonymized, detections }: PreviewTableProps) {
  const [activeSheet, setActiveSheet] = useState(0);

  const origSheet = original.sheets[activeSheet];
  const anonSheet = anonymized.sheets[activeSheet];

  if (!origSheet || !anonSheet) return null;

  const headers = origSheet.headers;
  const origRows = origSheet.data.slice(1, MAX_PREVIEW_ROWS + 1);
  const anonRows = anonSheet.data.slice(1, MAX_PREVIEW_ROWS + 1);

  const anonymizedCols = new Set(
    detections
      .filter(d => d.sheetName === origSheet.name && d.enabled && d.detectedType !== 'none')
      .map(d => d.columnIndex),
  );

  return (
    <div className="space-y-4">
      {/* Sheet tabs */}
      {original.sheets.length > 1 && (
        <div className="flex gap-1 border-b border-bgc-border">
          {original.sheets.map((sheet, idx) => (
            <button
              key={sheet.name}
              onClick={() => setActiveSheet(idx)}
              className={`px-4 py-2 text-sm transition-colors ${
                idx === activeSheet
                  ? 'border-b-2 border-bgc-accent text-bgc-accent'
                  : 'text-bgc-text-muted hover:text-bgc-text-hover'
              }`}
            >
              {sheet.name}
            </button>
          ))}
        </div>
      )}

      {/* Tables side by side */}
      <div className="grid grid-cols-2 gap-4">
        {/* Original */}
        <div>
          <h3 className="mb-2 text-sm font-semibold text-bgc-text-muted">Original</h3>
          <div className="overflow-x-auto rounded-lg border border-bgc-border">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-bgc-surface">
                  {headers.map((h, i) => (
                    <th key={i} className="whitespace-nowrap px-3 py-2 font-medium text-bgc-text-hover">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {origRows.map((row, rIdx) => (
                  <tr key={rIdx} className="border-t border-bgc-border">
                    {headers.map((_, cIdx) => (
                      <td
                        key={cIdx}
                        className={`whitespace-nowrap px-3 py-1.5 ${
                          anonymizedCols.has(cIdx) ? 'bg-bgc-danger/5' : ''
                        }`}
                      >
                        {String(row[cIdx] ?? '')}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Anonymized */}
        <div>
          <h3 className="mb-2 text-sm font-semibold text-bgc-text-muted">Anonymized</h3>
          <div className="overflow-x-auto rounded-lg border border-bgc-border">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-bgc-surface">
                  {headers.map((h, i) => (
                    <th key={i} className="whitespace-nowrap px-3 py-2 font-medium text-bgc-text-hover">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {anonRows.map((row, rIdx) => (
                  <tr key={rIdx} className="border-t border-bgc-border">
                    {headers.map((_, cIdx) => (
                      <td
                        key={cIdx}
                        className={`whitespace-nowrap px-3 py-1.5 ${
                          anonymizedCols.has(cIdx) ? 'bg-bgc-success/10 text-bgc-success' : ''
                        }`}
                      >
                        {String(row[cIdx] ?? '')}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <p className="text-xs text-bgc-text-muted">
        Showing first {Math.min(origRows.length, MAX_PREVIEW_ROWS)} of {origSheet.data.length - 1} data rows
      </p>
    </div>
  );
}
