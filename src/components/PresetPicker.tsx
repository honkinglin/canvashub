import { useEffect, useRef, useState } from 'react';
import { Bookmark, Trash2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import type { ConfigRecord, ConfigSchemaItem, EffectPreset } from '../types';
import { getPresetNameLocalized, localeText } from '../i18n';
import { configFromParams } from '../lib/effectConfig';
import { deleteStyle, renameStyle, saveStyle, useSavedStyles } from '../lib/savedStyles';
import type { Language } from '../ui/UIContext';

interface PresetPickerProps {
  effectId: string;
  schema: ConfigSchemaItem[];
  defaults: ConfigRecord;
  presets: EffectPreset<ConfigRecord>[];
  /** The effect in the color chosen in the gallery, if there is one. */
  branded: ConfigRecord | null;
  config: ConfigRecord;
  onApply: (config: ConfigRecord) => void;
  language: Language;
}

interface Look {
  id: string;
  name: string;
  config: ConfigRecord;
}

const NAME_LENGTH = 40;
const BRAND_LOOK = 'brand';

const matches = (schema: ConfigSchemaItem[], a: ConfigRecord, b: ConfigRecord) =>
  schema.every((item) => {
    const x = a[item.id];
    const y = b[item.id];
    return typeof x === 'string' && typeof y === 'string' ? x.toLowerCase() === y.toLowerCase() : x === y;
  });

/** Looks shown as strips of their colors. */
function LookGrid({ looks, activeId, colorIds, onApply }: { looks: Look[]; activeId?: string; colorIds: string[]; onApply: (config: ConfigRecord) => void }) {
  return (
    <div className="grid grid-cols-4 gap-2">
      {looks.map((look) => {
        const active = look.id === activeId;
        const colors = colorIds.map((id) => look.config[id]).filter((value): value is string => typeof value === 'string');
        return (
          <button
            key={look.id}
            type="button"
            aria-pressed={active}
            title={look.name}
            onClick={() => onApply({ ...look.config })}
            className="group flex min-w-0 flex-col gap-1.5 text-left"
          >
            <span
              className={`flex h-10 w-full overflow-hidden rounded-[3px] transition-[box-shadow] ${
                active
                  ? 'shadow-[0_0_0_2px_var(--bg-main),0_0_0_3.5px_var(--text-main)]'
                  : 'shadow-[inset_0_0_0_1px_rgba(128,128,128,0.4)] group-hover:shadow-[0_0_0_2px_var(--bg-main),0_0_0_3.5px_var(--text-muted)]'
              }`}
            >
              {colors.map((color, index) => (
                <span key={index} className={index === 0 ? 'flex-[2]' : 'flex-1'} style={{ background: color }} />
              ))}
            </span>
            <span
              className={`w-full truncate text-[13px] ${active ? 'text-[var(--text-main)]' : 'text-[var(--text-muted)] group-hover:text-[var(--text-main)]'}`}
            >
              {look.name}
            </span>
          </button>
        );
      })}
    </div>
  );
}

/** Name and delete controls for the saved style in use. Mounted per style. */
function StyleEditor({ effectId, style, focus, onDeleted, language }: { effectId: string; style: Look; focus: boolean; onDeleted: () => void; language: Language }) {
  const text = localeText[language];
  const [name, setName] = useState(style.name);
  // Follows a rename from another tab without remounting, which would swallow a click that ends an edit.
  const [storedName, setStoredName] = useState(style.name);
  if (storedName !== style.name) {
    setStoredName(style.name);
    setName(style.name);
  }
  const inputRef = useRef<HTMLInputElement>(null);

  // Right after saving, the suggested name is selected so typing replaces it.
  useEffect(() => {
    if (focus) inputRef.current?.select();
  }, [focus]);

  const commit = () => {
    const next = name.trim();
    if (!next) setName(style.name);
    else if (next !== style.name) renameStyle(effectId, style.id, next);
  };

  return (
    <div className="flex items-center gap-1">
      <Input
        ref={inputRef}
        value={name}
        maxLength={NAME_LENGTH}
        aria-label={text.styleName}
        onChange={(event) => setName(event.target.value)}
        onBlur={commit}
        onKeyDown={(event) => {
          // Enter also confirms a word in Chinese and Japanese input methods; that one is not ours.
          if (event.key === 'Enter' && !event.nativeEvent.isComposing) event.currentTarget.blur();
        }}
      />
      <button
        type="button"
        onClick={() => {
          if (deleteStyle(effectId, style.id)) onDeleted();
        }}
        aria-label={`${text.styleDelete}: ${style.name}`}
        title={text.styleDelete}
        className="grid h-9 w-9 shrink-0 place-items-center rounded-[3px] text-[var(--text-muted)] transition-colors hover:bg-[var(--surface-soft)] hover:text-[var(--text-main)]"
      >
        <Trash2 className="h-4 w-4" />
      </button>
    </div>
  );
}

/** The default look, each curated preset, and the looks the visitor saved in this browser. */
export default function PresetPicker({ effectId, schema, defaults, presets, branded, config, onApply, language }: PresetPickerProps) {
  const text = localeText[language];
  const stored = useSavedStyles(effectId);
  const [justSaved, setJustSaved] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  const saveRef = useRef<HTMLButtonElement>(null);

  const colorIds = schema.filter((item) => item.type === 'color').map((item) => item.id);
  // Background first, so the strip reads as "these colors on this ground".
  colorIds.sort((a, b) => Number(b === 'backgroundColor') - Number(a === 'backgroundColor'));

  const curated: Look[] = [
    { id: 'default', name: text.presetOriginal, config: defaults },
    ...(branded ? [{ id: BRAND_LOOK, name: text.brandColor, config: branded }] : []),
    ...presets.map((preset) => ({
      id: `preset-${preset.name}`,
      name: getPresetNameLocalized(language, preset.name),
      config: { ...defaults, ...preset.config } as ConfigRecord,
    })),
  ];
  // Read back like a shared link, so values an effect no longer accepts fall back to its defaults.
  const saved: Look[] = stored.map((style) => ({
    ...style,
    config: configFromParams(schema, defaults, new URLSearchParams(Object.entries(style.config).map(([key, value]) => [key, String(value)]))),
  }));
  const inUse = [...curated, ...saved].filter((look) => matches(schema, config, look.config));
  // The look in the visitor's color is gone with the next color, so it can still be saved.
  const current = inUse.find((look) => look.id !== BRAND_LOOK);
  const activeId = (current ?? inUse[0])?.id;
  const currentSaved = saved.find((look) => look.id === current?.id);

  const save = () => {
    let number = 1;
    const nameFor = (n: number) => text.styleDefaultName.replace('{n}', String(n));
    while (saved.some((style) => style.name === nameFor(number))) number += 1;
    const id = saveStyle(effectId, nameFor(number), config);
    setJustSaved(id);
    setFailed(id === null);
  };

  return (
    <>
      <section className="flex flex-col gap-3">
        <h2 className="text-[13px] font-medium text-[var(--text-muted)]">{text.groupPresets}</h2>
        <LookGrid looks={curated} activeId={activeId} colorIds={colorIds} onApply={onApply} />
      </section>

      <section className="flex flex-col gap-3">
        <div className="-my-1.5 flex items-center justify-between gap-2">
          <h2 className="text-[13px] font-medium text-[var(--text-muted)]">{text.groupStyles}</h2>
          <button
            ref={saveRef}
            type="button"
            onClick={save}
            disabled={Boolean(current)}
            className="-mr-2.5 inline-flex items-center gap-1.5 rounded-[3px] px-2.5 py-1.5 text-[14px] text-[var(--text-main)] transition-colors hover:bg-[var(--surface-soft)] disabled:pointer-events-none disabled:text-[var(--text-muted)] disabled:opacity-60"
          >
            <Bookmark className={`h-3.5 w-3.5 ${currentSaved ? 'fill-current' : ''}`} />
            {currentSaved ? text.styleSaved : text.styleSave}
          </button>
        </div>
        {saved.length > 0 ? (
          <LookGrid looks={saved} activeId={current?.id} colorIds={colorIds} onApply={onApply} />
        ) : (
          <p className="text-[13px] leading-relaxed text-[var(--text-muted)]">{text.styleHint}</p>
        )}
        {currentSaved && (
          <StyleEditor
            key={currentSaved.id}
            effectId={effectId}
            style={currentSaved}
            focus={currentSaved.id === justSaved && stored.at(-1)?.id === justSaved}
            // The delete button goes away with the style; saving again is the natural next stop.
            onDeleted={() => requestAnimationFrame(() => saveRef.current?.focus())}
            language={language}
          />
        )}
        {failed && !current && (
          <p role="alert" className="text-[13px] leading-relaxed text-[var(--danger)]">
            {text.styleFailed}
          </p>
        )}
      </section>
    </>
  );
}
