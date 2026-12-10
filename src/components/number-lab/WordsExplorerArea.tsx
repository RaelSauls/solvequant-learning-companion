import { useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  CheckCircle2,
  Blocks,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import {
  buildNumberInWords,
  buildPlaceValueWordBreakdown,
  formatParsedWithSeparators,
  parseNumberLabInput,
  wordsToExactDecimal,
  type CurrencyPrefix,
  type DecimalSeparator,
  type ExactDecimalValue,
  type ThousandsSeparator,
} from '../../lib/numberLab';
import type { NumberLabValueKind } from '../../types/cms';
import { capitalizeFirst } from './shared';

interface WordsExplorerAreaProps {
  typedText: string;
  onChangeTypedText: (val: string) => void;
  thousandsSep: ThousandsSeparator;
  onChangeThousandsSep: (val: ThousandsSeparator) => void;
  decimalSep: DecimalSeparator;
  onChangeDecimalSep: (val: DecimalSeparator) => void;
  currency: CurrencyPrefix;
  valueKind: NumberLabValueKind;
  onApplyExactValue: (val: ExactDecimalValue) => void;
  onJumpToBuilder: () => void;
}

const WORDS_SAMPLES = [
  { label: '100 000', text: '100 000', t: 'space' as ThousandsSeparator, d: 'comma' as DecimalSeparator },
  { label: '1 000 000', text: '1 000 000', t: 'space' as ThousandsSeparator, d: 'comma' as DecimalSeparator },
  { label: '1 000 000 000', text: '1 000 000 000', t: 'space' as ThousandsSeparator, d: 'comma' as DecimalSeparator },
  { label: '0,75', text: '0,75', t: 'space' as ThousandsSeparator, d: 'comma' as DecimalSeparator },
  { label: '0.75', text: '0.75', t: 'comma' as ThousandsSeparator, d: 'point' as DecimalSeparator },
  { label: '3 482,65', text: '3 482,65', t: 'space' as ThousandsSeparator, d: 'comma' as DecimalSeparator },
  { label: '-4,5', text: '-4,5', t: 'space' as ThousandsSeparator, d: 'comma' as DecimalSeparator },
];

export default function WordsExplorerArea({
  typedText,
  onChangeTypedText,
  thousandsSep,
  onChangeThousandsSep,
  decimalSep,
  onChangeDecimalSep,
  currency,
  valueKind,
  onApplyExactValue,
  onJumpToBuilder,
}: WordsExplorerAreaProps) {
  const [wordsInput, setWordsInput] = useState(
    'one hundred and twenty-five thousand'
  );
  const [userWordingGuess, setUserWordingGuess] = useState('');
  const [guessChecked, setGuessChecked] = useState(false);

  const parsed = useMemo(
    () => parseNumberLabInput(typedText, thousandsSep, decimalSep),
    [typedText, thousandsSep, decimalSep]
  );

  const effectiveKind: NumberLabValueKind =
    valueKind === 'identifier' ? 'quantity' : valueKind;

  const wordsOutput = useMemo(
    () =>
      parsed.valid
        ? buildNumberInWords(parsed, {
            decimalSep,
            currency,
            valueKind: effectiveKind,
            rawText: typedText,
          })
        : null,
    [parsed, decimalSep, currency, effectiveKind, typedText]
  );

  const placeChunks = useMemo(
    () =>
      parsed.valid ? buildPlaceValueWordBreakdown(parsed, decimalSep) : [],
    [parsed, decimalSep]
  );

  const reverseParsed = useMemo(
    () => wordsToExactDecimal(wordsInput),
    [wordsInput]
  );

  const guessMatches =
    guessChecked &&
    wordsOutput?.supported &&
    userWordingGuess.trim().toLowerCase().replace(/\s+/g, ' ') ===
      wordsOutput.standardWords.toLowerCase().replace(/\s+/g, ' ');

  return (
    <div className="p-3.5 sm:p-5 flex flex-col gap-4">
      {/* Quick Test Samples */}
      <div className="bg-[#102038] border border-[#233B61] rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-semibold uppercase tracking-wider text-teal-300 mr-1">
            Quick Values:
          </span>
          {WORDS_SAMPLES.map((s) => (
            <button
              key={s.label}
              type="button"
              onClick={() => {
                onChangeThousandsSep(s.t);
                onChangeDecimalSep(s.d);
                onChangeTypedText(s.text);
                setGuessChecked(false);
              }}
              className="px-2.5 py-1 text-xs font-mono rounded-lg bg-[#0B172A] border border-[#233E66] text-sky-200 hover:border-teal-400/60 hover:text-white cursor-pointer"
            >
              {s.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={onJumpToBuilder}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#0B172A] border border-[#233E66] text-teal-200 hover:border-teal-400/60 cursor-pointer"
        >
          <Blocks className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Edit in Place-Value Builder</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* LEFT: Number -> Words */}
        <section
          aria-label="Convert numbers to written words"
          className="lg:col-span-7 bg-[#102038] border border-[#233B61] rounded-xl p-4 flex flex-col gap-4"
        >
          <div className="flex items-center justify-between gap-2">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-sky-300">
              1. Number → Written Words
            </h4>
            <div className="flex items-center gap-2 text-xs">
              <label htmlFor="words-dec-sep" className="text-slate-400">
                Decimal:
              </label>
              <select
                id="words-dec-sep"
                value={decimalSep}
                onChange={(e) => {
                  const nextDec = e.target.value as DecimalSeparator;
                  onChangeDecimalSep(nextDec);
                  onChangeThousandsSep(nextDec === 'comma' ? 'space' : 'comma');
                }}
                className="px-2 py-1 text-xs bg-[#0B172A] border border-[#233E66] rounded text-white"
              >
                <option value="comma">Comma (SA: 0,75)</option>
                <option value="point">Point (US: 0.75)</option>
              </select>
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <label
              htmlFor="words-number-input"
              className="text-xs font-semibold text-slate-200"
            >
              Enter any whole number, decimal, or negative number
            </label>
            <input
              id="words-number-input"
              type="text"
              value={typedText}
              onChange={(e) => {
                onChangeTypedText(e.target.value);
                setGuessChecked(false);
              }}
              placeholder="e.g., 100 000 or 1 000 000 000 or -4,5 or 1 299,50"
              className="w-full px-3.5 py-2.5 text-lg font-mono font-bold bg-[#0B172A] border border-[#233E66] rounded-xl text-white placeholder:text-slate-500 focus:outline-none focus:border-teal-400"
            />
          </div>

          {!parsed.valid ? (
            <div
              role="alert"
              className="bg-rose-500/15 border border-rose-400/50 rounded-xl p-3.5 text-xs sm:text-sm text-rose-200 flex items-start gap-2"
            >
              <XCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{parsed.error}</span>
            </div>
          ) : (
            <>
              {/* Word Output */}
              <div
                data-testid="words-area-output"
                className="bg-[#0B172A] border border-teal-400/45 rounded-xl p-4 flex flex-col gap-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold uppercase tracking-wider text-teal-300">
                    Written Words (Exact Digits Preserved)
                  </span>
                  <span className="text-xs font-mono text-slate-400">
                    {formatParsedWithSeparators(parsed, thousandsSep, decimalSep)}
                  </span>
                </div>

                {wordsOutput?.supported ? (
                  <div className="flex flex-col gap-1.5">
                    <p className="text-base sm:text-lg font-semibold text-white">
                      {capitalizeFirst(wordsOutput.standardWords)}
                    </p>
                    {wordsOutput.fractionalWords && (
                      <p className="text-xs text-sky-200">
                        Fractional name: {wordsOutput.fractionalWords}
                      </p>
                    )}
                    {wordsOutput.currencyWords && (
                      <p className="text-xs text-teal-200">
                        Currency reading: {wordsOutput.currencyWords}
                      </p>
                    )}
                  </div>
                ) : (
                  <div
                    role="alert"
                    className="text-xs sm:text-sm text-amber-200 bg-amber-500/15 border border-amber-400/40 rounded-lg px-3 py-2"
                  >
                    {wordsOutput?.reason}
                  </div>
                )}
              </div>

              {/* Place-Value Scale Group Mapping */}
              {wordsOutput?.supported && placeChunks.length > 0 && (
                <div className="bg-[#0B172A] border border-[#233E66] rounded-xl p-3.5 flex flex-col gap-2.5">
                  <span className="text-xs font-semibold text-sky-300">
                    How Place Values Form the Words
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                    {placeChunks.map((chunk, i) => (
                      <div
                        key={`${chunk.scaleLabel}-${i}`}
                        className="bg-[#102038] border border-[#233B61] rounded-lg px-3 py-2 flex flex-col gap-0.5"
                      >
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-sky-300">
                          {chunk.scaleLabel}
                        </span>
                        <span className="text-sm font-mono font-bold text-white">
                          {chunk.digits}
                        </span>
                        <span className="text-xs text-teal-200">
                          → {chunk.words}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Optional Check Your Own Wording */}
              <div className="bg-[#0B172A] border border-[#233E66] rounded-xl p-3.5 flex flex-col gap-2">
                <label
                  htmlFor="words-practice-guess"
                  className="text-xs font-semibold text-sky-300"
                >
                  Try writing it in words yourself (optional check)
                </label>
                <div className="flex flex-wrap gap-2">
                  <input
                    id="words-practice-guess"
                    type="text"
                    value={userWordingGuess}
                    onChange={(e) => {
                      setUserWordingGuess(e.target.value);
                      setGuessChecked(false);
                    }}
                    placeholder="Type the number in words to test yourself..."
                    className="flex-1 min-w-[200px] px-3 py-1.5 text-xs sm:text-sm bg-[#102038] border border-[#233E66] rounded-lg text-white"
                  />
                  <button
                    type="button"
                    disabled={!userWordingGuess.trim()}
                    onClick={() => setGuessChecked(true)}
                    className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-teal-600 hover:bg-teal-500 text-white disabled:opacity-40 cursor-pointer"
                  >
                    Check Wording
                  </button>
                </div>
                {guessChecked && wordsOutput?.supported && (
                  <div
                    className={`text-xs rounded-lg px-3 py-2 border flex items-start gap-2 ${
                      guessMatches
                        ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-200'
                        : 'bg-amber-500/15 border-amber-400/40 text-amber-100'
                    }`}
                  >
                    {guessMatches ? (
                      <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                    ) : (
                      <XCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    )}
                    <span>
                      {guessMatches
                        ? 'Exact match!'
                        : `Model wording: "${capitalizeFirst(wordsOutput.standardWords)}". Check the hyphens (e.g. twenty-five), "and", and comma/point digit words.`}
                    </span>
                  </div>
                )}
              </div>
            </>
          )}
        </section>

        {/* RIGHT: Words -> Number */}
        <section
          aria-label="Convert written words to numerical digits"
          className="lg:col-span-5 bg-[#102038] border border-[#233B61] rounded-xl p-4 flex flex-col gap-4"
        >
          <div className="flex items-center justify-between gap-2">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-teal-300">
              2. Words → Digits Converter
            </h4>
            <button
              type="button"
              onClick={() => setWordsInput('')}
              className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-white cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Clear</span>
            </button>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {[
              'one hundred thousand',
              'one million',
              'one billion',
              'zero comma seven five',
              'negative four comma five',
              'three thousand four hundred and eighty-two comma six five',
            ].map((phrase) => (
              <button
                key={phrase}
                type="button"
                onClick={() => setWordsInput(phrase)}
                className="px-2 py-1 text-[11px] rounded bg-[#0B172A] border border-[#233E66] text-sky-200 hover:border-teal-400/60 cursor-pointer text-left"
              >
                {phrase}
              </button>
            ))}
          </div>

          <div className="flex flex-col gap-1">
            <label
              htmlFor="words-to-num-input"
              className="text-xs font-semibold text-slate-200"
            >
              Type words to convert into digits
            </label>
            <textarea
              id="words-to-num-input"
              rows={3}
              value={wordsInput}
              onChange={(e) => setWordsInput(e.target.value)}
              placeholder='e.g. "one million comma five zero" or "one hundred thousand"'
              className="w-full px-3 py-2 text-sm bg-[#0B172A] border border-[#233E66] rounded-xl text-white placeholder:text-slate-500 focus:outline-none focus:border-teal-400"
            />
          </div>

          {reverseParsed.valid && reverseParsed.parsed ? (
            <div
              data-testid="words-to-digits-result"
              className="bg-[#0B172A] border border-teal-400/45 rounded-xl p-4 flex flex-col gap-3"
            >
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-wider text-teal-300">
                  Converted Value (SA Format)
                </span>
                <div className="text-2xl font-mono font-bold text-white tabular-nums mt-1">
                  {formatParsedWithSeparators(
                    reverseParsed.parsed,
                    'space',
                    'comma'
                  )}
                </div>
                <div className="text-xs font-mono text-slate-400 mt-1">
                  US format:{' '}
                  {formatParsedWithSeparators(
                    reverseParsed.parsed,
                    'comma',
                    'point'
                  )}
                </div>
              </div>

              <button
                type="button"
                onClick={() => onApplyExactValue(reverseParsed.parsed!)}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg bg-teal-600 hover:bg-teal-500 text-white cursor-pointer"
              >
                <ArrowLeftRight className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Load This Number into Main Lab</span>
              </button>
            </div>
          ) : (
            <div
              role="alert"
              className="bg-amber-500/10 border border-amber-400/40 rounded-xl p-3.5 text-xs text-amber-100"
            >
              {reverseParsed.error}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
