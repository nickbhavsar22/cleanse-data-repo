import { useState, useCallback } from 'react';
import { Header } from './components/Header';
import { FileUploader } from './components/FileUploader';
import { ColumnDetectionPanel } from './components/ColumnDetectionPanel';
import { PreviewTable } from './components/PreviewTable';
import { DownloadButton } from './components/DownloadButton';
import { ProgressIndicator } from './components/ProgressIndicator';
import { useExcelParser } from './hooks/useExcelParser';
import { useExcelWriter } from './hooks/useExcelWriter';
import { useAnonymizer } from './hooks/useAnonymizer';
import { RotateCcw, Eye, Wand2, Eraser } from 'lucide-react';
import type { AppStep, ParsedWorkbook, ColumnType } from './types';

function App() {
  const [step, setStep] = useState<AppStep>('upload');
  const [workbook, setWorkbook] = useState<ParsedWorkbook | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const { parseFile } = useExcelParser();
  const { writeWorkbook } = useExcelWriter();
  const { detections, anonymized, detect, anonymize, updateDetection, reset, clearResults, previewColumn } = useAnonymizer();

  const handleFileSelected = useCallback(async (file: File) => {
    setIsLoading(true);
    try {
      const parsed = await parseFile(file);
      setWorkbook(parsed);
      setStep('detecting');

      // Auto-detect columns
      detect(parsed);
      setStep('preview');
    } catch (err) {
      console.error('Failed to parse file:', err);
      alert('Failed to parse the Excel file. Please ensure it is a valid .xlsx file.');
    } finally {
      setIsLoading(false);
    }
  }, [parseFile, detect]);

  const handleAnonymize = useCallback(() => {
    if (!workbook) return;
    anonymize(workbook, detections, [10, 30]);
  }, [workbook, detections, anonymize]);

  const handleDownload = useCallback(() => {
    if (!anonymized || !workbook) return;
    writeWorkbook(anonymized, workbook.fileName);
  }, [anonymized, workbook, writeWorkbook]);

  const handleReset = useCallback(() => {
    setStep('upload');
    setWorkbook(null);
    setIsLoading(false);
    reset();
  }, [reset]);

  const handleClearResults = useCallback(() => {
    clearResults();
  }, [clearResults]);

  const handleToggleColumn = useCallback((index: number, enabled: boolean) => {
    updateDetection(index, { enabled });
  }, [updateDetection]);

  const handleTypeChange = useCallback((index: number, type: ColumnType | 'none') => {
    updateDetection(index, {
      detectedType: type,
      enabled: type !== 'none',
      processingPhase: type === 'freetext' ? 2 : 1,
    });
  }, [updateDetection]);

  return (
    <div className="min-h-screen bg-bgc-bg">
      <Header />

      <main className="mx-auto max-w-6xl px-6 py-8">
        {/* Step: Upload */}
        {step === 'upload' && (
          <FileUploader onFileSelected={handleFileSelected} isLoading={isLoading} />
        )}

        {/* Step: Detecting */}
        {step === 'detecting' && (
          <ProgressIndicator message="Analyzing columns and detecting sensitive data..." />
        )}

        {/* Step: Preview (with detection panel + preview table) */}
        {step === 'preview' && workbook && (
          <div className="space-y-6">
            {/* Top bar */}
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-bgc-text-hover">{workbook.fileName}</h2>
                <p className="text-sm text-bgc-text-muted">
                  {workbook.sheets.length} sheet{workbook.sheets.length > 1 ? 's' : ''} &middot;{' '}
                  {detections.filter(d => d.enabled).length} columns to anonymize
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={handleReset}
                  className="inline-flex items-center gap-2 rounded-lg border border-bgc-border px-4 py-2 text-sm text-bgc-text-muted transition-colors hover:bg-bgc-surface hover:text-bgc-text-hover"
                >
                  <RotateCcw size={14} />
                  Start Over
                </button>
                {!anonymized && (
                  <button
                    onClick={handleAnonymize}
                    className="inline-flex items-center gap-2 rounded-lg bg-bgc-accent px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-bgc-accent-hover"
                  >
                    <Wand2 size={14} />
                    Anonymize
                  </button>
                )}
                {anonymized && (
                  <>
                    <button
                      onClick={handleClearResults}
                      className="inline-flex items-center gap-2 rounded-lg border border-bgc-border px-4 py-2 text-sm text-bgc-text-muted transition-colors hover:bg-bgc-surface hover:text-bgc-text-hover"
                    >
                      <Eraser size={14} />
                      Clear & Adjust
                    </button>
                    <button
                      onClick={handleAnonymize}
                      className="inline-flex items-center gap-2 rounded-lg border border-bgc-border px-4 py-2 text-sm text-bgc-text-muted transition-colors hover:bg-bgc-surface hover:text-bgc-text-hover"
                    >
                      <Eye size={14} />
                      Re-anonymize
                    </button>
                    <DownloadButton onClick={handleDownload} fileName={workbook.fileName} />
                  </>
                )}
              </div>
            </div>

            {/* Detection panel */}
            <ColumnDetectionPanel
              detections={detections}
              sheetNames={workbook.sheets.map(s => s.name)}
              onToggle={handleToggleColumn}
              onTypeChange={handleTypeChange}
              previewColumn={previewColumn}
            />

            {/* Preview table */}
            {anonymized && (
              <PreviewTable
                original={workbook}
                anonymized={anonymized}
                detections={detections}
              />
            )}
          </div>
        )}
      </main>

      <footer className="border-t border-bgc-border py-4 text-center text-xs text-bgc-text-muted">
        Bhavsar Growth Consulting &middot; v{__APP_VERSION__} &middot; Data never leaves your browser
      </footer>
    </div>
  );
}

export default App;
