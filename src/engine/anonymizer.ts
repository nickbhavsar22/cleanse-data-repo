import { copycat } from '@snaplet/copycat';
import type { ColumnType, DetectionResult, ParsedWorkbook, AnonymizedWorkbook, CellValue } from '../types';
import { MappingStore } from './mappingStore';
import { generateCompanyName } from './companyNames';
import { extractNamesFromCells, registerExtractedNames } from './nameExtractor';

const LEGAL_SUFFIX_REGEX = /\b(Inc|LLC|Ltd|Corp|Co|GmbH|AG|SA|SRL|PLC|LP|LLP|Group|Holdings)\.?\s*$/i;

function anonymizeCompany(original: string, store: MappingStore): string {
  return store.getOrCreate('company', original, (v) => {
    const suffixMatch = v.match(LEGAL_SUFFIX_REGEX);
    const baseName = generateCompanyName(v);

    if (suffixMatch) {
      return `${baseName} ${suffixMatch[1]}`;
    }
    return baseName;
  });
}

function anonymizeFinancial(original: string, _store: MappingStore, offsetRange: [number, number]): string {
  const cleaned = String(original).replace(/[^0-9.\-]/g, '');
  const numericValue = parseFloat(cleaned);
  if (isNaN(numericValue)) return original;

  const offsetPercent = copycat.float(original, {
    min: offsetRange[0] / 100,
    max: offsetRange[1] / 100,
  });
  const direction = copycat.bool(original + '_dir') ? 1 : -1;
  const multiplier = 1 + (direction * offsetPercent);
  const newValue = numericValue * multiplier;

  // Preserve original formatting
  const prefixMatch = String(original).match(/^([^0-9\-]*)/);
  const prefix = prefixMatch ? prefixMatch[1] : '';
  const suffixMatch = String(original).match(/([^0-9.,]*)$/);
  const suffixStr = suffixMatch ? suffixMatch[1] : '';
  const decimals = String(original).includes('.')
    ? (String(original).split('.')[1]?.replace(/[^0-9]/g, '').length || 2)
    : 0;

  const formatted = Math.abs(newValue)
    .toFixed(decimals)
    .replace(/\B(?=(\d{3})+(?!\d))/g, ',');

  const sign = newValue < 0 ? '-' : '';
  return `${prefix}${sign}${formatted}${suffixStr}`;
}

function anonymizeUrl(original: string, store: MappingStore): string {
  return store.getOrCreate('url', original, (v) => {
    return copycat.url(v);
  });
}

function anonymizeEmail(original: string, store: MappingStore): string {
  return store.getOrCreate('email', original, (v) => {
    return copycat.email(v);
  });
}

function anonymizePerson(original: string, store: MappingStore): string {
  return store.getOrCreate('person', original, (v) => {
    return copycat.fullName(v);
  });
}

function anonymizeAddress(original: string, store: MappingStore): string {
  return store.getOrCreate('address', original, (v) => {
    const streetNum = copycat.int(v, { min: 100, max: 9999 });
    const streetName = copycat.lastName(v + '_street');
    const streetTypes = ['St', 'Ave', 'Blvd', 'Dr', 'Ln', 'Way', 'Ct'];
    const streetType = copycat.oneOf(v + '_type', streetTypes);
    const cityBase = copycat.lastName(v + '_city');
    const city = cityBase + 'ville';
    const states = ['CA', 'NY', 'TX', 'FL', 'IL', 'PA', 'OH', 'GA', 'NC', 'MI', 'NJ', 'VA', 'WA', 'AZ', 'MA', 'TN', 'IN', 'MO', 'MD', 'WI'];
    const stateAbbr = copycat.oneOf(v + '_state', states);
    const zip = copycat.int(v + '_zip', { min: 10000, max: 99999 });
    return `${streetNum} ${streetName} ${streetType}, ${city}, ${stateAbbr} ${zip}`;
  });
}

function anonymizePhone(original: string, store: MappingStore): string {
  return store.getOrCreate('phone', original, (v) => {
    return copycat.phoneNumber(v);
  });
}

const COMPOSITE_SEPARATORS = [' - ', ' | ', ' : ', ': ', ' / '];

function anonymizeComposite(original: string, store: MappingStore): string {
  let usedSeparator: string | null = null;
  let splitIndex = -1;

  for (const sep of COMPOSITE_SEPARATORS) {
    const idx = original.indexOf(sep);
    if (idx > 0) {
      usedSeparator = sep;
      splitIndex = idx;
      break;
    }
  }

  if (!usedSeparator || splitIndex === -1) {
    // No separator found — treat as company name
    return anonymizeCompany(original, store);
  }

  const namePart = original.substring(0, splitIndex).trim();
  const descriptionPart = original.substring(splitIndex + usedSeparator.length).trim();

  // Anonymize the name portion as a company name
  const anonymizedName = anonymizeCompany(namePart, store);

  // Preserve the description portion unchanged
  return `${anonymizedName}${usedSeparator}${descriptionPart}`;
}

function anonymizeFreetext(original: string, store: MappingStore): string {
  const mappings = store.getAllMappings(['company', 'person']);

  let result = original;

  for (const { original: normalizedOrig, fake } of mappings) {
    const originalCase = store.getOriginalCase(normalizedOrig) ?? normalizedOrig;

    // Escape special regex characters in the original value
    const escaped = originalCase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`\\b${escaped}\\b`, 'gi');
    result = result.replace(regex, fake);
  }

  return result;
}

