import { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, FileSpreadsheet } from 'lucide-react';

interface FileUploaderProps {
  onFileSelected: (file: File) => void;
  isLoading: boolean;
}

export function FileUploader({ onFileSelected, isLoading }: FileUploaderProps) {
  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      onFileSelected(acceptedFiles[0]);
    }
  }, [onFileSelected]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
    },
    maxFiles: 1,
    disabled: isLoading,
  });

  return (
    <div className="mx-auto max-w-2xl">
      <div
        {...getRootProps()}
        className={`
          cursor-pointer rounded-xl border-2 border-dashed p-12 text-center transition-all duration-200
          ${isDragActive
            ? 'border-bgc-accent bg-bgc-accent/10'
            : 'border-bgc-border hover:border-bgc-accent/50 hover:bg-bgc-surface'
          }
          ${isLoading ? 'pointer-events-none opacity-50' : ''}
        `}
      >
        <input {...getInputProps()} />
        <div className="flex flex-col items-center gap-4">
          {isDragActive ? (
            <FileSpreadsheet size={48} className="text-bgc-accent" />
          ) : (
            <Upload size={48} className="text-bgc-text-muted" />
          )}
          <div>
            <p className="text-lg font-medium text-bgc-text-hover">
              {isDragActive ? 'Drop your file here' : 'Drop your .xlsx file here'}
            </p>
            <p className="mt-1 text-sm text-bgc-text-muted">
              {isLoading ? 'Parsing file...' : 'or click to browse'}
            </p>
          </div>
          <p className="text-xs text-bgc-text-muted">
            Supports .xlsx files only
          </p>
        </div>
      </div>

      <div className="mt-6 rounded-lg bg-bgc-surface p-4">
        <div className="flex items-start gap-3">
          <div className="mt-0.5 rounded-full bg-bgc-success/10 p-1.5">
            <ShieldIcon />
          </div>
          <div>
            <p className="text-sm font-medium text-bgc-text-hover">Your data never leaves your browser</p>
            <p className="mt-0.5 text-xs text-bgc-text-muted">
              All processing happens locally on your device. No data is uploaded to any server.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function ShieldIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-bgc-success">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}
