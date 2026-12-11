import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  Eye,
  Image as ImageIcon,
  Plus,
  Save,
  Trash2,
  Wrench,
} from 'lucide-react';
import MathTextEditor from '../../../components/MathTextEditor';
import MediaPickerModal from '../../../components/MediaPickerModal';
import { api } from '../../../lib/api';
import {
  cloneNumberLabPresets,
  DEFAULT_NUMBER_LAB_PRESETS,
  extractNumberLabPresets,
} from '../../../lib/numberLab';
import {
  VISUALISATION_REGISTRY,
  type CategoryItem,
  type GradeItem,
  type MediaAssetItem,
  type NumberLabPreset,
  type SectionItem,
  type SubjectItem,
  type TopicContentBundle,
  type TopicItem,
  type TopicStatus,
  type TopicToolConfig,
} from '../../../types/cms';
import NumberLabEditor from './NumberLabEditor';
import { FUNCTION_TYPE_LIST, type FunctionType } from '../../../lib/functionsExplorer';

function useSavedBanner(entityId: string | undefined) {
  const [savedMsg, setSavedMsg] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    setSavedMsg(null);
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, [entityId]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const showSavedNotice = (msg: string) => {
    setSavedMsg(msg);
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      setSavedMsg(null);
      timerRef.current = null;
    }, 3500);
  };

  return { savedMsg, showSavedNotice };
}

interface ToolbarActionsProps {
  canMoveUp: boolean;
  canMoveDown: boolean;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onDelete: () => void;
  deleteLabel: string;
  extraActions?: React.ReactNode;
}