function anonymizeCell(
  value: string,
  type: ColumnType,
  store: MappingStore,
  financialOffset: [number, number],
): string {
  switch (type) {
    case 'company': return anonymizeCompany(value, store);
    case 'financial': return anonymizeFinancial(value, store, financialOffset);
    case 'url': return anonymizeUrl(value, store);
    case 'email': return anonymizeEmail(value, store);
    case 'person': return anonymizePerson(value, store);
    case 'address': return anonymizeAddress(value, store);
    case 'phone': return anonymizePhone(value, store);
    case 'composite': return anonymizeComposite(value, store);
    case 'freetext': return anonymizeFreetext(value, store);
    default: return value;
  }
}

export interface AnonymizationConfig {
  detections: DetectionResult[];
  financialOffsetRange: [number, number];
}

export function anonymizeWorkbook(
  workbook: ParsedWorkbook,
  config: AnonymizationConfig,
  store: MappingStore,
): AnonymizedWorkbook {
  // Initialize output with copies of original data
  const sheetData: CellValue[][][] = workbook.sheets.map(sheet =>
    sheet.data.map(row => [...row]),
  );

  // PASS 1: Process all phase-1 columns (source columns that populate the mapping store)
  for (let sheetIdx = 0; sheetIdx < workbook.sheets.length; sheetIdx++) {
    const sheet = workbook.sheets[sheetIdx];
    const phase1 = config.detections.filter(
      d => d.sheetName === sheet.name && d.enabled && d.detectedType !== 'none' && d.processingPhase === 1,
    );

    for (let rowIdx = 1; rowIdx < sheetData[sheetIdx].length; rowIdx++) {
      for (const detection of phase1) {
        const cellValue = String(sheetData[sheetIdx][rowIdx][detection.columnIndex] ?? '');
        if (!cellValue.trim()) continue;
        sheetData[sheetIdx][rowIdx][detection.columnIndex] = anonymizeCell(
          cellValue, detection.detectedType as ColumnType, store, config.financialOffsetRange,
        );
      }
    }
  }

  // PASS 1.5: Extract person names from freetext cells and register in mapping store
  for (let sheetIdx = 0; sheetIdx < workbook.sheets.length; sheetIdx++) {
    const sheet15 = workbook.sheets[sheetIdx];
    const freetextCols = config.detections.filter(
      d => d.sheetName === sheet15.name && d.enabled && d.detectedType === 'freetext',
    );

    if (freetextCols.length === 0) continue;

    const freetextValues: string[] = [];
    for (let rowIdx = 1; rowIdx < sheetData[sheetIdx].length; rowIdx++) {
      for (const detection of freetextCols) {
        const cellValue = String(sheetData[sheetIdx][rowIdx][detection.columnIndex] ?? '');
        if (cellValue.trim()) freetextValues.push(cellValue);
      }
    }

    const extractedNames = extractNamesFromCells(freetextValues);
    registerExtractedNames(extractedNames, store);
  }

  // PASS 2: Process all phase-2 columns (freetext — uses populated mapping store)
  for (let sheetIdx = 0; sheetIdx < workbook.sheets.length; sheetIdx++) {
    const sheet = workbook.sheets[sheetIdx];
    const phase2 = config.detections.filter(
      d => d.sheetName === sheet.name && d.enabled && d.detectedType !== 'none' && d.processingPhase === 2,
    );

    for (let rowIdx = 1; rowIdx < sheetData[sheetIdx].length; rowIdx++) {
      for (const detection of phase2) {
        const cellValue = String(sheetData[sheetIdx][rowIdx][detection.columnIndex] ?? '');
        if (!cellValue.trim()) continue;
        sheetData[sheetIdx][rowIdx][detection.columnIndex] = anonymizeCell(
          cellValue, detection.detectedType as ColumnType, store, config.financialOffsetRange,
        );
      }
    }
  }

  return {
    sheets: workbook.sheets.map((sheet, idx) => ({
      name: sheet.name,
      data: sheetData[idx],
    })),
  };
}

export function previewColumn(
  sampleValues: string[],
  type: ColumnType | 'none',
  financialOffsetRange: [number, number],
  allDetections?: DetectionResult[],
): string[] {
  if (type === 'none') return sampleValues;
  const tempStore = new MappingStore();

  // For freetext: seed the temp store with company/person samples from other columns
  if (type === 'freetext' && allDetections) {
    for (const d of allDetections) {
      if (!d.enabled || d.detectedType === 'none' || d.detectedType === 'freetext') continue;
      if (d.detectedType === 'company' || d.detectedType === 'person' || d.detectedType === 'composite') {
        for (const sv of d.sampleValues) {
          if (!sv.trim()) continue;
          anonymizeCell(sv, d.detectedType as ColumnType, tempStore, financialOffsetRange);
        }
      }
    }

    // Also extract first names from the freetext samples themselves
    const extractedNames = extractNamesFromCells(sampleValues);
    registerExtractedNames(extractedNames, tempStore);
  }

  return sampleValues.map(v => {
    if (!v.trim()) return v;
    return anonymizeCell(v, type as ColumnType, tempStore, financialOffsetRange);
  });
}
