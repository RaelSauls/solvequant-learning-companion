import { useMemo, useState } from 'react';
import { MathExpression } from './MathRenderer';

type Term = { id: number; sign: '+' | '-'; coefficient: string; variable: string; exponent: string };
type ExpressionKind = 1 | 2 | 3;
type Operation = '+' | '×';
type AlgebraTerm = { coefficient: number; powers: Record<string, number> };

const makeTerm = (id: number): Term => ({ id, sign: '+', coefficient: '1', variable: 'x', exponent: '1' });

function cleanNumber(value: number) {
  if (Math.abs(value) < 1e-10) return 0;
  return Number(value.toFixed(8));
}

function formatNumber(value: number) {
  return String(cleanNumber(value));
}

function getPowers(variable: string, exponent: string): Record<string, number> {
  const letters = variable.trim().toLowerCase().replace(/[^a-z]/g, '').split('');
  const powers: Record<string, number> = {};
  letters.forEach((letter, index) => {
    const power = index === letters.length - 1 ? Math.max(0, Number(exponent || 1)) : 1;
    if (power > 0) powers[letter] = (powers[letter] || 0) + power;
  });
  return powers;
}

function powersLatex(powers: Record<string, number>) {
  return Object.keys(powers).sort().map((letter) => powers[letter] === 1 ? letter : `${letter}^{${powers[letter]}}`).join('');
}

function algebraTermLatex(term: AlgebraTerm, includeSign = true) {
  const coefficient = Math.abs(term.coefficient);
  const variables = powersLatex(term.powers);
  const coefficientText = variables && coefficient === 1 ? '' : formatNumber(coefficient);
  const body = `${coefficientText}${variables}` || '0';
  if (!includeSign || term.coefficient >= 0) return body;
  return `-${body}`;
}

function joinAlgebraTerms(terms: AlgebraTerm[]) {
  if (!terms.length) return '0';
  return terms.map((term, index) => {
    const body = algebraTermLatex(term, false);
    if (index === 0) return term.coefficient < 0 ? `-${body}` : body;
    return term.coefficient < 0 ? ` - ${body}` : ` + ${body}`;
  }).join('');
}

function sourceTermLatex(term: Term, index: number) {
  const coefficient = Math.abs(Number(term.coefficient.trim() || '1'));
  const variable = term.variable.trim().toLowerCase().replace(/[^a-z]/g, '');
  const exponent = Math.max(0, Number(term.exponent || 1));
  const variables = powersLatex(getPowers(variable, String(exponent)));
  const body = `${variables && coefficient === 1 ? '' : formatNumber(coefficient)}${variables}` || '0';
  const negative = term.sign === '-';
  if (index === 0) return negative ? `-${body}` : body;
  return negative ? ` - ${body}` : ` + ${body}`;
}

function expressionLatex(terms: Term[]) {
  return terms.map(sourceTermLatex).join('');
}

function toAlgebraTerms(terms: Term[]): AlgebraTerm[] | null {
  const parsed: AlgebraTerm[] = [];
  for (const term of terms) {
    const rawCoefficient = Number(term.coefficient.trim() || '1');
    if (!Number.isFinite(rawCoefficient)) return null;
    const variable = term.variable.trim().toLowerCase().replace(/[^a-z]/g, '');
    const exponent = Number(term.exponent || 1);
    if (!Number.isInteger(exponent) || exponent < 0) return null;
    const sign = term.sign === '-' ? -1 : 1;
    parsed.push({ coefficient: sign * Math.abs(rawCoefficient), powers: getPowers(variable, String(exponent)) });
  }
  return parsed;
}

function termKey(term: AlgebraTerm) {
  return Object.keys(term.powers).sort().map((letter) => `${letter}:${term.powers[letter]}`).join('|');
}

function simplify(terms: AlgebraTerm[]) {
  const combined = new Map<string, AlgebraTerm>();
  terms.forEach((term) => {
    const key = termKey(term);
    const existing = combined.get(key);
    if (existing) existing.coefficient = cleanNumber(existing.coefficient + term.coefficient);
    else combined.set(key, { coefficient: cleanNumber(term.coefficient), powers: { ...term.powers } });
  });
  return [...combined.values()].filter((term) => term.coefficient !== 0);
}

function multiplyTerms(first: AlgebraTerm, second: AlgebraTerm): AlgebraTerm {
  const powers = { ...first.powers };
  Object.entries(second.powers).forEach(([letter, power]) => { powers[letter] = (powers[letter] || 0) + power; });
  return { coefficient: cleanNumber(first.coefficient * second.coefficient), powers };
}

