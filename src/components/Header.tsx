import { ShieldCheck } from 'lucide-react';

export function Header() {
  return (
    <header className="border-b border-bgc-border bg-bgc-surface">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <div className="flex items-center gap-3">
          <img
            src="https://growth.llc/assets/bgc-logo-full-CD5hJBep.png"
            alt="Bhavsar Growth Consulting"
            className="h-8"
          />
          <div className="hidden sm:block">
            <h1 className="text-sm font-semibold text-bgc-text-hover">Data Cleanser</h1>
            <p className="text-xs text-bgc-text-muted">Excel Anonymization Tool</p>
          </div>
        </div>
        <div className="flex items-center gap-2 rounded-full bg-bgc-bg px-3 py-1.5 text-xs text-bgc-success">
          <ShieldCheck size={14} />
          <span>Client-side only</span>
        </div>
      </div>
    </header>
  );
}
