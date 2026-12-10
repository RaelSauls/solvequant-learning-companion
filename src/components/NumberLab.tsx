import { useEffect, useMemo, useState } from 'react';
import {
  Blocks,
  BookOpen,
  Compass,
  FileText,
  Hash,
  PlusCircle,
  Presentation,
  RotateCcw,
  Thermometer,
} from 'lucide-react';
import {
  DEFAULT_NUMBER_LAB_PRESETS,
  detectFormatFromSeparators,
  formatNumberLabValue,
  formatParsedWithSeparators,
  getEffectiveNumberLabPresets,
  parseNumberLabInput,
  VALUE_KIND_LABELS,
  type CurrencyPrefix,
  type DecimalSeparator,
  type ExactDecimalValue,
  type ThousandsSeparator,
} from '../lib/numberLab';
import type {
  NumberLabArea,
  NumberLabPreset,
  NumberLabValueKind,
} from '../types/cms';
import BuildNumberArea from './number-lab/BuildNumberArea';
import ContextExplorerArea from './number-lab/ContextExplorerArea';
import FormatExplorerArea from './number-lab/FormatExplorerArea';
import IdentifierExplorerArea from './number-lab/IdentifierExplorerArea';
import { getPresetInitialControls } from './number-lab/shared';
import TextbookWorkspaceArea from './number-lab/TextbookWorkspaceArea';
import WordsExplorerArea from './number-lab/WordsExplorerArea';

interface NumberLabProps {
  config?: Record<string, unknown>;
}

const NAV_AREAS: {
  id: NumberLabArea;
  shortLabel: string;
  label: string;
  icon: typeof Compass;
}[] = [
  {
    id: 'format',
    shortLabel: 'Format Explorer',
    label: 'A. Format Explorer',
    icon: Compass,
  },
  {
    id: 'builder',
    shortLabel: 'Build a Number',
    label: 'B. Build a Number',
    icon: Blocks,
  },
  {
    id: 'words',
    shortLabel: 'Number in Words',
    label: 'C. Number in Words',
    icon: FileText,
  },
  {
    id: 'context',
    shortLabel: 'In Context (+/−)',
    label: 'D. In Context (+ / −)',
    icon: Thermometer,
  },
  {
    id: 'identifier',
    shortLabel: 'Number or Identifier?',
    label: 'E. Number or Identifier?',
    icon: Hash,
  },
  {
    id: 'textbook',
    shortLabel: 'Textbook Workspace',
    label: 'Textbook Workspace',
    icon: BookOpen,
  },
];

