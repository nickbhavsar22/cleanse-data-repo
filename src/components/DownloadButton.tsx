import { Download } from 'lucide-react';

interface DownloadButtonProps {
  onClick: () => void;
  fileName: string;
}

export function DownloadButton({ onClick, fileName }: DownloadButtonProps) {
  const outputName = fileName.replace(/\.xlsx$/i, '_anonymized.xlsx');

  return (
    <button
      onClick={onClick}
      className="inline-flex items-center gap-2 rounded-lg bg-bgc-accent px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-bgc-accent-hover"
    >
      <Download size={16} />
      Download {outputName}
    </button>
  );
}
