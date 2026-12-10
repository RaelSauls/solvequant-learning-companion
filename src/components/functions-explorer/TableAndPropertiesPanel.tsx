import { useEffect, useMemo, useRef, useState } from 'react';
import { MathExpression } from '../MathRenderer';
import {
  cleanFloat,
  computeFunctionProperties,
  formatFunctionEquationLatex,
  formatNum,
  FUNCTION_META_MAP,
  generateTableRows,
  isTrigFunction,
  type FunctionSpec,
  type TableRange,
  type TableRow,
} from '../../lib/functionsExplorer';

interface TableAndPropertiesPanelProps {
  primary: FunctionSpec;
  secondary: FunctionSpec;
  compareEnabled: boolean;
  tableRange: TableRange;
  selectedX: number | null;
  selectedTarget: 'f' | 'g';
  onChangeTableRange: (next: TableRange) => void;
  onResetTableRange: () => void;
  onSelectTableRow: (row: TableRow, target: 'f' | 'g') => void;
}

export default function TableAndPropertiesPanel({
  primary,
  secondary,
  compareEnabled,
  tableRange,
  selectedX,
  selectedTarget,
  onChangeTableRange,
  onResetTableRange,
  onSelectTableRow,
}: TableAndPropertiesPanelProps) {
  const [propTarget, setPropTarget] = useState<'f' | 'g'>('f');
  const [tableTarget, setTableTarget] = useState<'f' | 'g'>('f');
  const [rangeDraft, setRangeDraft] = useState({
    start: String(tableRange.start),
    end: String(tableRange.end),
    step: String(tableRange.step),
  });
  const [rangeError, setRangeError] = useState<string | null>(null);
  const selectedCellRef = useRef<HTMLTableCellElement | null>(null);

  useEffect(() => {
    if (!compareEnabled) {
      setPropTarget('f');
      setTableTarget('f');
    }
  }, [compareEnabled]);

  useEffect(() => {
    if (compareEnabled && secondary.visible) {
      setTableTarget(selectedTarget);
    }
  }, [compareEnabled, secondary.visible, selectedTarget]);

  useEffect(() => {
    setRangeDraft({
      start: String(cleanFloat(tableRange.start, 3)),
      end: String(cleanFloat(tableRange.end, 3)),
      step: String(cleanFloat(tableRange.step, 3)),
    });
    setRangeError(null);
  }, [tableRange]);

  const isTrig =
    isTrigFunction(primary.type) ||
    (compareEnabled && secondary.visible && isTrigFunction(secondary.type));

  const rows = useMemo(
    () =>
      generateTableRows(
        primary,
        compareEnabled ? secondary : null,
        tableRange
      ),
    [primary, secondary, compareEnabled, tableRange]
  );

  useEffect(() => {
    if (selectedCellRef.current) {
      selectedCellRef.current.scrollIntoView({
        inline: 'nearest',
        block: 'nearest',
        behavior: 'smooth',
      });
    }
  }, [selectedX]);

  const applyRangeField = (
    field: 'start' | 'end' | 'step',
    rawValue: string
  ) => {
    const nextDraft = { ...rangeDraft, [field]: rawValue };
    setRangeDraft(nextDraft);

    const s = Number(nextDraft.start);
    const e = Number(nextDraft.end);
    const st = Number(nextDraft.step);

    if (!Number.isFinite(s) || !Number.isFinite(e) || !Number.isFinite(st)) {
      setRangeError('Enter valid numbers for start, end, and step.');
      return;
    }
    if (st <= 0) {
      setRangeError('Step must be greater than 0.');
      return;
    }
    if (e < s) {
      setRangeError('End value must be greater than or equal to start.');
      return;
    }
    if ((e - s) / st > 64) {
      setRangeError('Use a larger step or narrower range (max 65 rows).');
      return;
    }

    setRangeError(null);
    onChangeTableRange({
      start: cleanFloat(s, 4),
      end: cleanFloat(e, 4),
      step: cleanFloat(st, 4),
    });
  };

  const inspectedSpec =
    compareEnabled && propTarget === 'g' ? secondary : primary;
  const inspectedMeta = FUNCTION_META_MAP[inspectedSpec.type];
  const properties = useMemo(
    () => computeFunctionProperties(inspectedSpec),
    [inspectedSpec]
  );
  const inspectedEquationLatex = formatFunctionEquationLatex(
    inspectedSpec,
    compareEnabled
      ? `${propTarget}(${isTrigFunction(inspectedSpec.type) ? '\\theta' : 'x'})`
      : 'y'
  );

  const activeTableTarget: 'f' | 'g' =
    compareEnabled && secondary.visible && (tableTarget === 'g' || !primary.visible)
      ? 'g'
      : 'f';
  const activeTableSpec = activeTableTarget === 'g' ? secondary : primary;
  const xRowLabel = isTrig ? 'θ (°)' : 'x';
  const yRowLabel = compareEnabled
    ? `${activeTableTarget}(${isTrigFunction(activeTableSpec.type) ? 'θ' : 'x'})`
    : 'y';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      {/* Table of Values */}
      <section
        aria-labelledby="table-values-heading"
        className="lg:col-span-7 bg-[#0F1E36] border border-[#233B61] rounded-2xl p-3.5 sm:p-4 flex flex-col gap-3"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
            <h2
              id="table-values-heading"
              className="text-sm font-semibold uppercase tracking-wider text-sky-300"
            >
              Table of Values
            </h2>
            <p className="text-xs text-slate-400">
              Click a column to highlight on the graph.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {compareEnabled && secondary.visible && (
              <div
                className="flex items-center gap-1 p-0.5 bg-[#0B172A] rounded-md border border-[#233B61]"
                role="tablist"
                aria-label="Select function for table values"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTableTarget === 'f'}
                  onClick={() => setTableTarget('f')}
                  className={`px-2 py-0.5 text-[11px] font-semibold rounded cursor-pointer ${
                    activeTableTarget === 'f'
                      ? 'bg-sky-500/20 text-sky-200'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  f
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTableTarget === 'g'}
                  onClick={() => setTableTarget('g')}
                  className={`px-2 py-0.5 text-[11px] font-semibold rounded cursor-pointer ${
                    activeTableTarget === 'g'
                      ? 'bg-orange-500/20 text-orange-200'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  g
                </button>
              </div>
            )}
            {isTrig &&
              [30, 45, 90].map((degStep) => (
                <button
                  key={degStep}
                  type="button"
                  onClick={() =>
                    onChangeTableRange({
                      start: tableRange.start,
                      end: tableRange.end,
                      step: degStep,
                    })
                  }
                  className={`px-2 py-0.5 text-[11px] font-mono rounded-md border cursor-pointer ${
                    Math.abs(tableRange.step - degStep) < 1e-6
                      ? 'bg-teal-500/20 border-teal-400 text-teal-100'
                      : 'bg-[#0B172A] border-[#233E66] text-slate-300 hover:text-white'
                  }`}
                >
                  {degStep}° step
                </button>
              ))}
            <button
              type="button"
              onClick={onResetTableRange}
              className="px-2 py-0.5 text-[11px] font-medium rounded-md bg-[#142847] border border-[#233E66] text-slate-200 hover:text-white cursor-pointer"
            >
              Reset range
            </button>
          </div>
        </div>

        {/* Range & Interval Inputs */}
        <div className="flex flex-wrap items-center gap-2.5 bg-[#0B172A]/80 border border-[#1E3659] rounded-lg px-2.5 py-1.5 text-xs">
          <label className="inline-flex items-center gap-1.5">
            <span className="text-slate-400">
              {isTrig ? 'Start (°)' : 'Start'}
            </span>
            <input
              type="number"
              step="any"
              value={rangeDraft.start}
              onChange={(e) => applyRangeField('start', e.target.value)}
              className="w-18 h-6.5 px-2 font-mono text-white bg-[#0F1E36] border border-[#233E66] rounded"
            />
          </label>
          <label className="inline-flex items-center gap-1.5">
            <span className="text-slate-400">{isTrig ? 'End (°)' : 'End'}</span>
            <input
              type="number"
              step="any"
              value={rangeDraft.end}
              onChange={(e) => applyRangeField('end', e.target.value)}
              className="w-18 h-6.5 px-2 font-mono text-white bg-[#0F1E36] border border-[#233E66] rounded"
            />
          </label>
          <label className="inline-flex items-center gap-1.5">
            <span className="text-slate-400">
              {isTrig ? 'Step (°)' : 'Step'}
            </span>
            <input
              type="number"
              step="any"
              min="0.01"
              value={rangeDraft.step}
              onChange={(e) => applyRangeField('step', e.target.value)}
              className="w-18 h-6.5 px-2 font-mono text-white bg-[#0F1E36] border border-[#233E66] rounded"
            />
          </label>
          {rangeError && (
            <span role="alert" className="text-[11px] text-amber-300">
              {rangeError}
            </span>
          )}
        </div>

        {/* Horizontal Two-Row Mathematical Table */}
        <div className="w-full overflow-x-auto">
          <table className="w-auto border-collapse text-xs sm:text-[13px] bg-[#0B172A]">
            <tbody>
              {/* Row 1: x (Inputs) */}
              <tr>
                <th
                  scope="row"
                  className="sticky left-0 z-10 border border-[#3B5985] bg-[#152B4D] shadow-[inset_-1px_0_0_#3B5985] py-1.5 px-3 text-center font-sans font-bold text-slate-100 whitespace-nowrap min-w-[3.25rem]"
                >
                  {xRowLabel}
                </th>
                {rows.length === 0 ? (
                  <td
                    rowSpan={2}
                    className="border border-[#3B5985] py-3 px-4 text-center font-sans text-xs text-slate-400 whitespace-nowrap"
                  >
                    Adjust start, end, and step values to generate values.
                  </td>
                ) : (
                  rows.map((row) => {
                    const isSelected =
                      selectedX !== null && Math.abs(row.x - selectedX) < 1e-6;
                    return (
                      <th
                        key={`x-${row.x}`}
                        scope="col"
                        onClick={() => onSelectTableRow(row, activeTableTarget)}
                        aria-current={isSelected ? 'true' : undefined}
                        className={`border border-[#3B5985] py-1.5 px-2.5 text-center font-mono tabular-nums font-semibold whitespace-nowrap min-w-[3.25rem] cursor-pointer ${
                          isSelected
                            ? 'bg-fuchsia-500/25 text-white'
                            : 'bg-[#1B355C] text-slate-100'
                        }`}
                      >
                        {formatNum(row.x, 3)}
                        {isTrig ? '°' : ''}
                      </th>
                    );
                  })
                )}
              </tr>

              {/* Row 2: y (Outputs) */}
              <tr>
                <th
                  scope="row"
                  className={`sticky left-0 z-10 border border-[#3B5985] bg-[#10223D] shadow-[inset_-1px_0_0_#3B5985] py-1.5 px-3 text-center font-sans font-bold whitespace-nowrap min-w-[3.25rem] ${
                    activeTableTarget === 'g' ? 'text-orange-300' : 'text-sky-300'
                  }`}
                >
                  {yRowLabel}
                </th>
                {rows.length > 0 &&
                  rows.map((row) => {
                    const isSelected =
                      selectedX !== null && Math.abs(row.x - selectedX) < 1e-6;
                    const yVal =
                      activeTableTarget === 'g' ? row.secondaryY : row.primaryY;

                    return (
                      <td
                        key={`y-${row.x}`}
                        ref={isSelected ? selectedCellRef : undefined}
                        onClick={() => onSelectTableRow(row, activeTableTarget)}
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            onSelectTableRow(row, activeTableTarget);
                          }
                        }}
                        aria-current={isSelected ? 'true' : undefined}
                        className={`border border-[#3B5985] py-1.5 px-2.5 text-center font-mono tabular-nums whitespace-nowrap min-w-[3.25rem] cursor-pointer ${
                          isSelected
                            ? 'bg-fuchsia-500/25 text-white font-semibold'
                            : 'bg-[#0B172A] text-slate-200'
                        }`}
                      >
                        {activeTableSpec.visible ? (
                          yVal !== null ? (
                            <span
                              className={
                                isSelected
                                  ? 'text-white'
                                  : activeTableTarget === 'g'
                                    ? 'text-orange-200'
                                    : 'text-sky-200'
                              }
                            >
                              {formatNum(yVal, 3)}
                            </span>
                          ) : (
                            <span className="text-amber-300 font-sans text-xs font-medium">
                              Undefined
                            </span>
                          )
                        ) : (
                          <span className="text-slate-500 font-sans text-xs">
                            Hidden
                          </span>
                        )}
                      </td>
                    );
                  })}
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Graph Properties */}
      <section
        aria-labelledby="graph-properties-heading"
        className="lg:col-span-5 bg-[#0F1E36] border border-[#233B61] rounded-2xl p-4 sm:p-5 flex flex-col gap-3.5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2
              id="graph-properties-heading"
              className="text-sm font-semibold uppercase tracking-wider text-sky-300"
            >
              Graph Properties
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              {inspectedSpec.type === 'quadratic' && cleanFloat(inspectedSpec.a, 3) === 0
                ? cleanFloat(inspectedSpec.b, 3) !== 0
                  ? 'Linear (a = 0)'
                  : 'Constant (a = 0, b = 0)'
                : inspectedMeta.label}
            </p>
          </div>

          {compareEnabled && (
            <div
              className="flex items-center gap-1 p-1 bg-[#0B172A] rounded-lg border border-[#233B61]"
              role="tablist"
              aria-label="Inspect properties for function"
            >
              <button
                type="button"
                role="tab"
                aria-selected={propTarget === 'f'}
                onClick={() => setPropTarget('f')}
                className={`px-2.5 py-1 text-xs font-semibold rounded cursor-pointer ${
                  propTarget === 'f'
                    ? 'bg-sky-500/20 text-sky-200'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                f
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={propTarget === 'g'}
                onClick={() => setPropTarget('g')}
                className={`px-2.5 py-1 text-xs font-semibold rounded cursor-pointer ${
                  propTarget === 'g'
                    ? 'bg-orange-500/20 text-orange-200'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                g
              </button>
            </div>
          )}
        </div>

        <div className="bg-[#0B172A] border border-[#1E3659] rounded-xl px-3.5 py-3 min-h-[52px] flex flex-wrap items-center justify-between gap-2 overflow-visible">
          <span className="text-xs text-slate-400">Active equation</span>
          <span className="text-sm sm:text-base font-semibold text-white overflow-visible [&_.katex]:whitespace-normal">
            <MathExpression expression={inspectedEquationLatex} />
          </span>
        </div>

        <dl className="divide-y divide-[#1A3052] border border-[#1E3659] rounded-xl bg-[#0B172A]/60">
          {properties.map((item) => (
            <div
              key={item.label}
              className="px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-1 sm:gap-4"
            >
              <dt className="text-xs font-semibold text-slate-300 shrink-0">
                {item.label}
              </dt>
              <dd className="text-xs sm:text-sm font-mono tabular-nums text-teal-200 sm:text-right">
                {item.value}
              </dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}
