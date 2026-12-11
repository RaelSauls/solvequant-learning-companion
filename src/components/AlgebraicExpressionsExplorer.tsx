import { useMemo, useState } from 'react';
import { Calculator, Info, RotateCcw } from 'lucide-react';

type NumberAnalysis = {
  value: number;
  exact: string;
  kind: 'Rational' | 'Irrational';
  sets: string[];
  fraction: string | null;
  explanation: string;
};

function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y) [x, y] = [y, x % y];
  return x || 1;
}

function analyseInput(input: string): NumberAnalysis | null {
  const valueText = input.trim().replace(/\s+/g, '').toLowerCase();
  if (!valueText) return null;

  let value: number;
  let exact = valueText;
  let kind: NumberAnalysis['kind'] = 'Rational';
  let fraction: string | null = null;
  let explanation = '';

  if (valueText === 'π' || valueText === 'pi') {
    value = Math.PI;
    exact = 'π';
    kind = 'Irrational';
    explanation =
      'π is irrational. Its decimal expansion does not terminate or repeat, so it cannot be written as an exact fraction of two integers.';
  } else {
    const rootMatch = valueText.match(/^(?:√(\d+)|sqrt\((\d+)\))$/);
    const fractionMatch = valueText.match(/^([+-]?\d+)\/(\d+)$/);
    const decimalMatch = valueText.match(/^[+-]?(?:\d+\.?\d*|\.\d+)$/);

    if (rootMatch) {
      const radicand = Number(rootMatch[1] ?? rootMatch[2]);
      if (!Number.isSafeInteger(radicand)) return null;
      value = Math.sqrt(radicand);
      const root = Math.sqrt(radicand);
      if (Number.isInteger(root)) {
        exact = String(root);
        explanation =
          'This square root is a whole number. It can therefore be written as a fraction with denominator 1.';
        fraction = `${root}/1`;
      } else {
        exact = `√${radicand}`;
        kind = 'Irrational';
        explanation =
          'This square root is not a whole number. Its decimal expansion continues without terminating or repeating, so it cannot be expressed as an exact fraction of two integers.';
      }
    } else if (fractionMatch && Number(fractionMatch[2]) !== 0) {
      const numerator = Number(fractionMatch[1]);
      const denominator = Number(fractionMatch[2]);
      value = numerator / denominator;
      const divisor = gcd(numerator, denominator);
      const sign = denominator < 0 ? -1 : 1;
      fraction = `${(numerator / divisor) * sign}/${Math.abs(denominator / divisor)}`;
      exact = valueText;
      explanation =
        'A fraction whose numerator and denominator are integers, with a non-zero denominator, is a rational number.';
    } else if (decimalMatch) {
      value = Number(valueText);
      if (!Number.isFinite(value)) return null;
      const unsigned = valueText.replace(/^[+-]/, '');
      const decimalPlaces = unsigned.includes('.') ? unsigned.split('.')[1].length : 0;
      if (decimalPlaces <= 10) {
        const denominator = 10 ** decimalPlaces;
        const numerator = Math.round(value * denominator);
        const divisor = gcd(numerator, denominator);
        fraction = `${numerator / divisor}/${denominator / divisor}`;
      }
      explanation =
        'A terminating decimal can be converted into a fraction, so it is rational.';
    } else {
      return null;
    }
  }

  if (!Number.isFinite(value)) return null;

  const sets: string[] = [];
  if (Number.isInteger(value) && value > 0) sets.push('Natural numbers');
  if (Number.isInteger(value) && value >= 0) sets.push('Whole numbers');
  if (Number.isInteger(value)) sets.push('Integers');
  sets.push(kind === 'Rational' ? 'Rational numbers' : 'Irrational numbers');
  sets.push('Real numbers');

  return { value, exact, kind, sets, fraction, explanation };
}

const quickEntries = ['√7', '-4', '3/4', '0.375', 'π', '√25'];

