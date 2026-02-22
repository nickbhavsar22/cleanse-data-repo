import type { ColumnType, DetectionResult, ParsedWorkbook } from '../types';
import { HEADER_KEYWORDS, DATA_PATTERNS, COMPANY_SUFFIXES, CATEGORICAL_KEYWORDS } from './patterns';

const COLUMN_TYPES: ColumnType[] = [
  'company', 'financial', 'url', 'email', 'person', 'address', 'phone',
  'composite', 'freetext',
];
const HEADER_WEIGHT = 0.6;
const DATA_WEIGHT = 0.4;
const DETECTION_THRESHOLD = 0.3;
const SAMPLE_SIZE = 20;

function isCategorical(header: string, values: string[]): boolean {
  const lower = header.toLowerCase().trim();
  const headerMatch = CATEGORICAL_KEYWORDS.some(kw => lower.includes(kw));

  const nonEmpty = values.filter(v => v.trim() !== '');
  if (nonEmpty.length < 3) return false;

  const uniqueValues = new Set(nonEmpty.map(v => v.trim().toLowerCase()));
  const cardinalityRatio = uniqueValues.size / nonEmpty.length;

  const isLowCardinality = cardinalityRatio <= 0.1
    || (uniqueValues.size <= 10 && cardinalityRatio <= 0.3);

  // Don't mark as categorical if values match strong sensitive patterns
  const hasStrongPatterns = nonEmpty.some(v =>
    DATA_PATTERNS.email.some(p => p.test(v.trim())) ||
    DATA_PATTERNS.phone.some(p => p.test(v.trim())) ||
    DATA_PATTERNS.url.some(p => p.test(v.trim())),
  );

  if (hasStrongPatterns) return false;

  return headerMatch || isLowCardinality;
}

function scoreHeader(header: string): Record<ColumnType, number> {
  const lower = header.toLowerCase().trim();
  const scores: Record<string, number> = {};

  for (const type of COLUMN_TYPES) {
    const keywords = HEADER_KEYWORDS[type];
    const match = keywords.some(kw => lower.includes(kw));
    scores[type] = match ? HEADER_WEIGHT : 0;
  }

  return scores as Record<ColumnType, number>;
}

function scoreData(values: string[]): Record<ColumnType, number> {
  const scores: Record<string, number> = {};
  const nonEmpty = values.filter(v => v.trim() !== '');
  if (nonEmpty.length === 0) {
    for (const type of COLUMN_TYPES) scores[type] = 0;
    return scores as Record<ColumnType, number>;
  }

  for (const type of COLUMN_TYPES) {
    const patterns = DATA_PATTERNS[type];
    let matchCount = 0;
    for (const value of nonEmpty) {
      if (patterns.some(p => p.test(value.trim()))) {
        matchCount++;
      }
    }
    scores[type] = (matchCount / nonEmpty.length) * DATA_WEIGHT;
  }

  return scores as Record<ColumnType, number>;
}

