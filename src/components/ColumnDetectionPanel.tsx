import type { DetectionResult, ColumnType } from '../types';
import { Building2, DollarSign, Globe, Mail, User, MapPin, Phone, HelpCircle, Layers, FileText, ArrowRight } from 'lucide-react';

interface ColumnDetectionPanelProps {
  detections: DetectionResult[];
  sheetNames: string[];
  onToggle: (index: number, enabled: boolean) => void;
  onTypeChange: (index: number, type: ColumnType | 'none') => void;
  previewColumn: (sampleValues: string[], type: ColumnType | 'none') => string[];
}

const TYPE_CONFIG: Record<ColumnType | 'none', { label: string; color: string; icon: typeof Building2 }> = {
  company: { label: 'Company', color: 'bg-purple-500/20 text-purple-300', icon: Building2 },
  financial: { label: 'Financial', color: 'bg-green-500/20 text-green-300', icon: DollarSign },
  url: { label: 'URL', color: 'bg-blue-500/20 text-blue-300', icon: Globe },
  email: { label: 'Email', color: 'bg-cyan-500/20 text-cyan-300', icon: Mail },
  person: { label: 'Person', color: 'bg-amber-500/20 text-amber-300', icon: User },
  address: { label: 'Address', color: 'bg-rose-500/20 text-rose-300', icon: MapPin },
  phone: { label: 'Phone', color: 'bg-teal-500/20 text-teal-300', icon: Phone },
  composite: { label: 'Composite', color: 'bg-orange-500/20 text-orange-300', icon: Layers },
  freetext: { label: 'Free Text', color: 'bg-indigo-500/20 text-indigo-300', icon: FileText },
  none: { label: 'Skip', color: 'bg-gray-500/20 text-gray-400', icon: HelpCircle },
};

const ALL_TYPES: (ColumnType | 'none')[] = [
  'company', 'financial', 'url', 'email', 'person', 'address', 'phone',
  'composite', 'freetext', 'none',
];

export function ColumnDetectionPanel({ detections, sheetNames, onToggle, onTypeChange, previewColumn }: ColumnDetectionPanelProps) {
  return (
    <div className="space-y-6">
      {sheetNames.map(sheetName => {
        const sheetDetections = detections
          .map((d, idx) => ({ ...d, globalIndex: idx }))
          .filter(d => d.sheetName === sheetName);

        if (sheetDetections.length === 0) return null;

        return (
          <div key={sheetName} className="rounded-lg bg-bgc-surface p-4">
            <h3 className="mb-3 text-sm font-semibold text-bgc-text-hover">{sheetName}</h3>
            <div className="space-y-2">
              {sheetDetections.map(detection => {
                const config = TYPE_CONFIG[detection.detectedType];
                const Icon = config.icon;

                // Generate live preview for enabled columns
                const previewValues = detection.enabled && detection.detectedType !== 'none' && detection.sampleValues.length > 0
                  ? previewColumn(detection.sampleValues, detection.detectedType)
                  : null;

                return (
                  <div
                    key={`${detection.sheetName}-${detection.columnIndex}`}
                    className={`flex items-center gap-3 rounded-md px-3 py-2 transition-colors ${
                      detection.enabled ? 'bg-bgc-bg' : 'bg-bgc-bg/50 opacity-50'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={detection.enabled}
                      onChange={(e) => onToggle(detection.globalIndex, e.target.checked)}
                      className="h-4 w-4 rounded accent-bgc-accent"
                    />

                    <div className="min-w-0 flex-1">
                      <span className="text-sm font-medium text-bgc-text-hover">
                        {detection.columnHeader}
                      </span>
                      {detection.sampleValues.length > 0 && (
                        <p className="truncate text-xs text-bgc-text-muted">
                          e.g. {detection.sampleValues[0]}
                        </p>
                      )}
                      {previewValues && previewValues[0] && (
                        <p className="flex items-center gap-1 truncate text-xs text-bgc-success">
                          <ArrowRight size={10} />
                          {previewValues[0]}
                        </p>
                      )}
                    </div>

                    <select
                      value={detection.detectedType}
                      onChange={(e) => onTypeChange(detection.globalIndex, e.target.value as ColumnType | 'none')}
                      className="rounded bg-bgc-bg border border-bgc-border px-2 py-1 text-xs text-bgc-text"
                    >
                      {ALL_TYPES.map(t => (
                        <option key={t} value={t}>{TYPE_CONFIG[t].label}</option>
                      ))}
                    </select>

                    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs ${config.color}`}>
                      <Icon size={12} />
                      {config.label}
                    </span>

                    <ConfidenceDot confidence={detection.confidence} />
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function ConfidenceDot({ confidence }: { confidence: number }) {
  const color = confidence >= 0.7 ? 'bg-bgc-success' : confidence >= 0.4 ? 'bg-bgc-warning' : 'bg-bgc-danger';
  const label = confidence >= 0.7 ? 'High' : confidence >= 0.4 ? 'Medium' : 'Low';

  return (
    <div className="flex items-center gap-1" title={`Confidence: ${label} (${Math.round(confidence * 100)}%)`}>
      <div className={`h-2 w-2 rounded-full ${color}`} />
    </div>
  );
}
