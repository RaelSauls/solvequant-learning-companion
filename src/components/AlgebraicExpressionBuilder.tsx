import { useMemo, useState } from 'react';
import { MathExpression } from './MathRenderer';

type Term = { id: number; sign: '+' | '-'; coefficient: string; variable: string; exponent: string };
type ExpressionKind = 1 | 2 | 3;

const makeTerm = (id: number): Term => ({ id, sign: id === 0 ? '+' : '+', coefficient: '1', variable: 'x', exponent: '1' });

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
  const [selectedPart, setSelectedPart] = useState('term');

  const expression = useMemo(() => expressionLatex(terms), [terms]);
  const setTerm = (id: number, patch: Partial<Term>) => setTerms((current) => current.map((term) => term.id === id ? { ...term, ...patch } : term));
  const chooseKind = (next: ExpressionKind) => {
    setKind(next);
    setTerms((current) => Array.from({ length: next }, (_, i) => current[i] ?? makeTerm(i)));
  };
  const details = terms.map((term, index) => {
    const { body, sign } = termLatex(term, index);
    const variable = term.variable.trim();
    const exponent = term.exponent.trim() || '1';
    const coefficient = term.coefficient.trim() || '1';
    return { term, index, body, sign, variable, exponent, coefficient };
  });

  return (
    <div className="w-full rounded-2xl border border-[#233B61] bg-[#0F1E36] p-4 sm:p-5 flex flex-col gap-5">
      <div>
        <h2 className="text-lg font-semibold text-white">Build an Algebraic Expression</h2>
        <p className="mt-1 text-sm text-slate-300">Choose the type of expression, then build it one term at a time.</p>
      </div>

      <div className="flex flex-col gap-2">
        <h3 className="text-sm font-semibold text-sky-200">1. Choose the expression type</h3>
        <div className="grid grid-cols-3 gap-2">
          {([1, 2, 3] as ExpressionKind[]).map((count) => (
            <button key={count} type="button" onClick={() => chooseKind(count)} className={`rounded-lg border px-3 py-3 text-sm font-semibold transition-colors ${kind === count ? 'border-teal-400 bg-teal-500/15 text-teal-200' : 'border-[#29466F] bg-[#0B172A] text-slate-300 hover:border-sky-400'}`}>
              {count === 1 ? 'Monomial' : count === 2 ? 'Binomial' : 'Trinomial'}
              <span className="block mt-1 text-[11px] font-normal opacity-75">{count} {count === 1 ? 'term' : 'terms'}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <h3 className="text-sm font-semibold text-sky-200">2. Build each term</h3>
        {terms.map((term, index) => (
          <div key={term.id} className="rounded-xl border border-[#29466F] bg-[#0B172A] p-3 flex flex-col gap-2">
            <div className="text-xs font-semibold text-slate-300">Term {index + 1}</div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <label className="flex flex-col gap-1 text-[11px] text-slate-400">Sign
                <select value={term.sign} onChange={(e) => setTerm(term.id, { sign: e.target.value as Term['sign'] })} className="w-full rounded-md border border-[#29466F] bg-[#142847] px-2 py-2 text-sm text-white">
                  <option value="+">+ plus</option><option value="-">− minus</option>
                </select>
              </label>
              <label className="flex flex-col gap-1 text-[11px] text-slate-400">Coefficient
                <input value={term.coefficient} onChange={(e) => setTerm(term.id, { coefficient: e.target.value })} inputMode="decimal" placeholder="e.g. 3" className="w-full rounded-md border border-[#29466F] bg-[#142847] px-2 py-2 text-sm text-white" />
              </label>
              <label className="flex flex-col gap-1 text-[11px] text-slate-400">Variable
                <input value={term.variable} onChange={(e) => setTerm(term.id, { variable: e.target.value.replace(/[^a-zA-Z]/g, '').slice(0, 1) })} placeholder="e.g. x" className="w-full rounded-md border border-[#29466F] bg-[#142847] px-2 py-2 text-sm text-white" />
              </label>
              <label className="flex flex-col gap-1 text-[11px] text-slate-400">Exponent
                <input value={term.exponent} onChange={(e) => setTerm(term.id, { exponent: e.target.value.replace(/[^0-9]/g, '').slice(0, 1) })} inputMode="numeric" placeholder="1" className="w-full rounded-md border border-[#29466F] bg-[#142847] px-2 py-2 text-sm text-white" />
              </label>
            </div>
            <p className="text-[11px] text-slate-500">Leave Variable blank to create a constant term. An exponent of 1 is not displayed.</p>
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-teal-500/40 bg-[#102A3A] p-4 flex flex-col gap-2">
        <div className="text-xs font-semibold uppercase tracking-wide text-teal-200">Your expression</div>
        <div className="min-h-12 flex items-center justify-center overflow-x-auto text-2xl sm:text-3xl text-white">
          <MathExpression expression={expression || '0'} />
        </div>
        <p className="text-center text-xs text-slate-400">{kind === 1 ? 'Monomial: one term' : kind === 2 ? 'Binomial: two terms' : 'Trinomial: three terms'}</p>
      </div>

      <div className="flex flex-col gap-3">
        <h3 className="text-sm font-semibold text-sky-200">3. Explore the parts of your expression</h3>
        <p className="text-xs text-slate-400">Choose a term below to see how it is made up.</p>
        <div className="flex flex-wrap gap-2">
          {details.map(({ term, index, body, sign }) => (
            <button key={term.id} type="button" onClick={() => setSelectedPart(String(term.id))} className={`rounded-lg border px-3 py-2 text-sm font-mono ${selectedPart === String(term.id) ? 'border-teal-400 bg-teal-500/15 text-teal-200' : 'border-[#29466F] bg-[#0B172A] text-white'}`}>
              {index > 0 ? `${sign} ` : sign}{body}
            </button>
          ))}
        </div>
        {(() => {
          const active = details.find((item) => String(item.term.id) === selectedPart) ?? details[0];
          if (!active) return null;
          const isConstant = !active.variable;
          return (
            <div className="rounded-xl border border-[#29466F] bg-[#0B172A] p-3 grid grid-cols-2 sm:grid-cols-3 gap-3 text-sm">
              <div><div className="text-[11px] text-slate-400">Term</div><div className="mt-1 font-mono text-white">{active.sign}{active.body}</div></div>
              <div><div className="text-[11px] text-slate-400">Coefficient</div><div className="mt-1 font-mono text-white">{active.coefficient}</div></div>
              <div><div className="text-[11px] text-slate-400">Variable</div><div className="mt-1 font-mono text-white">{active.variable || 'None (constant)'}</div></div>
              {!isConstant && <div><div className="text-[11px] text-slate-400">Base</div><div className="mt-1 font-mono text-white">{active.variable}</div></div>}
              {!isConstant && <div><div className="text-[11px] text-slate-400">Exponent</div><div className="mt-1 font-mono text-white">{active.exponent}</div></div>}
              <div><div className="text-[11px] text-slate-400">Sign</div><div className="mt-1 font-mono text-white">{active.sign || '+'}</div></div>
              {isConstant && <div><div className="text-[11px] text-slate-400">Constant</div><div className="mt-1 font-mono text-white">{active.sign}{active.coefficient}</div></div>}
            </div>
          );
        })()}
      </div>
    </div>
  );
}
