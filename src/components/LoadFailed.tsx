import { Component, type ReactNode } from 'react';
import { localeText } from '../i18n';
import { useUI } from '../ui/UIContext';

/** Shown when part of the site could not be downloaded: offline, or replaced by a newer version since the page opened. */
export function LoadFailed({ className = 'h-[60vh]' }: { className?: string }) {
  const { language } = useUI();
  const text = localeText[language];
  return (
    <div role="alert" className={`flex flex-col items-center justify-center gap-4 px-5 text-center ${className}`}>
      <p className="max-w-[26rem] text-[17px] leading-snug">{text.loadFailed}</p>
      <button
        type="button"
        onClick={() => window.location.reload()}
        className="rounded-[3px] bg-[var(--text-main)] px-4 py-2 text-sm font-medium text-[var(--bg-main)]"
      >
        {text.reload}
      </button>
    </div>
  );
}

/** Catches a page, or a part of one, whose code failed to load. */
export class LoadBoundary extends Component<{ children: ReactNode; className?: string }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? <LoadFailed className={this.props.className} /> : this.props.children;
  }
}