function EditorHeaderActions({
  canMoveUp,
  canMoveDown,
  onMoveUp,
  onMoveDown,
  onDelete,
  deleteLabel,
  extraActions,
}: ToolbarActionsProps) {
  return (
    <div className="flex flex-wrap items-center gap-1.5 shrink-0">
      {extraActions}
      <button
        type="button"
        onClick={onMoveUp}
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
        onClick={onMoveDown}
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
        onClick={onDelete}
        aria-label={deleteLabel}
        title={deleteLabel}
        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg bg-[#142847] border border-[#233E66] text-rose-300 hover:bg-rose-500/15 hover:border-rose-400/50 cursor-pointer"
      >
        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
        <span>Delete</span>
      </button>
    </div>
  );
}

/* =========================== SUBJECT PANEL =========================== */
interface SubjectEditorPanelProps {
  subject: SubjectItem | null;
  canMoveUp: boolean;
  canMoveDown: boolean;
  onMove: (dir: -1 | 1) => Promise<void>;
  onSaved: (subject: SubjectItem, isNew: boolean) => Promise<void>;
  onDelete: (subject: SubjectItem) => void;
  onCancelCreate?: () => void;
}

export function SubjectEditorPanel({
  subject,
  canMoveUp,
  canMoveDown,
  onMove,
  onSaved,
  onDelete,
  onCancelCreate,
}: SubjectEditorPanelProps) {
  const isNew = subject === null;
  const [name, setName] = useState(subject?.name || '');
  const [shortName, setShortName] = useState(subject?.shortName || '');
  const [label, setLabel] = useState(subject?.label || '');
  const [description, setDescription] = useState(subject?.description || '');
  const [isActive, setIsActive] = useState(subject?.isActive ?? true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { savedMsg, showSavedNotice } = useSavedBanner(subject?.id);

  useEffect(() => {
    setName(subject?.name || '');
    setShortName(subject?.shortName || '');
    setLabel(subject?.label || '');
    setDescription(subject?.description || '');
    setIsActive(subject?.isActive ?? true);
    setError(null);
  }, [subject?.id, subject?.updatedAt]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Subject name is required.');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      let result: SubjectItem;
      if (isNew) {
        result = await api.createSubject({
          name,
          shortName: shortName || name,
          label: label || name,
          description,
          isActive,
        });
      } else {
        result = await api.updateSubject(subject.id, {
          name,
          shortName: shortName || name,
          label: label || name,
          description,
          isActive,
        });
        showSavedNotice('Subject saved.');
      }
      await onSaved(result, isNew);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-[#0F1E36] border border-[#233B61] rounded-2xl p-5 flex flex-col gap-4"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-[#1E3659]">
        <div>
          <span className="text-[11px] font-mono uppercase tracking-wider text-teal-300">
            {isNew ? 'Create Subject' : 'Subject'}
          </span>
          <h2 className="text-lg font-bold text-white mt-0.5">
            {isNew ? 'New Subject' : subject.label || subject.name}
          </h2>
        </div>

        {!isNew && (
          <EditorHeaderActions
            canMoveUp={canMoveUp}
            canMoveDown={canMoveDown}
            onMoveUp={() => void onMove(-1)}
            onMoveDown={() => void onMove(1)}
            onDelete={() => onDelete(subject)}
            deleteLabel={`Delete ${subject.name}`}
          />
        )}
      </div>

      {savedMsg && (
        <div
          role="status"
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500/15 border border-emerald-400/50 text-xs font-medium text-emerald-200"
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{savedMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="flex flex-col gap-1">
          <label htmlFor="subj-name" className="text-xs font-semibold text-sky-300">
            Subject Name
          </label>
          <input
            id="subj-name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., Technical Mathematics"
            className="px-3 py-2 text-sm bg-[#0B172A] border border-[#233E66] rounded-lg text-white focus:outline-none focus:border-teal-400"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="subj-short" className="text-xs font-semibold text-sky-300">
            Short Name
          </label>
          <input
            id="subj-short"
            type="text"
            value={shortName}
            onChange={(e) => setShortName(e.target.value)}
            placeholder="e.g., Tech Maths"
            className="px-3 py-2 text-sm bg-[#0B172A] border border-[#233E66] rounded-lg text-white focus:outline-none focus:border-teal-400"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="subj-label" className="text-xs font-semibold text-sky-300">
            Display Label
          </label>
          <input
            id="subj-label"
            type="text"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder="e.g., Technical Mathematics (CAPS)"
            className="px-3 py-2 text-sm bg-[#0B172A] border border-[#233E66] rounded-lg text-white focus:outline-none focus:border-teal-400"
          />
        </div>
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="subj-desc" className="text-xs font-semibold text-sky-300">
          Description
        </label>
        <textarea
          id="subj-desc"
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Brief subject stream description..."
          className="px-3 py-2 text-sm bg-[#0B172A] border border-[#233E66] rounded-lg text-white focus:outline-none focus:border-teal-400"
        />
      </div>

      <label className="inline-flex items-center gap-2 text-sm text-slate-200 self-start cursor-pointer">
        <input
          type="checkbox"
          checked={isActive}
          onChange={(e) => setIsActive(e.target.checked)}
          className="accent-teal-400 w-4 h-4"
        />
        <span>Active (visible to learners)</span>
      </label>

      {error && (
        <div className="text-xs text-rose-300 bg-rose-500/15 border border-rose-400/40 rounded-lg px-3 py-2">
          {error}
        </div>
      )}

      <div className="flex items-center gap-2 pt-1">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold rounded-lg bg-teal-600 hover:bg-teal-500 text-white cursor-pointer"
        >
          <Save className="w-4 h-4" aria-hidden="true" />
          <span>{saving ? 'Saving...' : isNew ? 'Create Subject' : 'Save'}</span>
        </button>
        {isNew && onCancelCreate && (
          <button
            type="button"
            onClick={onCancelCreate}
            className="px-4 py-2 text-sm font-medium rounded-lg bg-[#142847] border border-[#233E66] text-slate-200 hover:text-white cursor-pointer"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}

/* =========================== GRADE PANEL =========================== */
interface GradeEditorPanelProps {
  grade: GradeItem | null;
  defaultSubjectId?: string;
  subjects: SubjectItem[];
  canMoveUp: boolean;
  canMoveDown: boolean;
  onMove: (dir: -1 | 1) => Promise<void>;
  onSaved: (grade: GradeItem, isNew: boolean) => Promise<void>;
  onDelete: (grade: GradeItem) => void;
  onCancelCreate?: () => void;
}

export function GradeEditorPanel({
  grade,
  defaultSubjectId,
  subjects,
  canMoveUp,
  canMoveDown,
  onMove,
  onSaved,
  onDelete,
  onCancelCreate,
}: GradeEditorPanelProps) {
  const isNew = grade === null;
  const initialSubject = grade?.subjectId || defaultSubjectId || subjects[0]?.id || '';
  const [formSubjectId, setFormSubjectId] = useState(initialSubject);
  const [gradeNumber, setGradeNumber] = useState(
    grade ? String(grade.gradeNumber) : '10'
  );
  const [name, setName] = useState(grade?.name || 'Grade 10');
  const [description, setDescription] = useState(grade?.description || '');
  const [isActive, setIsActive] = useState(grade?.isActive ?? true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { savedMsg, showSavedNotice } = useSavedBanner(grade?.id);

  useEffect(() => {
    setFormSubjectId(grade?.subjectId || defaultSubjectId || subjects[0]?.id || '');
    setGradeNumber(grade ? String(grade.gradeNumber) : '10');
    setName(grade?.name || 'Grade 10');
    setDescription(grade?.description || '');
    setIsActive(grade?.isActive ?? true);
    setError(null);
  }, [grade?.id, grade?.updatedAt, defaultSubjectId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(gradeNumber);
    if (!Number.isFinite(num) || num < 1 || num > 12) {
      setError('Enter a valid grade number (1–12).');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      let result: GradeItem;
      if (isNew) {
        result = await api.createGrade({
          subjectId: formSubjectId,
          gradeNumber: num,
          name: name.trim() || `Grade ${num}`,
          description,
          isActive,
        });
      } else {
        result = await api.updateGrade(grade.id, {
          subjectId: formSubjectId,
          gradeNumber: num,
          name: name.trim() || `Grade ${num}`,
          description,
          isActive,
        });
        showSavedNotice('Grade saved.');
      }
      await onSaved(result, isNew);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save grade.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-[#0F1E36] border border-[#233B61] rounded-2xl p-5 flex flex-col gap-4"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-[#1E3659]">
        <div>
          <span className="text-[11px] font-mono uppercase tracking-wider text-sky-300">
            {isNew ? 'Create Grade' : 'Grade'}
          </span>
          <h2 className="text-lg font-bold text-white mt-0.5">
            {isNew ? 'New Grade' : grade.name}
          </h2>
        </div>

        {!isNew && (
          <EditorHeaderActions
            canMoveUp={canMoveUp}
            canMoveDown={canMoveDown}
            onMoveUp={() => void onMove(-1)}
            onMoveDown={() => void onMove(1)}
            onDelete={() => onDelete(grade)}
            deleteLabel={`Delete ${grade.name}`}
          />
        )}
      </div>

      {savedMsg && (
        <div
          role="status"
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500/15 border border-emerald-400/50 text-xs font-medium text-emerald-200"
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{savedMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="flex flex-col gap-1">
          <label htmlFor="grade-subject" className="text-xs font-semibold text-sky-300">
            Subject
          </label>
          <select
            id="grade-subject"
            value={formSubjectId}
            onChange={(e) => setFormSubjectId(e.target.value)}
            className="px-3 py-2 text-sm bg-[#0B172A] border border-[#233E66] rounded-lg text-white focus:outline-none focus:border-teal-400"
          >
            {subjects.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="grade-num" className="text-xs font-semibold text-sky-300">
            Grade Number
          </label>
          <input
            id="grade-num"
            type="number"
            min={1}
            max={12}
            required
            value={gradeNumber}
            onChange={(e) => {
              setGradeNumber(e.target.value);
              if (isNew) setName(`Grade ${e.target.value}`);
            }}
            className="px-3 py-2 text-sm bg-[#0B172A] border border-[#233E66] rounded-lg text-white focus:outline-none focus:border-teal-400"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="grade-name" className="text-xs font-semibold text-sky-300">
            Grade Label
          </label>
          <input
            id="grade-name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="px-3 py-2 text-sm bg-[#0B172A] border border-[#233E66] rounded-lg text-white focus:outline-none focus:border-teal-400"
          />
        </div>
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="grade-desc" className="text-xs font-semibold text-sky-300">
          Description
        </label>
        <input
          id="grade-desc"
          type="text"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Optional description"
          className="px-3 py-2 text-sm bg-[#0B172A] border border-[#233E66] rounded-lg text-white focus:outline-none focus:border-teal-400"
        />
      </div>

      <label className="inline-flex items-center gap-2 text-sm text-slate-200 self-start cursor-pointer">
        <input
          type="checkbox"
          checked={isActive}
          onChange={(e) => setIsActive(e.target.checked)}
          className="accent-teal-400 w-4 h-4"
        />
        <span>Active</span>
      </label>

      {error && (
        <div className="text-xs text-rose-300 bg-rose-500/15 border border-rose-400/40 rounded-lg px-3 py-2">
          {error}
        </div>
      )}

      <div className="flex items-center gap-2 pt-1">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold rounded-lg bg-teal-600 hover:bg-teal-500 text-white cursor-pointer"
        >
          <Save className="w-4 h-4" aria-hidden="true" />
          <span>{saving ? 'Saving...' : isNew ? 'Create Grade' : 'Save'}</span>
        </button>
        {isNew && onCancelCreate && (
          <button
            type="button"
            onClick={onCancelCreate}
            className="px-4 py-2 text-sm font-medium rounded-lg bg-[#142847] border border-[#233E66] text-slate-200 hover:text-white cursor-pointer"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}

/* =========================== CATEGORY PANEL =========================== */
interface CategoryEditorPanelProps {
  category: CategoryItem | null;
  defaultSubjectId?: string;
  defaultGradeNumber?: number;
  subjects: SubjectItem[];
  grades: GradeItem[];
  canMoveUp: boolean;
  canMoveDown: boolean;
  onMove: (dir: -1 | 1) => Promise<void>;
  onSaved: (category: CategoryItem, isNew: boolean) => Promise<void>;
  onDelete: (category: CategoryItem) => void;
  onCancelCreate?: () => void;
}

export function CategoryEditorPanel({
  category,
  defaultSubjectId,
  defaultGradeNumber,
  subjects,
  grades,
  canMoveUp,
  canMoveDown,
  onMove,
  onSaved,
  onDelete,
  onCancelCreate,
}: CategoryEditorPanelProps) {
  const isNew = category === null;
  const initialSubjectId =
    category?.subjectId || defaultSubjectId || subjects[0]?.id || '';
  const initialAssignedGrades =
    category?.assignedGrades ||
    (defaultGradeNumber !== undefined ? [defaultGradeNumber] : [10, 11, 12]);

  const [formSubjectId, setFormSubjectId] = useState(initialSubjectId);
  const [name, setName] = useState(category?.name || '');
  const [shortLabel, setShortLabel] = useState(category?.shortLabel || '');
  const [description, setDescription] = useState(category?.description || '');
  const [assignedGrades, setAssignedGrades] = useState<number[]>(
    initialAssignedGrades
  );
  const [isActive, setIsActive] = useState(category?.isActive ?? true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { savedMsg, showSavedNotice } = useSavedBanner(category?.id);

  useEffect(() => {
    setFormSubjectId(
      category?.subjectId || defaultSubjectId || subjects[0]?.id || ''
    );
    setName(category?.name || '');
    setShortLabel(category?.shortLabel || '');
    setDescription(category?.description || '');
    setAssignedGrades(
      category?.assignedGrades ||
        (defaultGradeNumber !== undefined ? [defaultGradeNumber] : [10, 11, 12])
    );
    setIsActive(category?.isActive ?? true);
    setError(null);
  }, [category?.id, category?.updatedAt, defaultSubjectId, defaultGradeNumber]);

  const gradesForFormSubject = useMemo(
    () =>
      grades
        .filter((g) => g.subjectId === formSubjectId)
        .sort((a, b) => a.gradeNumber - b.gradeNumber),
    [grades, formSubjectId]
  );

  const toggleGrade = (num: number) => {
    setAssignedGrades((prev) =>
      prev.includes(num)
        ? prev.filter((g) => g !== num)
        : [...prev, num].sort((a, b) => a - b)
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Category name is required.');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      let result: CategoryItem;
      if (isNew) {
        result = await api.createCategory({
          subjectId: formSubjectId,
          name: name.trim(),
          shortLabel: shortLabel.trim() || name.trim(),
          description,
          assignedGrades,
          isActive,
        });
      } else {
        result = await api.updateCategory(category.id, {
          subjectId: formSubjectId,
          name: name.trim(),
          shortLabel: shortLabel.trim() || name.trim(),
          description,
          assignedGrades,
          isActive,
        });
        showSavedNotice('Category saved.');
      }
      await onSaved(result, isNew);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save category.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-[#0F1E36] border border-[#233B61] rounded-2xl p-5 flex flex-col gap-4"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-[#1E3659]">
        <div>
          <span className="text-[11px] font-mono uppercase tracking-wider text-amber-300">
            {isNew ? 'Create Category' : 'Category'}
          </span>
          <h2 className="text-lg font-bold text-white mt-0.5">
            {isNew ? 'New Topic Category' : category.name}
          </h2>
        </div>

        {!isNew && (
          <EditorHeaderActions
            canMoveUp={canMoveUp}
            canMoveDown={canMoveDown}
            onMoveUp={() => void onMove(-1)}
            onMoveDown={() => void onMove(1)}
            onDelete={() => onDelete(category)}
            deleteLabel={`Delete ${category.name}`}
          />
        )}
      </div>

      {savedMsg && (
        <div
          role="status"
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500/15 border border-emerald-400/50 text-xs font-medium text-emerald-200"
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{savedMsg}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="flex flex-col gap-1">
          <label htmlFor="cat-subject" className="text-xs font-semibold text-sky-300">
            Subject
          </label>
          <select
            id="cat-subject"
            value={formSubjectId}
            onChange={(e) => setFormSubjectId(e.target.value)}
            className="px-3 py-2 text-sm bg-[#0B172A] border border-[#233E66] rounded-lg text-white focus:outline-none focus:border-teal-400"
          >
            {subjects.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="cat-name" className="text-xs font-semibold text-sky-300">
            Category Name
          </label>
          <input
            id="cat-name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., Trigonometry"
            className="px-3 py-2 text-sm bg-[#0B172A] border border-[#233E66] rounded-lg text-white focus:outline-none focus:border-teal-400"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label htmlFor="cat-short" className="text-xs font-semibold text-sky-300">
            Short Button Label
          </label>
          <input
            id="cat-short"
            type="text"
            value={shortLabel}
            onChange={(e) => setShortLabel(e.target.value)}
            placeholder="e.g., Trigonometry"
            className="px-3 py-2 text-sm bg-[#0B172A] border border-[#233E66] rounded-lg text-white focus:outline-none focus:border-teal-400"
          />
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <span className="text-xs font-semibold text-sky-300">
          Assigned Grades
        </span>
        <div className="flex flex-wrap items-center gap-2">
          {gradesForFormSubject.map((g) => {
            const checked = assignedGrades.includes(g.gradeNumber);
            return (
              <label
                key={g.id}
                className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs cursor-pointer ${
                  checked
                    ? 'bg-teal-500/20 border-teal-400 text-teal-100'
                    : 'bg-[#0B172A] border-[#233E66] text-slate-300'
                }`}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => toggleGrade(g.gradeNumber)}
                  className="accent-teal-400"
                />
                <span>{g.name}</span>
              </label>
            );
          })}
        </div>
      </div>

      <div className="flex flex-col gap-1">
        <label htmlFor="cat-desc" className="text-xs font-semibold text-sky-300">
          Description (Optional)
        </label>
        <textarea
          id="cat-desc"
          rows={2}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="px-3 py-2 text-sm bg-[#0B172A] border border-[#233E66] rounded-lg text-white focus:outline-none focus:border-teal-400"
        />
      </div>

      <label className="inline-flex items-center gap-2 text-sm text-slate-200 self-start cursor-pointer">
        <input
          type="checkbox"
          checked={isActive}
          onChange={(e) => setIsActive(e.target.checked)}
          className="accent-teal-400 w-4 h-4"
        />
        <span>Active (visible to learners)</span>
      </label>

      {error && (
        <div className="text-xs text-rose-300 bg-rose-500/15 border border-rose-400/40 rounded-lg px-3 py-2">
          {error}
        </div>
      )}

      <div className="flex items-center gap-2 pt-1">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold rounded-lg bg-teal-600 hover:bg-teal-500 text-white cursor-pointer"
        >
          <Save className="w-4 h-4" aria-hidden="true" />
          <span>
            {saving ? 'Saving...' : isNew ? 'Create Category' : 'Save'}
          </span>
        </button>
        {isNew && onCancelCreate && (
          <button
            type="button"
            onClick={onCancelCreate}
            className="px-4 py-2 text-sm font-medium rounded-lg bg-[#142847] border border-[#233E66] text-slate-200 hover:text-white cursor-pointer"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}

/* =========================== TOPIC PANEL =========================== */
interface TopicEditorPanelProps {
  topic: TopicItem | null;
  bundle?: TopicContentBundle | null;
  mediaAssets?: MediaAssetItem[];
  allTopics?: TopicItem[];
  defaultSubjectId?: string;
  defaultCategoryId?: string;
  defaultGradeNumber?: number | null;
  subjects: SubjectItem[];
  grades: GradeItem[];
  categories: CategoryItem[];
  canMoveUp: boolean;
  canMoveDown: boolean;
  onMove: (dir: -1 | 1) => Promise<void>;
  onSaved: (topic: TopicItem, isNew: boolean) => Promise<void>;
  onDuplicate?: (topic: TopicItem) => Promise<void>;
  onPreviewTopic: (topicId: string) => void;
  onDelete: (topic: TopicItem) => void;
  onCancelCreate?: () => void;
  onAssetsChanged?: () => Promise<void>;
}

const AVAILABLE_TOOLS = VISUALISATION_REGISTRY.filter((t) => t.key !== '');

function extractToolsFromBundle(
  bundle?: TopicContentBundle | null,
  topic?: TopicItem | null
): TopicToolConfig[] {
  if (bundle && bundle.sections.length > 0) {
    return bundle.sections
      .filter(
        (s) =>
          Boolean(s.visualisationKey) ||
          s.visualisationImages.length > 0 ||
          s.visualisationCaption.trim() !== ''
      )
      .sort((a, b) => a.displayOrder - b.displayOrder)
      .map((s) => ({
        id: s.id,
        visualisationKey: s.visualisationKey,
        visualisationTitle: s.visualisationTitle,
        visualisationCaption: s.visualisationCaption,
        visualisationImages: s.visualisationImages.map((img) => ({ ...img })),
        visualisationConfig:
          s.visualisationKey === 'number-detective'
            ? {
                presets:
                  extractNumberLabPresets(s.visualisationConfig).length > 0
                    ? extractNumberLabPresets(s.visualisationConfig)
                    : cloneNumberLabPresets(DEFAULT_NUMBER_LAB_PRESETS),
              }
            : s.visualisationConfig,
      }));
  }
  if (topic?.visualisationKey) {
    return [
      {
        visualisationKey: topic.visualisationKey,
        visualisationTitle: topic.visualisationTitle || '',
        visualisationCaption: topic.visualisationCaption || '',
        visualisationImages: (topic.visualisationImages || []).map((img) => ({
          ...img,
        })),
        visualisationConfig:
          topic.visualisationKey === 'number-detective'
            ? { presets: cloneNumberLabPresets(DEFAULT_NUMBER_LAB_PRESETS) }
            : undefined,
      },
    ];
  }
  return [];
}

export function TopicEditorPanel({
  topic,
  bundle,
  mediaAssets = [],
  allTopics = [],
  defaultSubjectId,
  defaultCategoryId,
  defaultGradeNumber,
  subjects,
  grades,
  categories,
  canMoveUp,
  canMoveDown,
  onMove,
  onSaved,
  onDuplicate,
  onPreviewTopic,
  onDelete,
  onCancelCreate,
  onAssetsChanged,
}: TopicEditorPanelProps) {
  const isNew = topic === null;
  const fallbackSubj =
    topic?.subjectId || defaultSubjectId || subjects[0]?.id || '';
  const fallbackCat =
    topic?.categoryId ||
    defaultCategoryId ||
    categories.find((c) => c.subjectId === fallbackSubj)?.id ||
    '';
  const fallbackGrades =
    topic?.grades ||
    (defaultGradeNumber !== null && defaultGradeNumber !== undefined
      ? [defaultGradeNumber]
      : [10]);
  const initialBriefIntro =
    topic?.shortDescription?.trim() || topic?.introduction?.trim() || '';

  const [title, setTitle] = useState(topic?.title || '');
  const [slug, setSlug] = useState(topic?.slug || '');
  const [shortDescription, setShortDescription] = useState(initialBriefIntro);
  const [subjectId, setSubjectId] = useState(fallbackSubj);
  const [categoryId, setCategoryId] = useState(fallbackCat);
  const [selectedGrades, setSelectedGrades] = useState<number[]>(fallbackGrades);
  const [status, setStatus] = useState<TopicStatus>(topic?.status || 'draft');
  const [toolsDraft, setToolsDraft] = useState<TopicToolConfig[]>(() =>
    extractToolsFromBundle(bundle, topic)
  );
  const [pendingToolKey, setPendingToolKey] = useState<string>(
    AVAILABLE_TOOLS[0]?.key || ''
  );
  const [expandedToolConfigs, setExpandedToolConfigs] = useState<
    Record<number, boolean>
  >({});
  const [expandedToolImages, setExpandedToolImages] = useState<
    Record<number, boolean>
  >({});
  const [mediaTargetToolIdx, setMediaTargetToolIdx] = useState<number | null>(
    null
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { savedMsg, showSavedNotice } = useSavedBanner(topic?.id);

  useEffect(() => {
    const nextSubj =
      topic?.subjectId || defaultSubjectId || subjects[0]?.id || '';
    const nextCat =
      topic?.categoryId ||
      defaultCategoryId ||
      categories.find((c) => c.subjectId === nextSubj)?.id ||
      '';
    const nextGrades =
      topic?.grades ||
      (defaultGradeNumber !== null && defaultGradeNumber !== undefined
        ? [defaultGradeNumber]
        : [10]);
    const nextBriefIntro =
      topic?.shortDescription?.trim() || topic?.introduction?.trim() || '';

    setTitle(topic?.title || '');
    setSlug(topic?.slug || '');
    setShortDescription(nextBriefIntro);
    setSubjectId(nextSubj);
    setCategoryId(nextCat);
    setSelectedGrades(nextGrades);
    setStatus(topic?.status || 'draft');
    setToolsDraft(extractToolsFromBundle(bundle, topic));
    setExpandedToolConfigs({});
    setExpandedToolImages({});
    setError(null);
  }, [
    topic?.id,
    bundle?.sections.length,
    defaultSubjectId,
    defaultCategoryId,
    defaultGradeNumber,
  ]);

  const formCategories = useMemo(
    () => categories.filter((c) => c.subjectId === subjectId),
    [categories, subjectId]
  );

  const formGrades = useMemo(
    () =>
      grades
        .filter((g) => g.subjectId === subjectId)
        .sort((a, b) => a.gradeNumber - b.gradeNumber),
    [grades, subjectId]
  );

  const toolUsageCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const t of allTopics) {
      const keys = t.toolKeys || (t.visualisationKey ? [t.visualisationKey] : []);
      for (const k of keys) {
        counts[k] = (counts[k] || 0) + 1;
      }
    }
    return counts;
  }, [allTopics]);

  const handleSubjectInFormChange = (nextSubjId: string) => {
    setSubjectId(nextSubjId);
    const firstCat = categories.find((c) => c.subjectId === nextSubjId)?.id || '';
    setCategoryId(firstCat);
    const validGrades = grades
      .filter((g) => g.subjectId === nextSubjId)
      .map((g) => g.gradeNumber);
    if (validGrades.length > 0) {
      setSelectedGrades((prev) => {
        const kept = prev.filter((num) => validGrades.includes(num) || num === 9);
        return kept.length > 0 ? kept : [validGrades[0]];
      });
    }
  };

  const toggleGrade = (num: number) => {
    setSelectedGrades((prev) =>
      prev.includes(num)
        ? prev.filter((g) => g !== num)
        : [...prev, num].sort((a, b) => a - b)
    );
  };

  const handleAddTool = () => {
    if (!pendingToolKey) return;
    setToolsDraft((prev) => [
      ...prev,
      {
        visualisationKey: pendingToolKey,
        visualisationTitle: '',
        visualisationCaption: '',
        visualisationImages: [],
        visualisationConfig:
          pendingToolKey === 'number-detective'
            ? { presets: cloneNumberLabPresets(DEFAULT_NUMBER_LAB_PRESETS) }
            : undefined,
      },
    ]);
  };

  const handleToolFieldChange = (
    idx: number,
    patch: Partial<TopicToolConfig>
  ) => {
    setToolsDraft((prev) =>
      prev.map((item, i) => {
        if (i !== idx) return item;
        const nextKey = patch.visualisationKey ?? item.visualisationKey;
        const needsDefaultNl =
          nextKey === 'number-detective' &&
          extractNumberLabPresets(
            patch.visualisationConfig ?? item.visualisationConfig
          ).length === 0;
        return {
          ...item,
          ...patch,
          visualisationConfig: needsDefaultNl
            ? { presets: cloneNumberLabPresets(DEFAULT_NUMBER_LAB_PRESETS) }
            : patch.visualisationConfig !== undefined
              ? patch.visualisationConfig
              : item.visualisationConfig,
        };
      })
    );
  };

  const handleMoveTool = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= toolsDraft.length) return;
    const copy = [...toolsDraft];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    setToolsDraft(copy);
  };

  const handleRemoveTool = (idx: number) => {
    setToolsDraft((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSaveTopicAndTools = async () => {
    if (!title.trim() || !subjectId || !categoryId) {
      setError('Topic heading, subject, and category are required.');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      let result: TopicItem;
      if (isNew) {
        result = await api.createTopic({
          title: title.trim(),
          slug: slug.trim() || undefined,
          shortDescription: shortDescription.trim(),
          introduction: '',
          subjectId,
          categoryId,
          grades: selectedGrades,
          status,
          visualisationKey: toolsDraft[0]?.visualisationKey || '',
          visualisationTitle: toolsDraft[0]?.visualisationTitle || '',
          visualisationCaption: toolsDraft[0]?.visualisationCaption || '',
          visualisationImages: toolsDraft[0]?.visualisationImages || [],
        });
        await api.saveTopicTools(result.id, toolsDraft);
      } else {
        result = await api.updateTopic(topic.id, {
          title: title.trim(),
          slug: slug.trim() || undefined,
          shortDescription: shortDescription.trim(),
          subjectId,
          categoryId,
          grades: selectedGrades,
          status,
        });
        await api.saveTopicTools(result.id, toolsDraft);
        showSavedNotice('Topic and interactive tools saved.');
      }
      await onSaved(result, isNew);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save topic.');
    } finally {
      setSaving(false);
    }
  };

  const handleQuickSaveTools = async () => {
    if (isNew || !topic) {
      await handleSaveTopicAndTools();
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await api.saveTopicTools(topic.id, toolsDraft);
      await onSaved(topic, false);
      showSavedNotice('Interactive tool settings saved.');
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Failed to save tool settings.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="bg-[#0F1E36] border border-[#233B61] rounded-2xl p-5 flex flex-col gap-5">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-[#1E3659]">
        <div>
          <span className="text-[11px] font-mono uppercase tracking-wider text-teal-300">
            {isNew ? 'Create Topic' : 'Topic & Interactive Tools'}
          </span>
          <div className="flex flex-wrap items-center gap-2 mt-0.5">
            <h2 className="text-lg font-bold text-white">
              {isNew ? 'New Topic' : topic.title}
            </h2>
            {!isNew && topic.status === 'draft' && (
              <span className="px-2 py-0.5 text-[11px] font-mono rounded bg-amber-500/20 border border-amber-400/40 text-amber-200">
                Draft
              </span>
            )}
          </div>
        </div>

        {!isNew && (
          <EditorHeaderActions
            canMoveUp={canMoveUp}
            canMoveDown={canMoveDown}
            onMoveUp={() => void onMove(-1)}
            onMoveDown={() => void onMove(1)}
            onDelete={() => onDelete(topic)}
            deleteLabel={`Delete ${topic.title}`}
            extraActions={
              <>
                <button
                  type="button"
                  onClick={() => onPreviewTopic(topic.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#142847] border border-[#233E66] text-sky-200 hover:text-white cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Preview Topic</span>
                </button>
                {onDuplicate && (
                  <button
                    type="button"
                    onClick={() => void onDuplicate(topic)}
                    aria-label={`Duplicate ${topic.title}`}
                    title="Duplicate topic"
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg bg-[#142847] border border-[#233E66] text-slate-200 hover:text-white cursor-pointer"
                  >
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    <span className="hidden sm:inline">Duplicate</span>
                  </button>
                )}
              </>
            }
          />
        )}
      </div>

      {savedMsg && (
        <div
          role="status"
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500/15 border border-emerald-400/50 text-xs font-medium text-emerald-200"
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{savedMsg}</span>
        </div>
      )}

      {/* A. Topic Heading & Brief Introduction */}
      <div className="bg-[#0B172A]/60 border border-[#1E3659] rounded-xl p-4 flex flex-col gap-4">
        <div>
          <h3 className="text-sm font-semibold text-white">
            1. Topic Heading &amp; Brief Introduction
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Topics only need a clear heading, a concise introduction, and their
            interactive learning tool(s).
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="flex flex-col gap-1">
            <label
              htmlFor="topic-title"
              className="text-xs font-semibold text-sky-300"
            >
              Topic Heading
            </label>
            <input
              id="topic-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Functions and Graphs"
              className="px-3 py-2 text-sm bg-[#0B172A] border border-[#233E66] rounded-lg text-white focus:outline-none focus:border-teal-400"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label
              htmlFor="topic-status"
              className="text-xs font-semibold text-sky-300"
            >
              Publish Status
            </label>
            <select
              id="topic-status"
              value={status}
              onChange={(e) => setStatus(e.target.value as TopicStatus)}
              className="px-3 py-2 text-sm bg-[#0B172A] border border-[#233E66] rounded-lg text-white focus:outline-none focus:border-teal-400"
            >
              <option value="draft">Draft (Hidden from learners)</option>
              <option value="published">Published (Live)</option>
            </select>
          </div>
        </div>

        <MathTextEditor
          id="topic-summary"
          label="Brief Introduction (optional KaTeX $...$ supported)"
          value={shortDescription}
          onChange={setShortDescription}
          rows={3}
          placeholder="Concise introduction explaining the mathematical concept and what the interactive tool demonstrates..."
          helperText="Keep this brief (1–3 sentences). No full online lesson or exercise set is required."
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1 border-t border-[#1C3357]">
          <div className="flex flex-col gap-1">
            <label
              htmlFor="topic-subject"
              className="text-xs font-semibold text-sky-300"
            >
              Subject
            </label>
            <select
              id="topic-subject"
              value={subjectId}
              onChange={(e) => handleSubjectInFormChange(e.target.value)}
              className="px-3 py-2 text-sm bg-[#0B172A] border border-[#233E66] rounded-lg text-white focus:outline-none focus:border-teal-400"
            >
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <label
              htmlFor="topic-category"
              className="text-xs font-semibold text-sky-300"
            >
              Topic Category
            </label>
            <select
              id="topic-category"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="px-3 py-2 text-sm bg-[#0B172A] border border-[#233E66] rounded-lg text-white focus:outline-none focus:border-teal-400"
            >
              {formCategories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1">
            <label
              htmlFor="topic-slug"
              className="text-xs font-semibold text-sky-300"
            >
              URL Slug (auto if blank)
            </label>
            <input
              id="topic-slug"
              type="text"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="e.g., functions-and-graphs"
              className="px-3 py-2 text-sm font-mono bg-[#0B172A] border border-[#233E66] rounded-lg text-white focus:outline-none focus:border-teal-400"
            />
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <span className="text-xs font-semibold text-sky-300">
            Assigned Grades
          </span>
          <div className="flex flex-wrap items-center gap-2">
            {formGrades.map((g) => {
              const checked = selectedGrades.includes(g.gradeNumber);
              return (
                <label
                  key={g.id}
                  className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs cursor-pointer ${
                    checked
                      ? 'bg-teal-500/20 border-teal-400 text-teal-100'
                      : 'bg-[#0B172A] border-[#233E66] text-slate-300'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleGrade(g.gradeNumber)}
                    className="accent-teal-400"
                  />
                  <span>{g.name}</span>
                </label>
              );
            })}

            <label
              className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border text-xs cursor-pointer ${
                selectedGrades.includes(9)
                  ? 'bg-sky-500/20 border-sky-400 text-sky-100'
                  : 'bg-[#0B172A] border-[#233E66] text-slate-300'
              }`}
            >
              <input
                type="checkbox"
                checked={selectedGrades.includes(9)}
                onChange={() => toggleGrade(9)}
                className="accent-sky-400"
              />
              <span>Grade 9 (Prerequisite / Revision)</span>
            </label>
          </div>
        </div>
      </div>

      {/* B. Interactive Learning Tool(s) */}
      <div className="bg-[#0B172A]/60 border border-[#1E3659] rounded-xl p-4 flex flex-col gap-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold text-white">
              2. Interactive Learning Tool(s) ({toolsDraft.length})
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Associate one or more reusable interactive tools with this topic.
              Topics can be published immediately without exercises or worked
              examples.
            </p>
          </div>
        </div>

        {/* Add Interactive Tool Control */}
        <div className="flex flex-wrap items-center gap-2 bg-[#0F1E36] border border-[#233B61] rounded-xl p-3">
          <label htmlFor="add-tool-select" className="sr-only">
            Select interactive tool to attach
          </label>
          <select
            id="add-tool-select"
            value={pendingToolKey}
            onChange={(e) => setPendingToolKey(e.target.value)}
            className="flex-1 min-w-[220px] px-3 py-2 text-xs sm:text-sm bg-[#0B172A] border border-[#233E66] rounded-lg text-white focus:outline-none focus:border-teal-400"
          >
            {AVAILABLE_TOOLS.map((opt) => {
              const count = toolUsageCounts[opt.key] || 0;
              return (
                <option key={opt.key} value={opt.key}>
                  {opt.name}
                  {count > 0 ? ` (${count} ${count === 1 ? 'topic' : 'topics'})` : ''}
                </option>
              );
            })}
          </select>
          <button
            type="button"
            onClick={handleAddTool}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-teal-600 hover:bg-teal-500 text-white cursor-pointer shrink-0"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Attach Tool</span>
          </button>
        </div>

        {toolsDraft.length === 0 ? (
          <div className="border border-dashed border-[#233B61] rounded-xl p-5 text-center text-xs text-slate-400">
            No interactive tool attached yet. Choose a tool above and click
            &ldquo;Attach Tool&rdquo;, or save the topic as a draft first.
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {toolsDraft.map((tool, idx) => {
              const registryMeta = VISUALISATION_REGISTRY.find(
                (r) => r.key === tool.visualisationKey
              );
              const isNumberLab = tool.visualisationKey === 'number-detective';
              const isFunctionsExplorer = tool.visualisationKey === 'functions-and-graphs';
              const allowedFunctionTypes = Array.isArray(tool.visualisationConfig?.allowedFunctionTypes)
                ? (tool.visualisationConfig.allowedFunctionTypes as unknown[]).filter((value): value is FunctionType => FUNCTION_TYPE_LIST.some((item) => item.type === value))
                : FUNCTION_TYPE_LIST.map((item) => item.type);
              const initialFunctionType = typeof tool.visualisationConfig?.initialFunctionType === 'string'
                ? tool.visualisationConfig.initialFunctionType as FunctionType
                : allowedFunctionTypes[0] || 'linear';
              const configOpen = Boolean(expandedToolConfigs[idx]);
              const imagesOpen = Boolean(expandedToolImages[idx]);
              const nlPresets: NumberLabPreset[] = isNumberLab
                ? extractNumberLabPresets(tool.visualisationConfig).length > 0
                  ? extractNumberLabPresets(tool.visualisationConfig)
                  : cloneNumberLabPresets(DEFAULT_NUMBER_LAB_PRESETS)
                : [];

              return (
                <div
                  key={tool.id || `tool-draft-${idx}`}
                  className="bg-[#0F1E36] border border-[#233B61] rounded-xl p-4 flex flex-col gap-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#1C3357]">
                    <div className="flex items-center gap-2 min-w-0">
                      <Wrench
                        className="w-4 h-4 text-teal-300 shrink-0"
                        aria-hidden="true"
                      />
                      <span className="text-xs font-mono text-teal-300">
                        Tool {idx + 1}
                      </span>
                      <span className="text-sm font-semibold text-white truncate">
                        {registryMeta?.name || 'Custom Visualisation / Diagrams'}
                      </span>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleMoveTool(idx, -1)}
                        disabled={idx === 0}
                        aria-label={`Move tool ${idx + 1} up`}
                        className="p-1.5 rounded-lg bg-[#142847] border border-[#233E66] text-slate-300 disabled:opacity-40 cursor-pointer"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMoveTool(idx, 1)}
                        disabled={idx === toolsDraft.length - 1}
                        aria-label={`Move tool ${idx + 1} down`}
                        className="p-1.5 rounded-lg bg-[#142847] border border-[#233E66] text-slate-300 disabled:opacity-40 cursor-pointer"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemoveTool(idx)}
                        aria-label={`Remove tool ${idx + 1}`}
                        className="p-1.5 rounded-lg bg-[#142847] border border-[#233E66] text-rose-300 hover:bg-rose-500/15 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="flex flex-col gap-1">
                      <label
                        htmlFor={`tool-select-${idx}`}
                        className="text-xs font-semibold text-sky-300"
                      >
                        Interactive Tool
                      </label>
                      <select
                        id={`tool-select-${idx}`}
                        value={tool.visualisationKey}
                        onChange={(e) =>
                          handleToolFieldChange(idx, {
                            visualisationKey: e.target.value,
                          })
                        }
                        className="px-3 py-2 text-sm bg-[#0B172A] border border-[#233E66] rounded-lg text-white focus:outline-none focus:border-teal-400"
                      >
                        {VISUALISATION_REGISTRY.map((opt) => (
                          <option key={opt.key || 'none'} value={opt.key}>
                            {opt.name}
                          </option>
                        ))}
                      </select>
                      {registryMeta?.description && (
                        <p className="text-[11px] text-slate-400">
                          {registryMeta.description}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-col gap-1">
                      <label
                        htmlFor={`tool-title-${idx}`}
                        className="text-xs font-semibold text-sky-300"
                      >
                        Custom Tool Heading (Optional)
                      </label>
                      <input
                        id={`tool-title-${idx}`}
                        type="text"
                        value={tool.visualisationTitle}
                        onChange={(e) =>
                          handleToolFieldChange(idx, {
                            visualisationTitle: e.target.value,
                          })
                        }
                        placeholder="Optional heading shown above this tool..."
                        className="px-3 py-2 text-sm bg-[#0B172A] border border-[#233E66] rounded-lg text-white focus:outline-none focus:border-teal-400"
                      />
                    </div>
                  </div>

                  <div className="flex flex-col gap-1">
                    <label
                      htmlFor={`tool-caption-${idx}`}
                      className="text-xs font-semibold text-sky-300"
                    >
                      Teaching Note / Tool Guidance (Optional)
                    </label>
                    <input
                      id={`tool-caption-${idx}`}
                      type="text"
                      value={tool.visualisationCaption}
                      onChange={(e) =>
                        handleToolFieldChange(idx, {
                          visualisationCaption: e.target.value,
                        })
                      }
                      placeholder="Short tip shown below the tool (optional)..."
                      className="px-3 py-2 text-sm bg-[#0B172A] border border-[#233E66] rounded-lg text-white focus:outline-none focus:border-teal-400"
                    />
                  </div>

                  {/* Tool-specific configuration toggles */}
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    {isFunctionsExplorer && (
                      <div className="w-full rounded-lg border border-[#233E66] bg-[#0B172A] p-3 flex flex-col gap-3">
                        <div className="flex flex-col gap-1">
                          <label htmlFor={`function-focus-${idx}`} className="text-xs font-semibold text-sky-300">Function types available in this lesson</label>
                          <p className="text-[11px] text-slate-400">Choose which function families learners can explore in this topic. Select more than one if appropriate.</p>
                          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1">
                            {FUNCTION_TYPE_LIST.map((item) => {
                              const checked = allowedFunctionTypes.includes(item.type);
                              return (
                                <label key={item.type} className="flex items-center gap-2 text-xs text-slate-200">
                                  <input type="checkbox" checked={checked} onChange={(event) => {
                                    const next = event.target.checked
                                      ? [...allowedFunctionTypes, item.type]
                                      : allowedFunctionTypes.filter((type) => type !== item.type);
                                    if (next.length === 0) return;
                                    const nextInitial = next.includes(initialFunctionType) ? initialFunctionType : next[0];
                                    handleToolFieldChange(idx, { visualisationConfig: { allowedFunctionTypes: next, initialFunctionType: nextInitial } });
                                  }} />
                                  {item.label}
                                </label>
                              );
                            })}
                          </div>
                        </div>
                        <div className="flex flex-col gap-1">
                          <label htmlFor={`function-focus-${idx}`} className="text-xs font-semibold text-sky-300">Starting function</label>
                          <select id={`function-focus-${idx}`} value={initialFunctionType} onChange={(event) => handleToolFieldChange(idx, { visualisationConfig: { allowedFunctionTypes, initialFunctionType: event.target.value as FunctionType } })} className="px-3 py-2 text-sm bg-[#0B172A] border border-[#233E66] rounded-lg text-white">
                            {FUNCTION_TYPE_LIST.filter((item) => allowedFunctionTypes.includes(item.type)).map((item) => <option key={item.type} value={item.type}>{item.label}</option>)}
                          </select>
                        </div>
                      </div>
                    )}

                    {isNumberLab && (
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedToolConfigs((prev) => ({
                            ...prev,
                            [idx]: !prev[idx],
                          }))
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#142847] border border-[#233E66] text-teal-200 hover:border-teal-400/60 cursor-pointer"
                      >
                        <span>
                          Configure Number Lab Presets ({nlPresets.length})
                        </span>
                        {configOpen ? (
                          <ChevronUp className="w-3.5 h-3.5" />
                        ) : (
                          <ChevronDown className="w-3.5 h-3.5" />
                        )}
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() =>
                        setExpandedToolImages((prev) => ({
                          ...prev,
                          [idx]: !prev[idx],
                        }))
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-[#142847] border border-[#233E66] text-slate-200 hover:border-sky-400/50 cursor-pointer"
                    >
                      <ImageIcon className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>
                        Supporting Diagrams ({tool.visualisationImages.length})
                      </span>
                      {imagesOpen ? (
                        <ChevronUp className="w-3.5 h-3.5" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>

                  {isNumberLab && configOpen && (
                    <NumberLabEditor
                      presets={nlPresets}
                      onChange={(nextPresets) =>
                        handleToolFieldChange(idx, {
                          visualisationConfig: { presets: nextPresets },
                        })
                      }
                      onSaveSection={handleQuickSaveTools}
                      saving={saving}
                    />
                  )}

                  {imagesOpen && (
                    <div className="bg-[#0B172A] border border-[#233E66] rounded-xl p-3 flex flex-col gap-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-sky-300">
                          Supporting Diagrams
                        </span>
                        <button
                          type="button"
                          onClick={() => setMediaTargetToolIdx(idx)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#142847] border border-[#233E66] text-teal-200 hover:border-teal-400/60 cursor-pointer"
                        >
                          <ImageIcon className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Add / Upload Image</span>
                        </button>
                      </div>

                      {tool.visualisationImages.length === 0 ? (
                        <p className="text-xs text-slate-400">
                          No supporting images attached.
                        </p>
                      ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {tool.visualisationImages.map((img, imgIdx) => (
                            <div
                              key={img.id}
                              className="bg-[#0F1E36] border border-[#233B61] rounded-xl p-2.5 flex flex-col gap-2"
                            >
                              <div className="flex items-center justify-between">
                                <span className="text-[11px] font-mono text-teal-300">
                                  Diagram {imgIdx + 1}
                                </span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleToolFieldChange(idx, {
                                      visualisationImages:
                                        tool.visualisationImages.filter(
                                          (item) => item.id !== img.id
                                        ),
                                    })
                                  }
                                  aria-label={`Delete diagram ${imgIdx + 1}`}
                                  className="p-1 rounded bg-[#142847] border border-[#233E66] text-rose-300 cursor-pointer"
                                >
                                  <Trash2 className="w-3 h-3" />
                                </button>
                              </div>
                              <img
                                src={img.url}
                                alt={img.alt}
                                referrerPolicy="no-referrer"
                                className="h-32 object-contain bg-[#07101E] rounded-lg p-1"
                              />
                              <input
                                type="text"
                                value={img.caption}
                                onChange={(e) => {
                                  const nextImgs = [...tool.visualisationImages];
                                  nextImgs[imgIdx] = {
                                    ...img,
                                    caption: e.target.value,
                                  };
                                  handleToolFieldChange(idx, {
                                    visualisationImages: nextImgs,
                                  });
                                }}
                                placeholder="Optional caption..."
                                className="px-2.5 py-1.5 text-xs bg-[#0B172A] border border-[#233E66] rounded-lg text-white"
                              />
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {error && (
        <div className="text-xs text-rose-300 bg-rose-500/15 border border-rose-400/40 rounded-lg px-3 py-2">
          {error}
        </div>
      )}

      <div className="flex items-center gap-2 pt-1">
        <button
          type="button"
          onClick={() => void handleSaveTopicAndTools()}
          disabled={saving}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold rounded-lg bg-teal-600 hover:bg-teal-500 text-white cursor-pointer disabled:opacity-50"
        >
          <Save className="w-4 h-4" aria-hidden="true" />
          <span>{saving ? 'Saving...' : isNew ? 'Create Topic' : 'Save Topic'}</span>
        </button>
        {isNew && onCancelCreate && (
          <button
            type="button"
            onClick={onCancelCreate}
            className="px-4 py-2 text-sm font-medium rounded-lg bg-[#142847] border border-[#233E66] text-slate-200 hover:text-white cursor-pointer"
          >
            Cancel
          </button>
        )}
      </div>

      {mediaTargetToolIdx !== null && (
        <MediaPickerModal
          isOpen
          assets={mediaAssets}
          onClose={() => setMediaTargetToolIdx(null)}
          onAssetsChanged={onAssetsChanged || (async () => {})}
          onSelect={(asset) => {
            const target = toolsDraft[mediaTargetToolIdx];
            if (target) {
              handleToolFieldChange(mediaTargetToolIdx, {
                visualisationImages: [
                  ...target.visualisationImages,
                  {
                    id: `${asset.id}-${Date.now()}`,
                    url: asset.url,
                    alt: asset.altText || asset.originalName || '',
                    caption: '',
                  },
                ],
              });
            }
            setMediaTargetToolIdx(null);
          }}
        />
      )}
    </div>
  );
}

/* =========================== CREATE SECTION PANEL =========================== */
interface SectionCreatePanelProps {
  topicId: string;
  topicTitle: string;
  onCreated: (section: SectionItem) => Promise<void>;
  onCancel: () => void;
}

export function SectionCreatePanel({
  topicId,
  topicTitle,
  onCreated,
  onCancel,
}: SectionCreatePanelProps) {
  const [title, setTitle] = useState('');
  const [purpose, setPurpose] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Section title is required.');
      return;
    }
    setSaving(true);
    setError(null);
    try {
      const created = await api.createSection(topicId, {
        title: title.trim(),
        purpose: purpose.trim(),
      });
      await onCreated(created);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create section.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-[#0F1E36] border border-[#233B61] rounded-2xl p-5 flex flex-col gap-4"
    >
      <div className="pb-3 border-b border-[#1E3659]">
        <span className="text-[11px] font-mono uppercase tracking-wider text-sky-300">
          Create Section under {topicTitle}
        </span>
        <h2 className="text-lg font-bold text-white mt-0.5">New Section</h2>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="flex flex-col gap-1">
          <label
            htmlFor="new-section-title"
            className="text-xs font-semibold text-sky-300"
          >
            Section Title
          </label>
          <input
            id="new-section-title"
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Reflections Across Axes"
            className="px-3 py-2 text-sm bg-[#0B172A] border border-[#233E66] rounded-lg text-white focus:outline-none focus:border-teal-400"
          />
        </div>

        <div className="flex flex-col gap-1">
          <label
            htmlFor="new-section-purpose"
            className="text-xs font-semibold text-sky-300"
          >
            One-line Purpose (Shown to Learners)
          </label>
          <input
            id="new-section-purpose"
            type="text"
            value={purpose}
            onChange={(e) => setPurpose(e.target.value)}
            placeholder="e.g., Discover how reflecting points changes their coordinates."
            className="px-3 py-2 text-sm bg-[#0B172A] border border-[#233E66] rounded-lg text-white focus:outline-none focus:border-teal-400"
          />
        </div>
      </div>

      {error && (
        <div className="text-xs text-rose-300 bg-rose-500/15 border border-rose-400/40 rounded-lg px-3 py-2">
          {error}
        </div>
      )}

      <div className="flex items-center gap-2">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold rounded-lg bg-teal-600 hover:bg-teal-500 text-white cursor-pointer"
        >
          <Save className="w-4 h-4" aria-hidden="true" />
          <span>{saving ? 'Creating...' : 'Create Section'}</span>
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 text-sm font-medium rounded-lg bg-[#142847] border border-[#233E66] text-slate-200 hover:text-white cursor-pointer"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
