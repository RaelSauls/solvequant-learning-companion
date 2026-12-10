import { useRef, useState } from 'react';
import { Eye, EyeOff, Sigma } from 'lucide-react';
import { MathExpression, MathRenderer } from './MathRenderer';

interface MathTextEditorProps {
  id?: string;
  label: string;
  value: string;
  onChange: (next: string) => void;
  placeholder?: string;
  rows?: number;
  singleExpression?: boolean;
  helperText?: string;
  compact?: boolean;
  defaultShowPreview?: boolean;
}

const MATH_SNIPPETS = [
  { label: 'Inline \\(...\\)', insert: '\\(x\\)', cursorOffset: -2 },
  { label: 'Block \\[...\\]', insert: '\\[\n\n\\]', cursorOffset: -3 },
  { label: 'Inline $...$', insert: '$x$', cursorOffset: -1 },
  { label: 'Block $$...$$', insert: '$$\n\n$$', cursorOffset: -3 },
  { label: 'Fraction', insert: '\\frac{a}{b}', cursorOffset: 0 },
  { label: 'Power', insert: 'x^{2}', cursorOffset: 0 },
  { label: 'Root', insert: '\\sqrt{x}', cursorOffset: 0 },
  { label: 'Point', insert: '(x, y)', cursorOffset: 0 },
  { label: 'Arrow', insert: '\\rightarrow', cursorOffset: 0 },
  { label: 'Degree', insert: '90^{\\circ}', cursorOffset: 0 },
  { label: 'Pi', insert: '\\pi', cursorOffset: 0 },
  { label: 'Theta', insert: '\\theta', cursorOffset: 0 },
  { label: '±', insert: '\\pm', cursorOffset: 0 },
  { label: '≤', insert: '\\le', cursorOffset: 0 },
];

export default function MathTextEditor({
  id,
  label,
  value,
  onChange,
  placeholder,
  rows = 4,
  singleExpression = false,
  helperText,
  compact = false,
  defaultShowPreview = false,
}: MathTextEditorProps) {
  const [showPreview, setShowPreview] = useState(defaultShowPreview);
  const [showToolbar, setShowToolbar] = useState(singleExpression);
  const inputRef = useRef<HTMLTextAreaElement | HTMLInputElement | null>(null);

  const insertSnippet = (snippet: string, cursorOffset = 0) => {
    const el = inputRef.current;
    const content = singleExpression
      ? snippet
          .replace(/^(\$\$|\\\[|\\\(|\\\$|\$)/, '')
          .replace(/(\$\$|\\\]|\\\)|\\\$|\$)$/, '')
          .trim()
      : snippet;

    if (!el) {
      onChange(value ? `${value} ${content}` : content);
      return;
    }
    const start = el.selectionStart ?? value.length;
    const end = el.selectionEnd ?? value.length;
    const next = value.slice(0, start) + content + value.slice(end);
    onChange(next);
    requestAnimationFrame(() => {
      el.focus();
      const pos = start + content.length + (singleExpression ? 0 : cursorOffset);
      el.setSelectionRange(pos, pos);
    });
  };

  const hasMathSyntax =
    singleExpression ||
    /(\$|\\\(|\\\[|\\frac|\\sqrt|\\pi|\\theta|\\rightarrow|\^)/.test(value);

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label htmlFor={id} className="text-xs font-semibold text-sky-300">
          {label}
        </label>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowToolbar((prev) => !prev)}
            aria-expanded={showToolbar}
            className={`inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-medium rounded border transition-colors cursor-pointer ${
              showToolbar
                ? 'bg-[#142847] border-sky-400/50 text-sky-200'
                : 'bg-[#0B172A] border-[#233E66] text-slate-300 hover:text-white'
            }`}
          >
            <Sigma className="w-3 h-3" aria-hidden="true" />
            <span>{showToolbar ? 'Hide Math Tools' : 'Math Tools'}</span>
          </button>

          <button
            type="button"
            onClick={() => setShowPreview((prev) => !prev)}
            aria-expanded={showPreview}
            className={`inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-medium rounded border transition-colors cursor-pointer ${
              showPreview
                ? 'bg-teal-500/15 border-teal-400/50 text-teal-200'
                : 'bg-[#0B172A] border-[#233E66] text-slate-300 hover:text-teal-200'
            }`}
          >
            {showPreview ? (
              <>
                <EyeOff className="w-3 h-3" aria-hidden="true" />
                <span>Hide KaTeX Preview</span>
              </>
            ) : (
              <>
                <Eye className="w-3 h-3" aria-hidden="true" />
                <span>
                  KaTeX Preview{hasMathSyntax && value.trim() ? ' •' : ''}
                </span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Optional Quick LaTeX Insertion Toolbar */}
      {showToolbar && (
        <div className="flex flex-wrap items-center gap-1 bg-[#0B172A] border border-[#1E3659] rounded-lg p-1.5">
          {MATH_SNIPPETS.filter((s) =>
            singleExpression
              ? !s.label.includes('$') && !s.label.includes('\\(') && !s.label.includes('\\[')
              : true
          ).map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={() => insertSnippet(item.insert, item.cursorOffset)}
              className="px-2 py-1 text-[11px] font-mono rounded bg-[#142847] hover:bg-[#1A355D] border border-[#233E66] text-slate-200 hover:text-teal-200 transition-colors cursor-pointer whitespace-nowrap"
            >
              {item.label}
            </button>
          ))}
        </div>
      )}

      {/* Primary Editable Input (always unobstructed) */}
      {compact && !singleExpression ? (
        <input
          id={id}
          ref={(node) => {
            inputRef.current = node;
          }}
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full px-3 py-2 text-sm bg-[#0B172A] border border-[#233E66] rounded-lg text-white placeholder:text-slate-500 focus:outline-none focus:border-teal-400 font-sans"
        />
      ) : (
        <textarea
          id={id}
          ref={(node) => {
            inputRef.current = node;
          }}
          rows={singleExpression ? 2 : rows}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className={`w-full px-3 py-2 text-sm bg-[#0B172A] border border-[#233E66] rounded-lg text-white placeholder:text-slate-500 focus:outline-none focus:border-teal-400 leading-relaxed ${
            singleExpression ? 'font-mono' : 'font-sans'
          }`}
        />
      )}

      {helperText && (
        <p className="text-[11px] text-slate-400">{helperText}</p>
      )}

      {/* Supplementary KaTeX Preview (never replaces or blocks the editor) */}
      {showPreview && (
        <div className="bg-[#0B172A] border border-[#1E3659] rounded-lg px-3.5 py-2.5 text-sm text-slate-100">
          <div className="flex items-center justify-between gap-2 mb-1">
            <span className="text-[11px] font-mono text-teal-300">
              KaTeX Preview (Supplementary)
            </span>
          </div>
          {!value.trim() ? (
            <p className="text-xs text-slate-500 italic">
              Enter text or math notation above to preview rendered output.
            </p>
          ) : singleExpression ? (
            <MathExpression expression={value} displayMode />
          ) : (
            <MathRenderer content={value} />
          )}
        </div>
      )}
    </div>
  );
}
