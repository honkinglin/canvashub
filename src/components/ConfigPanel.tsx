import type { ReactNode } from 'react';
import type { ConfigSchemaItem, ConfigRecord, ConfigValue } from '../types';
import { getConfigLabelLocalized, localeText } from '../i18n';
import type { Language } from '../ui/UIContext';
import { Slider } from '@/components/ui/slider';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface ConfigPanelProps {
  schema: ConfigSchemaItem[];
  config: ConfigRecord;
  onChange: (key: string, value: ConfigValue) => void;
  language: Language;
}

const formatNumber = (value: number, step = 1) => {
  const decimals = Math.min(3, (String(step).split('.')[1] ?? '').length);
  return value.toFixed(decimals);
};

function Group({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-3">
      <h3 className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--text-muted)]">{title}</h3>
      {children}
    </section>
  );
}

export default function ConfigPanel({ schema, config, onChange, language }: ConfigPanelProps) {
  const text = localeText[language];
  const label = (item: ConfigSchemaItem) => getConfigLabelLocalized(language, item.label);

  const content = schema.filter((item) => item.type === 'text' || item.type === 'select');
  const colors = schema.filter((item) => item.type === 'color');
  const settings = schema.filter((item) => item.type === 'range' || item.type === 'number');
  const toggles = schema.filter((item) => item.type === 'boolean');

  return (
    <div className="flex flex-col gap-7">
      {content.length > 0 && (
        <Group title={text.groupContent}>
          {content.map((item) => {
            const value = typeof config[item.id] === 'string' ? (config[item.id] as string) : '';
            return (
              <div key={item.id} className="flex flex-col gap-1.5">
                <label htmlFor={item.id} className="text-[13px] text-[var(--text-main)]">
                  {label(item)}
                </label>
                {item.type === 'text' ? (
                  <Input id={item.id} value={value} onChange={(e) => onChange(item.id, e.target.value)} />
                ) : (
                  <Select value={value} onValueChange={(next) => onChange(item.id, next)}>
                    <SelectTrigger id={item.id} className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {item.options?.options?.map((option) => (
                        <SelectItem key={option} value={option}>
                          {option}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              </div>
            );
          })}
        </Group>
      )}

      {colors.length > 0 && (
        <Group title={text.groupColors}>
          <div className="grid grid-cols-2 gap-2">
            {colors.map((item) => {
              const value = typeof config[item.id] === 'string' ? (config[item.id] as string) : '#000000';
              return (
                <label
                  key={item.id}
                  className="flex min-w-0 cursor-pointer items-center gap-2.5 rounded-xl border border-[var(--surface-border)] p-2 transition-colors hover:border-[var(--text-muted)]"
                >
                  <span className="relative h-7 w-7 shrink-0 overflow-hidden rounded-lg"
                    style={{ background: value, boxShadow: 'inset 0 0 0 1px rgba(128, 128, 128, 0.45)' }}>
                    <input
                      type="color"
                      value={value}
                      onChange={(e) => onChange(item.id, e.target.value)}
                      className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                      aria-label={label(item)}
                    />
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-[12px] text-[var(--text-main)]">{label(item)}</span>
                    <span className="block font-mono text-[10px] uppercase text-[var(--text-muted)]">{value}</span>
                  </span>
                </label>
              );
            })}
          </div>
        </Group>
      )}

      {settings.length > 0 && (
        <Group title={text.groupSettings}>
          <div className="flex flex-col gap-4">
            {settings.map((item) => {
              const value = typeof config[item.id] === 'number' ? (config[item.id] as number) : 0;
              const { min = 0, max = 100, step = 1 } = item.options ?? {};
              return (
                <div key={item.id} className="flex flex-col gap-2">
                  <div className="flex items-center justify-between text-[13px]">
                    <label htmlFor={item.id} className="text-[var(--text-main)]">
                      {label(item)}
                    </label>
                    <span className="font-mono text-[11px] tabular-nums text-[var(--text-muted)]">{formatNumber(value, step)}</span>
                  </div>
                  {item.type === 'range' ? (
                    <Slider
                      id={item.id}
                      min={min}
                      max={max}
                      step={step}
                      value={[value]}
                      onValueChange={(next) => onChange(item.id, next[0] ?? value)}
                    />
                  ) : (
                    <Input
                      id={item.id}
                      type="number"
                      min={item.options?.min}
                      max={item.options?.max}
                      step={item.options?.step}
                      value={value}
                      onChange={(e) => {
                        const next = parseFloat(e.target.value);
                        if (Number.isFinite(next)) onChange(item.id, next);
                      }}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </Group>
      )}

      {toggles.length > 0 && (
        <Group title={text.groupToggles}>
          <div className="flex flex-col gap-3">
            {toggles.map((item) => (
              <div key={item.id} className="flex items-center justify-between gap-4">
                <label htmlFor={item.id} className="text-[13px] text-[var(--text-main)]">
                  {label(item)}
                </label>
                <Switch
                  id={item.id}
                  checked={config[item.id] === true}
                  onCheckedChange={(checked) => onChange(item.id, checked)}
                  className="data-[state=checked]:bg-[var(--accent-strong)]"
                />
              </div>
            ))}
          </div>
        </Group>
      )}
    </div>
  );
}
