import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Landmark,
  RotateCcw,
  Thermometer,
  XCircle,
} from 'lucide-react';
import {
  addOrSubtractParsed,
  compareParsedToNumber,
  formatParsedWithSeparators,
  numberToExactDecimal,
  parseNumberLabInput,
  type ExactDecimalValue,
} from '../../lib/numberLab';

interface ContextExplorerAreaProps {
  teacherMode: boolean;
  onPinContextExample?: (opts: {
    title: string;
    context: string;
    text: string;
    valueKind: 'measurement' | 'amount';
    unitLabel?: string;
    explanation: string;
  }) => void;
}

function normalizeBankCents(val: ExactDecimalValue): ExactDecimalValue {
  return {
    ...val,
    fracDigits:
      val.fracDigits.length < 2 ? val.fracDigits.padEnd(2, '0') : val.fracDigits,
  };
}

export default function ContextExplorerArea({
  teacherMode,
  onPinContextExample,
}: ContextExplorerAreaProps) {
  const [scenario, setScenario] = useState<'temperature' | 'bank'>('temperature');

  // --- Temperature state ---
  const [tempInput, setTempInput] = useState('-4,5');
  const [tempPredictDelta, setTempPredictDelta] = useState<'above' | 'zero' | 'below' | null>(null);
  const [tempPredictResult, setTempPredictResult] = useState<string | null>(null);

  // --- Bank Balance state ---
  const [bankInput, setBankInput] = useState('1 250,50');
  const [customTxnText, setCustomTxnText] = useState('1 500,00');
  const [bankPredictDir, setBankPredictDir] = useState<'credit' | 'zero' | 'debit' | null>(null);
  const [bankPredictResult, setBankPredictResult] = useState<string | null>(null);

  // Parse temperature cleanly (supports comma or point decimal when no ambiguous grouping)
  const tempParsed = useMemo(() => {
    const hasPoint = tempInput.includes('.') && !tempInput.includes(',');
    return parseNumberLabInput(tempInput, 'space', hasPoint ? 'point' : 'comma');
  }, [tempInput]);

  const clampedTempForThermometer = useMemo(() => {
    if (!tempParsed.valid) return 0;
    return Math.max(-30, Math.min(50, tempParsed.numericValue));
  }, [tempParsed]);

  const tempSignState = useMemo(() => {
    if (!tempParsed.valid) return 'invalid';
    const cmp = compareParsedToNumber(tempParsed, 0);
    if (cmp > 0) return 'above';
    if (cmp < 0) return 'below';
    return 'zero';
  }, [tempParsed]);

  const applyTempDelta = (deltaNum: number) => {
    if (!tempParsed.valid) return;
    const deltaVal = numberToExactDecimal(Math.abs(deltaNum));
    const nextVal = addOrSubtractParsed(
      tempParsed,
      deltaVal,
      deltaNum >= 0 ? 'add' : 'sub'
    );
    const nextFormatted = formatParsedWithSeparators(nextVal, 'space', 'comma');
    setTempInput(nextFormatted);

    if (tempPredictDelta && !teacherMode) {
      const cmp = compareParsedToNumber(nextVal, 0);
      const actual: 'above' | 'zero' | 'below' =
        cmp > 0 ? 'above' : cmp < 0 ? 'below' : 'zero';
      setTempPredictResult(
        tempPredictDelta === actual
          ? `Correct! The temperature moved to ${nextFormatted} °C (${actual === 'zero' ? 'exactly freezing point' : `${actual} freezing`}).`
          : `You predicted ${tempPredictDelta} freezing, and the thermometer reached ${nextFormatted} °C (${actual === 'zero' ? 'at freezing point' : `${actual} freezing`}).`
      );
      setTempPredictDelta(null);
    }
  };

  // Parse bank balance cleanly
  const bankParsed = useMemo(() => {
    const hasPoint = bankInput.includes('.') && !bankInput.includes(',');
    return parseNumberLabInput(bankInput, 'space', hasPoint ? 'point' : 'comma');
  }, [bankInput]);

  const txnParsed = useMemo(() => {
    const hasPoint = customTxnText.includes('.') && !customTxnText.includes(',');
    return parseNumberLabInput(
      customTxnText,
      'space',
      hasPoint ? 'point' : 'comma'
    );
  }, [customTxnText]);

  const bankSignState = useMemo(() => {
    if (!bankParsed.valid) return 'invalid';
    const cmp = compareParsedToNumber(bankParsed, 0);
    if (cmp > 0) return 'credit';
    if (cmp < 0) return 'debit';
    return 'zero';
  }, [bankParsed]);

  const applyBankTxn = (mode: 'deposit' | 'debit', amountVal?: ExactDecimalValue) => {
    if (!bankParsed.valid) return;
    const amt = amountVal || (txnParsed.valid ? txnParsed : null);
    if (!amt) return;
    const nextVal = normalizeBankCents(
      addOrSubtractParsed(bankParsed, amt, mode === 'deposit' ? 'add' : 'sub')
    );
    const nextFormatted = formatParsedWithSeparators(nextVal, 'space', 'comma');
    setBankInput(nextFormatted);

    if (bankPredictDir && !teacherMode) {
      const cmp = compareParsedToNumber(nextVal, 0);
      const actual: 'credit' | 'zero' | 'debit' =
        cmp > 0 ? 'credit' : cmp < 0 ? 'debit' : 'zero';
      setBankPredictResult(
        bankPredictDir === actual
          ? `Spot on! After the transaction the balance is ${nextVal.isNegative ? '-' : ''}R${nextFormatted.replace(/^-/, '')} (${actual}).`
          : `Actual outcome: ${nextVal.isNegative ? '-' : ''}R${nextFormatted.replace(/^-/, '')} (${actual}). Crossing R0,00 flips between credit (money you have) and debit (money owed).`
      );
      setBankPredictDir(null);
    }
  };

  // Thermometer SVG math: range -30..+50 (span 80)
  const thermHeight = 200;
  const fillRatio = (clampedTempForThermometer - -30) / 80;
  const fillPx = Math.max(4, Math.round(fillRatio * thermHeight));
  const zeroY = 20 + thermHeight * (50 / 80); // 0 °C position from top (20px top padding)
  const thermBarColor =
    tempSignState === 'below'
      ? '#38BDF8'
      : tempSignState === 'zero'
        ? '#2DD4BF'
        : '#F59E0B';

  // Bank gauge (-15 000 to +25 000, or clamped percent around 0)
  const bankPercent = useMemo(() => {
    if (!bankParsed.valid) return 0;
    const clamped = Math.max(-15000, Math.min(15000, bankParsed.numericValue));
    return (clamped / 15000) * 50; // -50% .. +50%
  }, [bankParsed]);

  return (
    <div className="p-3.5 sm:p-5 flex flex-col gap-4">
      {/* Scenario Switcher */}
      <div className="bg-[#102038] border border-[#233B61] rounded-xl p-3 flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Context scenarios"
          className="flex flex-wrap items-center gap-2"
        >
          <button
            type="button"
            role="tab"
            aria-selected={scenario === 'temperature'}
            onClick={() => setScenario('temperature')}
            className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg border cursor-pointer ${
              scenario === 'temperature'
                ? 'bg-sky-500/20 border-sky-400 text-white'
                : 'bg-[#0B172A] border-[#233E66] text-slate-300 hover:text-white'
            }`}
          >
            <Thermometer className="w-4 h-4 text-sky-300" aria-hidden="true" />
            <span>Temperature (°C &amp; Freezing Point)</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={scenario === 'bank'}
            onClick={() => setScenario('bank')}
            className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg border cursor-pointer ${
              scenario === 'bank'
                ? 'bg-teal-500/20 border-teal-400 text-white'
                : 'bg-[#0B172A] border-[#233E66] text-slate-300 hover:text-white'
            }`}
          >
            <Landmark className="w-4 h-4 text-teal-300" aria-hidden="true" />
            <span>Bank Balance (Credit &amp; Debit)</span>
          </button>
        </div>

        {teacherMode && onPinContextExample && (
          <button
            type="button"
            onClick={() => {
              if (scenario === 'temperature') {
                const display = tempParsed.valid
                  ? `${formatParsedWithSeparators(tempParsed, 'space', 'comma')} °C`
                  : '-4,5 °C';
                onPinContextExample({
                  title: `Temperature Demo (${display})`,
                  context: 'Classroom temperature example',
                  text: display,
                  valueKind: 'measurement',
                  unitLabel: '°C',
                  explanation: `Temperature ${display} shows degrees relative to freezing point (0 °C).`,
                });
              } else {
                const rawSa = bankParsed.valid
                  ? formatParsedWithSeparators(
                      normalizeBankCents(bankParsed),
                      'space',
                      'comma'
                    )
                  : '1 250,50';
                const display = rawSa.startsWith('-')
                  ? `-R${rawSa.slice(1)}`
                  : `R${rawSa}`;
                onPinContextExample({
                  title: `Bank Balance Demo (${display})`,
                  context: 'Classroom bank balance example',
                  text: display,
                  valueKind: 'amount',
                  explanation: `Balance ${display}: positive means money available (credit); negative means money owed (debit).`,
                });
              }
            }}
            className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 cursor-pointer"
          >
            Pin Current Scenario to Lesson
          </button>
        )}
      </div>

      {scenario === 'temperature' ? (
        /* ===============================================================
           SCENARIO 1: TEMPERATURE
           =============================================================== */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Controls */}
          <div className="lg:col-span-7 bg-[#102038] border border-[#233B61] rounded-xl p-4 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-semibold text-white">
                Explore Temperature Above &amp; Below Zero (°C)
              </h4>
              <button
                type="button"
                onClick={() => {
                  setTempInput('-4,5');
                  setTempPredictResult(null);
                }}
                className="inline-flex items-center gap-1 text-xs text-slate-300 hover:text-white cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="flex flex-col gap-1">
                <label
                  htmlFor="ctx-temp-input"
                  className="text-xs font-semibold text-sky-300"
                >
                  Enter Temperature (°C)
                </label>
                <input
                  id="ctx-temp-input"
                  type="text"
                  value={tempInput}
                  onChange={(e) => {
                    setTempInput(e.target.value);
                    setTempPredictResult(null);
                  }}
                  placeholder="e.g., -4,5 or 0 or 23,5"
                  className="px-3 py-2 text-lg font-mono font-bold bg-[#0B172A] border border-[#233E66] rounded-lg text-white focus:outline-none focus:border-teal-400"
                />
              </div>

              <div className="flex flex-col gap-1 justify-center">
                <label
                  htmlFor="ctx-temp-slider"
                  className="text-xs font-semibold text-sky-300 flex justify-between"
                >
                  <span>Thermometer Slider</span>
                  <span className="font-mono text-white">
                    {clampedTempForThermometer.toFixed(1).replace('.', ',')} °C
                  </span>
                </label>
                <input
                  id="ctx-temp-slider"
                  type="range"
                  min={-30}
                  max={50}
                  step={0.5}
                  value={clampedTempForThermometer}
                  onChange={(e) => {
                    const num = Number(e.target.value);
                    setTempInput(
                      formatParsedWithSeparators(
                        numberToExactDecimal(num),
                        'space',
                        'comma'
                      )
                    );
                    setTempPredictResult(null);
                  }}
                  className="w-full accent-sky-400 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] font-mono text-slate-400">
                  <span>−30 °C</span>
                  <span className="text-cyan-300">0 °C (Freezing)</span>
                  <span>+50 °C</span>
                </div>
              </div>
            </div>

            {/* Prediction + Step across 0 */}
            <div className="bg-[#0B172A] border border-[#233E66] rounded-xl p-3 flex flex-col gap-2.5">
              {!teacherMode && (
                <div className="flex flex-wrap items-center gap-1.5 text-xs">
                  <span className="text-slate-300">
                    Before clicking a step, predict where it lands:
                  </span>
                  {(['below', 'zero', 'above'] as const).map((choice) => (
                    <button
                      key={choice}
                      type="button"
                      onClick={() =>
                        setTempPredictDelta((prev) =>
                          prev === choice ? null : choice
                        )
                      }
                      aria-pressed={tempPredictDelta === choice}
                      className={`px-2 py-0.5 rounded border cursor-pointer ${
                        tempPredictDelta === choice
                          ? 'bg-teal-500/20 border-teal-400 text-teal-100 font-semibold'
                          : 'bg-[#102038] border-[#233E66] text-slate-300 hover:text-white'
                      }`}
                    >
                      {choice === 'below'
                        ? 'Below freezing (< 0)'
                        : choice === 'zero'
                          ? 'Freezing (0)'
                          : 'Above freezing (> 0)'}
                    </button>
                  ))}
                </div>
              )}

              <div className="flex flex-wrap gap-1.5">
                {[-10, -5, -1].map((d) => (
                  <button
                    key={d}
                    type="button"
                    disabled={!tempParsed.valid}
                    onClick={() => applyTempDelta(d)}
                    className="px-2.5 py-1.5 text-xs font-mono font-semibold rounded-lg bg-[#142847] border border-sky-400/40 text-sky-200 hover:border-sky-300 cursor-pointer disabled:opacity-40"
                  >
                    {d} °C (Colder)
                  </button>
                ))}
                <button
                  type="button"
                  onClick={() => setTempInput('0')}
                  className="px-2.5 py-1.5 text-xs font-mono font-semibold rounded-lg bg-cyan-500/20 border border-cyan-400/50 text-cyan-200 hover:border-cyan-300 cursor-pointer"
                >
                  Set 0 °C
                </button>
                {[1, 5, 10].map((d) => (
                  <button
                    key={d}
                    type="button"
                    disabled={!tempParsed.valid}
                    onClick={() => applyTempDelta(d)}
                    className="px-2.5 py-1.5 text-xs font-mono font-semibold rounded-lg bg-[#142847] border border-amber-400/40 text-amber-200 hover:border-amber-300 cursor-pointer disabled:opacity-40"
                  >
                    +{d} °C (Warmer)
                  </button>
                ))}
              </div>

              {tempPredictResult && (
                <div className="text-xs text-teal-100 bg-[#102038] border border-teal-400/40 rounded-lg px-3 py-2 flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-teal-300 shrink-0 mt-0.5" />
                  <span>{tempPredictResult}</span>
                </div>
              )}
            </div>

            {/* Contextual Meaning Box */}
            {!tempParsed.valid ? (
              <div
                role="alert"
                className="bg-rose-500/15 border border-rose-400/50 rounded-xl p-3 text-xs text-rose-200 flex items-center gap-2"
              >
                <XCircle className="w-4 h-4 shrink-0" />
                <span>{tempParsed.error}</span>
              </div>
            ) : (
              <div
                data-testid="ctx-temp-meaning"
                className={`rounded-xl border p-4 flex flex-col gap-1.5 ${
                  tempSignState === 'below'
                    ? 'bg-sky-500/15 border-sky-400/50 text-sky-100'
                    : tempSignState === 'zero'
                      ? 'bg-cyan-500/15 border-cyan-400/50 text-cyan-100'
                      : 'bg-amber-500/15 border-amber-400/50 text-amber-100'
                }`}
              >
                <div className="text-base sm:text-lg font-mono font-bold text-white">
                  {formatParsedWithSeparators(tempParsed, 'space', 'comma')} °C —{' '}
                  {tempSignState === 'below'
                    ? 'Below Freezing Point'
                    : tempSignState === 'zero'
                      ? 'At Freezing Point (0 °C)'
                      : 'Above Freezing Point'}
                </div>
                <p className="text-xs sm:text-sm text-slate-100 leading-relaxed">
                  {tempSignState === 'below'
                    ? `The negative sign (−) means ${formatParsedWithSeparators({ ...tempParsed, isNegative: false }, 'space', 'comma')} degrees BELOW 0 °C (freezing point of water). A larger negative number like −10 °C is even colder than −4,5 °C.`
                    : tempSignState === 'zero'
                      ? 'At exactly 0 °C, water freezes into ice. Negative values sit below this mark; positive values sit above it.'
                      : `This temperature is ${formatParsedWithSeparators(tempParsed, 'space', 'comma')} degrees ABOVE freezing (0 °C).`}
                </p>
              </div>
            )}
          </div>

          {/* Visual Thermometer */}
          <div className="lg:col-span-5 bg-[#0B172A] border border-[#233E66] rounded-xl p-4 flex items-center justify-center gap-6">
            <svg
              viewBox="0 0 180 280"
              className="w-44 h-64 shrink-0"
              role="img"
              aria-label={`Thermometer showing ${tempParsed.valid ? formatParsedWithSeparators(tempParsed, 'space', 'comma') : '0'} degrees Celsius`}
            >
              {/* Tick marks */}
              {[50, 40, 30, 20, 10, 0, -10, -20, -30].map((tick) => {
                const y = 20 + thermHeight * ((50 - tick) / 80);
                const isZero = tick === 0;
                return (
                  <g key={tick}>
                    <line
                      x1={isZero ? 35 : 52}
                      x2={70}
                      y1={y}
                      y2={y}
                      stroke={isZero ? '#22D3EE' : '#64748B'}
                      strokeWidth={isZero ? 2.5 : 1.5}
                    />
                    <text
                      x={46}
                      y={y + 4}
                      textAnchor="end"
                      fill={isZero ? '#22D3EE' : '#CBD5E1'}
                      fontSize={isZero ? 11 : 10}
                      fontWeight={isZero ? 'bold' : 'normal'}
                      fontFamily="monospace"
                    >
                      {tick > 0 ? `+${tick}` : tick}°
                    </text>
                  </g>
                );
              })}

              {/* Tube background */}
              <rect
                x={76}
                y={16}
                width={24}
                height={212}
                rx={12}
                fill="#102038"
                stroke="#334155"
                strokeWidth={2}
              />

              {/* Mercury column */}
              <rect
                x={81}
                y={20 + thermHeight - fillPx}
                width={14}
                height={fillPx + 18}
                rx={7}
                fill={thermBarColor}
              />

              {/* Bulb */}
              <circle
                cx={88}
                cy={244}
                r={20}
                fill={thermBarColor}
                stroke="#334155"
                strokeWidth={2}
              />

              {/* Freezing callout line */}
              <line
                x1={104}
                x2={174}
                y1={zeroY}
                y2={zeroY}
                stroke="#22D3EE"
                strokeDasharray="3 3"
                strokeWidth={1.5}
              />
              <text
                x={108}
                y={zeroY - 5}
                fill="#67E8F9"
                fontSize={10}
                fontWeight="bold"
              >
                0 °C Freezing
              </text>
            </svg>
          </div>
        </div>
      ) : (
        /* ===============================================================
           SCENARIO 2: BANK BALANCE (CREDIT vs DEBIT)
           =============================================================== */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-7 bg-[#102038] border border-[#233B61] rounded-xl p-4 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-semibold text-white">
                Bank Account Balance: Credit (+) vs Debit (−)
              </h4>
              <button
                type="button"
                onClick={() => {
                  setBankInput('1 250,50');
                  setBankPredictResult(null);
                }}
                className="inline-flex items-center gap-1 text-xs text-slate-300 hover:text-white cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="flex flex-col gap-1">
                <label
                  htmlFor="ctx-bank-input"
                  className="text-xs font-semibold text-sky-300"
                >
                  Enter Balance (R)
                </label>
                <input
                  id="ctx-bank-input"
                  type="text"
                  value={bankInput}
                  onChange={(e) => {
                    setBankInput(e.target.value);
                    setBankPredictResult(null);
                  }}
                  placeholder="e.g., 1 250,50 or -450,00"
                  className="px-3 py-2 text-lg font-mono font-bold bg-[#0B172A] border border-[#233E66] rounded-lg text-white focus:outline-none focus:border-teal-400"
                />
              </div>

              <div className="flex flex-col gap-1 justify-center">
                <label
                  htmlFor="ctx-bank-slider"
                  className="text-xs font-semibold text-sky-300 flex justify-between"
                >
                  <span>Balance Slider</span>
                  <span className="font-mono text-white">
                    {bankParsed.valid && bankParsed.isNegative ? '-' : ''}R
                    {bankParsed.valid
                      ? formatParsedWithSeparators(
                          normalizeBankCents({ ...bankParsed, isNegative: false }),
                          'space',
                          'comma'
                        )
                      : '0,00'}
                  </span>
                </label>
                <input
                  id="ctx-bank-slider"
                  type="range"
                  min={-10000}
                  max={10000}
                  step={50}
                  value={
                    bankParsed.valid
                      ? Math.max(-10000, Math.min(10000, bankParsed.numericValue))
                      : 0
                  }
                  onChange={(e) => {
                    const num = Number(e.target.value);
                    setBankInput(
                      formatParsedWithSeparators(
                        normalizeBankCents(numberToExactDecimal(num)),
                        'space',
                        'comma'
                      )
                    );
                    setBankPredictResult(null);
                  }}
                  className="w-full accent-teal-400 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] font-mono text-slate-400">
                  <span>−R10 000</span>
                  <span className="text-cyan-300">R0</span>
                  <span>+R10 000</span>
                </div>
              </div>
            </div>

            {/* Deposit & Debit Transaction Bar */}
            <div className="bg-[#0B172A] border border-[#233E66] rounded-xl p-3 flex flex-col gap-2.5">
              {!teacherMode && (
                <div className="flex flex-wrap items-center gap-1.5 text-xs">
                  <span className="text-slate-300">
                    Predict balance after transaction:
                  </span>
                  {(['debit', 'zero', 'credit'] as const).map((choice) => (
                    <button
                      key={choice}
                      type="button"
                      onClick={() =>
                        setBankPredictDir((prev) =>
                          prev === choice ? null : choice
                        )
                      }
                      aria-pressed={bankPredictDir === choice}
                      className={`px-2 py-0.5 rounded border capitalize cursor-pointer ${
                        bankPredictDir === choice
                          ? 'bg-teal-500/20 border-teal-400 text-teal-100 font-semibold'
                          : 'bg-[#102038] border-[#233E66] text-slate-300 hover:text-white'
                      }`}
                    >
                      {choice === 'credit'
                        ? 'Credit (+)'
                        : choice === 'debit'
                          ? 'Debit (−)'
                          : 'Zero (R0)'}
                    </button>
                  ))}
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={!bankParsed.valid}
                  onClick={() =>
                    applyBankTxn('debit', {
                      isNegative: false,
                      intDigits: '1500',
                      fracDigits: '',
                    })
                  }
                  className="px-2.5 py-1.5 text-xs font-mono font-semibold rounded-lg bg-rose-500/15 border border-rose-400/40 text-rose-200 hover:border-rose-300 cursor-pointer disabled:opacity-40"
                >
                  Debit −R1 500
                </button>
                <button
                  type="button"
                  disabled={!bankParsed.valid}
                  onClick={() =>
                    applyBankTxn('debit', {
                      isNegative: false,
                      intDigits: '500',
                      fracDigits: '',
                    })
                  }
                  className="px-2.5 py-1.5 text-xs font-mono font-semibold rounded-lg bg-rose-500/15 border border-rose-400/40 text-rose-200 hover:border-rose-300 cursor-pointer disabled:opacity-40"
                >
                  Debit −R500
                </button>
                <button
                  type="button"
                  onClick={() => setBankInput('0,00')}
                  className="px-2.5 py-1.5 text-xs font-mono font-semibold rounded-lg bg-[#142847] border border-[#233E66] text-slate-200 cursor-pointer"
                >
                  Set R0,00
                </button>
                <button
                  type="button"
                  disabled={!bankParsed.valid}
                  onClick={() =>
                    applyBankTxn('deposit', {
                      isNegative: false,
                      intDigits: '500',
                      fracDigits: '',
                    })
                  }
                  className="px-2.5 py-1.5 text-xs font-mono font-semibold rounded-lg bg-emerald-500/15 border border-emerald-400/40 text-emerald-200 hover:border-emerald-300 cursor-pointer disabled:opacity-40"
                >
                  Deposit +R500
                </button>
                <button
                  type="button"
                  disabled={!bankParsed.valid}
                  onClick={() =>
                    applyBankTxn('deposit', {
                      isNegative: false,
                      intDigits: '1500',
                      fracDigits: '',
                    })
                  }
                  className="px-2.5 py-1.5 text-xs font-mono font-semibold rounded-lg bg-emerald-500/15 border border-emerald-400/40 text-emerald-200 hover:border-emerald-300 cursor-pointer disabled:opacity-40"
                >
                  Deposit +R1 500
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <label
                  htmlFor="ctx-bank-custom-txn"
                  className="text-xs text-slate-300"
                >
                  Custom transaction (R):
                </label>
                <input
                  id="ctx-bank-custom-txn"
                  type="text"
                  value={customTxnText}
                  onChange={(e) => setCustomTxnText(e.target.value)}
                  className="w-32 px-2.5 py-1 text-xs font-mono bg-[#102038] border border-[#233E66] rounded text-white"
                />
                <button
                  type="button"
                  disabled={!bankParsed.valid || !txnParsed.valid}
                  onClick={() => applyBankTxn('deposit')}
                  className="px-2.5 py-1 text-xs font-semibold rounded bg-emerald-600 hover:bg-emerald-500 text-white disabled:opacity-40 cursor-pointer"
                >
                  + Deposit
                </button>
                <button
                  type="button"
                  disabled={!bankParsed.valid || !txnParsed.valid}
                  onClick={() => applyBankTxn('debit')}
                  className="px-2.5 py-1 text-xs font-semibold rounded bg-rose-600 hover:bg-rose-500 text-white disabled:opacity-40 cursor-pointer"
                >
                  − Withdraw / Spend
                </button>
              </div>

              {bankPredictResult && (
                <div className="text-xs text-teal-100 bg-[#102038] border border-teal-400/40 rounded-lg px-3 py-2 flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-teal-300 shrink-0 mt-0.5" />
                  <span>{bankPredictResult}</span>
                </div>
              )}
            </div>
          </div>

          {/* Visual Credit/Debit Readout */}
          <div className="lg:col-span-5 bg-[#0B172A] border border-[#233E66] rounded-xl p-4 flex flex-col justify-between gap-4">
            {!bankParsed.valid ? (
              <div
                role="alert"
                className="bg-rose-500/15 border border-rose-400/50 rounded-xl p-3 text-xs text-rose-200 flex items-center gap-2"
              >
                <XCircle className="w-4 h-4 shrink-0" />
                <span>{bankParsed.error}</span>
              </div>
            ) : (
              <>
                <div>
                  <span
                    className={`inline-block text-[11px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded ${
                      bankSignState === 'credit'
                        ? 'bg-emerald-500/20 text-emerald-300'
                        : bankSignState === 'debit'
                          ? 'bg-rose-500/20 text-rose-300'
                          : 'bg-cyan-500/20 text-cyan-200'
                    }`}
                  >
                    {bankSignState === 'credit'
                      ? 'Credit Balance (Positive)'
                      : bankSignState === 'debit'
                        ? 'Debit / Overdrawn (Negative)'
                        : 'Zero Balance'}
                  </span>

                  <div
                    data-testid="ctx-bank-display"
                    className="text-2xl sm:text-3xl font-mono font-bold text-white mt-2 tabular-nums"
                  >
                    {bankParsed.isNegative ? '-' : ''}R
                    {formatParsedWithSeparators(
                      normalizeBankCents({ ...bankParsed, isNegative: false }),
                      'space',
                      'comma'
                    )}
                  </div>
                </div>

                {/* Centered 0-axis visual bar */}
                <div className="flex flex-col gap-1.5">
                  <div className="relative h-6 bg-[#102038] border border-[#233B61] rounded-lg overflow-hidden">
                    <div
                      className="absolute top-0 bottom-0 left-1/2 w-0.5 bg-cyan-300 z-10"
                      title="R0,00"
                    />
                    {bankPercent >= 0 ? (
                      <div
                        className="absolute top-1 bottom-1 left-1/2 bg-emerald-500/80 rounded-r transition-all"
                        style={{ width: `${Math.min(50, bankPercent)}%` }}
                      />
                    ) : (
                      <div
                        className="absolute top-1 bottom-1 bg-rose-500/80 rounded-l transition-all"
                        style={{
                          left: `${Math.max(0, 50 + bankPercent)}%`,
                          width: `${Math.min(50, -bankPercent)}%`,
                        }}
                      />
                    )}
                  </div>
                  <div className="flex justify-between text-[10px] font-mono text-slate-400">
                    <span className="text-rose-300">Money Owed (Debit)</span>
                    <span className="text-cyan-300">R0</span>
                    <span className="text-emerald-300">Available (Credit)</span>
                  </div>
                </div>

                <div
                  data-testid="ctx-bank-meaning"
                  className="bg-[#102038] border border-[#233B61] rounded-xl p-3.5 text-xs sm:text-sm text-slate-100 leading-relaxed"
                >
                  {bankSignState === 'credit' ? (
                    <>
                      <strong>Credit (+):</strong> You have{' '}
                      <span className="font-mono text-emerald-300">
                        R
                        {formatParsedWithSeparators(
                          normalizeBankCents({ ...bankParsed, isNegative: false }),
                          'space',
                          'comma'
                        )}
                      </span>{' '}
                      available to spend or withdraw.
                    </>
                  ) : bankSignState === 'debit' ? (
                    <>
                      <strong>Debit / Overdraft (−):</strong> The negative sign
                      means your account is{' '}
                      <span className="font-mono text-rose-300">
                        R
                        {formatParsedWithSeparators(
                          normalizeBankCents({ ...bankParsed, isNegative: false }),
                          'space',
                          'comma'
                        )}
                      </span>{' '}
                      below zero — you owe the bank that money and must deposit
                      it back to reach R0,00.
                    </>
                  ) : (
                    <>
                      <strong>Zero Balance (R0,00):</strong> Neither money saved
                      nor money owed. Any withdrawal moves the account into a
                      negative debit balance.
                    </>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