function ExpressionEditor({ title, terms, kind, onKindChange, onTermChange }: {
  title: string;
  terms: Term[];
  kind: ExpressionKind;
  onKindChange: (kind: ExpressionKind) => void;
  onTermChange: (id: number, patch: Partial<Term>) => void;
}) {
  return (
    <section className="rounded-xl border border-[#29466F] bg-[#0B172A] p-3">
      <div className="mb-2 flex items-center justify-between gap-2">
        <h3 className="text-sm font-semibold text-sky-200">{title}</h3>
        <div className="flex flex-wrap gap-1">
          {([1, 2, 3] as ExpressionKind[]).map((count) => (
            <button key={count} type="button" onClick={() => onKindChange(count)} className={`rounded-md border px-2 py-1 text-[10px] font-semibold ${kind === count ? 'border-teal-400 bg-teal-500/15 text-teal-200' : 'border-[#29466F] bg-[#142847] text-slate-300 hover:border-sky-400'}`}>
              {count === 1 ? 'Mono' : count === 2 ? 'Bi' : 'Tri'}
            </button>
          ))}
        </div>
      </div>
      <div className="mb-3 flex min-h-[76px] items-center justify-center overflow-x-auto rounded-lg border border-teal-500/30 bg-[#102A3A] px-2 py-3 text-2xl text-white sm:text-3xl">
        <MathExpression expression={expressionLatex(terms) || '0'} />
      </div>
      <div className="flex flex-col gap-2">
        {terms.map((term, index) => (
          <div key={term.id} className="rounded-lg border border-[#29466F] bg-[#142847]/60 p-2">
            <div className="mb-1 text-[10px] font-medium text-slate-400">Term {index + 1}</div>
            <div className="grid grid-cols-[0.55fr_1fr_0.85fr_0.7fr] gap-1.5">
              <label className="flex min-w-0 flex-col gap-1 text-[9px] text-slate-400">Sign
                <select aria-label={`${title} term ${index + 1} sign`} value={term.sign} onChange={(e) => onTermChange(term.id, { sign: e.target.value as Term['sign'] })} className="w-full min-w-0 rounded-md border border-[#29466F] bg-[#0B172A] px-1 py-2 text-xs text-white">
                  <option value="+">+</option><option value="-">−</option>
                </select>
              </label>
              <label className="flex min-w-0 flex-col gap-1 text-[9px] text-slate-400">Coefficient
                <input aria-label={`${title} term ${index + 1} coefficient`} value={term.coefficient} onChange={(e) => onTermChange(term.id, { coefficient: e.target.value })} inputMode="decimal" placeholder="e.g. 3" className="w-full min-w-0 rounded-md border border-[#29466F] bg-[#0B172A] px-1.5 py-2 text-xs text-white" />
              </label>
              <label className="flex min-w-0 flex-col gap-1 text-[9px] text-slate-400">Variable(s)
                <input aria-label={`${title} term ${index + 1} variables`} value={term.variable} onChange={(e) => onTermChange(term.id, { variable: e.target.value.replace(/[^a-zA-Z]/g, '') })} placeholder="x or xy" className="w-full min-w-0 rounded-md border border-[#29466F] bg-[#0B172A] px-1.5 py-2 text-xs text-white" />
              </label>
              <label className="flex min-w-0 flex-col gap-1 text-[9px] text-slate-400">Exponent
                <input aria-label={`${title} term ${index + 1} exponent`} value={term.exponent} onChange={(e) => onTermChange(term.id, { exponent: e.target.value.replace(/[^0-9]/g, '').slice(0, 2) })} inputMode="numeric" placeholder="1" className="w-full min-w-0 rounded-md border border-[#29466F] bg-[#0B172A] px-1.5 py-2 text-xs text-white" />
              </label>
            </div>
          </div>
        ))}
      </div>
      <p className="mt-2 text-[10px] text-slate-500">Leave Variable(s) blank for a constant. The exponent applies to the last variable entered.</p>
    </section>
  );
}

