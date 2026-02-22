import { Loader2 } from 'lucide-react';

interface ProgressIndicatorProps {
  message: string;
}

export function ProgressIndicator({ message }: ProgressIndicatorProps) {
  return (
    <div className="flex flex-col items-center gap-3 py-12">
      <Loader2 size={32} className="animate-spin text-bgc-accent" />
      <p className="text-sm text-bgc-text-muted">{message}</p>
    </div>
  );
}