export default function AlgebraicExpressionsExplorer() {
  const [entry, setEntry] = useState('√7');
  const result = useMemo(() => analyseInput(entry), [entry]);
  const decimalValue = result?.value.toFixed(8);
  const inRange = Boolean(result && result.value >= -10 && result.value <= 10);
  const markerPosition = result
    ? 24 + (((Math.max(-10, Math.min(10, result.value)) + 10) / 20) * 552)
    : 300;

  return (
    <div className="w-full rounded-2xl border border-[#233B61] bg-[#0F1E36] p-4 sm:p-6 flex flex-col gap-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Calculator className="h-5 w-5 text-teal-300" aria-hidden="true" />
          <h3 className="text-base font-semibold text-white">Explore the real number system</h3>
        </div>
        <button
          type="button"
          onClick={() => setEntry('√7')}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#2A4773] bg-[#142847] px-3 py-1.5 text-xs text-slate-300 hover:text-white cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" /> Reset
        </button>
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="algebraic-number-input" className="text-sm font-medium text-slate-200">
          Enter a number or expression
        </label>
        <input
          id="algebraic-number-input"
          type="text"
          value={entry}
          onChange={(event) => setEntry(event.target.value)}
          placeholder="e.g. √7, -4, 3/4, 0.375, π"
          autoComplete="off"
          spellCheck={false}
          className="w-full rounded-xl border border-[#2A4773] bg-[#0B172A] px-4 py-3 text-lg text-white placeholder:text-slate-500 outline-none focus:border-teal-400"
        />
        <div className="flex flex-wrap gap-2">
          {quickEntries.map((sample) => (
            <button
              key={sample}
              type="button"
              onClick={() => setEntry(sample)}
              className="rounded-lg border border-[#2A4773] bg-[#142847] px-3 py-1.5 text-xs font-medium text-sky-200 hover:border-teal-400 hover:text-white cursor-pointer"
            >
              {sample}
            </button>
          ))}
        </div>
        <p className="text-[11px] text-slate-500">
          Supported inputs: integers, terminating decimals, fractions, positive integer square roots and π. Use √7 or sqrt(7).
        </p>
      </div>

      {result ? (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <section className="rounded-xl border border-[#233B61] bg-[#0B172A] p-4 flex flex-col gap-3">
              <div>
                <p className="text-[11px] uppercase tracking-wide font-semibold text-slate-400">Number classification</p>
                <p className="mt-1 text-3xl font-bold text-white">{result.exact}</p>
                <span className={`inline-flex mt-2 rounded-full px-2.5 py-1 text-xs font-semibold ${result.kind === 'Rational' ? 'bg-emerald-500/15 text-emerald-300' : 'bg-violet-500/15 text-violet-300'}`}>
                  {result.kind} number
                </span>
              </div>
              <div className="border-t border-[#233B61] pt-3">
                <p className="mb-2 text-xs font-semibold text-slate-300">Number sets</p>
                <div className="flex flex-wrap gap-1.5">
                  {result.sets.map((set) => (
                    <span key={set} className="rounded-md border border-sky-400/25 bg-sky-400/10 px-2 py-1 text-[11px] text-sky-200">
                      {set}
                    </span>
                  ))}
                </div>
              </div>
            </section>

            <section className="rounded-xl border border-[#233B61] bg-[#0B172A] p-4 flex flex-col gap-3">
              <div>
                <p className="text-[11px] uppercase tracking-wide font-semibold text-slate-400">Decimal approximation</p>
                <p className="mt-1 text-2xl font-bold font-mono tabular-nums text-white">{decimalValue}</p>
              </div>
              <div className="border-t border-[#233B61] pt-3">
                <p className="text-xs font-semibold text-slate-300">Fraction form</p>
                <p className="mt-1 text-lg font-semibold text-white">{result.fraction ?? 'No exact fraction'}</p>
                <p className="mt-2 text-xs leading-relaxed text-slate-400">{result.explanation}</p>
              </div>
            </section>
          </div>

          <section className="rounded-xl border border-[#233B61] bg-[#0B172A] p-4 flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-sm font-semibold text-white">Position on the number line</h4>
              <span className="text-[11px] text-slate-400">−10 to 10</span>
            </div>
            <div className="w-full overflow-hidden">
              <svg viewBox="0 0 600 104" role="img" aria-label={`Number line showing ${result.exact}${inRange ? ` at approximately ${result.value.toFixed(4)}` : ' outside the displayed range'}`} className="block w-full h-auto">
                <line x1="24" y1="48" x2="576" y2="48" stroke="#94A3B8" strokeWidth="2" />
                <path d="M24 48 L33 43 L33 53 Z M576 48 L567 43 L567 53 Z" fill="#94A3B8" />
                {Array.from({ length: 21 }, (_, index) => index - 10).map((number) => {
                  const x = 24 + ((number + 10) / 20) * 552;
                  return (
                    <g key={number}>
                      <line x1={x} y1="41" x2={x} y2="55" stroke="#94A3B8" strokeWidth="1.2" />
                      <text x={x} y="76" fill="#CBD5E1" fontSize="12" textAnchor="middle">{number}</text>
                    </g>
                  );
                })}
                {inRange && (
                  <g>
                    <line x1={markerPosition} y1="17" x2={markerPosition} y2="48" stroke="#2DD4BF" strokeWidth="2" />
                    <circle cx={markerPosition} cy="48" r="6" fill="#2DD4BF" stroke="#0B172A" strokeWidth="2" />
                    <text x={Math.max(38, Math.min(562, markerPosition))} y="13" fill="#5EEAD4" fontSize="13" fontWeight="600" textAnchor="middle">{result.exact}</text>
                  </g>
                )}
              </svg>
            </div>
            {!inRange && (
              <p className="text-xs text-amber-300">This value is outside the displayed number line.</p>
            )}
            <p className="text-[11px] text-slate-500">The marker shows the approximate position of the entered value.</p>
          </section>
        </>
      ) : (
        <div className="flex items-start gap-2 rounded-xl border border-amber-400/20 bg-amber-400/5 p-4 text-sm text-amber-200">
          <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <p>That entry isn't supported yet. Try an integer, fraction, terminating decimal, positive integer square root such as √7, or π.</p>
        </div>
      )}
    </div>
  );
}
