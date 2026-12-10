import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import {
  buildNumberInWords,
  buildPlaceValueCells,
  ESTIMATE_BUCKETS,
  extractCurrencyAndText,
  formatNumberLabValue,
  getDefaultSeparatorsForFormat,
  getEstimateBucket,
  getPresetDisplayTitle,
  parseCricketOvers,
  parseFlatIdentifier,
  parseNumberLabInput,
  VALUE_KIND_LABELS,
  type CurrencyPrefix,
  type EstimateBucket,
} from '../../lib/numberLab';
import type {
  NumberLabFormat,
  NumberLabPreset,
  NumberLabValueKind,
} from '../../types/cms';
import { capitalizeFirst, normalizeForMatch } from './shared';

type TextbookContextOption =
  | 'international-price'
  | 'sa-price'
  | 'bank-balance'
  | 'temperature'
  | 'measurement'
  | 'identifier-flat'
  | 'identifier-cricket';

type TextbookGoalOption =
  | 'convert-sa'
  | 'write-words'
  | 'sign-meaning'
  | 'decode-identifier'
  | 'reasonableness';

const TEXTBOOK_GOAL_LABELS: Record<TextbookGoalOption, string> = {
  'convert-sa': 'Convert between formats (e.g. US/EU → SA)',
  'write-words': 'Read / write the number in words',
  'sign-meaning': 'Explain positive / negative meaning in context',
  'decode-identifier': 'Interpret a code, flat number, or cricket over',
  reasonableness: 'Check whether the value is reasonable',
};

const TEXTBOOK_CONTEXT_META: Record<
  TextbookContextOption,
  {
    label: string;
    valueKind: NumberLabValueKind;
    defaultCurrency: CurrencyPrefix;
    unitSuffix: string;
    description: string;
  }
> = {
  'international-price': {
    label: 'Price on an international online store',
    valueKind: 'amount',
    defaultCurrency: '$',
    unitSuffix: '',
    description:
      'Financial amount: overseas stores often use US or European separators before converting to rand.',
  },
  'sa-price': {
    label: 'South African shop price',
    valueKind: 'amount',
    defaultCurrency: 'R',
    unitSuffix: '',
    description:
      'Financial amount: South African prices use spaces for thousands and a comma for cents.',
  },
  'bank-balance': {
    label: 'Bank balance or amount owed',
    valueKind: 'amount',
    defaultCurrency: 'R',
    unitSuffix: '',
    description:
      'Financial amount: positive values show money available (credit); negative values show money owed or spent (debit).',
  },
  temperature: {
    label: 'Temperature above or below zero (°C)',
    valueKind: 'measurement',
    defaultCurrency: 'none',
    unitSuffix: '°C',
    description:
      'Measurement: values above 0 °C are above freezing; negative values measure degrees below zero.',
  },
  measurement: {
    label: 'Distance or measurement (km)',
    valueKind: 'measurement',
    defaultCurrency: 'none',
    unitSuffix: 'km',
    description:
      'Measurement: represents a physical size or distance using decimal subdivisions.',
  },
  'identifier-flat': {
    label: 'Building / flat number (Identifier)',
    valueKind: 'identifier',
    defaultCurrency: 'none',
    unitSuffix: '',
    description:
      'Identifier / label: names a specific floor & unit rather than counting a quantity, so arithmetic (+, ×) does not make sense.',
  },
  'identifier-cricket': {
    label: 'Cricket overs (e.g. 10.3 overs)',
    valueKind: 'identifier',
    defaultCurrency: 'none',
    unitSuffix: 'overs',
    description:
      'Composite cricket notation: digits before the dot are completed overs (6 legal balls each) and the digit after is balls bowled (0–5), not tenths.',
  },
};

interface TextbookWorkspaceAreaProps {
  textbookPresets: NumberLabPreset[];
}

