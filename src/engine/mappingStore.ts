import type { ColumnType } from '../types';

export class MappingStore {
  private maps: Map<ColumnType, Map<string, string>> = new Map();
  private originalCaseMap: Map<string, string> = new Map();

  constructor() {
    const types: ColumnType[] = [
      'company', 'financial', 'url', 'email', 'person', 'address', 'phone',
      'composite', 'freetext',
    ];
    types.forEach(t => this.maps.set(t, new Map()));
  }

  getOrCreate(
    type: ColumnType,
    originalValue: string,
    factory: (original: string) => string,
  ): string {
    const typeMap = this.maps.get(type)!;
    const normalized = originalValue.trim().toLowerCase();

    if (typeMap.has(normalized)) {
      return typeMap.get(normalized)!;
    }

    const fakeValue = factory(originalValue);
    typeMap.set(normalized, fakeValue);
    this.originalCaseMap.set(normalized, originalValue.trim());
    return fakeValue;
  }

  getAllMappings(types: ColumnType[]): Array<{ original: string; fake: string }> {
    const entries: Array<{ original: string; fake: string }> = [];

    for (const type of types) {
      const typeMap = this.maps.get(type);
      if (!typeMap) continue;
      for (const [normalizedOriginal, fakeValue] of typeMap) {
        entries.push({ original: normalizedOriginal, fake: fakeValue });
      }
    }

    // Sort longest first to prevent partial replacement
    entries.sort((a, b) => b.original.length - a.original.length);
    return entries;
  }

  getOriginalCase(normalized: string): string | undefined {
    return this.originalCaseMap.get(normalized);
  }

  clear(): void {
    this.maps.forEach(m => m.clear());
    this.originalCaseMap.clear();
  }
}
