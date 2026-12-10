import { useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Copy,
  Edit2,
  Image as ImageIcon,
  Plus,
  Save,
  Trash2,
} from 'lucide-react';
import { MathExpression, MathRenderer } from '../../../components/MathRenderer';
import MathTextEditor from '../../../components/MathTextEditor';
import MediaPickerModal from '../../../components/MediaPickerModal';
import { api } from '../../../lib/api';
import {
  cloneNumberLabPresets,
  DEFAULT_NUMBER_LAB_PRESETS,
  extractNumberLabPresets,
} from '../../../lib/numberLab';
import {
  TAXONOMY_LABELS,
  TAXONOMY_LEVELS,
  VISUALISATION_REGISTRY,
  type ExerciseItem,
  type ExerciseOption,
  type ExerciseQuestionType,
  type MediaAssetItem,
  type NumberLabPreset,
  type SectionItem,
  type TaxonomyLevel,
  type TopicContentBundle,
  type VisualisationImage,
  type WorkedExampleItem,
} from '../../../types/cms';
import NumberLabEditor from './NumberLabEditor';

type SectionTab = 'visualisation' | 'examples' | 'practice';

interface SectionContentEditorProps {
  bundle: TopicContentBundle;
  section: SectionItem;
  canMoveUp: boolean;
  canMoveDown: boolean;
  canDelete: boolean;
  mediaAssets: MediaAssetItem[];
  onRefresh: () => Promise<void>;
  onMoveSection: (dir: 'up' | 'down') => Promise<void>;
  onDeleteSection: (section: SectionItem) => void;
  onConfirmDelete: (
    title: string,
    message: string,
    onConfirm: () => Promise<void>
  ) => void;
}