export default function TextbookWorkspaceArea({
  textbookPresets,
}: TextbookWorkspaceAreaProps) {
  const [tbQuestion, setTbQuestion] = useState('');
  const [tbNumberText, setTbNumberText] = useState('');
  const [tbFormat, setTbFormat] = useState<NumberLabFormat>('US');
  const [tbContextKey, setTbContextKey] = useState<TextbookContextOption>(
    'international-price'
  );
  const [tbGoal, setTbGoal] = useState<TextbookGoalOption>('convert-sa');
  const [tbConventionNote, setTbConventionNote] = useState('');
  const [tbEstimateAttempt, setTbEstimateAttempt] = useState<
    EstimateBucket | ''
  >('');
  const [tbAnswerAttempt, setTbAnswerAttempt] = useState('');
  const [tbExplainAttempt, setTbExplainAttempt] = useState('');
  const [tbRevealed, setTbRevealed] = useState(false);

  const tbContextMeta = TEXTBOOK_CONTEXT_META[tbContextKey];
  const tbSeps = getDefaultSeparatorsForFormat(tbFormat);
  const tbParsed = useMemo(
    () =>
      parseNumberLabInput(tbNumberText, tbSeps.thousandsSep, tbSeps.decimalSep),
    [tbNumberText, tbSeps.thousandsSep, tbSeps.decimalSep]
  );

  const cricketInfo = useMemo(
    () =>
      tbContextKey === 'identifier-cricket'
        ? parseCricketOvers(tbNumberText)
        : null,
    [tbContextKey, tbNumberText]
  );

  const flatInfo = useMemo(
    () =>
      tbContextKey === 'identifier-flat'
        ? parseFlatIdentifier(tbNumberText)
        : null,
    [tbContextKey, tbNumberText]
  );

  const tbWords = useMemo(
    () =>
      tbParsed.valid
        ? buildNumberInWords(tbParsed, {
            decimalSep: tbSeps.decimalSep,
            currency: tbContextMeta.defaultCurrency,
            valueKind: tbContextMeta.valueKind,
            rawText: tbNumberText,
          })
        : null,
    [tbParsed, tbSeps.decimalSep, tbContextMeta, tbNumberText]
  );

  const tbPlaceValues = useMemo(
    () => (tbParsed.valid ? buildPlaceValueCells(tbParsed, ',') : null),
    [tbParsed]
  );

  const tbValueReady =
    tbContextKey === 'identifier-cricket'
      ? Boolean(cricketInfo?.valid)
      : tbContextKey === 'identifier-flat'
        ? Boolean(flatInfo?.valid)
        : tbParsed.valid;

  const tbHasAttempt =
    Boolean(tbEstimateAttempt) ||
    Boolean(tbConventionNote.trim()) ||
    Boolean(tbAnswerAttempt.trim()) ||
    Boolean(tbExplainAttempt.trim());

  const tbExpectedSa = tbParsed.valid
    ? formatNumberLabValue(tbParsed, 'SA', 'none')
    : '';
  const tbSaMatches =
    tbParsed.valid &&
    tbAnswerAttempt.trim() !== '' &&
    normalizeForMatch(tbAnswerAttempt) === normalizeForMatch(tbExpectedSa);

  const loadSample = (sample: 'price' | 'cricket' | 'temp') => {
    setTbRevealed(false);
    setTbEstimateAttempt('');
    setTbConventionNote('');
    setTbAnswerAttempt('');
    setTbExplainAttempt('');
    if (sample === 'price') {
      setTbQuestion(
        'An overseas website lists a tablet for $2,499.95. Write this amount in South African format and in words.'
      );
      setTbNumberText('2,499.95');
      setTbFormat('US');
      setTbContextKey('international-price');
      setTbGoal('convert-sa');
    } else if (sample === 'cricket') {
      setTbQuestion(
        'A scoreboard shows 10.3 overs bowled. How many legal balls is this, and why is 10.3 not the same as 10,3 decimal overs?'
      );
      setTbNumberText('10.3');
      setTbFormat('US');
      setTbContextKey('identifier-cricket');
      setTbGoal('decode-identifier');
    } else {
      setTbQuestion(
        'The overnight temperature in Sutherland drops to -4,5 °C. Explain what the negative sign means compared to 0 °C.'
      );
      setTbNumberText('-4,5');
      setTbFormat('SA');
      setTbContextKey('temperature');
      setTbGoal('sign-meaning');
    }
  };

  const loadPresetQuestion = (preset: NumberLabPreset) => {
    const extracted = extractCurrencyAndText(preset.text);
    setTbQuestion(preset.task || preset.context);
    setTbNumberText(extracted.numberText);
    setTbFormat(preset.writtenIn);
    if (preset.valueKind === 'identifier') {
      setTbContextKey(
        preset.context.toLowerCase().includes('cricket')
          ? 'identifier-cricket'
          : 'identifier-flat'
      );
      setTbGoal('decode-identifier');
    } else if (preset.valueKind === 'measurement') {
      setTbContextKey('temperature');
      setTbGoal('sign-meaning');
    } else {
      setTbContextKey(
        preset.writtenIn === 'SA' ? 'sa-price' : 'international-price'
      );
      setTbGoal('convert-sa');
    }
    setTbEstimateAttempt('');
    setTbConventionNote('');
    setTbAnswerAttempt('');
    setTbExplainAttempt('');
    setTbRevealed(false);
  };

  return (
    <div className="p-4 sm:p-6 flex flex-col gap-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h4 className="text-base font-semibold text-white">
            Textbook Question Workspace
          </h4>
          <p className="text-xs sm:text-sm text-slate-300 mt-0.5">
            Work step by step through any textbook number question: enter the
            question, identify the format/convention, record your own attempt,
            then reveal the full worked explanation.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => loadSample('price')}
            className="px-2.5 py-1.5 text-xs font-medium rounded-lg bg-[#142847] border border-[#233E66] text-sky-200 hover:text-white cursor-pointer"
          >
            Load price sample
          </button>
          <button
            type="button"
            onClick={() => loadSample('cricket')}
            className="px-2.5 py-1.5 text-xs font-medium rounded-lg bg-[#142847] border border-[#233E66] text-sky-200 hover:text-white cursor-pointer"
          >
            Load cricket sample
          </button>
          <button
            type="button"
            onClick={() => loadSample('temp')}
            className="px-2.5 py-1.5 text-xs font-medium rounded-lg bg-[#142847] border border-[#233E66] text-sky-200 hover:text-white cursor-pointer"
          >
            Load temp sample
          </button>
          <button
            type="button"
            onClick={() => {
              setTbQuestion('');
              setTbNumberText('');
              setTbFormat('SA');
              setTbContextKey('sa-price');
              setTbGoal('convert-sa');
              setTbConventionNote('');
              setTbEstimateAttempt('');
              setTbAnswerAttempt('');
              setTbExplainAttempt('');
              setTbRevealed(false);
            }}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg bg-[#0B172A] border border-[#233E66] text-slate-300 hover:text-white cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Clear</span>
          </button>
        </div>
      </div>

      {textbookPresets.length > 0 && (
        <div className="bg-[#102038] border border-[#233B61] rounded-xl p-3 flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-teal-300">
            Admin Textbook Examples:
          </span>
          {textbookPresets.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => loadPresetQuestion(p)}
              className="px-2.5 py-1 text-xs rounded-lg bg-[#0B172A] border border-[#233E66] text-sky-200 hover:border-teal-400 cursor-pointer"
            >
              {getPresetDisplayTitle(p)}
            </button>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left: Enter Question & Identify Steps 1 & 2 */}
        <div className="lg:col-span-6 bg-[#102038] border border-[#233B61] rounded-xl p-4 flex flex-col gap-3.5">
          <span className="text-xs font-semibold uppercase tracking-wider text-sky-300">
            Step 1 &amp; 2: Enter Question, Values &amp; Convention
          </span>

          <div className="flex flex-col gap-1">
            <label
              htmlFor="tb-question-input"
              className="text-xs font-semibold text-slate-200"
            >
              Textbook Question
            </label>
            <textarea
              id="tb-question-input"
              rows={2}
              value={tbQuestion}
              onChange={(e) => {
                setTbQuestion(e.target.value);
                setTbRevealed(false);
              }}
              placeholder="Type or paste the question from your textbook..."
              className="w-full px-3 py-2 text-sm bg-[#0B172A] border border-[#233E66] rounded-lg text-white placeholder:text-slate-500 focus:outline-none focus:border-teal-400"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="flex flex-col gap-1">
              <label
                htmlFor="tb-number-input"
                className="text-xs font-semibold text-slate-200"
              >
                Number / Value from Question
              </label>
              <input
                id="tb-number-input"
                type="text"
                value={tbNumberText}
                onChange={(e) => {
                  setTbNumberText(e.target.value);
                  setTbRevealed(false);
                }}
                placeholder="e.g., 2,499.95 or 10.3"
                className="px-3 py-2 text-base font-mono font-bold bg-[#0B172A] border border-[#233E66] rounded-lg text-white placeholder:text-slate-500 focus:outline-none focus:border-teal-400"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label
                htmlFor="tb-format-select"
                className="text-xs font-semibold text-slate-200"
              >
                Format Written in Question
              </label>
              <select
                id="tb-format-select"
                value={tbFormat}
                onChange={(e) => {
                  setTbFormat(e.target.value as NumberLabFormat);
                  setTbRevealed(false);
                }}
                className="px-3 py-2 text-sm bg-[#0B172A] border border-[#233E66] rounded-lg text-white focus:outline-none focus:border-teal-400"
              >
                <option value="SA">SA (1 299,50)</option>
                <option value="US">US (1,299.50)</option>
                <option value="European">European (1.299,50)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="flex flex-col gap-1">
              <label
                htmlFor="tb-context-select"
                className="text-xs font-semibold text-slate-200"
              >
                Practical Context
              </label>
              <select
                id="tb-context-select"
                value={tbContextKey}
                onChange={(e) => {
                  setTbContextKey(e.target.value as TextbookContextOption);
                  setTbRevealed(false);
                }}
                className="px-3 py-2 text-xs sm:text-sm bg-[#0B172A] border border-[#233E66] rounded-lg text-white focus:outline-none focus:border-teal-400"
              >
                {(
                  Object.keys(TEXTBOOK_CONTEXT_META) as TextbookContextOption[]
                ).map((key) => (
                  <option key={key} value={key}>
                    {TEXTBOOK_CONTEXT_META[key].label}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label
                htmlFor="tb-goal-select"
                className="text-xs font-semibold text-slate-200"
              >
                1. What is the Question Asking?
              </label>
              <select
                id="tb-goal-select"
                value={tbGoal}
                onChange={(e) => {
                  setTbGoal(e.target.value as TextbookGoalOption);
                  setTbRevealed(false);
                }}
                className="px-3 py-2 text-xs sm:text-sm bg-[#0B172A] border border-[#233E66] rounded-lg text-white focus:outline-none focus:border-teal-400"
              >
                {(
                  Object.keys(TEXTBOOK_GOAL_LABELS) as TextbookGoalOption[]
                ).map((g) => (
                  <option key={g} value={g}>
                    {TEXTBOOK_GOAL_LABELS[g]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <label
              htmlFor="tb-convention-note"
              className="text-xs font-semibold text-slate-200"
            >
              2. Which separator / notation rule applies here?
            </label>
            <input
              id="tb-convention-note"
              type="text"
              value={tbConventionNote}
              onChange={(e) => setTbConventionNote(e.target.value)}
              placeholder="e.g., Comma is thousands, point is decimal — or dot separates overs and balls"
              className="px-3 py-2 text-xs sm:text-sm bg-[#0B172A] border border-[#233E66] rounded-lg text-white placeholder:text-slate-500 focus:outline-none focus:border-teal-400"
            />
          </div>
        </div>

        {/* Right: Step 3 & 4 Learner Attempt */}
        <div className="lg:col-span-6 bg-[#102038] border border-[#233B61] rounded-xl p-4 flex flex-col gap-3.5">
          <span className="text-xs font-semibold uppercase tracking-wider text-teal-300">
            Step 3 &amp; 4: Your Interpretation &amp; Answer (Try Before Revealing)
          </span>

          {tbContextMeta.valueKind !== 'identifier' && (
            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-slate-200">
                Estimate roughly how big the value is
              </span>
              <div className="grid grid-cols-2 gap-2">
                {ESTIMATE_BUCKETS.map((bucket) => {
                  const active = tbEstimateAttempt === bucket;
                  return (
                    <button
                      key={bucket}
                      type="button"
                      onClick={() => setTbEstimateAttempt(bucket)}
                      aria-pressed={active}
                      className={`px-3 py-2 rounded-lg border text-xs font-medium text-left cursor-pointer transition-colors ${
                        active
                          ? 'bg-teal-500/20 border-teal-400 text-teal-100'
                          : 'bg-[#0B172A] border-[#233E66] text-slate-300 hover:border-sky-400/50'
                      }`}
                    >
                      {bucket}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="flex flex-col gap-1">
            <label
              htmlFor="tb-sa-attempt"
              className="text-xs font-semibold text-slate-200"
            >
              {tbContextKey === 'identifier-cricket'
                ? 'Your Answer (Total legal balls or interpretation)'
                : tbContextKey === 'identifier-flat'
                  ? 'Your Answer (Floor and unit)'
                  : 'Your Answer (e.g., SA format value such as 2 499,95)'}
            </label>
            <input
              id="tb-sa-attempt"
              type="text"
              value={tbAnswerAttempt}
              onChange={(e) => setTbAnswerAttempt(e.target.value)}
              placeholder={
                tbContextKey === 'identifier-cricket'
                  ? 'e.g., 63 legal balls'
                  : tbContextKey === 'identifier-flat'
                    ? 'e.g., Floor 12, Unit 14'
                    : 'e.g., 2 499,95'
              }
              className="px-3 py-2 text-sm font-mono bg-[#0B172A] border border-[#233E66] rounded-lg text-white placeholder:text-slate-500 focus:outline-none focus:border-teal-400"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label
              htmlFor="tb-explain-attempt"
              className="text-xs font-semibold text-slate-200"
            >
              Justify what the number means in context
            </label>
            <textarea
              id="tb-explain-attempt"
              rows={2}
              value={tbExplainAttempt}
              onChange={(e) => setTbExplainAttempt(e.target.value)}
              placeholder="Explain why your interpretation or conversion makes sense..."
              className="w-full px-3 py-2 text-sm bg-[#0B172A] border border-[#233E66] rounded-lg text-white placeholder:text-slate-500 focus:outline-none focus:border-teal-400"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1 mt-auto">
            <button
              type="button"
              disabled={!tbValueReady || !tbHasAttempt}
              onClick={() => setTbRevealed(true)}
              className="px-4 py-2 text-xs font-semibold rounded-lg bg-teal-600 hover:bg-teal-500 text-white disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-colors"
            >
              Work Through &amp; Reveal Explanation
            </button>
            {(!tbValueReady || !tbHasAttempt) && (
              <span className="text-xs text-slate-400">
                {!tbNumberText.trim()
                  ? 'Enter a number from the question first.'
                  : !tbValueReady
                    ? cricketInfo?.error || flatInfo?.error || tbParsed.error
                    : 'Record at least one attempt above before revealing.'}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Step 5: Revealed Guided Explanation */}
      {tbRevealed && tbValueReady && (
        <div
          data-testid="tb-revealed-solution"
          className="bg-[#0B172A] border border-teal-400/50 rounded-xl p-4 sm:p-5 flex flex-col gap-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h5 className="text-sm sm:text-base font-semibold text-teal-300">
              Step 5: Worked Explanation
            </h5>
            <span className="text-xs font-mono text-sky-300">
              {VALUE_KIND_LABELS[tbContextMeta.valueKind]} ·{' '}
              {TEXTBOOK_GOAL_LABELS[tbGoal]}
            </span>
          </div>

          {tbQuestion.trim() && (
            <p className="text-xs sm:text-sm text-slate-300 bg-[#0F1E36] border border-[#1E3659] rounded-lg px-3.5 py-2.5">
              <strong className="text-white">Question:</strong> {tbQuestion}
            </p>
          )}

          {tbParsed.valid && tbParsed.ambiguityWarning && (
            <div className="bg-amber-500/15 border border-amber-400/50 rounded-lg px-3.5 py-2.5 text-xs sm:text-sm text-amber-100 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
              <span>{tbParsed.ambiguityWarning}</span>
            </div>
          )}

          {/* Check Learner Attempts */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {tbEstimateAttempt && tbParsed.valid && (
              <div
                className={`rounded-lg px-3.5 py-2.5 text-xs border flex items-start gap-2 ${
                  tbEstimateAttempt === getEstimateBucket(tbParsed)
                    ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-200'
                    : 'bg-rose-500/15 border-rose-400/40 text-rose-200'
                }`}
              >
                {tbEstimateAttempt === getEstimateBucket(tbParsed) ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="w-4 h-4 shrink-0 mt-0.5" />
                )}
                <span>
                  Estimate check: You chose{' '}
                  <strong>{tbEstimateAttempt}</strong>. Actual magnitude is{' '}
                  <strong>{getEstimateBucket(tbParsed)}</strong>.
                </span>
              </div>
            )}

            {tbAnswerAttempt.trim() &&
              tbContextMeta.valueKind !== 'identifier' &&
              tbParsed.valid && (
                <div
                  className={`rounded-lg px-3.5 py-2.5 text-xs border flex items-start gap-2 ${
                    tbSaMatches
                      ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-200'
                      : 'bg-rose-500/15 border-rose-400/40 text-rose-200'
                  }`}
                >
                  {tbSaMatches ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                  ) : (
                    <XCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  )}
                  <span>
                    {tbSaMatches
                      ? `South African format matches: ${tbExpectedSa}`
                      : `South African format uses a space for thousands and a comma for the decimal: ${tbExpectedSa}`}
                  </span>
                </div>
              )}
          </div>

          {tbContextKey === 'identifier-cricket' && cricketInfo?.valid ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs sm:text-sm">
              <div className="bg-[#0F1E36] border border-[#233B61] rounded-lg p-3">
                <div className="text-teal-300 font-semibold mb-1">
                  1. Over &amp; Ball Split
                </div>
                <p className="text-slate-200">
                  {cricketInfo.overs} completed overs + {cricketInfo.balls}{' '}
                  ball{cricketInfo.balls === 1 ? '' : 's'} (out of 6).
                </p>
              </div>
              <div className="bg-[#0F1E36] border border-[#233B61] rounded-lg p-3">
                <div className="text-sky-300 font-semibold mb-1">
                  2. Total Legal Balls
                </div>
                <p className="text-white font-mono">
                  {cricketInfo.overs} × 6 + {cricketInfo.balls} ={' '}
                  {cricketInfo.totalBalls} legal balls
                </p>
              </div>
              <div className="bg-[#0F1E36] border border-[#233B61] rounded-lg p-3">
                <div className="text-amber-300 font-semibold mb-1">
                  3. Format Pitfall Avoided
                </div>
                <p className="text-slate-200">{tbContextMeta.description}</p>
              </div>
            </div>
          ) : tbContextKey === 'identifier-flat' && flatInfo?.valid ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs sm:text-sm">
              <div className="bg-[#0F1E36] border border-[#233B61] rounded-lg p-3">
                <div className="text-teal-300 font-semibold mb-1">
                  Decoded Floor &amp; Unit
                </div>
                <p className="text-white font-mono">
                  Flat {flatInfo.code} → Floor {flatInfo.floor}, Unit{' '}
                  {flatInfo.unit}
                </p>
              </div>
              <div className="bg-[#0F1E36] border border-[#233B61] rounded-lg p-3">
                <div className="text-amber-300 font-semibold mb-1">
                  Context Rule
                </div>
                <p className="text-slate-200">{tbContextMeta.description}</p>
              </div>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs sm:text-sm">
                <div className="bg-[#0F1E36] border border-[#233B61] rounded-lg p-3">
                  <div className="text-teal-300 font-semibold mb-1">
                    Step 1: Separators ({tbFormat})
                  </div>
                  <p className="text-slate-200">
                    {tbFormat === 'SA'
                      ? 'Space separates thousands; comma separates the decimal.'
                      : tbFormat === 'US'
                        ? 'Comma separates thousands; point separates the decimal.'
                        : 'Point separates thousands; comma separates the decimal.'}
                  </p>
                </div>

                <div className="bg-[#0F1E36] border border-[#233B61] rounded-lg p-3">
                  <div className="text-sky-300 font-semibold mb-1">
                    Step 2: Equivalent Formats
                  </div>
                  <p className="text-slate-200 font-mono">
                    SA:{' '}
                    {formatNumberLabValue(
                      tbParsed,
                      'SA',
                      tbContextMeta.defaultCurrency,
                      tbContextMeta.unitSuffix
                    )}
                  </p>
                  <p className="text-slate-300 font-mono">
                    US:{' '}
                    {formatNumberLabValue(
                      tbParsed,
                      'US',
                      tbContextMeta.defaultCurrency,
                      tbContextMeta.unitSuffix
                    )}
                  </p>
                  <p className="text-slate-300 font-mono">
                    EU:{' '}
                    {formatNumberLabValue(
                      tbParsed,
                      'European',
                      tbContextMeta.defaultCurrency,
                      tbContextMeta.unitSuffix
                    )}
                  </p>
                </div>

                <div className="bg-[#0F1E36] border border-[#233B61] rounded-lg p-3">
                  <div className="text-amber-300 font-semibold mb-1">
                    Step 3: Context Meaning
                  </div>
                  <p className="text-slate-200">{tbContextMeta.description}</p>
                </div>
              </div>

              {tbWords && (
                <div className="bg-[#0F1E36] border border-[#233B61] rounded-lg p-3.5 text-sm text-slate-100">
                  <span className="text-xs font-semibold text-teal-300 block mb-1">
                    Read in Words
                  </span>
                  {tbWords.supported ? (
                    <div className="flex flex-col gap-1">
                      <p>{capitalizeFirst(tbWords.standardWords)}</p>
                      {tbWords.currencyWords && (
                        <p className="text-xs text-sky-200">
                          In currency: {tbWords.currencyWords}
                        </p>
                      )}
                    </div>
                  ) : (
                    <p className="text-xs text-amber-200">{tbWords.reason}</p>
                  )}
                </div>
              )}

              {tbPlaceValues && (
                <div className="text-xs text-slate-300">
                  <span className="font-semibold text-sky-300">
                    Expanded place-value form:{' '}
                  </span>
                  <span className="font-mono text-white">
                    {tbPlaceValues.expandedSum}
                  </span>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
