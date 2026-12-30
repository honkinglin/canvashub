import { useEffect, useState } from 'react';
import { Palette, X } from 'lucide-react';
import type { localeText } from '../i18n';
import { FIRST_BRAND_COLOR } from '../lib/brandColor';

/** Dragging in the color window sends a stream of colors; the cards follow once it rests. */
const SETTLE_MS = 120;

interface BrandColorInputProps {
  value: string | null;
  onChange: (color: string | null) => void;
  text: (typeof localeText)['en'];
}

/** Picks the color every effect in the gallery is shown in. */
export default function BrandColorInput({ value, onChange, text }: BrandColorInputProps) {
  const [picking, setPicking] = useState<string | null>(null);

  useEffect(() => {
    if (picking === null) return;
    const timer = window.setTimeout(() => {
      onChange(picking);
      setPicking(null);
    }, SETTLE_MS);
    return () => window.clearTimeout(timer);
    // `onChange` is new on every render; restarting the wait for it would only add delay.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [picking]);

  const shown = picking ?? value;
  return (
    <span className="flex shrink-0 items-center">
      <label
        title={text.brandColorHint}
        className="relative inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[3px] px-2.5 text-[15px] text-[var(--text-main)] transition-colors hover:bg-[var(--surface-soft)] has-[:focus-visible]:outline-2 has-[:focus-visible]:-outline-offset-2 has-[:focus-visible]:outline-[var(--ring)]"
      >
        {shown ? (
          <span className="h-3.5 w-3.5 rounded-[2px] shadow-[inset_0_0_0_1px_rgba(128,128,128,0.6)]" style={{ background: shown }} />
        ) : (
          <Palette className="h-3.5 w-3.5 text-[var(--text-muted)]" />
        )}
        {text.brandColor}
        <input
          type="color"
          value={shown ?? FIRST_BRAND_COLOR}
          // Opening it already shows the first color, so the cards answer before anything is picked.
          onClick={() => {
            if (!shown) setPicking(FIRST_BRAND_COLOR);
          }}
          onChange={(event) => setPicking(event.target.value)}
          className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
        />
      </label>
      {shown && (
        <button
          type="button"
          onClick={(event) => {
            const input = event.currentTarget.parentElement?.querySelector('input');
            setPicking(null);
            onChange(null);
            // This button goes away with the color.
            input?.focus({ preventScroll: true });
          }}
          aria-label={text.brandColorClear}
          title={text.brandColorClear}
          className="-ml-1.5 grid h-8 w-7 place-items-center rounded-[3px] text-[var(--text-muted)] transition-colors hover:bg-[var(--surface-soft)] hover:text-[var(--text-main)]"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </span>
  );
}
