import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Minus,
  Plus,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import {
  addOrSubtractParsed,
  BUILDER_SLOTS,
  builderDigitMapToParsed,
  buildNumberInWords,
  buildPlaceValueCells,
  compareParsedValues,
  formatParsedWithSeparators,
  parsedToBuilderDigitMap,
  type ExactDecimalValue,
} from '../../lib/numberLab';
import { capitalizeFirst, PLACE_VALUE_STYLES } from './shared';

interface BuildNumberAreaProps {
  currentParsed: ExactDecimalValue;
  onApplyBuiltValue: (val: ExactDecimalValue) => void;
  teacherMode: boolean;
}

interface MoveHistoryBanner {
  fromLabel: string;
  toLabel: string;
  movedDigit: string;
  swappedDigit: string;
  beforeSA: string;
  afterSA: string;
  diffSignedSA: string;
  direction: 'bigger' | 'smaller' | 'same';
}

const QUICK_BUILDER_TARGETS = [
  { label: '3 482,65', val: { isNegative: false, intDigits: '3482', fracDigits: '65' } },
  { label: '100 000', val: { isNegative: false, intDigits: '100000', fracDigits: '' } },
  { label: '1 000 000', val: { isNegative: false, intDigits: '1000000', fracDigits: '' } },
  { label: '1 000 000 000', val: { isNegative: false, intDigits: '1000000000', fracDigits: '' } },
  { label: '0,75', val: { isNegative: false, intDigits: '0', fracDigits: '75' } },
  { label: 'Clear (0)', val: { isNegative: false, intDigits: '0', fracDigits: '' } },
];

