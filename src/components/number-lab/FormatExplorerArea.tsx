import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Info,
  RotateCcw,
  Sparkles,
  XCircle,
} from 'lucide-react';
import {
  analyzeSeparatorMisreading,
  buildNumberInWords,
  buildPlaceValueCells,
  compareParsedToNumber,
  detectFormatFromSeparators,
  ESTIMATE_BUCKETS,
  formatNumberLabValue,
  formatParsedWithSeparators,
  formatPlainNumberSA,
  getDefaultSeparatorsForFormat,
  getPresetDisplayTitle,
  parseNumberLabInput,
  separatorLabel,
  shiftParsedByPowerOfTen,
  VALUE_KIND_LABELS,
  type CurrencyPrefix,
  type DecimalSeparator,
  type EstimateBucket,
  type ThousandsSeparator,
} from '../../lib/numberLab';
import type {
  NumberLabFormat,
  NumberLabPreset,
  NumberLabValueKind,
} from '../../types/cms';
import {
  capitalizeFirst,
  getPresetTrueBucket,
  PLACE_VALUE_STYLES,
} from './shared';

interface PresetEstimateState {
  chosen?: EstimateBucket;
  skipped?: boolean;
}

interface FormatExplorerAreaProps {
  presets: NumberLabPreset[];
  activePreset: NumberLabPreset | null;
  onSelectPreset: (preset: NumberLabPreset) => void;
  onEnterCustom: () => void;
  onResetCurrent: () => void;
  typedText: string;
  onChangeTypedText: (val: string) => void;
  thousandsSep: ThousandsSeparator;
  onChangeThousandsSep: (val: ThousandsSeparator) => void;
  decimalSep: DecimalSeparator;
  onChangeDecimalSep: (val: DecimalSeparator) => void;
  currency: CurrencyPrefix;
  onChangeCurrency: (val: CurrencyPrefix) => void;
  unitSuffix: string;
  onChangeUnitSuffix: (val: string) => void;
  valueKind: NumberLabValueKind;
  onChangeValueKind: (val: NumberLabValueKind) => void;
  teacherMode: boolean;
}

const QUICK_FORMAT_SAMPLES: {
  label: string;
  text: string;
  thousandsSep: ThousandsSeparator;
  decimalSep: DecimalSeparator;
  currency: CurrencyPrefix;
  valueKind: NumberLabValueKind;
}[] = [
  {
    label: '1 299,50 (SA)',
    text: '1 299,50',
    thousandsSep: 'space',
    decimalSep: 'comma',
    currency: 'R',
    valueKind: 'amount',
  },
  {
    label: '$1,299.50 (US)',
    text: '1,299.50',
    thousandsSep: 'comma',
    decimalSep: 'point',
    currency: '$',
    valueKind: 'amount',
  },
  {
    label: '0.75 (Calc)',
    text: '0.75',
    thousandsSep: 'comma',
    decimalSep: 'point',
    currency: 'none',
    valueKind: 'quantity',
  },
  {
    label: '100 000',
    text: '100 000',
    thousandsSep: 'space',
    decimalSep: 'comma',
    currency: 'none',
    valueKind: 'quantity',
  },
  {
    label: '1 000 000',
    text: '1 000 000',
    thousandsSep: 'space',
    decimalSep: 'comma',
    currency: 'none',
    valueKind: 'quantity',
  },
  {
    label: '1 000 000 000',
    text: '1 000 000 000',
    thousandsSep: 'space',
    decimalSep: 'comma',
    currency: 'none',
    valueKind: 'quantity',
  },
];

