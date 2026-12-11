import { useEffect, useState } from 'react';
import { Eye, EyeOff, GitCompare, RotateCcw } from 'lucide-react';
import { MathExpression } from '../MathRenderer';
import {
  cleanFloat,
  formatAsciiNum,
  formatFunctionEquationLatex,
  FUNCTION_META_MAP,
  FUNCTION_TYPE_LIST,
  isTrigFunction,
  type FunctionSpec,
  type FunctionType,
} from '../../lib/functionsExplorer';

interface FunctionControlsPanelProps {
  primary: FunctionSpec;
  secondary: FunctionSpec;
  compareEnabled: boolean;
  editingTarget: 'f' | 'g';
  onChangeEditingTarget: (target: 'f' | 'g') => void;
  onToggleCompare: () => void;
  onChangeFunctionType: (target: 'f' | 'g', nextType: FunctionType) => void;
  onUpdateSpec: (target: 'f' | 'g', patch: Partial<FunctionSpec>) => void;
  onResetFunction: (target: 'f' | 'g') => void;
  availableFunctionTypes: FunctionType[];
}

const EXP_BASE_PRESETS = [
  { label: '0.25', value: 0.25 },
  { label: '0.5', value: 0.5 },
  { label: '1.5', value: 1.5 },
  { label: '2', value: 2 },
  { label: '3', value: 3 },
];

interface ParamControlRowProps {
  id: string;
  symbol: string;
  hint: string;
  value: number;
  sliderMin: number;
  sliderMax: number;
  sliderStep: number;
  validate?: (num: number) => string | null;
  onChange: (next: number) => void;
}

function ParamControlRow({
  id,
  symbol,
  hint,
  value,
  sliderMin,
  sliderMax,
  sliderStep,
  validate,
  onChange,
}: ParamControlRowProps) {
  const [text, setText] = useState(() => formatAsciiNum(value, 3));
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const normalized = text.trim().replace(/−/g, '-').replace(/,/g, '.');
    const currentParsed = Number(normalized);
    if (
      typeof document !== 'undefined' &&
      document.activeElement?.id === id &&
      normalized !== '' &&
      Number.isFinite(currentParsed) &&
      cleanFloat(currentParsed, 3) === value
    ) {
      setError(null);
      return;
    }
    setText(formatAsciiNum(value, 3));
    setError(null);
  }, [value, id]);

  const handleTextChange = (raw: string) => {
    setText(raw);
    const normalized = raw.trim().replace(/−/g, '-').replace(/,/g, '.');
    if (
      normalized === '' ||
      normalized === '-' ||
      normalized === '.' ||
      normalized === '-.'
    ) {
      setError(null);
      return;
    }
    const parsed = Number(normalized);
    if (!Number.isFinite(parsed)) {
      setError('Enter a valid number.');
      return;
    }
    if (validate) {
      const msg = validate(parsed);
      if (msg) {
        setError(msg);
        return;
      }
    }
    setError(null);
    onChange(cleanFloat(parsed, 3));
  };

  const handleBlur = () => {
    setText(formatAsciiNum(value, 3));
    setError(null);
  };

  const clampedSliderVal = Math.max(sliderMin, Math.min(sliderMax, value));

  return (
    <div className="bg-[#0F1E36] border border-[#233B61] rounded-xl p-2.5 flex flex-col gap-1.5">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={id} className="flex items-baseline gap-2 min-w-0">
          <span className="text-sm font-mono font-bold text-white">
            {symbol}
          </span>
          <span className="text-[11px] text-slate-400 truncate">{hint}</span>
        </label>
        <input
          id={id}
          type="text"
          inputMode="decimal"
          value={text}
          onChange={(e) => handleTextChange(e.target.value)}
          onBlur={handleBlur}
          aria-label={`Parameter ${symbol}`}
          className="w-20 h-7 px-2 text-xs font-mono tabular-nums text-right text-white bg-[#0B172A] border border-[#26416A] rounded-md focus:outline-none focus:border-teal-400"
        />
      </div>

      <input
        type="range"
        min={sliderMin}
        max={sliderMax}
        step={sliderStep}
        value={clampedSliderVal}
        aria-label={`${symbol} slider`}
        onChange={(e) => {
          const val = cleanFloat(Number(e.target.value), 3);
          if (validate && validate(val)) return;
          setError(null);
          onChange(val);
        }}
        className="w-full accent-teal-400 cursor-pointer h-1.5"
      />

      {error && (
        <p role="alert" className="text-[11px] text-amber-300">
          {error}
        </p>
      )}
    </div>
  );
}