export default function SectionContentEditor({
  bundle,
  section,
  canMoveUp,
  canMoveDown,
  canDelete,
  mediaAssets,
  onRefresh,
  onMoveSection,
  onDeleteSection,
  onConfirmDelete,
}: SectionContentEditorProps) {
  const [activeTab, setActiveTab] = useState<SectionTab>('visualisation');
  const [bannerMsg, setBannerMsg] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  // Section Metadata (always editable)
  const [secTitle, setSecTitle] = useState(section.title);
  const [secPurpose, setSecPurpose] = useState(section.purpose);
  const [secError, setSecError] = useState<string | null>(null);
  const [savingMeta, setSavingMeta] = useState(false);

  // Visualisation
  const [visKey, setVisKey] = useState(section.visualisationKey);
  const [visTitle, setVisTitle] = useState(section.visualisationTitle);
  const [visCaption, setVisCaption] = useState(section.visualisationCaption);
  const [visImages, setVisImages] = useState<VisualisationImage[]>(
    section.visualisationImages
  );
  const [nlPresets, setNlPresets] = useState<NumberLabPreset[]>(() => {
    const existing = extractNumberLabPresets(section.visualisationConfig);
    if (existing.length > 0) return existing;
    return section.visualisationKey === 'number-detective'
      ? cloneNumberLabPresets(DEFAULT_NUMBER_LAB_PRESETS)
      : [];
  });
  const [savingVis, setSavingVis] = useState(false);

  // Media Picker
  const [mediaModalTarget, setMediaModalTarget] = useState<
    null | 'visualisation' | 'example' | 'exercise'
  >(null);

  // Worked Examples Form State
  const [exFormOpen, setExFormOpen] = useState(false);
  const [editingExampleId, setEditingExampleId] = useState<string | null>(null);
  const [exTitle, setExTitle] = useState('');
  const [exQuestion, setExQuestion] = useState('');
  const [exMath, setExMath] = useState('');
  const [exImageUrl, setExImageUrl] = useState('');
  const [exSteps, setExSteps] = useState<string[]>(['']);
  const [exFinalAnswer, setExFinalAnswer] = useState('');

  // Practice Questions Form & Filter State
  const [practiceFilter, setPracticeFilter] = useState<'all' | TaxonomyLevel>(
    'all'
  );
  const [qFormOpen, setQFormOpen] = useState(false);
  const [editingExerciseId, setEditingExerciseId] = useState<string | null>(
    null
  );
  const [qTaxonomy, setQTaxonomy] = useState<TaxonomyLevel>(1);
  const [qTitle, setQTitle] = useState('');
  const [qType, setQType] = useState<ExerciseQuestionType>('numerical');
  const [qQuestion, setQQuestion] = useState('');
  const [qMath, setQMath] = useState('');
  const [qImageUrl, setQImageUrl] = useState('');
  const [qOptions, setQOptions] = useState<ExerciseOption[]>([
    { id: 'opt-1', label: '', value: 'A' },
    { id: 'opt-2', label: '', value: 'B' },
    { id: 'opt-3', label: '', value: 'C' },
    { id: 'opt-4', label: '', value: 'D' },
  ]);
  const [qCorrectAnswer, setQCorrectAnswer] = useState('');
  const [qExplanation, setQExplanation] = useState('');

  // Reset open sub-forms when switching to a different section
  useEffect(() => {
    setExFormOpen(false);
    setQFormOpen(false);
    setPracticeFilter('all');
    setFormError(null);
    setSecError(null);
    setBannerMsg(null);
  }, [section.id]);

  // Sync section fields whenever section identity or updatedAt changes
  useEffect(() => {
    setSecTitle(section.title);
    setSecPurpose(section.purpose);
    setVisKey(section.visualisationKey);
    setVisTitle(section.visualisationTitle);
    setVisCaption(section.visualisationCaption);
    setVisImages(section.visualisationImages);
    const existingNl = extractNumberLabPresets(section.visualisationConfig);
    if (existingNl.length > 0) {
      setNlPresets(existingNl);
    } else if (section.visualisationKey === 'number-detective') {
      setNlPresets(cloneNumberLabPresets(DEFAULT_NUMBER_LAB_PRESETS));
    } else {
      setNlPresets([]);
    }
  }, [section.id, section.updatedAt]);

  const showSavedNotice = (msg: string) => {
    setBannerMsg(msg);
    setTimeout(() => setBannerMsg(null), 3500);
  };

  const sectionWorkedExamples = useMemo(
    () => bundle.workedExamples.filter((w) => w.sectionId === section.id),
    [bundle.workedExamples, section.id]
  );

  const sectionPracticeQuestions = useMemo(
    () =>
      bundle.exercises
        .filter((e) => e.sectionId === section.id)
        .sort(
          (a, b) =>
            (a.taxonomyLevel || 1) - (b.taxonomyLevel || 1) ||
            a.displayOrder - b.displayOrder
        ),
    [bundle.exercises, section.id]
  );

  const filteredPracticeQuestions = useMemo(
    () =>
      practiceFilter === 'all'
        ? sectionPracticeQuestions
        : sectionPracticeQuestions.filter(
            (q) => (q.taxonomyLevel || 1) === practiceFilter
          ),
    [sectionPracticeQuestions, practiceFilter]
  );

  const handleTabChange = (nextTab: SectionTab) => {
    setActiveTab(nextTab);
    setFormError(null);
  };

  // --- Section Metadata Save ---
  const handleSaveSectionMeta = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedTitle = secTitle.trim();
    if (!trimmedTitle) {
      setSecError('Section title is required.');
      return;
    }
    setSavingMeta(true);
    setSecError(null);
    try {
      await api.updateSection(section.id, {
        title: trimmedTitle,
        purpose: secPurpose.trim(),
      });
      await onRefresh();
      showSavedNotice('Section saved.');
    } catch (err) {
      setSecError(err instanceof Error ? err.message : 'Failed to save section.');
    } finally {
      setSavingMeta(false);
    }
  };

  // --- Visualisation Handlers ---
  const handleVisKeyChange = (nextKey: string) => {
    setVisKey(nextKey);
    if (nextKey === 'number-detective' && nlPresets.length === 0) {
      setNlPresets(cloneNumberLabPresets(DEFAULT_NUMBER_LAB_PRESETS));
    }
  };

  const handleSaveVisualisation = async () => {
    setSavingVis(true);
    try {
      await api.updateSection(section.id, {
        visualisationKey: visKey,
        visualisationTitle: visTitle,
        visualisationCaption: visCaption,
        visualisationImages: visImages,
        visualisationConfig:
          visKey === 'number-detective'
            ? { presets: nlPresets }
            : section.visualisationConfig,
      });
      await onRefresh();
      showSavedNotice('Section saved.');
    } finally {
      setSavingVis(false);
    }
  };

  const moveVisImage = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= visImages.length) return;
    const copy = [...visImages];
    const [item] = copy.splice(idx, 1);
    copy.splice(target, 0, item);
    setVisImages(copy);
  };

  // --- Worked Examples Handlers ---
  const openCreateExample = () => {
    setFormError(null);
    setEditingExampleId(null);
    setExTitle('');
    setExQuestion('');
    setExMath('');
    setExImageUrl('');
    setExSteps(['']);
    setExFinalAnswer('');
    setExFormOpen(true);
  };

  const openEditExample = (ex: WorkedExampleItem) => {
    setFormError(null);
    setEditingExampleId(ex.id);
    setExTitle(ex.title);
    setExQuestion(ex.question);
    setExMath(ex.mathExpression);
    setExImageUrl(ex.imageUrl);
    setExSteps(ex.steps.length > 0 ? ex.steps : ['']);
    setExFinalAnswer(ex.finalAnswer);
    setExFormOpen(true);
  };

  const moveExampleStep = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= exSteps.length) return;
    const copy = [...exSteps];
    const [item] = copy.splice(idx, 1);
    copy.splice(target, 0, item);
    setExSteps(copy);
  };

  const saveExample = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!exTitle.trim() || !exQuestion.trim()) {
      setFormError(
        'Please enter both an example title and a problem statement.'
      );
      return;
    }
    setFormError(null);
    const cleanedSteps = exSteps.map((s) => s.trim()).filter(Boolean);
    if (editingExampleId) {
      await api.updateWorkedExample(editingExampleId, {
        title: exTitle,
        question: exQuestion,
        mathExpression: exMath,
        imageUrl: exImageUrl,
        steps: cleanedSteps,
        finalAnswer: exFinalAnswer,
      });
    } else {
      await api.createWorkedExample({
        topicId: bundle.topic.id,
        sectionId: section.id,
        title: exTitle,
        question: exQuestion,
        mathExpression: exMath,
        imageUrl: exImageUrl,
        steps: cleanedSteps,
        finalAnswer: exFinalAnswer,
      });
    }
    setExFormOpen(false);
    await onRefresh();
    showSavedNotice('Worked example saved.');
  };

  const moveExample = async (idx: number, dir: -1 | 1) => {
    const list = [...sectionWorkedExamples];
    const target = idx + dir;
    if (target < 0 || target >= list.length) return;
    const [item] = list.splice(idx, 1);
    list.splice(target, 0, item);
    await api.reorderWorkedExamples(list.map((x) => x.id));
    await onRefresh();
  };

  // --- Practice Questions Handlers ---
  const openCreatePractice = () => {
    setFormError(null);
    setEditingExerciseId(null);
    setQTaxonomy(practiceFilter === 'all' ? 1 : practiceFilter);
    setQTitle('');
    setQType('numerical');
    setQQuestion('');
    setQMath('');
    setQImageUrl('');
    setQOptions([
      { id: 'opt-1', label: '', value: 'A' },
      { id: 'opt-2', label: '', value: 'B' },
      { id: 'opt-3', label: '', value: 'C' },
      { id: 'opt-4', label: '', value: 'D' },
    ]);
    setQCorrectAnswer('');
    setQExplanation('');
    setQFormOpen(true);
  };

  const openEditPractice = (ex: ExerciseItem) => {
    setFormError(null);
    setEditingExerciseId(ex.id);
    setQTaxonomy(ex.taxonomyLevel || 1);
    setQTitle(ex.title || '');
    setQType(ex.questionType);
    setQQuestion(ex.question);
    setQMath(ex.mathExpression);
    setQImageUrl(ex.imageUrl);
    setQOptions(
      ex.options.length > 0
        ? ex.options
        : [
            { id: 'opt-1', label: '', value: 'A' },
            { id: 'opt-2', label: '', value: 'B' },
          ]
    );
    setQCorrectAnswer(ex.correctAnswer);
    setQExplanation(ex.explanation);
    setQFormOpen(true);
  };

  const moveExerciseOption = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= qOptions.length) return;
    const copy = [...qOptions];
    const [item] = copy.splice(idx, 1);
    copy.splice(target, 0, item);
    const relabeled = copy.map((opt, i) => ({
      ...opt,
      value: String.fromCharCode(65 + i),
    }));
    setQOptions(relabeled);
  };

  const savePracticeQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!qQuestion.trim()) {
      setFormError('Please enter a question prompt for this practice question.');
      return;
    }

    const cleanedOptions =
      qType === 'mcq'
        ? qOptions
            .filter((o) => o.label.trim())
            .map((o, idx) => ({
              id: o.id || `opt-${idx + 1}`,
              label: o.label.trim(),
              value: o.value.trim() || String.fromCharCode(65 + idx),
            }))
        : [];

    if (qType === 'mcq' && cleanedOptions.length < 2) {
      setFormError(
        'Please enter at least 2 multiple choice options before saving.'
      );
      return;
    }

    const correctAnswer =
      qType === 'mcq' && !qCorrectAnswer && cleanedOptions[0]
        ? cleanedOptions[0].value
        : qCorrectAnswer.trim();

    if (qType !== 'open' && !correctAnswer) {
      setFormError('Please provide the correct answer for this question.');
      return;
    }

    setFormError(null);
    if (editingExerciseId) {
      await api.updateExercise(editingExerciseId, {
        taxonomyLevel: qTaxonomy,
        title: qTitle.trim(),
        questionType: qType,
        question: qQuestion,
        mathExpression: qMath,
        imageUrl: qImageUrl,
        options: cleanedOptions,
        correctAnswer,
        explanation: qExplanation,
      });
    } else {
      await api.createExercise({
        topicId: bundle.topic.id,
        sectionId: section.id,
        taxonomyLevel: qTaxonomy,
        title: qTitle.trim() || undefined,
        questionType: qType,
        question: qQuestion,
        mathExpression: qMath,
        imageUrl: qImageUrl,
        options: cleanedOptions,
        correctAnswer,
        explanation: qExplanation,
      });
    }
    setQFormOpen(false);
    await onRefresh();
    showSavedNotice('Practice question saved.');
  };

  const movePracticeQuestion = async (question: ExerciseItem, dir: -1 | 1) => {
    const level = question.taxonomyLevel || 1;
    const levelList = sectionPracticeQuestions.filter(
      (q) => (q.taxonomyLevel || 1) === level
    );
    const idx = levelList.findIndex((q) => q.id === question.id);
    const target = idx + dir;
    if (idx === -1 || target < 0 || target >= levelList.length) return;
    const copy = [...levelList];
    const [item] = copy.splice(idx, 1);
    copy.splice(target, 0, item);
    await api.reorderExercises(copy.map((x) => x.id));
    await onRefresh();
  };

  const tabs: { id: SectionTab; label: string }[] = [
    { id: 'visualisation', label: 'Interactive Visualisation' },
    {
      id: 'examples',
      label: `Worked Examples (${sectionWorkedExamples.length})`,
    },
    {
      id: 'practice',
      label: `Practice (${sectionPracticeQuestions.length})`,
    },
  ];

  return (
    <div className="flex flex-col gap-5">
      {/* Section Header + Always-Editable Title & Purpose */}
      <form
        onSubmit={handleSaveSectionMeta}
        noValidate
        className="bg-[#0F1E36] border border-[#233B61] rounded-2xl p-5 flex flex-col gap-4"
      >
        <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-[#1E3659]">
          <div>
            <span className="text-[11px] font-mono uppercase tracking-wider text-sky-300">
              Section · {bundle.topic.title}
            </span>
            <h2 className="text-lg font-bold text-white mt-0.5">
              <MathRenderer content={section.title} inline />
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => void onMoveSection('up')}
              disabled={!canMoveUp}
              aria-label="Move up"
              title="Move up"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg bg-[#142847] border border-[#233E66] text-slate-200 hover:text-white disabled:opacity-40 cursor-pointer"
            >
              <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Move up</span>
            </button>
            <button
              type="button"
              onClick={() => void onMoveSection('down')}
              disabled={!canMoveDown}
              aria-label="Move down"
              title="Move down"
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg bg-[#142847] border border-[#233E66] text-slate-200 hover:text-white disabled:opacity-40 cursor-pointer"
            >
              <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Move down</span>
            </button>
            <button
              type="button"
              onClick={() => onDeleteSection(section)}
              disabled={!canDelete}
              title={
                canDelete
                  ? 'Delete section and its content'
                  : 'A topic must keep at least one section'
              }
              aria-label={`Delete section ${section.title}`}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg bg-[#142847] border border-[#233E66] text-rose-300 hover:bg-rose-500/15 hover:border-rose-400/50 disabled:opacity-40 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Delete</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex flex-col gap-1">
            <label
              htmlFor="cms-section-title"
              className="text-xs font-semibold text-sky-300"
            >
              Section Title
            </label>
            <input
              id="cms-section-title"
              type="text"
              value={secTitle}
              onChange={(e) => setSecTitle(e.target.value)}
              placeholder="e.g., Reflections Across Axes"
              className="px-3 py-2 text-sm bg-[#0B172A] border border-[#233E66] rounded-lg text-white focus:outline-none focus:border-teal-400"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label
              htmlFor="cms-section-purpose"
              className="text-xs font-semibold text-sky-300"
            >
              One-line Purpose (Shown to Learners)
            </label>
            <input
              id="cms-section-purpose"
              type="text"
              value={secPurpose}
              onChange={(e) => setSecPurpose(e.target.value)}
              placeholder="e.g., Discover how reflecting points changes their coordinates."
              className="px-3 py-2 text-sm bg-[#0B172A] border border-[#233E66] rounded-lg text-white focus:outline-none focus:border-teal-400"
            />
          </div>
        </div>

        {secError && (
          <div className="text-xs text-rose-300 bg-rose-500/15 border border-rose-400/40 rounded-lg px-3 py-2">
            {secError}
          </div>
        )}

        <div>
          <button
            type="submit"
            disabled={savingMeta}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold rounded-lg bg-teal-600 hover:bg-teal-500 text-white cursor-pointer"
          >
            <Save className="w-4 h-4" aria-hidden="true" />
            <span>{savingMeta ? 'Saving...' : 'Save'}</span>
          </button>
        </div>
      </form>

      {bannerMsg && (
        <div
          role="status"
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500/15 border border-emerald-400/50 text-xs font-medium text-emerald-200"
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{bannerMsg}</span>
        </div>
      )}

      {/* 6 Section Content Tabs */}
      <nav
        aria-label="Section content tabs"
        className="flex flex-wrap items-center gap-1.5 bg-[#0F1E36] border border-[#233B61] rounded-xl p-2"
      >
        {tabs.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleTabChange(tab.id)}
              aria-current={active ? 'page' : undefined}
              className={`px-3 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                active
                  ? 'bg-teal-500/20 border-teal-400/60 text-teal-100 font-semibold'
                  : 'border-transparent text-slate-300 hover:text-white hover:bg-[#142847]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </nav>

      {/* TAB 1: INTERACTIVE VISUALISATION */}
      {activeTab === 'visualisation' && (
        <section
          aria-labelledby="editor-sec-vis"
          className="bg-[#0F1E36] border border-[#233B61] rounded-2xl p-5 flex flex-col gap-5"
        >
          <div>
            <h3
              id="editor-sec-vis"
              className="text-base font-semibold text-white"
            >
              Interactive Visualisation
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Configure the interactive simulation module, learner guidance
              caption, and supporting diagram images for this section.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1">
              <label
                htmlFor="vis-component-select"
                className="text-xs font-semibold text-sky-300"
              >
                Reusable Interactive Visualisation Component
              </label>
              <select
                id="vis-component-select"
                value={visKey}
                onChange={(e) => handleVisKeyChange(e.target.value)}
                className="px-3 py-2 text-sm bg-[#0B172A] border border-[#233E66] rounded-lg text-white focus:outline-none focus:border-teal-400"
              >
                {VISUALISATION_REGISTRY.map((opt) => (
                  <option key={opt.key || 'none'} value={opt.key}>
                    {opt.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label
                htmlFor="vis-title-input"
                className="text-xs font-semibold text-sky-300"
              >
                Visualisation Title (Optional)
              </label>
              <input
                id="vis-title-input"
                type="text"
                value={visTitle}
                onChange={(e) => setVisTitle(e.target.value)}
                placeholder="e.g., Interactive Cartesian Plane"
                className="px-3 py-2 text-sm bg-[#0B172A] border border-[#233E66] rounded-lg text-white focus:outline-none focus:border-teal-400"
              />
            </div>
          </div>

          {visKey === 'number-detective' && (
            <NumberLabEditor
              presets={nlPresets}
              onChange={setNlPresets}
              onSaveSection={handleSaveVisualisation}
              saving={savingVis}
            />
          )}

          <MathTextEditor
            id="vis-caption-input"
            label="Visualisation Instructions / Caption (Optional)"
            value={visCaption}
            onChange={setVisCaption}
            rows={3}
            placeholder="Add guidance or key observations below the interactive visualisation..."
          />

          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-sky-300">
                Supporting Diagrams &amp; Images ({visImages.length})
              </span>
              <button
                type="button"
                onClick={() => setMediaModalTarget('visualisation')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#142847] border border-[#233E66] text-teal-200 hover:border-teal-400/60 cursor-pointer"
              >
                <ImageIcon className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Add / Upload Image</span>
              </button>
            </div>

            {visImages.length === 0 ? (
              <p className="text-xs text-slate-400 bg-[#0B172A]/60 border border-dashed border-[#233B61] rounded-xl p-4">
                No supporting diagram images attached yet.
              </p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {visImages.map((img, idx) => (
                  <div
                    key={img.id}
                    className="bg-[#0B172A] border border-[#233E66] rounded-xl p-3 flex flex-col gap-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-mono text-teal-300">
                        Diagram {idx + 1}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => moveVisImage(idx, -1)}
                          disabled={idx === 0}
                          aria-label={`Move diagram ${idx + 1} up`}
                          className="p-1 rounded bg-[#142847] border border-[#233E66] text-slate-300 disabled:opacity-40 cursor-pointer"
                        >
                          <ArrowUp className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveVisImage(idx, 1)}
                          disabled={idx === visImages.length - 1}
                          aria-label={`Move diagram ${idx + 1} down`}
                          className="p-1 rounded bg-[#142847] border border-[#233E66] text-slate-300 disabled:opacity-40 cursor-pointer"
                        >
                          <ArrowDown className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setVisImages((prev) =>
                              prev.filter((item) => item.id !== img.id)
                            )
                          }
                          aria-label={`Delete diagram ${idx + 1}`}
                          className="p-1 rounded bg-[#142847] border border-[#233E66] text-slate-400 hover:text-rose-300 cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>

                    <img
                      src={img.url}
                      alt={img.alt}
                      referrerPolicy="no-referrer"
                      className="h-36 object-contain bg-[#07101E] rounded-lg p-1"
                    />

                    <input
                      type="text"
                      value={img.alt}
                      onChange={(e) => {
                        const next = [...visImages];
                        next[idx] = { ...img, alt: e.target.value };
                        setVisImages(next);
                      }}
                      placeholder="Image alt description"
                      aria-label={`Diagram ${idx + 1} alt text`}
                      className="px-2.5 py-1.5 text-xs bg-[#0F1E36] border border-[#233B61] rounded-lg text-white"
                    />

                    <MathTextEditor
                      id={`vis-img-cap-${img.id}`}
                      label="Diagram Caption"
                      value={img.caption}
                      onChange={(captionVal) => {
                        const next = [...visImages];
                        next[idx] = { ...img, caption: captionVal };
                        setVisImages(next);
                      }}
                      compact
                      placeholder="Diagram caption (ordinary text or $...$ math)"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          <div>
            <button
              type="button"
              onClick={() => void handleSaveVisualisation()}
              disabled={savingVis}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold rounded-lg bg-teal-600 hover:bg-teal-500 text-white cursor-pointer"
            >
              <Save className="w-4 h-4" aria-hidden="true" />
              <span>
                {savingVis ? 'Saving...' : 'Save Visualisation Settings'}
              </span>
            </button>
          </div>
        </section>
      )}

      {/* TAB 2: WORKED EXAMPLES */}
      {activeTab === 'examples' && (
        <section
          aria-labelledby="editor-sec-examples"
          className="flex flex-col gap-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3
                id="editor-sec-examples"
                className="text-base font-semibold text-white"
              >
                Worked Examples
              </h3>
              <p className="text-xs text-slate-400">
                Add, edit, reorder, duplicate, or remove step-by-step worked
                examples for this section.
              </p>
            </div>
            <button
              type="button"
              onClick={openCreateExample}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-teal-600 hover:bg-teal-500 text-white cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Add Worked Example</span>
            </button>
          </div>

          {exFormOpen && (
            <form
              onSubmit={saveExample}
              noValidate
              className="bg-[#0F1E36] border border-teal-400/40 rounded-2xl p-5 flex flex-col gap-4"
            >
              <h4 className="text-sm font-semibold text-white">
                {editingExampleId
                  ? 'Edit Worked Example'
                  : 'New Worked Example'}
              </h4>

              <MathTextEditor
                id="ex-title"
                label="Example Title"
                value={exTitle}
                onChange={setExTitle}
                compact
                placeholder="e.g., Reflecting a rectangle across the x-axis or \(90^\circ\) rotation"
              />

              <MathTextEditor
                id="ex-question"
                label="Problem Statement"
                value={exQuestion}
                onChange={setExQuestion}
                rows={3}
                placeholder="Write the worked example problem using ordinary text and optional $...$ math..."
              />

              <MathTextEditor
                id="ex-math"
                label="Display Equation / Math Expression (Optional)"
                value={exMath}
                onChange={setExMath}
                singleExpression
                placeholder="e.g., (x, y) \rightarrow (x, -y)"
              />

              <div className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-sky-300">
                  Diagram Image (Optional)
                </span>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setMediaModalTarget('example')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-[#142847] border border-[#233E66] text-sky-200 cursor-pointer"
                  >
                    <ImageIcon className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{exImageUrl ? 'Change Image' : 'Attach Image'}</span>
                  </button>
                  {exImageUrl && (
                    <button
                      type="button"
                      onClick={() => setExImageUrl('')}
                      className="text-xs text-rose-300 cursor-pointer"
                    >
                      Remove Image
                    </button>
                  )}
                </div>
                {exImageUrl && (
                  <img
                    src={exImageUrl}
                    alt="Worked example diagram"
                    referrerPolicy="no-referrer"
                    className="max-h-40 object-contain rounded-lg bg-[#0B172A] p-2 self-start"
                  />
                )}
              </div>

              <div className="flex flex-col gap-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-sky-300">
                    Solution Steps ({exSteps.length})
                  </span>
                  <button
                    type="button"
                    onClick={() => setExSteps((prev) => [...prev, ''])}
                    className="text-xs font-semibold text-teal-300 hover:text-teal-200 cursor-pointer"
                  >
                    + Add Step
                  </button>
                </div>
                {exSteps.map((step, sIdx) => (
                  <div
                    key={sIdx}
                    className="bg-[#0B172A]/60 border border-[#1E3659] rounded-xl p-3 flex flex-col gap-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-mono text-teal-300">
                        Step {sIdx + 1}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => moveExampleStep(sIdx, -1)}
                          disabled={sIdx === 0}
                          aria-label={`Move step ${sIdx + 1} up`}
                          className="p-1 rounded bg-[#142847] border border-[#233E66] text-slate-300 disabled:opacity-40 cursor-pointer"
                        >
                          <ArrowUp className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveExampleStep(sIdx, 1)}
                          disabled={sIdx === exSteps.length - 1}
                          aria-label={`Move step ${sIdx + 1} down`}
                          className="p-1 rounded bg-[#142847] border border-[#233E66] text-slate-300 disabled:opacity-40 cursor-pointer"
                        >
                          <ArrowDown className="w-3 h-3" />
                        </button>
                        {exSteps.length > 1 && (
                          <button
                            type="button"
                            onClick={() =>
                              setExSteps((prev) =>
                                prev.filter((_, i) => i !== sIdx)
                              )
                            }
                            aria-label={`Remove step ${sIdx + 1}`}
                            className="p-1 rounded bg-[#142847] border border-[#233E66] text-slate-400 hover:text-rose-300 cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    </div>

                    <MathTextEditor
                      id={`ex-step-${sIdx}`}
                      label={`Step ${sIdx + 1} Explanation`}
                      value={step}
                      onChange={(val) => {
                        const next = [...exSteps];
                        next[sIdx] = val;
                        setExSteps(next);
                      }}
                      compact
                      placeholder={`Enter step ${sIdx + 1} (ordinary text or $...$ math)`}
                    />
                  </div>
                ))}
              </div>

              <MathTextEditor
                id="ex-final"
                label="Final Answer"
                value={exFinalAnswer}
                onChange={setExFinalAnswer}
                rows={2}
                placeholder="e.g., $A'(1, -3)$"
              />

              {formError && (
                <div className="text-xs text-rose-300 bg-rose-500/15 border border-rose-400/40 rounded-lg px-3 py-2">
                  {formError}
                </div>
              )}

              <div className="flex items-center gap-2">
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-semibold rounded-lg bg-teal-600 hover:bg-teal-500 text-white cursor-pointer"
                >
                  Save Worked Example
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setExFormOpen(false);
                    setFormError(null);
                  }}
                  className="px-4 py-2 text-sm font-medium rounded-lg bg-[#142847] border border-[#233E66] text-slate-200 cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          {sectionWorkedExamples.length === 0 ? (
            <div className="bg-[#0F1E36] border border-dashed border-[#233B61] rounded-xl p-6 text-center text-sm text-slate-400">
              No worked examples added yet. Click &ldquo;Add Worked
              Example&rdquo; above to create one.
            </div>
          ) : (
            sectionWorkedExamples.map((ex, idx) => (
              <div
                key={ex.id}
                className="bg-[#0F1E36] border border-[#233B61] rounded-xl p-4 flex flex-col gap-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <span className="text-xs font-mono text-teal-300">
                      Example {idx + 1}
                    </span>
                    <h4 className="text-base font-semibold text-white">
                      <MathRenderer content={ex.title} inline />
                    </h4>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => void moveExample(idx, -1)}
                      disabled={idx === 0}
                      aria-label={`Move worked example ${idx + 1} up`}
                      className="p-1.5 rounded-lg bg-[#142847] border border-[#233E66] text-slate-300 disabled:opacity-40 cursor-pointer"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void moveExample(idx, 1)}
                      disabled={idx === sectionWorkedExamples.length - 1}
                      aria-label={`Move worked example ${idx + 1} down`}
                      className="p-1.5 rounded-lg bg-[#142847] border border-[#233E66] text-slate-300 disabled:opacity-40 cursor-pointer"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => openEditExample(ex)}
                      aria-label={`Edit worked example ${ex.title}`}
                      className="p-1.5 rounded-lg bg-[#142847] border border-[#233E66] text-sky-300 cursor-pointer"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await api.duplicateWorkedExample(ex.id);
                        await onRefresh();
                      }}
                      aria-label={`Duplicate worked example ${ex.title}`}
                      className="p-1.5 rounded-lg bg-[#142847] border border-[#233E66] text-slate-300 cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onConfirmDelete(
                          `Delete Worked Example "${ex.title}"`,
                          'Remove this worked example?',
                          async () => {
                            await api.deleteWorkedExample(ex.id);
                            await onRefresh();
                          }
                        )
                      }
                      aria-label={`Delete worked example ${ex.title}`}
                      className="p-1.5 rounded-lg bg-[#142847] border border-[#233E66] text-slate-400 hover:text-rose-300 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="text-sm text-slate-200">
                  <MathRenderer content={ex.question} />
                </div>
                {ex.mathExpression && (
                  <MathExpression
                    expression={ex.mathExpression}
                    displayMode
                  />
                )}
                {(ex.steps.length > 0 || ex.finalAnswer) && (
                  <div className="text-xs text-slate-300 flex flex-wrap items-baseline gap-1.5">
                    <span className="font-mono text-slate-400">
                      {ex.steps.length} solution step
                      {ex.steps.length === 1 ? '' : 's'}
                    </span>
                    {ex.finalAnswer && (
                      <span className="inline-flex flex-wrap items-baseline gap-1 text-teal-300">
                        <span className="font-mono text-slate-400">
                          · Answer:
                        </span>
                        <MathRenderer content={ex.finalAnswer} inline />
                      </span>
                    )}
                  </div>
                )}
              </div>
            ))
          )}
        </section>
      )}

      {/* TAB 3: PRACTICE */}
      {activeTab === 'practice' && (
        <section
          aria-labelledby="editor-sec-practice"
          className="flex flex-col gap-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3
                id="editor-sec-practice"
                className="text-base font-semibold text-white"
              >
                Practice
              </h3>
              <p className="text-xs text-slate-400">
                Manage practice questions sorted by CAPS Mathematical Literacy
                taxonomy level for this section.
              </p>
            </div>

            <button
              type="button"
              onClick={openCreatePractice}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-teal-600 hover:bg-teal-500 text-white cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Add Question</span>
            </button>
          </div>

          {/* Taxonomy Filter Buttons */}
          <div
            role="group"
            aria-label="Filter practice questions by taxonomy level"
            className="flex flex-wrap items-center gap-1.5"
          >
            <button
              type="button"
              onClick={() => setPracticeFilter('all')}
              aria-pressed={practiceFilter === 'all'}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                practiceFilter === 'all'
                  ? 'bg-teal-500/20 border-teal-400/60 text-teal-100 font-semibold'
                  : 'bg-[#0B172A] border-[#233E66] text-slate-300 hover:text-white'
              }`}
            >
              All ({sectionPracticeQuestions.length})
            </button>
            {TAXONOMY_LEVELS.map((lvl) => {
              const count = sectionPracticeQuestions.filter(
                (q) => (q.taxonomyLevel || 1) === lvl
              ).length;
              const active = practiceFilter === lvl;
              return (
                <button
                  key={lvl}
                  type="button"
                  onClick={() => setPracticeFilter(lvl)}
                  aria-pressed={active}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                    active
                      ? 'bg-teal-500/20 border-teal-400/60 text-teal-100 font-semibold'
                      : 'bg-[#0B172A] border-[#233E66] text-slate-300 hover:text-white'
                  }`}
                >
                  {TAXONOMY_LABELS[lvl]} ({count})
                </button>
              );
            })}
          </div>

          {qFormOpen && (
            <form
              onSubmit={savePracticeQuestion}
              noValidate
              className="bg-[#0F1E36] border border-teal-400/40 rounded-2xl p-5 flex flex-col gap-4"
            >
              <h4 className="text-sm font-semibold text-white">
                {editingExerciseId
                  ? 'Edit Practice Question'
                  : 'New Practice Question'}
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="q-taxonomy"
                    className="text-xs font-semibold text-sky-300"
                  >
                    Taxonomy Level
                  </label>
                  <select
                    id="q-taxonomy"
                    required
                    value={qTaxonomy}
                    onChange={(e) =>
                      setQTaxonomy(Number(e.target.value) as TaxonomyLevel)
                    }
                    className="px-3 py-2 text-sm bg-[#0B172A] border border-[#233E66] rounded-lg text-white"
                  >
                    {TAXONOMY_LEVELS.map((lvl) => (
                      <option key={lvl} value={lvl}>
                        {TAXONOMY_LABELS[lvl]}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col gap-1">
                  <label
                    htmlFor="q-type"
                    className="text-xs font-semibold text-sky-300"
                  >
                    Question Type
                  </label>
                  <select
                    id="q-type"
                    value={qType}
                    onChange={(e) =>
                      setQType(e.target.value as ExerciseQuestionType)
                    }
                    className="px-3 py-2 text-sm bg-[#0B172A] border border-[#233E66] rounded-lg text-white"
                  >
                    <option value="numerical">Numerical</option>
                    <option value="text">Text</option>
                    <option value="mcq">Multiple Choice (MCQ)</option>
                    <option value="open">
                      Open answer (learner compares with model answer)
                    </option>
                  </select>
                </div>
              </div>

              <MathTextEditor
                id="q-title"
                label="Title (Optional)"
                value={qTitle}
                onChange={setQTitle}
                compact
                placeholder="e.g., Comparing monthly tariffs"
              />

              <MathTextEditor
                id="q-question"
                label="Question Prompt"
                value={qQuestion}
                onChange={setQQuestion}
                rows={3}
                placeholder="Write the practice question using ordinary text and optional $...$ math..."
              />

              <MathTextEditor
                id="q-math"
                label="Math Expression (Optional)"
                value={qMath}
                onChange={setQMath}
                singleExpression
                placeholder="e.g., 2x + 5 = 17"
              />

              <div className="flex flex-col gap-1.5">
                <span className="text-xs font-semibold text-sky-300">
                  Diagram Image (Optional)
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setMediaModalTarget('exercise')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-[#142847] border border-[#233E66] text-sky-200 cursor-pointer"
                  >
                    <ImageIcon className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{qImageUrl ? 'Change Image' : 'Attach Image'}</span>
                  </button>
                  {qImageUrl && (
                    <button
                      type="button"
                      onClick={() => setQImageUrl('')}
                      className="text-xs text-rose-300 cursor-pointer"
                    >
                      Remove Image
                    </button>
                  )}
                </div>
                {qImageUrl && (
                  <img
                    src={qImageUrl}
                    alt="Practice question diagram"
                    referrerPolicy="no-referrer"
                    className="max-h-40 object-contain rounded-lg bg-[#0B172A] p-2 self-start"
                  />
                )}
              </div>

              {qType === 'mcq' && (
                <div className="flex flex-col gap-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-sky-300">
                      Multiple Choice Options
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setQOptions((prev) => [
                          ...prev,
                          {
                            id: `opt-${Date.now()}`,
                            label: '',
                            value: String.fromCharCode(65 + prev.length),
                          },
                        ])
                      }
                      className="text-xs font-semibold text-teal-300 cursor-pointer"
                    >
                      + Add Option
                    </button>
                  </div>
                  {qOptions.map((opt, idx) => (
                    <div
                      key={opt.id}
                      className="bg-[#0B172A]/60 border border-[#1E3659] rounded-xl p-3 flex flex-col gap-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-mono text-teal-300">
                          Option {opt.value}
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => moveExerciseOption(idx, -1)}
                            disabled={idx === 0}
                            aria-label={`Move option ${opt.value} up`}
                            className="p-1 rounded bg-[#142847] border border-[#233E66] text-slate-300 disabled:opacity-40 cursor-pointer"
                          >
                            <ArrowUp className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveExerciseOption(idx, 1)}
                            disabled={idx === qOptions.length - 1}
                            aria-label={`Move option ${opt.value} down`}
                            className="p-1 rounded bg-[#142847] border border-[#233E66] text-slate-300 disabled:opacity-40 cursor-pointer"
                          >
                            <ArrowDown className="w-3 h-3" />
                          </button>
                          {qOptions.length > 2 && (
                            <button
                              type="button"
                              onClick={() =>
                                setQOptions((prev) =>
                                  prev
                                    .filter((_, i) => i !== idx)
                                    .map((item, newIdx) => ({
                                      ...item,
                                      value: String.fromCharCode(65 + newIdx),
                                    }))
                                )
                              }
                              aria-label={`Remove option ${opt.value}`}
                              className="p-1 rounded bg-[#142847] border border-[#233E66] text-slate-400 hover:text-rose-300 cursor-pointer"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                      </div>

                      <MathTextEditor
                        id={`q-opt-${opt.id}`}
                        label={`Option ${opt.value} Text`}
                        value={opt.label}
                        onChange={(val) => {
                          const next = [...qOptions];
                          next[idx] = { ...opt, label: val };
                          setQOptions(next);
                        }}
                        compact
                        placeholder={`Option ${opt.value} (ordinary text or $...$ math)`}
                      />
                    </div>
                  ))}
                </div>
              )}

              <div className="flex flex-col gap-1">
                {qType === 'mcq' ? (
                  <>
                    <label
                      htmlFor="q-correct"
                      className="text-xs font-semibold text-sky-300"
                    >
                      Correct Answer Option
                    </label>
                    <select
                      id="q-correct"
                      value={qCorrectAnswer}
                      onChange={(e) => setQCorrectAnswer(e.target.value)}
                      className="px-3 py-2 text-sm bg-[#0B172A] border border-[#233E66] rounded-lg text-white"
                    >
                      <option value="">Select correct option</option>
                      {qOptions
                        .filter((o) => o.label.trim())
                        .map((o) => (
                          <option key={o.id} value={o.value}>
                            {o.value}: {o.label}
                          </option>
                        ))}
                    </select>
                  </>
                ) : (
                  <MathTextEditor
                    id="q-correct"
                    label={qType === 'open' ? 'Model answer' : 'Correct Answer'}
                    value={qCorrectAnswer}
                    onChange={setQCorrectAnswer}
                    compact={qType !== 'open'}
                    rows={qType === 'open' ? 2 : undefined}
                    placeholder={
                      qType === 'open'
                        ? 'Enter the model answer (ordinary text or $...$ math)...'
                        : qType === 'numerical'
                          ? 'e.g., 6'
                          : 'e.g., (3, -2) or reflection across y-axis'
                    }
                  />
                )}
              </div>

              <MathTextEditor
                id="q-explanation"
                label="Worked Explanation"
                value={qExplanation}
                onChange={setQExplanation}
                rows={3}
                placeholder="Explain how to arrive at the answer..."
              />

              {formError && (
                <div className="text-xs text-rose-300 bg-rose-500/15 border border-rose-400/40 rounded-lg px-3 py-2">
                  {formError}
                </div>
              )}

              <div className="flex items-center gap-2">
                <button
                  type="submit"
                  className="px-4 py-2 text-sm font-semibold rounded-lg bg-teal-600 hover:bg-teal-500 text-white cursor-pointer"
                >
                  Save Practice Question
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setQFormOpen(false);
                    setFormError(null);
                  }}
                  className="px-4 py-2 text-sm font-medium rounded-lg bg-[#142847] border border-[#233E66] text-slate-200 cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          {filteredPracticeQuestions.length === 0 ? (
            <div className="bg-[#0F1E36] border border-dashed border-[#233B61] rounded-xl p-6 text-center text-sm text-slate-400">
              {practiceFilter === 'all'
                ? 'No practice questions added yet. Click "Add Question" above to create one.'
                : `No ${TAXONOMY_LABELS[practiceFilter]} questions added yet.`}
            </div>
          ) : (
            filteredPracticeQuestions.map((ex, idx) => {
              const lvl = ex.taxonomyLevel || 1;
              const sameLevelList = sectionPracticeQuestions.filter(
                (q) => (q.taxonomyLevel || 1) === lvl
              );
              const idxInLevel = sameLevelList.findIndex((q) => q.id === ex.id);
              const canMoveUpInLevel = idxInLevel > 0;
              const canMoveDownInLevel =
                idxInLevel !== -1 && idxInLevel < sameLevelList.length - 1;

              return (
                <div
                  key={ex.id}
                  className="bg-[#0F1E36] border border-[#233B61] rounded-xl p-4 flex flex-col gap-2.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-mono text-teal-300 font-semibold">
                        {TAXONOMY_LABELS[lvl]}
                      </span>
                      <span className="text-slate-500" aria-hidden="true">
                        ·
                      </span>
                      <span className="font-mono text-sky-300">
                        Q{idx + 1} ·{' '}
                        {ex.questionType === 'open'
                          ? 'OPEN ANSWER'
                          : ex.questionType.toUpperCase()}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => void movePracticeQuestion(ex, -1)}
                        disabled={!canMoveUpInLevel}
                        aria-label={`Move practice question ${idx + 1} up`}
                        title={
                          canMoveUpInLevel
                            ? 'Move up within taxonomy level'
                            : 'Already first in this taxonomy level'
                        }
                        className="p-1.5 rounded-lg bg-[#142847] border border-[#233E66] text-slate-300 disabled:opacity-40 cursor-pointer"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void movePracticeQuestion(ex, 1)}
                        disabled={!canMoveDownInLevel}
                        aria-label={`Move practice question ${idx + 1} down`}
                        title={
                          canMoveDownInLevel
                            ? 'Move down within taxonomy level'
                            : 'Already last in this taxonomy level'
                        }
                        className="p-1.5 rounded-lg bg-[#142847] border border-[#233E66] text-slate-300 disabled:opacity-40 cursor-pointer"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => openEditPractice(ex)}
                        aria-label={`Edit practice question ${idx + 1}`}
                        className="p-1.5 rounded-lg bg-[#142847] border border-[#233E66] text-sky-300 cursor-pointer"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await api.duplicateExercise(ex.id);
                          await onRefresh();
                        }}
                        aria-label={`Duplicate practice question ${idx + 1}`}
                        className="p-1.5 rounded-lg bg-[#142847] border border-[#233E66] text-slate-300 cursor-pointer"
                      >
                        <Copy className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onConfirmDelete(
                            'Delete Practice Question',
                            'Remove this practice question?',
                            async () => {
                              await api.deleteExercise(ex.id);
                              await onRefresh();
                            }
                          )
                        }
                        aria-label={`Delete practice question ${idx + 1}`}
                        className="p-1.5 rounded-lg bg-[#142847] border border-[#233E66] text-slate-400 hover:text-rose-300 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {ex.title && (
                    <h4 className="text-sm font-semibold text-white">
                      <MathRenderer content={ex.title} inline />
                    </h4>
                  )}

                  <div className="text-sm text-white">
                    <MathRenderer content={ex.question} />
                  </div>
                  {ex.mathExpression && (
                    <MathExpression
                      expression={ex.mathExpression}
                      displayMode
                    />
                  )}
                  {ex.correctAnswer && (
                    <div className="text-xs text-emerald-300 flex flex-wrap items-baseline gap-1.5">
                      <span className="font-mono">
                        {ex.questionType === 'open'
                          ? 'Model answer:'
                          : 'Answer:'}
                      </span>
                      <MathRenderer content={ex.correctAnswer} inline />
                    </div>
                  )}
                  {ex.explanation && (
                    <div className="text-xs text-slate-400">
                      Explanation included
                    </div>
                  )}
                </div>
              );
            })
          )}
        </section>
      )}

      {/* Media Picker Modal */}
      <MediaPickerModal
        isOpen={mediaModalTarget !== null}
        assets={mediaAssets}
        onClose={() => setMediaModalTarget(null)}
        onAssetsChanged={onRefresh}
        onSelect={(asset) => {
          if (mediaModalTarget === 'visualisation') {
            setVisImages((prev) => [
              ...prev,
              {
                id: asset.id + '-' + Date.now(),
                url: asset.url,
                alt: asset.altText || asset.originalName,
                caption: '',
              },
            ]);
          } else if (mediaModalTarget === 'example') {
            setExImageUrl(asset.url);
          } else if (mediaModalTarget === 'exercise') {
            setQImageUrl(asset.url);
          }
        }}
      />
    </div>
  );
}