export default function BuildNumberArea({
  currentParsed,
  onApplyBuiltValue,
  teacherMode,
}: BuildNumberAreaProps) {
  const [selectedKey, setSelectedKey] = useState<string>('Th');
  const [showBillions, setShowBillions] = useState<boolean>(true);
  const [moveTargetKey, setMoveTargetKey] = useState<string>('H');
  const [moveHistory, setMoveHistory] = useState<MoveHistoryBanner | null>(null);
  const [predictChoice, setPredictChoice] = useState<
    null | 'bigger' | 'smaller' | 'same'
  >(null);
  const [predictFeedback, setPredictFeedback] = useState<string | null>(null);

  const digitMap = useMemo(
    () => parsedToBuilderDigitMap(currentParsed),
    [currentParsed]
  );

  const hasBillionsDigit = useMemo(
    () =>
      digitMap.B !== '0' ||
      digitMap.HM !== '0' ||
      digitMap.TM !== '0' ||
      currentParsed.intDigits.length > 7,
    [digitMap, currentParsed.intDigits.length]
  );

  const effectiveShowBillions = showBillions || hasBillionsDigit;

  const visibleSlots = useMemo(
    () =>
      BUILDER_SLOTS.filter((slot) =>
        effectiveShowBillions ? true : slot.posFromRight <= 6
      ),
    [effectiveShowBillions]
  );

  const rebuiltExact = useMemo(
    () => builderDigitMapToParsed(digitMap, currentParsed.isNegative),
    [digitMap, currentParsed.isNegative]
  );

  const saDisplay = useMemo(
    () => formatParsedWithSeparators(rebuiltExact, 'space', 'comma'),
    [rebuiltExact]
  );

  const placeValueSummary = useMemo(
    () =>
      buildPlaceValueCells(rebuiltExact, ',', {
        minHighestPos: effectiveShowBillions ? 9 : 6,
      }),
    [rebuiltExact, effectiveShowBillions]
  );

  const words = useMemo(
    () =>
      buildNumberInWords(rebuiltExact, {
        decimalSep: 'comma',
        currency: 'none',
        valueKind: 'quantity',
        rawText: saDisplay,
      }),
    [rebuiltExact, saDisplay]
  );

  const activeSlot =
    visibleSlots.find((s) => s.key === selectedKey) ||
    visibleSlots.find((s) => s.key === 'U') ||
    visibleSlots[0];
  const activeDigit = digitMap[activeSlot.key] || '0';
  const activeSlotIdx = visibleSlots.findIndex((s) => s.key === activeSlot.key);

  const commitDigitMap = (nextMap: Record<string, string>, nextNeg = currentParsed.isNegative) => {
    const nextExact = builderDigitMapToParsed(nextMap, nextNeg);
    onApplyBuiltValue(nextExact);
  };

  const handleSetDigit = (key: string, digitChar: string) => {
    setSelectedKey(key);
    setMoveHistory(null);
    setPredictFeedback(null);
    const next = { ...digitMap, [key]: digitChar };
    commitDigitMap(next);
  };

  const handleStepDigit = (key: string, delta: 1 | -1) => {
    const cur = Number(digitMap[key] || '0');
    const nextDigit = String((cur + delta + 10) % 10);
    handleSetDigit(key, nextDigit);
  };

  const performMoveToSlot = (fromSlotKey: string, toSlotKey: string) => {
    if (fromSlotKey === toSlotKey) return;
    const fromSlot = visibleSlots.find((s) => s.key === fromSlotKey);
    const toSlot = visibleSlots.find((s) => s.key === toSlotKey);
    if (!fromSlot || !toSlot) return;

    const beforeParsed = rebuiltExact;
    const beforeSA = formatParsedWithSeparators(beforeParsed, 'space', 'comma');
    const movedDigit = digitMap[fromSlotKey] || '0';
    const swappedDigit = digitMap[toSlotKey] || '0';

    const nextMap = { ...digitMap };
    // Swap so moving 3 into H (which held 4) swaps cleanly; moving 3 into an empty 0 column leaves 0 behind
    nextMap[toSlotKey] = movedDigit;
    nextMap[fromSlotKey] = swappedDigit;

    const afterParsed = builderDigitMapToParsed(nextMap, currentParsed.isNegative);
    const afterSA = formatParsedWithSeparators(afterParsed, 'space', 'comma');

    const cmp = compareParsedValues(afterParsed, beforeParsed);
    const diff = addOrSubtractParsed(afterParsed, beforeParsed, 'sub');
    const diffRaw = formatParsedWithSeparators(diff, 'space', 'comma');
    const diffSignedSA =
      cmp > 0 ? `+${diffRaw}` : cmp < 0 ? diffRaw : '0';
    const direction: 'bigger' | 'smaller' | 'same' =
      cmp > 0 ? 'bigger' : cmp < 0 ? 'smaller' : 'same';

    onApplyBuiltValue(afterParsed);
    setSelectedKey(toSlotKey);
    setMoveHistory({
      fromLabel: fromSlot.label,
      toLabel: toSlot.label,
      movedDigit,
      swappedDigit,
      beforeSA,
      afterSA,
      diffSignedSA,
      direction,
    });

    if (predictChoice && !teacherMode) {
      if (predictChoice === direction) {
        setPredictFeedback(
          `Spot on! Moving ${movedDigit} from ${fromSlot.label} to ${toSlot.label} made the total ${direction} (${diffSignedSA}).`
        );
      } else {
        setPredictFeedback(
          `Compare with your prediction: you expected "${predictChoice}", and the actual change was ${direction} (${beforeSA} → ${afterSA}, change ${diffSignedSA}).`
        );
      }
      setPredictChoice(null);
    }
  };

  // Compute exact cell info for selected slot
  const selectedContribText = useMemo(() => {
    if (activeDigit === '0') return '0';
    if (!activeSlot.isDecimalPart) {
      const raw = `${activeDigit}${'0'.repeat(activeSlot.posFromRight)}`;
      return raw.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    }
    const zeroPad = '0'.repeat(-activeSlot.posFromRight - 1);
    return `0,${zeroPad}${activeDigit}`;
  }, [activeDigit, activeSlot]);

  return (
    <div className="p-3.5 sm:p-5 flex flex-col gap-4">
      {/* Top Toolbar */}
      <div className="bg-[#102038] border border-[#233B61] rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-teal-300">
            Targets:
          </span>
          {QUICK_BUILDER_TARGETS.map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => {
                setMoveHistory(null);
                setPredictFeedback(null);
                onApplyBuiltValue(preset.val);
              }}
              className="px-2.5 py-1 text-xs font-mono rounded-lg bg-[#0B172A] border border-[#233E66] text-sky-200 hover:border-teal-400/60 hover:text-white cursor-pointer"
            >
              {preset.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              const nextNeg = !currentParsed.isNegative;
              onApplyBuiltValue({ ...rebuiltExact, isNegative: nextNeg });
            }}
            aria-pressed={currentParsed.isNegative}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg border cursor-pointer ${
              currentParsed.isNegative
                ? 'bg-rose-500/20 border-rose-400 text-rose-100'
                : 'bg-[#0B172A] border-[#233E66] text-slate-300 hover:text-white'
            }`}
          >
            Sign: {currentParsed.isNegative ? 'Negative (−)' : 'Positive (+)'}
          </button>

          <button
            type="button"
            onClick={() => setShowBillions((prev) => !prev)}
            disabled={hasBillionsDigit}
            className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#0B172A] border border-[#233E66] text-sky-200 hover:border-sky-400/60 disabled:opacity-60 cursor-pointer"
          >
            {effectiveShowBillions ? 'Showing up to Billions' : 'Show up to Billions'}
          </button>
        </div>
      </div>

      {/* Live Constructed Number + Expanded Form */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-5 bg-[#0B172A] border border-teal-400/45 rounded-xl p-4 flex flex-col justify-between gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-teal-300">
            Complete Number (SA Format)
          </span>
          <div
            data-testid="builder-complete-number"
            className="text-2xl sm:text-3xl font-mono font-bold text-white tabular-nums break-all"
          >
            {saDisplay}
          </div>
          {words.supported && (
            <p className="text-xs text-sky-200">
              In words: {capitalizeFirst(words.standardWords)}
            </p>
          )}
        </div>

        <div className="lg:col-span-7 bg-[#0B172A] border border-[#233E66] rounded-xl p-4 flex flex-col justify-between gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-sky-300">
            Expanded Form Breakdown
          </span>
          <div
            data-testid="builder-expanded-form"
            className="text-sm sm:text-base font-mono text-white break-words leading-relaxed"
          >
            {saDisplay} = {placeValueSummary.expandedSum}
          </div>
          <p className="text-xs text-slate-400">
            Change any column digit below, or select a digit and move/swap it to
            another place value to see how every column contributes.
          </p>
        </div>
      </div>

      {/* Interactive Place-Value Columns */}
      <div className="bg-[#102038] border border-[#233B61] rounded-xl p-3.5 sm:p-4 flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold text-sky-300">
            Construct &amp; Adjust Place-Value Digits
          </span>
          <span className="text-[11px] text-slate-400">
            Click a column to select, use + / − or pick a digit 0–9
          </span>
        </div>

        <div className="overflow-x-auto pb-1">
          <div className="inline-flex items-stretch gap-1.5 min-w-full">
            {visibleSlots.map((slot, idx) => {
              const digit = digitMap[slot.key] || '0';
              const isSelected = activeSlot.key === slot.key;
              const style = PLACE_VALUE_STYLES[slot.group];
              const isNonZero = digit !== '0';
              const showThousandsGap =
                !slot.isDecimalPart &&
                idx > 0 &&
                (slot.key === 'HM' || slot.key === 'HTh' || slot.key === 'H');
              const showDecimalDivider =
                slot.isDecimalPart &&
                idx > 0 &&
                !visibleSlots[idx - 1].isDecimalPart;

              return (
                <div key={slot.key} className="flex items-stretch gap-1.5 flex-1">
                  {showThousandsGap && (
                    <div
                      aria-hidden="true"
                      className="flex items-center justify-center px-0.5 text-sky-400/70 font-mono text-xs select-none"
                    >
                      ·
                    </div>
                  )}

                  {showDecimalDivider && (
                    <div
                      aria-label="Decimal comma divider"
                      className="flex flex-col items-center justify-center px-2 rounded-lg bg-amber-500/15 border border-amber-400/40 text-amber-300 select-none"
                    >
                      <span className="text-2xl font-mono font-bold leading-none">
                        ,
                      </span>
                      <span className="text-[9px] uppercase tracking-wider mt-1">
                        dec
                      </span>
                    </div>
                  )}

                  <div
                    data-builder-slot={slot.key}
                    onClick={() => setSelectedKey(slot.key)}
                    className={`flex-1 min-w-[72px] rounded-xl border p-2 flex flex-col items-center justify-between gap-1.5 transition-all cursor-pointer ${
                      isSelected
                        ? style.selected
                        : isNonZero
                          ? style.active
                          : style.inactive
                    }`}
                  >
                    <span
                      className={`text-[10px] font-semibold text-center leading-tight ${
                        isSelected || isNonZero ? style.tag : 'text-slate-400'
                      }`}
                    >
                      {slot.label}
                    </span>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleStepDigit(slot.key, 1);
                      }}
                      aria-label={`Increase ${slot.label} digit`}
                      className="w-full py-0.5 rounded bg-[#0B172A]/80 border border-[#233E66] text-slate-200 hover:text-white flex items-center justify-center cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                    </button>

                    <select
                      aria-label={`${slot.label} digit value`}
                      value={digit}
                      onClick={(e) => e.stopPropagation()}
                      onChange={(e) => handleSetDigit(slot.key, e.target.value)}
                      className="w-full text-center py-1 rounded bg-[#0B172A] border border-[#233E66] text-lg font-mono font-bold text-white cursor-pointer focus:outline-none focus:border-teal-400"
                    >
                      {['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'].map(
                        (d) => (
                          <option key={d} value={d}>
                            {d}
                          </option>
                        )
                      )}
                    </select>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleStepDigit(slot.key, -1);
                      }}
                      aria-label={`Decrease ${slot.label} digit`}
                      className="w-full py-0.5 rounded bg-[#0B172A]/80 border border-[#233E66] text-slate-200 hover:text-white flex items-center justify-center cursor-pointer"
                    >
                      <Minus className="w-3 h-3" />
                    </button>

                    <span className="text-[10px] font-mono text-slate-300 text-center">
                      {slot.shortLabel}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Move Digit Between Place Values Panel */}
      <div className="bg-[#0B172A] border border-[#233E66] rounded-xl p-4 flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div
            data-testid="builder-selected-callout"
            className="text-xs sm:text-sm text-slate-100"
          >
            Selected Column:{' '}
            <strong className="text-teal-300">{activeSlot.label}</strong> (Digit{' '}
            <strong className="font-mono text-white">{activeDigit}</strong>) ·
            Contribution:{' '}
            <span className="font-mono text-sky-200">
              {activeDigit} × {activeSlot.shortLabel} = {selectedContribText}
            </span>
          </div>

          {!teacherMode && (
            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <span className="text-slate-400">Predict before moving:</span>
              {(['bigger', 'smaller', 'same'] as const).map((choice) => (
                <button
                  key={choice}
                  type="button"
                  onClick={() =>
                    setPredictChoice((prev) => (prev === choice ? null : choice))
                  }
                  aria-pressed={predictChoice === choice}
                  className={`px-2 py-0.5 rounded border capitalize cursor-pointer ${
                    predictChoice === choice
                      ? 'bg-teal-500/20 border-teal-400 text-teal-100 font-semibold'
                      : 'bg-[#102038] border-[#233E66] text-slate-300 hover:text-white'
                  }`}
                >
                  {choice}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={activeSlotIdx <= 0}
            onClick={() => {
              const leftSlot = visibleSlots[activeSlotIdx - 1];
              if (leftSlot) performMoveToSlot(activeSlot.key, leftSlot.key);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg bg-[#142847] border border-[#233E66] text-teal-200 hover:border-teal-400 disabled:opacity-40 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>
              Move {activeDigit} Left (to{' '}
              {activeSlotIdx > 0 ? visibleSlots[activeSlotIdx - 1].label : '—'})
            </span>
          </button>

          <button
            type="button"
            disabled={activeSlotIdx >= visibleSlots.length - 1}
            onClick={() => {
              const rightSlot = visibleSlots[activeSlotIdx + 1];
              if (rightSlot) performMoveToSlot(activeSlot.key, rightSlot.key);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg bg-[#142847] border border-[#233E66] text-sky-200 hover:border-sky-400 disabled:opacity-40 cursor-pointer"
          >
            <span>
              Move {activeDigit} Right (to{' '}
              {activeSlotIdx < visibleSlots.length - 1
                ? visibleSlots[activeSlotIdx + 1].label
                : '—'}
              )
            </span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>

          <div className="flex items-center gap-1.5 ml-auto">
            <label
              htmlFor="builder-move-target"
              className="text-xs text-slate-300"
            >
              Or jump to:
            </label>
            <select
              id="builder-move-target"
              value={moveTargetKey}
              onChange={(e) => setMoveTargetKey(e.target.value)}
              className="px-2.5 py-1.5 text-xs bg-[#102038] border border-[#233E66] rounded-lg text-white"
            >
              {visibleSlots
                .filter((s) => s.key !== activeSlot.key)
                .map((s) => (
                  <option key={s.key} value={s.key}>
                    {s.label} ({digitMap[s.key] || '0'})
                  </option>
                ))}
            </select>
            <button
              type="button"
              onClick={() => performMoveToSlot(activeSlot.key, moveTargetKey)}
              className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-teal-600 hover:bg-teal-500 text-white cursor-pointer"
            >
              Move / Swap
            </button>
          </div>
        </div>

        {predictFeedback && (
          <div className="bg-[#102038] border border-teal-400/50 rounded-lg px-3.5 py-2.5 text-xs text-teal-100 flex items-start gap-2">
            {predictFeedback.startsWith('Spot on') ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0 mt-0.5" />
            ) : (
              <XCircle className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
            )}
            <span>{predictFeedback}</span>
          </div>
        )}

        {moveHistory && (
          <div
            data-testid="builder-move-comparison"
            className="bg-[#102038] border border-sky-400/40 rounded-lg px-3.5 py-2.5 text-xs text-slate-100 flex flex-wrap items-center justify-between gap-2"
          >
            <div>
              Moved digit <strong className="text-teal-300">{moveHistory.movedDigit}</strong>{' '}
              from <strong>{moveHistory.fromLabel}</strong> to{' '}
              <strong>{moveHistory.toLabel}</strong>
              {moveHistory.swappedDigit !== '0'
                ? ` (swapped with ${moveHistory.swappedDigit})`
                : ' (left 0 behind)'}
              :{' '}
              <span className="font-mono text-white">
                {moveHistory.beforeSA} → {moveHistory.afterSA}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span
                className={`font-mono font-bold px-2 py-0.5 rounded ${
                  moveHistory.direction === 'bigger'
                    ? 'bg-emerald-500/20 text-emerald-200'
                    : moveHistory.direction === 'smaller'
                      ? 'bg-amber-500/20 text-amber-200'
                      : 'bg-slate-500/20 text-slate-200'
                }`}
              >
                Change: {moveHistory.diffSignedSA}
              </span>
              <button
                type="button"
                onClick={() => setMoveHistory(null)}
                className="text-slate-400 hover:text-white cursor-pointer"
                aria-label="Clear move comparison"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