export default function FunctionControlsPanel({
  primary,
  secondary,
  compareEnabled,
  editingTarget,
  onChangeEditingTarget,
  onToggleCompare,
  onChangeFunctionType,
  onUpdateSpec,
  onResetFunction,
  availableFunctionTypes,
}: FunctionControlsPanelProps) {
  const activeTarget = compareEnabled ? editingTarget : 'f';
  const activeSpec = activeTarget === 'g' ? secondary : primary;
  const meta = FUNCTION_META_MAP[activeSpec.type];

  const primaryEq = formatFunctionEquationLatex(
    primary,
    compareEnabled ? 'f(x)' : 'y'
  );
  const primaryTrigEq = formatFunctionEquationLatex(
    primary,
    compareEnabled ? 'f(\\theta)' : 'y'
  );
  const secondaryEq = formatFunctionEquationLatex(
    secondary,
    isTrigFunction(secondary.type) ? 'g(\\theta)' : 'g(x)'
  );

  return (
    <aside className="h-full bg-[#102038] p-3 sm:p-4 flex flex-col gap-3">
      {/* Equation Card(s) & Compare Toggle */}
      <section className="bg-[#142847] border border-[#233E66] rounded-xl p-3 flex flex-col gap-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-sky-300">
            Equation{compareEnabled ? 's' : ''}
          </span>
          <button
            type="button"
            onClick={onToggleCompare}
            aria-pressed={compareEnabled}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
              compareEnabled
                ? 'bg-orange-500/20 border-orange-400/60 text-orange-200'
                : 'bg-[#0B172A] border-[#233E66] text-slate-200 hover:border-sky-400/50 hover:text-white'
            }`}
          >
            <GitCompare className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{compareEnabled ? 'Comparing 2 functions' : 'Compare two'}</span>
          </button>
        </div>

        {/* Function f equation box */}
        <div
          className={`rounded-xl border px-3.5 py-3 min-h-[64px] flex items-center justify-between gap-2.5 transition-colors overflow-visible ${
            activeTarget === 'f'
              ? 'bg-[#0B172A] border-sky-400/70'
              : 'bg-[#0B172A]/70 border-[#233B61]'
          }`}
        >
          <button
            type="button"
            onClick={() => onChangeEditingTarget('f')}
            className="flex-1 min-w-0 flex items-center gap-2.5 cursor-pointer overflow-visible"
          >
            <span
              className="w-2.5 h-2.5 rounded-full bg-sky-400 shrink-0"
              aria-hidden="true"
            />
            <span className="flex-1 min-w-0 flex items-center justify-center text-center text-base sm:text-lg leading-normal text-white overflow-visible [&_.katex]:whitespace-normal">
              <MathExpression
                expression={
                  isTrigFunction(primary.type) ? primaryTrigEq : primaryEq
                }
              />
            </span>
            {!compareEnabled && (
              <span className="w-2.5 shrink-0" aria-hidden="true" />
            )}
          </button>

          {compareEnabled && (
            <button
              type="button"
              onClick={() =>
                onUpdateSpec('f', { visible: !primary.visible })
              }
              aria-label={primary.visible ? 'Hide function f' : 'Show function f'}
              title={primary.visible ? 'Hide f' : 'Show f'}
              className="p-1.5 rounded-md bg-[#142847] border border-[#233E66] text-sky-200 hover:text-white shrink-0 cursor-pointer"
            >
              {primary.visible ? (
                <Eye className="w-3.5 h-3.5" />
              ) : (
                <EyeOff className="w-3.5 h-3.5 text-slate-500" />
              )}
            </button>
          )}
        </div>

        {/* Function g equation box (when comparing) */}
        {compareEnabled && (
          <div
            className={`rounded-xl border px-3.5 py-3 min-h-[60px] flex items-center justify-between gap-2.5 transition-colors overflow-visible ${
              activeTarget === 'g'
                ? 'bg-[#0B172A] border-orange-400/70'
                : 'bg-[#0B172A]/70 border-[#233B61]'
            }`}
          >
            <button
              type="button"
              onClick={() => onChangeEditingTarget('g')}
              className="flex-1 min-w-0 flex items-center gap-2.5 cursor-pointer overflow-visible"
            >
              <span
                className="w-2.5 h-2.5 rounded-full bg-orange-400 shrink-0"
                aria-hidden="true"
              />
              <span className="flex-1 min-w-0 flex items-center justify-center text-center text-base sm:text-lg leading-normal text-white overflow-visible [&_.katex]:whitespace-normal">
                <MathExpression expression={secondaryEq} />
              </span>
            </button>

            <button
              type="button"
              onClick={() =>
                onUpdateSpec('g', { visible: !secondary.visible })
              }
              aria-label={
                secondary.visible ? 'Hide function g' : 'Show function g'
              }
              title={secondary.visible ? 'Hide g' : 'Show g'}
              className="p-1.5 rounded-md bg-[#142847] border border-[#233E66] text-orange-200 hover:text-white shrink-0 cursor-pointer"
            >
              {secondary.visible ? (
                <Eye className="w-3.5 h-3.5" />
              ) : (
                <EyeOff className="w-3.5 h-3.5 text-slate-500" />
              )}
            </button>
          </div>
        )}

        {/* Active target segmented tabs when comparing */}
        {compareEnabled && (
          <div
            className="grid grid-cols-2 gap-1.5 p-1 bg-[#0B172A] rounded-lg border border-[#233B61]"
            role="tablist"
            aria-label="Select function to adjust"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTarget === 'f'}
              onClick={() => onChangeEditingTarget('f')}
              className={`py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                activeTarget === 'f'
                  ? 'bg-sky-500/20 text-sky-200 border border-sky-400/50'
                  : 'text-slate-400 hover:text-white border border-transparent'
              }`}
            >
              Adjust f (Primary)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTarget === 'g'}
              onClick={() => onChangeEditingTarget('g')}
              className={`py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                activeTarget === 'g'
                  ? 'bg-orange-500/20 text-orange-200 border border-orange-400/50'
                  : 'text-slate-400 hover:text-white border border-transparent'
              }`}
            >
              Adjust g (Compare)
            </button>
          </div>
        )}
      </section>

      {/* Function Type Selection */}
      {availableFunctionTypes.length > 1 && (
      <section
        aria-labelledby="fn-type-heading"
        className="bg-[#142847] border border-[#233E66] rounded-xl p-3 flex flex-col gap-2"
      >
        <div className="flex items-center justify-between gap-2">
          <h2
            id="fn-type-heading"
            className="text-xs font-semibold uppercase tracking-wider text-sky-300"
          >
            Function Type{compareEnabled ? ` (${activeTarget})` : ''}
          </h2>
          <span className="text-[11px] font-mono text-slate-400">
            <MathExpression expression={meta.parentFormulaLatex} />
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-1.5">
          {FUNCTION_TYPE_LIST
            .filter((item) => availableFunctionTypes.includes(item.type))
            .map((item) => {
            const active = activeSpec.type === item.type;
            return (
              <button
                key={item.type}
                type="button"
                onClick={() => onChangeFunctionType(activeTarget, item.type)}
                aria-pressed={active}
                className={`px-2.5 py-2 text-xs font-medium rounded-lg border text-left transition-colors cursor-pointer flex items-center justify-between gap-1.5 ${
                  active
                    ? activeTarget === 'g'
                      ? 'bg-orange-500/20 border-orange-400 text-orange-100 font-semibold'
                      : 'bg-teal-500/20 border-teal-400 text-teal-100 font-semibold'
                    : 'bg-[#0F1E36] border-[#233B61] text-slate-300 hover:bg-[#183156] hover:text-white'
                }`}
              >
                <span className="truncate">{item.shortLabel}</span>
                <span className="text-[11px] text-slate-400 shrink-0">
                  <MathExpression expression={item.parentFormulaLatex} />
                </span>
              </button>
            );
          })}
        </div>
      </section>
      )}

      {/* Parameters (a, b if exponential, q) */}
      <section
        aria-labelledby="fn-params-heading"
        className="bg-[#142847] border border-[#233E66] rounded-xl p-3 flex flex-col gap-2.5"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-baseline gap-2">
            <h2
              id="fn-params-heading"
              className="text-xs font-semibold uppercase tracking-wider text-sky-300"
            >
              Parameters
            </h2>
            <span className="text-[11px] font-mono text-slate-400">
              <MathExpression expression={meta.transformedFormulaLatex} />
            </span>
          </div>

          <button
            type="button"
            onClick={() => onResetFunction(activeTarget)}
            className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded-md bg-[#0F1E36] border border-[#233B61] text-slate-300 hover:text-white cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" aria-hidden="true" />
            <span>Reset</span>
          </button>
        </div>

        <ParamControlRow
          id={`param-a-${activeTarget}`}
          symbol="a"
          hint={
            activeSpec.type === 'linear'
              ? 'gradient / reflection'
              : activeSpec.type === 'quadratic'
                ? 'coefficient of x²'
                : 'vertical stretch / reflection'
          }
          value={activeSpec.a}
          sliderMin={-5}
          sliderMax={5}
          sliderStep={0.5}
          onChange={(a) => onUpdateSpec(activeTarget, { a })}
        />

        {activeSpec.type === 'quadratic' && cleanFloat(activeSpec.a, 3) === 0 && (
          <p className="text-[11px] text-amber-300 px-1">
            With a = 0, the equation is no longer quadratic.
          </p>
        )}

        {activeSpec.type === 'quadratic' && (
          <ParamControlRow
            id={`param-b-${activeTarget}`}
            symbol="b"
            hint="coefficient of x"
            value={activeSpec.b}
            sliderMin={-8}
            sliderMax={8}
            sliderStep={0.5}
            onChange={(b) => onUpdateSpec(activeTarget, { b })}
          />
        )}

        {meta.hasBaseParam && (
          <div className="flex flex-col gap-1.5">
            <ParamControlRow
              id={`param-b-${activeTarget}`}
              symbol="b"
              hint="base (b > 0, b ≠ 1)"
              value={activeSpec.b}
              sliderMin={0.25}
              sliderMax={5}
              sliderStep={0.25}
              validate={(val) => {
                if (val <= 0) return 'Base b must be greater than 0.';
                if (Math.abs(val - 1) < 1e-6) return 'Base b cannot equal 1.';
                if (val > 20) return 'Keep base b at 20 or less.';
                return null;
              }}
              onChange={(b) => onUpdateSpec(activeTarget, { b })}
            />
            <div className="flex flex-wrap items-center gap-1 px-0.5">
              <span className="text-[11px] text-slate-400 mr-1">Base presets:</span>
              {EXP_BASE_PRESETS.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => onUpdateSpec(activeTarget, { b: p.value })}
                  className={`px-2 py-0.5 text-[11px] font-mono rounded border cursor-pointer ${
                    Math.abs(activeSpec.b - p.value) < 1e-6
                      ? 'bg-teal-500/20 border-teal-400 text-teal-100'
                      : 'bg-[#0B172A] border-[#233B61] text-slate-300 hover:text-white'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>
        )}

        <ParamControlRow
          id={`param-q-${activeTarget}`}
          symbol={activeSpec.type === 'quadratic' ? 'c' : 'q'}
          hint={
            activeSpec.type === 'quadratic'
              ? 'constant term'
              : 'vertical translation'
          }
          value={activeSpec.q}
          sliderMin={-8}
          sliderMax={8}
          sliderStep={0.5}
          onChange={(q) => onUpdateSpec(activeTarget, { q })}
        />
      </section>
    </aside>
  );
}