export default function NumberLab({ config }: NumberLabProps) {
  const configuredPresets = useMemo(
    () => getEffectiveNumberLabPresets(config),
    [config]
  );

  // Teacher Demo session examples can be pinned live without editing JSON/code
  const [sessionPresets, setSessionPresets] = useState<NumberLabPreset[]>([]);
  const presets = useMemo(
    () => [...configuredPresets, ...sessionPresets],
    [configuredPresets, sessionPresets]
  );

  const initialPreset =
    configuredPresets[0] || DEFAULT_NUMBER_LAB_PRESETS[0];

  const [activeArea, setActiveArea] = useState<NumberLabArea>('format');
  const [teacherMode, setTeacherMode] = useState(false);

  const [activePresetId, setActivePresetId] = useState<string | null>(
    initialPreset ? initialPreset.id : null
  );
  const [typedText, setTypedText] = useState<string>(() =>
    initialPreset ? getPresetInitialControls(initialPreset).typedText : ''
  );
  const [thousandsSep, setThousandsSep] = useState<ThousandsSeparator>(() =>
    initialPreset
      ? getPresetInitialControls(initialPreset).thousandsSep
      : 'space'
  );
  const [decimalSep, setDecimalSep] = useState<DecimalSeparator>(() =>
    initialPreset
      ? getPresetInitialControls(initialPreset).decimalSep
      : 'comma'
  );
  const [currency, setCurrency] = useState<CurrencyPrefix>(() =>
    initialPreset ? getPresetInitialControls(initialPreset).currency : 'none'
  );
  const [unitSuffix, setUnitSuffix] = useState<string>(() =>
    initialPreset ? getPresetInitialControls(initialPreset).unitSuffix : ''
  );
  const [valueKind, setValueKind] = useState<NumberLabValueKind>(() =>
    initialPreset
      ? getPresetInitialControls(initialPreset).valueKind
      : 'amount'
  );

  // Teacher Demo live example builder state
  const [teacherContextInput, setTeacherContextInput] = useState(
    'Classroom demonstration example'
  );
  const [teacherPinNotice, setTeacherPinNotice] = useState<string | null>(null);

  // Reset if configured presets change
  useEffect(() => {
    setSessionPresets([]);
    const first = configuredPresets[0];
    if (first) {
      const init = getPresetInitialControls(first);
      setActivePresetId(first.id);
      setTypedText(init.typedText);
      setThousandsSep(init.thousandsSep);
      setDecimalSep(init.decimalSep);
      setCurrency(init.currency);
      setUnitSuffix(init.unitSuffix);
      setValueKind(init.valueKind);
    } else {
      setActivePresetId(null);
      setTypedText('');
      setThousandsSep('space');
      setDecimalSep('comma');
      setCurrency('none');
      setUnitSuffix('');
      setValueKind('quantity');
    }
  }, [configuredPresets]);

  const activePreset = useMemo(
    () =>
      activePresetId
        ? presets.find((p) => p.id === activePresetId) || null
        : null,
    [presets, activePresetId]
  );

  const selectPreset = (preset: NumberLabPreset) => {
    const init = getPresetInitialControls(preset);
    setActivePresetId(preset.id);
    setTypedText(init.typedText);
    setThousandsSep(init.thousandsSep);
    setDecimalSep(init.decimalSep);
    setCurrency(init.currency);
    setUnitSuffix(init.unitSuffix);
    setValueKind(init.valueKind);
    setTeacherPinNotice(null);
  };

  const enterCustomMode = () => {
    setActivePresetId(null);
    setTypedText('');
    setThousandsSep('space');
    setDecimalSep('comma');
    setCurrency('none');
    setUnitSuffix('');
    setValueKind('quantity');
    setTeacherPinNotice(null);
  };

  const handleResetCurrent = () => {
    setTeacherPinNotice(null);
    if (activePreset) {
      const init = getPresetInitialControls(activePreset);
      setTypedText(init.typedText);
      setThousandsSep(init.thousandsSep);
      setDecimalSep(init.decimalSep);
      setCurrency(init.currency);
      setUnitSuffix(init.unitSuffix);
      setValueKind(init.valueKind);
    } else {
      setTypedText('');
      setThousandsSep('space');
      setDecimalSep('comma');
      setCurrency('none');
      setUnitSuffix('');
      setValueKind('quantity');
    }
  };

  const handleResetDemo = () => {
    setSessionPresets([]);
    setTeacherPinNotice(null);
    setTeacherContextInput('Classroom demonstration example');
    const first = configuredPresets[0];
    if (first) {
      const init = getPresetInitialControls(first);
      setActivePresetId(first.id);
      setTypedText(init.typedText);
      setThousandsSep(init.thousandsSep);
      setDecimalSep(init.decimalSep);
      setCurrency(init.currency);
      setUnitSuffix(init.unitSuffix);
      setValueKind(init.valueKind);
    } else {
      setActivePresetId(null);
      setTypedText('');
      setThousandsSep('space');
      setDecimalSep('comma');
      setCurrency('none');
      setUnitSuffix('');
      setValueKind('quantity');
    }
  };

  const parsed = useMemo(
    () => parseNumberLabInput(typedText, thousandsSep, decimalSep),
    [typedText, thousandsSep, decimalSep]
  );

  const activeConvention = detectFormatFromSeparators(thousandsSep, decimalSep);

  const currentExactForSync: ExactDecimalValue = useMemo(() => {
    if (parsed.valid) {
      return {
        isNegative: parsed.isNegative,
        intDigits: parsed.intDigits,
        fracDigits: parsed.fracDigits,
      };
    }
    return { isNegative: false, intDigits: '3482', fracDigits: '65' };
  }, [parsed]);

  const handleApplyExactValue = (val: ExactDecimalValue) => {
    setActivePresetId(null);
    const formatted = formatParsedWithSeparators(val, thousandsSep, decimalSep);
    setTypedText(formatted);
  };

  const showNotice = (msg: string) => {
    setTeacherPinNotice(msg);
    setTimeout(() => setTeacherPinNotice(null), 3500);
  };

  const handlePinTeacherExample = () => {
    const trimmedCtx = teacherContextInput.trim() || 'Classroom example';
    const displayFormatted = parsed.valid
      ? formatNumberLabValue(
          parsed,
          activeConvention === 'custom' ? 'SA' : activeConvention,
          currency,
          unitSuffix
        )
      : typedText.trim() || '0';
    const newPreset: NumberLabPreset = {
      id: `nl-teacher-${Date.now()}`,
      title: trimmedCtx,
      area: activeArea,
      context: trimmedCtx,
      text: displayFormatted,
      writtenIn: activeConvention === 'custom' ? 'SA' : activeConvention,
      valueKind,
      ...(unitSuffix ? { unitLabel: unitSuffix } : {}),
      plausibleMin: parsed.valid
        ? Math.min(0, Math.floor(parsed.numericValue * 0.5))
        : 0,
      plausibleMax: parsed.valid
        ? Math.max(100, Math.ceil(Math.abs(parsed.numericValue) * 2))
        : 10000,
      plausibleNote: `Teacher demonstration example (${VALUE_KIND_LABELS[valueKind]}).`,
      task: `Explore "${displayFormatted}" across SA, US, and European formats and read it in words.`,
      explanation: `This example (${displayFormatted}) was created during the lesson as a ${VALUE_KIND_LABELS[valueKind].toLowerCase()}.`,
    };
    setSessionPresets((prev) => [...prev, newPreset]);
    setActivePresetId(newPreset.id);
    showNotice(`Added "${trimmedCtx}" to the lesson preset tabs.`);
  };

  const handlePinSpecialExample = (opts: {
    title: string;
    context: string;
    text: string;
    valueKind: NumberLabValueKind;
    unitLabel?: string;
    explanation: string;
  }) => {
    const newPreset: NumberLabPreset = {
      id: `nl-teacher-${Date.now()}`,
      title: opts.title,
      area: activeArea,
      context: opts.context,
      text: opts.text,
      writtenIn: 'SA',
      valueKind: opts.valueKind,
      ...(opts.unitLabel ? { unitLabel: opts.unitLabel } : {}),
      plausibleMin: -50000,
      plausibleMax: 50000,
      plausibleNote: opts.explanation,
      task: `Explore "${opts.text}" (${opts.context}).`,
      explanation: opts.explanation,
    };
    setSessionPresets((prev) => [...prev, newPreset]);
    showNotice(`Pinned "${opts.title}" to the lesson preset tabs.`);
  };

  const textbookPresets = useMemo(
    () => presets.filter((p) => p.area === 'textbook'),
    [presets]
  );

  return (
    <div className="w-full max-w-[1380px] mx-auto bg-[#0F1E36] border border-[#233B61] rounded-2xl shadow-2xl flex flex-col overflow-hidden">
      {/* Header Bar */}
      <div className="bg-[#122440] border-b border-[#233B61] px-3.5 sm:px-5 py-3 flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <span className="text-sm sm:text-base font-semibold tracking-tight text-slate-100">
            Number Lab
          </span>
          <span className="px-2 py-0.5 text-[11px] font-mono rounded-md bg-teal-500/15 border border-teal-400/40 text-teal-200">
            SA Reference (CAPS)
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setTeacherMode((prev) => !prev);
              setTeacherPinNotice(null);
            }}
            aria-pressed={teacherMode}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
              teacherMode
                ? 'bg-amber-500/20 border-amber-400 text-amber-100'
                : 'bg-[#0B172A] border-[#233E66] text-slate-200 hover:border-amber-400/50 hover:text-white'
            }`}
          >
            <Presentation className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Teacher Demo</span>
          </button>
        </div>
      </div>

      {/* Clear Exploration Area Navigation */}
      <nav
        aria-label="Number Lab exploration areas"
        className="bg-[#0B172A] border-b border-[#233B61] px-3 sm:px-5 py-2.5 flex flex-wrap items-center gap-1.5"
      >
        {NAV_AREAS.map((area) => {
          const Icon = area.icon;
          const isActive = activeArea === area.id;
          return (
            <button
              key={area.id}
              type="button"
              onClick={() => setActiveArea(area.id)}
              aria-current={isActive ? 'page' : undefined}
              data-lab-area={area.id}
              className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                isActive
                  ? 'bg-teal-500/20 border-teal-400 text-white'
                  : 'bg-[#102038] border-[#233E66] text-slate-300 hover:border-sky-400/50 hover:text-white'
              }`}
            >
              <Icon
                className={`w-3.5 h-3.5 ${isActive ? 'text-teal-300' : 'text-sky-300'}`}
                aria-hidden="true"
              />
              <span>{area.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Teacher Classroom Demonstration Toolbar */}
      {teacherMode && (
        <div
          data-testid="teacher-demo-bar"
          className="bg-amber-500/10 border-b border-amber-400/35 px-3.5 sm:px-5 py-3 flex flex-col gap-2.5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-200">
              <Presentation className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>
                Teacher Demonstration Mode — Estimation locks disabled; construct,
                switch formats, demonstrate contexts, or pin live examples.
              </span>
            </div>
            <button
              type="button"
              onClick={handleResetDemo}
              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded-lg bg-[#0B172A] border border-amber-400/40 text-amber-200 hover:text-white cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" aria-hidden="true" />
              <span>Reset Demo</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              value={teacherContextInput}
              onChange={(e) => setTeacherContextInput(e.target.value)}
              aria-label="Teacher demonstration context label"
              placeholder="Enter classroom example context (e.g., School electricity bill)..."
              className="flex-1 min-w-[200px] px-3 py-1.5 text-xs sm:text-sm bg-[#0B172A] border border-[#233E66] rounded-lg text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
            />
            <button
              type="button"
              onClick={handlePinTeacherExample}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 transition-colors cursor-pointer"
            >
              <PlusCircle className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Save as Lesson Example</span>
            </button>
          </div>

          {teacherPinNotice && (
            <div className="text-xs text-emerald-200 font-medium">
              {teacherPinNotice}
            </div>
          )}
        </div>
      )}

      {/* Active Exploration Area */}
      {activeArea === 'format' && (
        <FormatExplorerArea
          presets={presets}
          activePreset={activePreset}
          onSelectPreset={selectPreset}
          onEnterCustom={enterCustomMode}
          onResetCurrent={handleResetCurrent}
          typedText={typedText}
          onChangeTypedText={setTypedText}
          thousandsSep={thousandsSep}
          onChangeThousandsSep={setThousandsSep}
          decimalSep={decimalSep}
          onChangeDecimalSep={setDecimalSep}
          currency={currency}
          onChangeCurrency={setCurrency}
          unitSuffix={unitSuffix}
          onChangeUnitSuffix={setUnitSuffix}
          valueKind={valueKind}
          onChangeValueKind={setValueKind}
          teacherMode={teacherMode}
        />
      )}

      {activeArea === 'builder' && (
        <BuildNumberArea
          currentParsed={currentExactForSync}
          onApplyBuiltValue={(val) => {
            setValueKind((prev) => (prev === 'identifier' ? 'quantity' : prev));
            handleApplyExactValue(val);
          }}
          teacherMode={teacherMode}
        />
      )}

      {activeArea === 'words' && (
        <WordsExplorerArea
          typedText={typedText}
          onChangeTypedText={setTypedText}
          thousandsSep={thousandsSep}
          onChangeThousandsSep={setThousandsSep}
          decimalSep={decimalSep}
          onChangeDecimalSep={setDecimalSep}
          currency={currency}
          valueKind={valueKind}
          onApplyExactValue={(val) => {
            handleApplyExactValue(val);
          }}
          onJumpToBuilder={() => setActiveArea('builder')}
        />
      )}

      {activeArea === 'context' && (
        <ContextExplorerArea
          teacherMode={teacherMode}
          onPinContextExample={(opts) =>
            handlePinSpecialExample({
              ...opts,
            })
          }
        />
      )}

      {activeArea === 'identifier' && (
        <IdentifierExplorerArea
          teacherMode={teacherMode}
          onPinIdentifierExample={(opts) =>
            handlePinSpecialExample({
              ...opts,
              valueKind: 'identifier',
            })
          }
        />
      )}

      {activeArea === 'textbook' && (
        <TextbookWorkspaceArea textbookPresets={textbookPresets} />
      )}
    </div>
  );
}
