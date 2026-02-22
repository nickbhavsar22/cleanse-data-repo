import { useState, useCallback, useRef } from 'react';
import { MappingStore } from '../engine/mappingStore';
import { detectColumns } from '../engine/detector';
import { anonymizeWorkbook, previewColumn as enginePreview } from '../engine/anonymizer';
import type { ParsedWorkbook, DetectionResult, AnonymizedWorkbook, ColumnType } from '../types';

export function useAnonymizer() {
  const [detections, setDetections] = useState<DetectionResult[]>([]);
  const [anonymized, setAnonymized] = useState<AnonymizedWorkbook | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const storeRef = useRef(new MappingStore());

  const detect = useCallback((workbook: ParsedWorkbook) => {
    setIsProcessing(true);
    const results = detectColumns(workbook);
    setDetections(results);
    setIsProcessing(false);
    return results;
  }, []);

  const anonymize = useCallback((
    workbook: ParsedWorkbook,
    detectionOverrides: DetectionResult[],
    offsetRange: [number, number],
  ) => {
    setIsProcessing(true);
    storeRef.current.clear();
    const result = anonymizeWorkbook(workbook, {
      detections: detectionOverrides.filter(d => d.enabled),
      financialOffsetRange: offsetRange,
    }, storeRef.current);
    setAnonymized(result);
    setIsProcessing(false);
    return result;
  }, []);

  const updateDetection = useCallback((index: number, updates: Partial<DetectionResult>) => {
    setDetections(prev => prev.map((d, i) => i === index ? { ...d, ...updates } : d));
  }, []);

  const reset = useCallback(() => {
    setDetections([]);
    setAnonymized(null);
    setIsProcessing(false);
    storeRef.current.clear();
  }, []);

  const clearResults = useCallback(() => {
    setAnonymized(null);
    storeRef.current.clear();
  }, []);

  const previewColumn = useCallback((
    sampleValues: string[],
    type: ColumnType | 'none',
  ) => {
    return enginePreview(sampleValues, type, [10, 30], detections);
  }, [detections]);

  return {
    detections, anonymized, isProcessing,
    detect, anonymize, updateDetection, reset,
    clearResults, previewColumn,
  };
}