export default function AlgebraicExpressionBuilder() {
  const [kindA, setKindA] = useState<ExpressionKind>(2);
  const [kindB, setKindB] = useState<ExpressionKind>(2);
  const [termsA, setTermsA] = useState<Term[]>([makeTerm(0), { ...makeTerm(1), coefficient: '3', variable: '', exponent: '1' }]);
  const [termsB, setTermsB] = useState<Term[]>([makeTerm(0), { ...makeTerm(1), coefficient: '2', variable: '', exponent: '1' }]);
  const [operation, setOperation] = useState<Operation>('+');

  const parsedA = useMemo(() => toAlgebraTerms(termsA), [termsA]);
  const parsedB = useMemo(() => toAlgebraTerms(termsB), [termsB]);
  const operationLatex = operation === '+' ? '+' : '\\times';
  const sourceA = expressionLatex(termsA);
  const sourceB = expressionLatex(termsB);
  const combinedLatex = `\\left(${sourceA}\\right) ${operationLatex} \\left(${sourceB}\\right)`;

  const calculation = useMemo(() => {
    if (!parsedA || !parsedB) return null;
    if (operation === '+') {
      const expanded = [...parsedA, ...parsedB];
      return { expanded: joinAlgebraTerms(expanded), result: joinAlgebraTerms(simplify(expanded)), note: 'Like terms have been collected.' };
    }
    const products = parsedA.flatMap((a) => parsedB.map((b) => multiplyTerms(a, b)));
    return { expanded: joinAlgebraTerms(products), result: joinAlgebraTerms(simplify(products)), note: 'Each term in the first expression is multiplied by each term in the second expression. Like terms are then collected.' };
  }, [parsedA, parsedB, operation]);

  const resizeTerms = (current: Term[], count: ExpressionKind) => Array.from({ length: count }, (_, i) => current[i] ?? makeTerm(i));
  const updateA = (id: number, patch: Partial<Term>) => setTermsA((current) => current.map((term) => term.id === id ? { ...term, ...patch } : term));
  const updateB = (id: number, patch: Partial<Term>) => setTermsB((current) => current.map((term) => term.id === id ? { ...term, ...patch } : term));

  return (
    <div className="w-full rounded-2xl border border-[#233B61] bg-[#0F1E36] p-3 sm:p-4">
      <h2 className="mb-3 text-center text-base font-semibold text-white">Work with two algebraic expressions</h2>
      <div className="grid grid-cols-1 items-center gap-3 lg:grid-cols-[1fr_auto_1fr]">
        <ExpressionEditor title="Expression A" terms={termsA} kind={kindA} onKindChange={(next) => { setKindA(next); setTermsA((current) => resizeTerms(current, next)); }} onTermChange={updateA} />
        <div className="flex flex-row items-center justify-center gap-2 lg:flex-col">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Operation</span>
          <div className="flex rounded-lg border border-[#29466F] bg-[#0B172A] p-1">
            {(['+', '×'] as Operation[]).map((op) => (
              <button key={op} type="button" onClick={() => setOperation(op)} aria-pressed={operation === op} className={`min-w-10 rounded-md px-3 py-2 text-xl font-semibold ${operation === op ? 'bg-teal-500/20 text-teal-200' : 'text-slate-300 hover:bg-[#142847]'}`}>{op}</button>
            ))}
          </div>
        </div>
        <ExpressionEditor title="Expression B" terms={termsB} kind={kindB} onKindChange={(next) => { setKindB(next); setTermsB((current) => resizeTerms(current, next)); }} onTermChange={updateB} />
      </div>

      <section className="mt-4 rounded-xl border border-teal-500/40 bg-[#102A3A] p-3 sm:p-4">
        <h3 className="mb-2 text-center text-xs font-semibold uppercase tracking-wider text-teal-200">Your operation</h3>
        <div className="flex min-h-[56px] items-center justify-center overflow-x-auto text-2xl text-white sm:text-3xl">
          <MathExpression expression={combinedLatex} />
        </div>
      </section>

      <section className="mt-3 rounded-xl border border-[#29466F] bg-[#0B172A] p-3 sm:p-4">
        <h3 className="mb-3 text-sm font-semibold text-sky-200">Step-by-step result</h3>
        {!calculation ? (
          <p className="text-sm text-amber-200">Enter numerical coefficients and non-negative whole-number exponents to calculate the result.</p>
        ) : (
          <div className="space-y-3">
            {operation === '×' && <div><p className="mb-1 text-xs text-slate-400">Expanded expression</p><div className="overflow-x-auto text-xl text-white"><MathExpression expression={calculation.expanded || '0'} /></div></div>}
            <div><p className="mb-1 text-xs text-slate-400">Simplified result</p><div className="overflow-x-auto text-2xl font-semibold text-teal-200"><MathExpression expression={calculation.result || '0'} /></div></div>
            <p className="text-xs text-slate-400">{calculation.note}</p>
          </div>
        )}
      </section>
    </div>
  );
}
