import type { BackgroundModule, ConfigRecord, ConfigValue } from '../types';

export type PackageFormat = 'npm' | 'react';

const exportName = (id: string) => id.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase());

const same = (a: ConfigValue | undefined, b: ConfigValue | undefined) =>
  typeof a === 'string' && typeof b === 'string' ? a.toLowerCase() === b.toLowerCase() : a === b;

const literal = (value: ConfigValue) => (typeof value === 'string' ? `'${value.replace(/['\\]/g, '\\$&')}'` : String(value));

const key = (name: string) => (/^[A-Za-z_$][\w$]*$/.test(name) ? name : `'${name}'`);

/**
 * Describes `config` as the closest starting look (default or a preset) plus the values that
 * differ from it, so the snippet stays as short as the change the visitor made.
 */
export function describeConfig(bg: BackgroundModule<ConfigRecord>, config: ConfigRecord) {
  const ids = bg.configSchema.map((item) => item.id);
  const looks = [
    { preset: null as string | null, config: bg.defaultConfig },
    ...(bg.presets ?? []).map((preset) => ({ preset: preset.name, config: { ...bg.defaultConfig, ...preset.config } as ConfigRecord })),
  ].map((look) => ({ preset: look.preset, changes: ids.filter((id) => !same(config[id], look.config[id])) }));
  const best = looks.reduce((a, b) => (b.changes.length < a.changes.length ? b : a));
  return { preset: best.preset, overrides: Object.fromEntries(best.changes.map((id) => [id, config[id]])) as ConfigRecord };
}

const objectLiteral = (values: ConfigRecord, indent: string) => {
  const entries = Object.entries(values).map(([k, v]) => `${key(k)}: ${literal(v)}`);
  if (entries.length <= 2) return `{ ${entries.join(', ')} }`;
  return `{\n${entries.map((entry) => `${indent}  ${entry},`).join('\n')}\n${indent}}`;
};

/** Code that plays the effect, as currently tuned, through the `canvashub` npm package. */
export function generatePackageCode(bg: BackgroundModule<ConfigRecord>, config: ConfigRecord, format: PackageFormat) {
  const name = exportName(bg.id);
  const { preset, overrides } = describeConfig(bg, config);
  const hasOverrides = Object.keys(overrides).length > 0;
  const imports = (lib: string, what: string) =>
    [`import { ${what} } from '${lib}';`, `import { ${name} } from 'canvashub/effects/${bg.id}';`].join('\n');

  if (format === 'react') {
    const props = [
      `effect={${name}}`,
      ...(preset ? [`preset="${preset}"`] : []),
      ...(hasOverrides ? [`config={${objectLiteral(overrides, '      ')}}`] : []),
      `style={{ position: 'fixed', inset: 0, zIndex: -1 }}`,
    ];
    return [
      imports('canvashub/react', 'CanvasHub'),
      '',
      'export function Background() {',
      '  return (',
      '    <CanvasHub',
      ...props.map((prop) => `      ${prop}`),
      '    />',
      '  );',
      '}',
      '',
    ].join('\n');
  }

  const options = [
    ...(preset ? [`  preset: '${preset}',`] : []),
    ...(hasOverrides ? [`  config: ${objectLiteral(overrides, '  ')},`] : []),
  ];
  return [
    '// <canvas id="bg" style="position: fixed; inset: 0; z-index: -1"></canvas>',
    imports('canvashub', 'mount'),
    '',
    options.length
      ? `mount(document.getElementById('bg'), ${name}, {\n${options.join('\n')}\n});`
      : `mount(document.getElementById('bg'), ${name});`,
    '',
  ].join('\n');
}
