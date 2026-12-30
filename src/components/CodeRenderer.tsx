import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { Highlight, themes } from 'prism-react-renderer';

interface CodeRendererProps {
  code: string;
  language?: 'tsx' | 'html' | 'javascript' | 'text';
  /** Breaks long lines instead of scrolling sideways, for prose. */
  wrap?: boolean;
  copyLabel?: string;
  copiedLabel?: string;
  /** Shown in the header; defaults to a name for the language. */
  fileName?: string;
}

const FILE_NAMES: Record<NonNullable<CodeRendererProps['language']>, string> = {
  html: 'index.html',
  javascript: 'canvashub.js',
  tsx: 'Background.tsx',
  text: 'prompt.txt',
};

export default function CodeRenderer({ code, language = 'tsx', copyLabel = 'Copy', copiedLabel = 'Copied!', fileName, wrap = false }: CodeRendererProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  return (
    <div className="relative overflow-hidden rounded-[3px] bg-[#0d0d0c] text-[#edebe6]">
      <div className="flex items-center justify-between border-b border-white/10 py-1.5 pl-4 pr-1.5">
        <span className="text-[13px] text-white/60">{fileName ?? FILE_NAMES[language]}</span>
        <button
          onClick={handleCopy}
          className={`flex items-center gap-1.5 rounded-[3px] px-3 py-1.5 text-[13px] font-medium transition-colors ${
            copied ? 'bg-[#edebe6] text-black' : 'text-white/85 hover:bg-white/10 hover:text-white'
          }`}
        >
          {copied ? (
            <>
              <Check className="w-3.5 h-3.5" />
              <span role="status">{copiedLabel}</span>
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              <span>{copyLabel}</span>
            </>
          )}
        </button>
      </div>
      <div tabIndex={0} role="region" aria-label={fileName ?? FILE_NAMES[language]} className="overflow-x-auto p-4 font-mono focus-visible:-outline-offset-2 focus-visible:outline-[#edebe6] text-[12.5px] leading-relaxed">
        <Highlight theme={themes.vsDark} code={code} language={language}>
          {({ className, style, tokens, getLineProps, getTokenProps }) => (
            <pre className={`${className} ${wrap ? 'whitespace-pre-wrap [overflow-wrap:anywhere]' : ''}`} style={{ ...style, backgroundColor: 'transparent' }}>
              {tokens.map((line, i) => (
                <div key={i} {...getLineProps({ line })}>
                  {line.map((token, key) => (
                    <span key={key} {...getTokenProps({ token })} />
                  ))}
                </div>
              ))}
            </pre>
          )}
        </Highlight>
      </div>
    </div>
  );
}
