import type { ConfigRecord, ConfigSchemaItem, EffectPreset } from '../types';
import { getPresetNameLocalized, localeText } from '../i18n';
import type { Language } from '../ui/UIContext';

interface PresetPickerProps {
  schema: ConfigSchemaItem[];
  defaults: ConfigRecord;
  presets: EffectPreset<ConfigRecord>[];
  config: ConfigRecord;
  onApply: (config: ConfigRecord) => void;
  language: Language;
}

const matches = (schema: ConfigSchemaItem[], a: ConfigRecord, b: ConfigRecord) =>
  schema.every((item) => {
    const x = a[item.id];
    const y = b[item.id];
    return typeof x === 'string' && typeof y === 'string' ? x.toLowerCase() === y.toLowerCase() : x === y;
  });

/** The default look plus each curated preset, shown as a strip of its colors. */
export default function PresetPicker({ schema, defaults, presets, config, onApply, language }: PresetPickerProps) {
  const text = localeText[language];
  const colorIds = schema.filter((item) => item.type === 'color').map((item) => item.id);
  // Background first, so the strip reads as "these colors on this ground".
  colorIds.sort((a, b) => Number(b === 'backgroundColor') - Number(a === 'backgroundColor'));

  const options = [
    { name: text.presetOriginal, config: defaults },
    ...presets.map((preset) => ({
      name: getPresetNameLocalized(language, preset.name),
      config: { ...defaults, ...preset.config } as ConfigRecord,
    })),
  ];

  return (
    <section className="flex flex-col gap-3">
      <h3 className="text-[13px] font-medium text-[var(--text-muted)]">{text.groupPresets}</h3>
      <div className="grid grid-cols-4 gap-2">
        {options.map((option) => {
          const active = matches(schema, config, option.config);
          const colors = colorIds.map((id) => option.config[id]).filter((value): value is string => typeof value === 'string');
          return (
            <button
              key={option.name}
              type="button"
              aria-pressed={active}
              onClick={() => onApply({ ...option.config })}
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
                className={`truncate text-[13px] ${active ? 'text-[var(--text-main)]' : 'text-[var(--text-muted)] group-hover:text-[var(--text-main)]'}`}
              >
                {option.name}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
