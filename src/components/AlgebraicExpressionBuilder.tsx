import { useMemo, useState } from 'react';
import { MathExpression } from './MathRenderer';

type Term = { id: number; sign: '+' | '-'; coefficient: string; variable: string; exponent: string };
type ExpressionKind = 1 | 2 | 3;

const makeTerm = (id: number): Term => ({ id, sign: '+', coefficient: '1', variable: 'x', exponent: '1' });

function termLatex(term: Term, index: number) {
  const coefficient = term.coefficient.trim() || '1';
  const variable = term.variable.trim();
  const exponent = term.exponent.trim();
  const absCoefficient = coefficient.startsWith('-') ? coefficient.slice(1) : coefficient;
  const coeff = variable && absCoefficient === '1' ? '' : absCoefficient;
  const variablePart = variable ? `${variable}${exponent && exponent !== '1' ? `^{${exponent}}` : ''}` : '';
  const body = `${coeff}${variablePart}` || '0';
  return { body, sign: index === 0 ? (term.sign === '-' ? '-' : '') : term.sign === '-' ? '-' : '+' };
}

function expressionLatex(terms: Term[]) {
  return terms.map((term, index) => {
    const { body, sign } = termLatex(term, index);
    return `${sign}${body}`;
  }).join(' ');
}

export default function AlgebraicExpressionBuilder() {
  const [kind, setKind] = useState<ExpressionKind>(1);
  const [terms, setTerms] = useState<Term[]>([makeTerm(0)]);

  const expression = useMemo(() => expressionLatex(terms), [terms]);
  const setTerm = (id: number, patch: Partial<Term>) => setTerms((current) => current.map((term) => term.id === id ? { ...term, ...patch } : term));
  const chooseKind = (next: ExpressionKind) => {
    setKind(next);
    setTerms((current) => Array.from({ length: next }, (_, i) => current[i] ?? makeTerm(i)));
  };

  return (
    <div className="w-full rounded-2xl border border-[#233B61] bg-[#0F1E36] p-3 sm:p-4">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1.1fr_1fr] lg:items-stretch">
        <section className="rounded-xl border border-teal-500/40 bg-[#102A3A] p-4 sm:p-5 flex min-h-[210px] flex-col justify-center gap-3">
          <h2 className="text-center text-sm font-semibold uppercase tracking-wider text-teal-200">Your expression</h2>
          <div className="flex min-h-[110px] items-center justify-center overflow-x-auto text-4xl sm:text-5xl text-white">
            <MathExpression expression={expression || '0'} />
          </div>
          <p className="text-center text-xs text-slate-400">
            {kind === 1 ? 'Monomial · 1 term' : kind === 2 ? 'Binomial · 2 terms' : 'Trinomial · 3 terms'}
          </p>
        </section>

        <section className="flex flex-col gap-3">
          <div className="rounded-xl border border-[#29466F] bg-[#0B172A] p-3">
            <h3 className="mb-2 text-xs font-semibold text-sky-200">1. Choose the expression type</h3>
            <div className="flex flex-wrap gap-2">
              {([1, 2, 3] as ExpressionKind[]).map((count) => (
                <button key={count} type="button" onClick={() => chooseKind(count)} className={`rounded-md border px-3 py-1.5 text-xs font-semibold transition-colors ${kind === count ? 'border-teal-400 bg-teal-500/15 text-teal-200' : 'border-[#29466F] bg-[#142847] text-slate-300 hover:border-sky-400'}`}>
                  {count === 1 ? 'Monomial' : count === 2 ? 'Binomial' : 'Trinomial'}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-[#29466F] bg-[#0B172A] p-3">
            <h3 className="mb-3 text-xs font-semibold text-sky-200">2. Build each term</h3>
            <div className="flex flex-col gap-2">
              {terms.map((term, index) => (
                <div key={term.id} className="rounded-lg border border-[#29466F] bg-[#142847]/60 p-2">
                  <div className="mb-1.5 text-[11px] font-medium text-slate-400">Term {index + 1}</div>
                  <div className="grid grid-cols-[0.65fr_1.2fr_1fr_0.8fr] gap-1.5">
                    <label className="flex min-w-0 flex-col gap-1 text-[10px] text-slate-400">Sign
                      <select aria-label={`Term ${index + 1} sign`} value={term.sign} onChange={(e) => setTerm(term.id, { sign: e.target.value as Term['sign'] })} className="w-full min-w-0 rounded-md border border-[#29466F] bg-[#0B172A] px-1.5 py-2 text-xs text-white">
                        <option value="+">+</option><option value="-">−</option>
                      </select>
                    </label>
                    <label className="flex min-w-0 flex-col gap-1 text-[10px] text-slate-400">Coefficient
                      <input aria-label={`Term ${index + 1} coefficient`} value={term.coefficient} onChange={(e) => setTerm(term.id, { coefficient: e.target.value })} inputMode="decimal" placeholder="e.g. 3" className="w-full min-w-0 rounded-md border border-[#29466F] bg-[#0B172A] px-2 py-2 text-xs text-white" />
                    </label>
                    <label className="flex min-w-0 flex-col gap-1 text-[10px] text-slate-400">Variable
                      <input aria-label={`Term ${index + 1} variable`} value={term.variable} onChange={(e) => setTerm(term.id, { variable: e.target.value.replace(/[^a-zA-Z]/g, '').slice(0, 1) })} placeholder="x" className="w-full min-w-0 rounded-md border border-[#29466F] bg-[#0B172A] px-2 py-2 text-xs text-white" />
                    </label>
                    <label className="flex min-w-0 flex-col gap-1 text-[10px] text-slate-400">Exponent
                      <input aria-label={`Term ${index + 1} exponent`} value={term.exponent} onChange={(e) => setTerm(term.id, { exponent: e.target.value.replace(/[^0-9]/g, '').slice(0, 1) })} inputMode="numeric" placeholder="1" className="w-full min-w-0 rounded-md border border-[#29466F] bg-[#0B172A] px-2 py-2 text-xs text-white" />
                    </label>
                  </div>
                </div>
              ))}
            </div>
            <p className="mt-2 text-[10px] text-slate-500">Leave Variable blank for a constant. An exponent of 1 is not shown.</p>
          </div>
        </section>
      </div>
    </div>
  );
}