function disambiguate(scores: Record<ColumnType, number>, sampleValues: string[], header: string): ColumnType | 'none' {
  const entries = COLUMN_TYPES
    .map(type => ({ type, score: scores[type] }))
    .filter(e => e.score >= DETECTION_THRESHOLD)
    .sort((a, b) => b.score - a.score);

  if (entries.length === 0) return 'none';
  if (entries.length === 1) return entries[0].type;

  const top = entries[0];
  const second = entries[1];

  // Email and URL patterns are highly reliable
  if (top.type === 'email' || top.type === 'url') return top.type;
  if (second.type === 'email' && second.score > 0.5) return 'email';
  if (second.type === 'url' && second.score > 0.5) return 'url';

  // Composite detection: if data has separator patterns
  if (top.type === 'composite' || second?.type === 'composite') {
    const separatorPattern = /^.+\s[-|:]\s.+$/;
    const hasSeparators = sampleValues.filter(v => separatorPattern.test(v.trim())).length;
    const separatorRatio = hasSeparators / Math.max(sampleValues.length, 1);
    if (separatorRatio >= 0.3) return 'composite';
  }

  // Freetext detection: longer values with prose-like content
  if (top.type === 'freetext' || second?.type === 'freetext') {
    const nonEmpty = sampleValues.filter(v => v.trim() !== '');
    const avgLength = nonEmpty.length > 0
      ? nonEmpty.reduce((sum, v) => sum + v.length, 0) / nonEmpty.length
      : 0;
    if (avgLength > 30) return 'freetext';
  }

  // Person vs Company: check for company suffixes
  if (
    (top.type === 'person' && second.type === 'company') ||
    (top.type === 'company' && second.type === 'person')
  ) {
    const suffixRegex = new RegExp(`\\b(${COMPANY_SUFFIXES.join('|')})\\b\\.?$`, 'i');
    const hasSuffix = sampleValues.some(v => suffixRegex.test(v.trim()));
    return hasSuffix ? 'company' : top.type;
  }

  // "Account" in header: prefer company over person/composite
  // "Account Name" in CRM = business entity, not a person name
  const headerLower = header.toLowerCase();
  if (headerLower.includes('account') && !headerLower.includes('account executive') && !headerLower.includes('account manager')) {
    const companyScore = scores['company'];
    if (companyScore >= DETECTION_THRESHOLD && top.type !== 'company') {
      return 'company';
    }
  }

  // Financial vs Phone: check for currency symbols or decimals
  if (
    (top.type === 'financial' && second.type === 'phone') ||
    (top.type === 'phone' && second.type === 'financial')
  ) {
    const currencyPattern = /[$\u20AC\u00A3\u00A5]|\.\d{2}$/;
    const hasCurrency = sampleValues.some(v => currencyPattern.test(v.trim()));
    return hasCurrency ? 'financial' : top.type;
  }

  return top.type;
}

export function detectColumns(workbook: ParsedWorkbook): DetectionResult[] {
  const results: DetectionResult[] = [];

  for (const sheet of workbook.sheets) {
    if (sheet.data.length === 0) continue;

    const headers = sheet.headers;
    const dataRows = sheet.data.slice(1);

    for (let colIdx = 0; colIdx < headers.length; colIdx++) {
      const header = String(headers[colIdx] ?? '');
      if (!header.trim()) continue;

      // Sample values from this column
      const sampleValues: string[] = [];
      for (let rowIdx = 0; rowIdx < Math.min(SAMPLE_SIZE, dataRows.length); rowIdx++) {
        const row = dataRows[rowIdx];
        if (row && colIdx < row.length) {
          const val = String(row[colIdx] ?? '');
          if (val.trim()) sampleValues.push(val);
        }
      }

      // Categorical columns are always skipped
      if (isCategorical(header, sampleValues)) {
        results.push({
          sheetName: sheet.name,
          columnIndex: colIdx,
          columnHeader: header,
          detectedType: 'none',
          confidence: 0,
          sampleValues: sampleValues.slice(0, 3),
          enabled: false,
          processingPhase: 1,
        });
        continue;
      }

      const headerScores = scoreHeader(header);
      const dataScores = scoreData(sampleValues);

      // Combine scores
      const combinedScores: Record<string, number> = {};
      for (const type of COLUMN_TYPES) {
        combinedScores[type] = headerScores[type] + dataScores[type];
      }

      const detectedType = disambiguate(combinedScores as Record<ColumnType, number>, sampleValues, header);
      const confidence = detectedType === 'none'
        ? 0
        : combinedScores[detectedType];

      const processingPhase: 1 | 2 = detectedType === 'freetext' ? 2 : 1;

      results.push({
        sheetName: sheet.name,
        columnIndex: colIdx,
        columnHeader: header,
        detectedType,
        confidence: Math.min(confidence, 1),
        sampleValues: sampleValues.slice(0, 3),
        enabled: detectedType !== 'none',
        processingPhase,
      });
    }
  }

  return results;
}
