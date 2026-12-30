import type { BackgroundModule, ConfigRecord } from '../types';
import { localeText } from '../i18n';
import type { Language } from '../ui/UIContext';
import { describeConfig } from './npmSnippet';

/** Pages written for coding agents at build time (plugins/agent-files.ts). */
const agentUrl = (file: string) => `${window.location.origin}${import.meta.env.BASE_URL}${file}`;
export const agentCatalogUrl = () => agentUrl('llms.txt');

/** What to tell a coding agent so it adds the effect, exactly as currently tuned, to a project. */
export function generateAgentPrompt(bg: BackgroundModule<ConfigRecord>, name: string, config: ConfigRecord, language: Language) {
  const { preset, overrides } = describeConfig(bg, config);
  const options = { ...(preset && { preset }), ...(Object.keys(overrides).length > 0 && { config: overrides }) };
  const tuned = Object.keys(options).length > 0;
  const text = localeText[language];
  return [
    text.agentPromptTask.replace('{name}', name),
    '',
    text.agentPromptGuide.replace('{url}', agentUrl(`effects/${bg.id}.md`)),
    '',
    tuned ? `${text.agentPromptLook}\n\n${JSON.stringify(options, null, 2)}` : text.agentPromptDefault,
    '',
    text.agentPromptPlace,
  ].join('\n');
}

/** What to tell a coding agent so it picks an effect by itself. */
export const generateChoosePrompt = (language: Language) => localeText[language].agentPromptChoose.replace('{url}', agentCatalogUrl());