export default function FormatExplorerArea({
  presets,
  activePreset,
  onSelectPreset,
  onEnterCustom,
  onResetCurrent,
  typedText,
  onChangeTypedText,
  thousandsSep,
  onChangeThousandsSep,
  decimalSep,
  onChangeDecimalSep,
  currency,
  onChangeCurrency,
  unitSuffix,
  onChangeUnitSuffix,
  valueKind,
  onChangeValueKind,
  teacherMode,
}: FormatExplorerAreaProps) {
  const [selectedPlaceKey, setSelectedPlaceKey] = useState<string | null>(null);
  const [identifierDemoMsg, setIdentifierDemoMsg] = useState<string | null>(
    null
  );
  const [estimatesByPreset, setEstimatesByPreset] = useState<
    Record<string, PresetEstimateState>
  >({});
  const [findingsByKey, setFindingsByKey] = useState<Record<string, string>>(
    {}
  );
  const [modelOpenByPreset, setModelOpenByPreset] = useState<
    Record<string, boolean>
  >({});

  const parsed = useMemo(
    () => parseNumberLabInput(typedText, thousandsSep, decimalSep),
    [typedText, thousandsSep, decimalSep]
  );

  const activeDecimalChar = decimalSep === 'comma' ? ',' : '.';
  const activeConvention = detectFormatFromSeparators(thousandsSep, decimalSep);

  const placeValueData = useMemo(
    () =>
      parsed.valid ? buildPlaceValueCells(parsed, activeDecimalChar) : null,
    [parsed, activeDecimalChar]
  );

  const highlightedCell = useMemo(() => {
    if (!placeValueData) return null;
    if (selectedPlaceKey) {
      const found = placeValueData.cells.find(
        (c) => c.key === selectedPlaceKey && c.active
      );
      if (found) return found;
    }
    return (
      placeValueData.cells.find((c) => c.active && c.digit !== '0') ||
      placeValueData.cells.find((c) => c.key === 'U' && c.active) ||
      null
    );
  }, [placeValueData, selectedPlaceKey]);

  const wordsOutput = useMemo(
    () =>
      parsed.valid
        ? buildNumberInWords(parsed, {
            decimalSep,
            currency,
            valueKind,
            rawText: typedText,
          })
        : null,
    [parsed, decimalSep, currency, valueKind, typedText]
  );

  const misreadInfo = useMemo(
    () =>
      parsed.valid
        ? analyzeSeparatorMisreading(
            parsed,
            thousandsSep,
            decimalSep,
            typedText
          )
        : null,
    [parsed, thousandsSep, decimalSep, typedText]
  );

  const revealPresetOutputIfNeeded = () => {
    if (!activePreset) return;
    setEstimatesByPreset((prev) => {
      const cur = prev[activePreset.id];
      if (cur?.chosen || cur?.skipped) return prev;
      return {
        ...prev,
        [activePreset.id]: { ...cur, skipped: true },
      };
    });
  };

  const handleApplyConvention = (fmt: NumberLabFormat) => {
    revealPresetOutputIfNeeded();
    const { thousandsSep: t, decimalSep: d } =
      getDefaultSeparatorsForFormat(fmt);
    onChangeThousandsSep(t);
    onChangeDecimalSep(d);
    setIdentifierDemoMsg(null);
  };

  const handleRewriteInCurrentFormat = () => {
    if (!parsed.valid) return;
    onChangeTypedText(
      formatParsedWithSeparators(parsed, thousandsSep, decimalSep)
    );
  };

  const handleScale = (powerDelta: number) => {
    if (!parsed.valid) return;
    revealPresetOutputIfNeeded();
    if (valueKind === 'identifier') {
      const factor = Math.pow(10, Math.abs(powerDelta));
      const opLabel =
        powerDelta > 0
          ? `× ${formatPlainNumberSA(factor)}`
          : `÷ ${formatPlainNumberSA(factor)}`;
      setIdentifierDemoMsg(
        `Arithmetic warning: "${typedText}" is an identifier/label, not a quantity. Calculating ${typedText} ${opLabel} produces a meaningless label — you cannot multiply a flat number or code to get more of it.`
      );
      return;
    }
    setIdentifierDemoMsg(null);
    const shifted = shiftParsedByPowerOfTen(parsed, powerDelta);
    onChangeTypedText(
      formatParsedWithSeparators(shifted, thousandsSep, decimalSep)
    );
  };

  const handleToggleNegative = () => {
    if (!parsed.valid) return;
    revealPresetOutputIfNeeded();
    if (valueKind === 'identifier') {
      setIdentifierDemoMsg(
        `Identifiers like "${typedText}" are labels, so making them negative does not represent owing money or going below zero.`
      );
      return;
    }
    setIdentifierDemoMsg(null);
    const isZero =
      /^0+$/.test(parsed.intDigits) &&
      (!parsed.fracDigits || /^0+$/.test(parsed.fracDigits));
    if (isZero) return;
    onChangeTypedText(
      formatParsedWithSeparators(
        {
          isNegative: !parsed.isNegative,
          intDigits: parsed.intDigits,
          fracDigits: parsed.fracDigits,
        },
        thousandsSep,
        decimalSep
      )
    );
  };

  const activeEstimateState = activePreset
    ? estimatesByPreset[activePreset.id] || {}
    : {};
  const isOutputRevealed =
    teacherMode ||
    !activePreset ||
    Boolean(activeEstimateState.chosen || activeEstimateState.skipped);

  const expectedBucket = activePreset
    ? getPresetTrueBucket(activePreset)
    : null;
  const estimateWasRight =
    Boolean(activeEstimateState.chosen) &&
    activeEstimateState.chosen === expectedBucket;

  const isPlausible =
    activePreset && parsed.valid && valueKind !== 'identifier'
      ? compareParsedToNumber(parsed, activePreset.plausibleMin) >= 0 &&
        compareParsedToNumber(parsed, activePreset.plausibleMax) <= 0
      : null;

  const findingsKey = activePreset ? activePreset.id : 'custom';
  const findingsText = findingsByKey[findingsKey] ?? '';
  const modelOpen = activePreset
    ? Boolean(modelOpenByPreset[activePreset.id])
    : false;

  return (
    <div className="flex flex-col">
      {/* Preset Strip & Quick Samples */}
      <div className="bg-[#102038] border-b border-[#233B61] px-3.5 sm:px-5 py-3 flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold text-sky-300">
            Lesson Examples &amp; Presets
          </span>
          <div className="flex flex-wrap items-center gap-1.5">
            {QUICK_FORMAT_SAMPLES.map((sample) => (
              <button
                key={sample.label}
                type="button"
                onClick={() => {
                  onEnterCustom();
                  onChangeTypedText(sample.text);
                  onChangeThousandsSep(sample.thousandsSep);
                  onChangeDecimalSep(sample.decimalSep);
                  onChangeCurrency(sample.currency);
                  onChangeUnitSuffix('');
                  onChangeValueKind(sample.valueKind);
                  setIdentifierDemoMsg(null);
                }}
                className="px-2 py-1 text-[11px] font-mono rounded-md bg-[#0B172A] border border-[#233E66] text-sky-200 hover:border-teal-400/60 hover:text-white cursor-pointer"
              >
                {sample.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                setIdentifierDemoMsg(null);
                onEnterCustom();
              }}
              aria-pressed={!activePreset}
              className={`inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold rounded-md border transition-colors cursor-pointer ${
                !activePreset
                  ? 'bg-teal-500/20 border-teal-400 text-teal-100'
                  : 'bg-[#0B172A] border-[#233E66] text-teal-200 hover:border-teal-400/60'
              }`}
            >
              <Sparkles className="w-3 h-3" aria-hidden="true" />
              <span>Try your own number</span>
            </button>
          </div>
        </div>

        <div
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2"
          role="tablist"
          aria-label="Number Lab presets"
        >
          {presets.map((preset) => {
            const isSelected = activePreset?.id === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => {
                  setIdentifierDemoMsg(null);
                  setSelectedPlaceKey(null);
                  onSelectPreset(preset);
                }}
                className={`text-left px-3 py-2 rounded-xl border transition-colors flex flex-col gap-0.5 cursor-pointer ${
                  isSelected
                    ? 'bg-sky-500/20 border-sky-400/70 text-white'
                    : 'bg-[#0B172A] border-[#233E66] text-slate-300 hover:border-sky-400/40 hover:text-white'
                }`}
              >
                <span className="text-[11px] font-medium text-sky-300 truncate">
                  {getPresetDisplayTitle(preset)}
                </span>
                <div className="flex items-center justify-between gap-1.5">
                  <span className="text-sm font-mono font-bold text-white tabular-nums truncate">
                    {preset.text}
                  </span>
                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#142847] text-teal-200 border border-[#233E66] shrink-0">
                    {preset.writtenIn}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {activePreset ? (
          <div className="bg-[#142847] border border-[#233E66] rounded-xl px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
            <div className="flex flex-wrap items-baseline gap-2">
              <span className="font-semibold uppercase tracking-wider text-teal-300 text-xs shrink-0">
                Task:
              </span>
              <span className="text-slate-100">{activePreset.task}</span>
            </div>
            <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-[#0B172A] border border-[#233E66] text-sky-200 shrink-0">
              {VALUE_KIND_LABELS[valueKind]}
            </span>
          </div>
        ) : (
          <div className="bg-[#142847] border border-[#233E66] rounded-xl px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
            <div className="flex flex-wrap items-baseline gap-2">
              <span className="font-semibold uppercase tracking-wider text-teal-300 text-xs shrink-0">
                Format Explorer:
              </span>
              <span className="text-slate-200">
                Type any number, switch conventions, change separators
                independently, and compare SA, US, and European notation.
              </span>
            </div>
            <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-[#0B172A] border border-[#233E66] text-sky-200 shrink-0">
              {VALUE_KIND_LABELS[valueKind]}
            </span>
          </div>
        )}
      </div>

      {/* Main Two-Column Lab Workspace */}
      <div className="p-3.5 sm:p-5 grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* LEFT COLUMN: Input & Controls */}
        <section
          aria-label="Number input and format controls"
          className="lg:col-span-5 bg-[#102038] border border-[#233B61] rounded-xl p-4 flex flex-col gap-4"
        >
          <div className="flex items-center justify-between gap-2">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-sky-300">
              Input &amp; Format Controls
            </h4>
            <button
              type="button"
              onClick={() => {
                setIdentifierDemoMsg(null);
                setSelectedPlaceKey(null);
                onResetCurrent();
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-lg bg-[#0B172A] border border-[#233E66] text-slate-200 hover:bg-[#173054] hover:text-white transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" aria-hidden="true" />
              <span>Reset</span>
            </button>
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="nl-number-input"
                className="text-xs font-semibold text-slate-200"
              >
                Type any number
              </label>
              {parsed.valid && (
                <button
                  type="button"
                  onClick={handleRewriteInCurrentFormat}
                  className="text-[11px] font-medium text-sky-300 hover:text-sky-200 underline underline-offset-2 cursor-pointer"
                >
                  Format input cleanly
                </button>
              )}
            </div>
            <input
              id="nl-number-input"
              type="text"
              value={typedText}
              onChange={(e) => {
                revealPresetOutputIfNeeded();
                setIdentifierDemoMsg(null);
                onChangeTypedText(e.target.value);
              }}
              placeholder="e.g. 1 299,50 or -4,5 or 1 000 000 000"
              className="w-full px-3.5 py-2.5 min-h-[46px] text-lg sm:text-xl font-mono font-bold tabular-nums bg-[#0B172A] border border-[#233E66] rounded-xl text-white placeholder:text-slate-500 focus:outline-none focus:border-teal-400"
            />
          </div>

          {/* Switch Convention */}
          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold text-sky-300">
              Switch Convention (Re-reads Input)
            </span>
            <div
              role="group"
              aria-label="Number format convention"
              className="grid grid-cols-3 gap-1.5"
            >
              {(
                [
                  { id: 'SA', label: 'SA', example: '1 299,50' },
                  { id: 'US', label: 'US', example: '1,299.50' },
                  { id: 'European', label: 'European', example: '1.299,50' },
                ] as const
              ).map((conv) => {
                const active = activeConvention === conv.id;
                return (
                  <button
                    key={conv.id}
                    type="button"
                    onClick={() => handleApplyConvention(conv.id)}
                    aria-pressed={active}
                    className={`px-2 py-2 rounded-lg border text-center transition-colors cursor-pointer ${
                      active
                        ? 'bg-teal-500/20 border-teal-400 text-white'
                        : 'bg-[#0B172A] border-[#233E66] text-slate-300 hover:border-sky-400/50'
                    }`}
                  >
                    <div className="text-xs font-semibold">{conv.label}</div>
                    <div className="text-[10px] font-mono text-slate-400">
                      {conv.example}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Independent Separators & Currency */}
          <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3 gap-2.5">
            <div className="flex flex-col gap-1">
              <label
                htmlFor="nl-thousands-sep"
                className="text-xs font-semibold text-sky-300"
              >
                Thousands separator
              </label>
              <select
                id="nl-thousands-sep"
                value={thousandsSep}
                onChange={(e) => {
                  revealPresetOutputIfNeeded();
                  onChangeThousandsSep(e.target.value as ThousandsSeparator);
                }}
                className="px-2.5 py-2 text-xs sm:text-sm bg-[#0B172A] border border-[#233E66] rounded-lg text-white focus:outline-none focus:border-teal-400"
              >
                <option value="space">Space (1 299)</option>
                <option value="comma">Comma (1,299)</option>
                <option value="point">Point (1.299)</option>
                <option value="none">None (1299)</option>
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label
                htmlFor="nl-decimal-sep"
                className="text-xs font-semibold text-sky-300"
              >
                Decimal separator
              </label>
              <select
                id="nl-decimal-sep"
                value={decimalSep}
                onChange={(e) => {
                  revealPresetOutputIfNeeded();
                  onChangeDecimalSep(e.target.value as DecimalSeparator);
                }}
                className="px-2.5 py-2 text-xs sm:text-sm bg-[#0B172A] border border-[#233E66] rounded-lg text-white focus:outline-none focus:border-teal-400"
              >
                <option value="comma">Comma ( , )</option>
                <option value="point">Point ( . )</option>
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label
                htmlFor="nl-currency"
                className="text-xs font-semibold text-sky-300"
              >
                Currency
              </label>
              <select
                id="nl-currency"
                value={currency}
                onChange={(e) => {
                  revealPresetOutputIfNeeded();
                  onChangeCurrency(e.target.value as CurrencyPrefix);
                }}
                className="px-2.5 py-2 text-xs sm:text-sm bg-[#0B172A] border border-[#233E66] rounded-lg text-white focus:outline-none focus:border-teal-400"
              >
                <option value="none">None</option>
                <option value="R">R</option>
                <option value="$">$</option>
                <option value="€">€</option>
              </select>
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <label
              htmlFor="nl-value-kind"
              className="text-xs font-semibold text-sky-300"
            >
              Context Role (What kind of number is this?)
            </label>
            <select
              id="nl-value-kind"
              value={valueKind}
              onChange={(e) => {
                revealPresetOutputIfNeeded();
                setIdentifierDemoMsg(null);
                onChangeValueKind(e.target.value as NumberLabValueKind);
              }}
              className="px-2.5 py-2 text-xs sm:text-sm bg-[#0B172A] border border-[#233E66] rounded-lg text-white focus:outline-none focus:border-teal-400"
            >
              {(Object.keys(VALUE_KIND_LABELS) as NumberLabValueKind[]).map(
                (kind) => (
                  <option key={kind} value={kind}>
                    {VALUE_KIND_LABELS[kind]}
                  </option>
                )
              )}
            </select>
          </div>

          {/* Quick Operations */}
          <div className="flex flex-col gap-2">
            <span className="text-xs font-semibold text-sky-300">
              Quick Operations
            </span>
            <div className="grid grid-cols-4 gap-2">
              <button
                type="button"
                disabled={!parsed.valid}
                onClick={() => handleScale(1)}
                className="min-h-[40px] px-2 py-1.5 text-xs sm:text-sm font-mono font-semibold rounded-lg bg-[#142847] border border-[#233E66] text-teal-200 hover:border-teal-400 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
              >
                ×10
              </button>
              <button
                type="button"
                disabled={!parsed.valid}
                onClick={() => handleScale(2)}
                className="min-h-[40px] px-2 py-1.5 text-xs sm:text-sm font-mono font-semibold rounded-lg bg-[#142847] border border-[#233E66] text-teal-200 hover:border-teal-400 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
              >
                ×100
              </button>
              <button
                type="button"
                disabled={!parsed.valid}
                onClick={() => handleScale(3)}
                className="min-h-[40px] px-2 py-1.5 text-xs sm:text-sm font-mono font-semibold rounded-lg bg-[#142847] border border-[#233E66] text-teal-200 hover:border-teal-400 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
              >
                ×1 000
              </button>
              <button
                type="button"
                disabled={!parsed.valid}
                onClick={handleToggleNegative}
                className="min-h-[40px] px-2 py-1.5 text-xs sm:text-sm font-semibold rounded-lg bg-[#142847] border border-[#233E66] text-sky-200 hover:border-sky-400 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
              >
                Negative
              </button>

              <button
                type="button"
                disabled={!parsed.valid}
                onClick={() => handleScale(-1)}
                className="min-h-[40px] px-2 py-1.5 text-xs sm:text-sm font-mono font-semibold rounded-lg bg-[#142847] border border-[#233E66] text-sky-200 hover:border-sky-400 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
              >
                ÷10
              </button>
              <button
                type="button"
                disabled={!parsed.valid}
                onClick={() => handleScale(-2)}
                className="min-h-[40px] px-2 py-1.5 text-xs sm:text-sm font-mono font-semibold rounded-lg bg-[#142847] border border-[#233E66] text-sky-200 hover:border-sky-400 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
              >
                ÷100
              </button>
              <button
                type="button"
                disabled={!parsed.valid}
                onClick={() => handleScale(-3)}
                className="min-h-[40px] px-2 py-1.5 text-xs sm:text-sm font-mono font-semibold rounded-lg bg-[#142847] border border-[#233E66] text-sky-200 hover:border-sky-400 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
              >
                ÷1 000
              </button>
              <button
                type="button"
                onClick={() => {
                  setIdentifierDemoMsg(null);
                  setSelectedPlaceKey(null);
                  onResetCurrent();
                }}
                className="min-h-[40px] px-2 py-1.5 text-xs sm:text-sm font-semibold rounded-lg bg-[#0B172A] border border-[#233E66] text-slate-300 hover:border-slate-400 hover:text-white cursor-pointer transition-colors"
              >
                Reset
              </button>
            </div>

            {identifierDemoMsg && (
              <div
                role="alert"
                className="bg-amber-500/15 border border-amber-400/50 rounded-lg px-3 py-2 text-xs text-amber-100"
              >
                {identifierDemoMsg}
              </div>
            )}
          </div>
        </section>

        {/* RIGHT COLUMN */}
        <section
          aria-label="Live output and separator comparison"
          className="lg:col-span-7 bg-[#102038] border border-[#233B61] rounded-xl p-4 flex flex-col gap-4"
        >
          {activePreset && !isOutputRevealed ? (
            <div className="bg-[#0B172A] border border-[#233E66] rounded-xl p-4 sm:p-5 flex flex-col gap-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-teal-300">
                    Estimate First (Optional)
                  </span>
                  <div className="text-2xl sm:text-3xl font-mono font-bold text-white mt-1 tabular-nums">
                    {activePreset.text}
                  </div>
                  <p className="text-sm text-slate-200 mt-2">
                    Before the lab reveals the value, roughly how big is it?
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setEstimatesByPreset((prev) => ({
                      ...prev,
                      [activePreset.id]: {
                        ...prev[activePreset.id],
                        skipped: true,
                      },
                    }))
                  }
                  className="text-xs font-medium text-sky-300 hover:text-sky-200 underline underline-offset-2 cursor-pointer shrink-0"
                >
                  Skip estimate
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {ESTIMATE_BUCKETS.map((bucket) => (
                  <button
                    key={bucket}
                    type="button"
                    onClick={() =>
                      setEstimatesByPreset((prev) => ({
                        ...prev,
                        [activePreset.id]: {
                          chosen: bucket,
                          skipped: false,
                        },
                      }))
                    }
                    className="min-h-[44px] px-4 py-2.5 rounded-lg bg-[#0F1E36] border border-[#233B61] hover:border-teal-400 hover:bg-teal-500/10 text-left text-sm font-medium text-slate-100 transition-colors cursor-pointer"
                  >
                    {bucket}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-sky-300">
                    Live Output
                  </h4>
                  <span className="text-[11px] text-slate-400 hidden sm:inline">
                    Same underlying value across formats
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {activePreset &&
                    activeEstimateState.chosen &&
                    expectedBucket && (
                      <div
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-medium ${
                          estimateWasRight
                            ? 'bg-emerald-500/15 border-emerald-400/50 text-emerald-200'
                            : 'bg-rose-500/15 border-rose-400/50 text-rose-200'
                        }`}
                      >
                        {estimateWasRight ? (
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                        ) : (
                          <XCircle className="w-3.5 h-3.5 shrink-0" />
                        )}
                        <span>
                          {estimateWasRight
                            ? `Estimate right (${expectedBucket})`
                            : `Your estimate: ${activeEstimateState.chosen} · Actual: ${expectedBucket}`}
                        </span>
                      </div>
                    )}

                  {activePreset && !teacherMode && (
                    <button
                      type="button"
                      onClick={() =>
                        setEstimatesByPreset((prev) => ({
                          ...prev,
                          [activePreset.id]: {},
                        }))
                      }
                      className="text-[11px] font-medium text-sky-300 hover:text-sky-200 underline underline-offset-2 cursor-pointer"
                    >
                      Estimate again
                    </button>
                  )}
                </div>
              </div>

              {parsed.ambiguityWarning && (
                <div
                  role="alert"
                  className="bg-amber-500/15 border border-amber-400/50 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-amber-100 flex items-start gap-2.5"
                >
                  <AlertTriangle
                    className="w-4 h-4 text-amber-300 shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span>{parsed.ambiguityWarning}</span>
                </div>
              )}

              {parsed.valid && parsed.hadNegativeZero && (
                <div className="bg-sky-500/15 border border-sky-400/40 rounded-xl px-3.5 py-2 text-xs text-sky-100 flex items-start gap-2">
                  <Info className="w-4 h-4 text-sky-300 shrink-0 mt-0.5" />
                  <span>
                    Negative zero (−0) equals <strong>0</strong>. Zero is
                    neither positive nor negative, so the sign is normalised to
                    plain 0.
                  </span>
                </div>
              )}

              {!parsed.valid ? (
                <div
                  role="alert"
                  className="bg-rose-500/15 border border-rose-400/50 rounded-xl p-4 text-sm text-rose-200 flex items-start gap-2.5"
                >
                  <XCircle
                    className="w-4 h-4 text-rose-300 shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span>{parsed.error}</span>
                </div>
              ) : (
                <>
                  {/* Underlying Numerical Value vs Written Formats */}
                  <div
                    data-testid="nl-underlying-value"
                    className="bg-[#0B172A] border border-[#233E66] rounded-xl px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-teal-300 uppercase tracking-wider text-[11px]">
                        Underlying Numerical Value:
                      </span>
                      <span className="font-mono text-white font-semibold">
                        {parsed.isNegative ? '−' : ''}
                        {parsed.intDigits.replace(/\B(?=(\d{3})+(?!\d))/g, ' ')}{' '}
                        whole units
                        {parsed.fracDigits
                          ? ` and ,${parsed.fracDigits} (${parsed.fracDigits.length} decimal digit${parsed.fracDigits.length === 1 ? '' : 's'})`
                          : ' (exact whole number)'}
                      </span>
                    </div>
                    <span className="text-[11px] text-slate-400">
                      Value stays identical across conventions below
                    </span>
                  </div>

                  {/* Side-by-side SA / US / European formats */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <div className="bg-[#0B172A] border border-teal-400/40 rounded-xl p-3 flex flex-col gap-1">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-teal-300">
                        South African (SA)
                      </span>
                      <span className="text-lg sm:text-xl font-mono font-bold text-white tabular-nums break-all">
                        {formatNumberLabValue(parsed, 'SA', currency, unitSuffix)}
                      </span>
                      <span className="text-[11px] text-slate-400">
                        Space thousands · Comma decimal
                      </span>
                    </div>

                    <div className="bg-[#0B172A] border border-[#233E66] rounded-xl p-3 flex flex-col gap-1">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-sky-300">
                        US Format
                      </span>
                      <span className="text-lg sm:text-xl font-mono font-bold text-white tabular-nums break-all">
                        {formatNumberLabValue(parsed, 'US', currency, unitSuffix)}
                      </span>
                      <span className="text-[11px] text-slate-400">
                        Comma thousands · Point decimal
                      </span>
                    </div>

                    <div className="bg-[#0B172A] border border-[#233E66] rounded-xl p-3 flex flex-col gap-1">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-sky-300">
                        European Format
                      </span>
                      <span className="text-lg sm:text-xl font-mono font-bold text-white tabular-nums break-all">
                        {formatNumberLabValue(
                          parsed,
                          'European',
                          currency,
                          unitSuffix
                        )}
                      </span>
                      <span className="text-[11px] text-slate-400">
                        Point thousands · Comma decimal
                      </span>
                    </div>
                  </div>

                  {/* Separator Role & Misinterpretation Card */}
                  {misreadInfo && (
                    <div
                      data-testid="nl-misread-card"
                      className={`rounded-xl border px-3.5 py-3 flex flex-col gap-1.5 text-xs ${
                        misreadInfo.hasSwapRisk
                          ? 'bg-amber-500/10 border-amber-400/40 text-amber-100'
                          : 'bg-[#0B172A] border-[#233E66] text-slate-200'
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-semibold text-sky-200">
                          Separator Roles &amp; Misinterpretation Check
                        </span>
                        <span className="font-mono text-[11px] text-slate-300">
                          Thousands: {separatorLabel(thousandsSep)} · Decimal:{' '}
                          {separatorLabel(decimalSep)}
                        </span>
                      </div>
                      <p>
                        <strong>{misreadInfo.headline}</strong>{' '}
                        {misreadInfo.ratioExplanation}
                      </p>
                    </div>
                  )}

                  {/* Place-Value Strip */}
                  {placeValueData && (
                    <div className="bg-[#0B172A] border border-[#233E66] rounded-xl p-3.5 flex flex-col gap-2.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-sky-300">
                          Place-Value Explorer (Click any digit to highlight its
                          value)
                        </span>
                        {parsed.isNegative && (
                          <span className="text-xs font-mono font-semibold text-rose-300">
                            Sign: Negative (−)
                          </span>
                        )}
                      </div>

                      <div className="overflow-x-auto pb-1">
                        <div className="inline-flex items-stretch gap-1 min-w-full">
                          {placeValueData.cells.map((cell, idx) => {
                            const style = PLACE_VALUE_STYLES[cell.group];
                            const isSelected =
                              highlightedCell?.key === cell.key && cell.active;
                            const showThousandsGap =
                              !cell.isDecimalPart &&
                              idx > 0 &&
                              (cell.key === 'HB' ||
                                cell.key === 'HM' ||
                                cell.key === 'HTh' ||
                                cell.key === 'H');
                            const showDecimalSep =
                              cell.isDecimalPart &&
                              idx > 0 &&
                              !placeValueData.cells[idx - 1].isDecimalPart;

                            return (
                              <div
                                key={cell.key}
                                className="flex items-stretch gap-1 flex-1"
                              >
                                {showThousandsGap && (
                                  <div
                                    aria-hidden="true"
                                    title="Thousands group separator"
                                    className="flex flex-col items-center justify-center px-0.5 text-[10px] font-mono text-sky-400/70 select-none"
                                  >
                                    <span>·</span>
                                  </div>
                                )}

                                {showDecimalSep && (
                                  <div
                                    aria-label="Decimal separator"
                                    title="Decimal separator divides whole units from fractional parts"
                                    className="flex flex-col items-center justify-center px-1.5 rounded-lg bg-amber-500/10 border border-amber-400/40 text-amber-300 select-none"
                                  >
                                    <span className="text-xl font-mono font-bold leading-none">
                                      {activeDecimalChar}
                                    </span>
                                    <span className="text-[9px] uppercase tracking-wider mt-0.5">
                                      dec
                                    </span>
                                  </div>
                                )}

                                <button
                                  type="button"
                                  disabled={!cell.active}
                                  onClick={() => setSelectedPlaceKey(cell.key)}
                                  aria-pressed={isSelected}
                                  data-place-key={cell.key}
                                  className={`flex-1 min-w-[60px] rounded-lg border px-1.5 py-2 flex flex-col items-center justify-between gap-1 text-center transition-all ${
                                    isSelected
                                      ? style.selected
                                      : cell.active
                                        ? `${style.active} cursor-pointer hover:brightness-110`
                                        : `${style.inactive} cursor-default`
                                  }`}
                                >
                                  <span
                                    className={`text-[10px] font-semibold leading-tight ${
                                      cell.active
                                        ? style.tag
                                        : 'text-slate-500'
                                    }`}
                                  >
                                    {cell.label}
                                  </span>
                                  <span className="text-lg sm:text-xl font-mono font-bold tabular-nums leading-none">
                                    {cell.digit}
                                  </span>
                                  <span className="text-[10px] font-mono text-slate-300">
                                    {cell.active && cell.digit !== '0'
                                      ? cell.contributionText
                                      : cell.shortLabel}
                                  </span>
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      <div className="bg-[#0F1E36] border border-[#1E3659] rounded-lg px-3 py-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                        {highlightedCell ? (
                          <span
                            data-testid="nl-selected-digit-info"
                            className="text-slate-100"
                          >
                            Selected:{' '}
                            <strong className="text-teal-300">
                              {highlightedCell.digit}
                            </strong>{' '}
                            in{' '}
                            <strong className="text-sky-300">
                              {highlightedCell.label}
                            </strong>{' '}
                            ={' '}
                            <span className="font-mono text-white">
                              {highlightedCell.digit} ×{' '}
                              {highlightedCell.unitValueText} ={' '}
                              {highlightedCell.contributionText}
                            </span>
                          </span>
                        ) : (
                          <span className="text-slate-400">
                            Click a digit box above to inspect its value.
                          </span>
                        )}
                        <span className="text-slate-300 font-mono text-[11px]">
                          Sum: {placeValueData.expandedSum}
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Number in Words Preview */}
                  {wordsOutput && (
                    <div
                      data-testid="nl-number-words"
                      className="bg-[#0B172A] border border-[#233E66] rounded-xl p-3.5 flex flex-col gap-1.5"
                    >
                      <span className="text-xs font-semibold text-sky-300">
                        Number in Words
                      </span>
                      {wordsOutput.supported ? (
                        <>
                          <p className="text-sm sm:text-base font-medium text-white">
                            {capitalizeFirst(wordsOutput.standardWords)}
                          </p>
                          {wordsOutput.currencyWords && (
                            <p className="text-xs text-teal-200">
                              Currency reading: {wordsOutput.currencyWords}
                            </p>
                          )}
                          {wordsOutput.fractionalWords && (
                            <p className="text-xs text-slate-300">
                              Fractional reading: {wordsOutput.fractionalWords}
                            </p>
                          )}
                          {wordsOutput.identifierWords && (
                            <p className="text-xs text-amber-200">
                              {wordsOutput.identifierWords}
                            </p>
                          )}
                        </>
                      ) : (
                        <p className="text-xs text-amber-200">
                          {wordsOutput.reason}
                        </p>
                      )}
                    </div>
                  )}

                  {/* Plausibility / Context Strip */}
                  {valueKind === 'identifier' ? (
                    <div
                      data-testid="nl-identifier-box"
                      className="bg-amber-500/10 border border-amber-400/45 rounded-xl px-3.5 py-3 flex flex-col gap-1 text-xs text-amber-100"
                    >
                      <div className="flex items-center gap-2 font-semibold text-amber-200">
                        <Info className="w-4 h-4 shrink-0" />
                        <span>
                          Identifier / Label — Not an Ordinary Quantity
                        </span>
                      </div>
                      <p className="text-slate-200">
                        {activePreset?.plausibleNote ||
                          'Identifiers label an item rather than measuring a quantity. Switch to the "Number or Identifier?" tab to explore floor/unit codes and cricket overs.'}
                      </p>
                    </div>
                  ) : activePreset && isPlausible !== null ? (
                    <div
                      data-testid="nl-plausibility"
                      className={`rounded-xl border px-3.5 py-3 flex flex-col gap-1 text-xs sm:text-sm ${
                        isPlausible
                          ? 'bg-emerald-500/15 border-emerald-400/50 text-emerald-100'
                          : 'bg-rose-500/15 border-rose-400/50 text-rose-100'
                      }`}
                    >
                      <div className="flex items-center gap-2 font-semibold">
                        {isPlausible ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />
                        ) : (
                          <XCircle className="w-4 h-4 text-rose-300 shrink-0" />
                        )}
                        <span>
                          {isPlausible
                            ? 'This looks reasonable for the situation.'
                            : 'This does not make sense for the situation: check the separators.'}
                        </span>
                      </div>
                      <p className="text-xs text-slate-200 pl-6">
                        {activePreset.plausibleNote} (Reasonable range:{' '}
                        <span className="font-mono">
                          {formatPlainNumberSA(activePreset.plausibleMin)}
                        </span>{' '}
                        to{' '}
                        <span className="font-mono">
                          {formatPlainNumberSA(activePreset.plausibleMax)}
                        </span>
                        )
                      </p>
                    </div>
                  ) : null}
                </>
              )}
            </>
          )}
        </section>
      </div>

      {/* Bottom Explain & Justify Strip */}
      <div className="bg-[#102038] border-t border-[#233B61] px-3.5 sm:px-5 py-4 flex flex-col gap-3">
        <label
          htmlFor="nl-explain-input"
          className="text-xs font-semibold text-sky-300"
        >
          Interpret &amp; Justify: Describe what you found and why
        </label>
        <textarea
          id="nl-explain-input"
          rows={2}
          value={findingsText}
          onChange={(e) =>
            setFindingsByKey((prev) => ({
              ...prev,
              [findingsKey]: e.target.value,
            }))
          }
          placeholder="Explain how the separators, place values, or context meaning changed..."
          className="w-full px-3.5 py-2 text-sm bg-[#0B172A] border border-[#233E66] rounded-lg text-white placeholder:text-slate-500 focus:outline-none focus:border-teal-400"
        />

        {activePreset && (
          <div className="flex flex-col gap-2.5">
            <div>
              <button
                type="button"
                onClick={() =>
                  setModelOpenByPreset((prev) => ({
                    ...prev,
                    [activePreset.id]: !prev[activePreset.id],
                  }))
                }
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-[#142847] border border-[#233E66] text-teal-200 hover:border-teal-400/60 cursor-pointer"
              >
                <span>
                  {modelOpen ? 'Hide model answer' : 'Compare with model answer'}
                </span>
                {modelOpen ? (
                  <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                )}
              </button>
            </div>

            {modelOpen && (
              <div className="bg-[#0B172A] border border-teal-400/40 rounded-xl p-3.5 flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-teal-300">
                  Model Answer &amp; Explanation
                </span>
                {activePreset.expectedAnswer && (
                  <p className="text-xs font-mono text-sky-200">
                    Expected: {activePreset.expectedAnswer}
                  </p>
                )}
                <p className="text-sm text-slate-100 leading-relaxed">
                  {activePreset.explanation ||
                    'No model explanation provided for this preset.'}
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
