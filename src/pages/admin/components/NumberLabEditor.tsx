import { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Edit2,
  Plus,
  Save,
  Trash2,
} from 'lucide-react';
import {
  getPresetDisplayTitle,
  NUMBER_LAB_AREA_LABELS,
  VALUE_KIND_LABELS,
} from '../../../lib/numberLab';
import type {
  NumberLabArea,
  NumberLabFormat,
  NumberLabPreset,
  NumberLabValueKind,
} from '../../../types/cms';

interface NumberLabEditorProps {
  presets: NumberLabPreset[];
  onChange: (presets: NumberLabPreset[]) => void;
  onSaveSection: () => Promise<void>;
  saving: boolean;
}

function createBlankPreset(): NumberLabPreset {
  return {
    id: `nl-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    title: '',
    area: 'format',
    context: '',
    text: '',
    writtenIn: 'US',
    valueKind: 'amount',
    unitLabel: '',
    plausibleMin: 0,
    plausibleMax: 1000,
    plausibleNote: '',
    task: '',
    expectedAnswer: '',
    explanation: '',
  };
}

export default function NumberLabEditor({
  presets,
  onChange,
  onSaveSection,
  saving,
}: NumberLabEditorProps) {
  const [areaFilter, setAreaFilter] = useState<'all' | NumberLabArea>('all');
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<NumberLabPreset>(() => createBlankPreset());
  const [minStr, setMinStr] = useState('0');
  const [maxStr, setMaxStr] = useState('1000');
  const [formError, setFormError] = useState<string | null>(null);

  const visiblePresets = useMemo(() => {
    if (areaFilter === 'all') return presets;
    return presets.filter((p) => (p.area || 'format') === areaFilter);
  }, [presets, areaFilter]);

  const openAdd = () => {
    const blank = createBlankPreset();
    if (areaFilter !== 'all') {
      blank.area = areaFilter;
    }
    setEditingId(null);
    setDraft(blank);
    setMinStr(String(blank.plausibleMin));
    setMaxStr(String(blank.plausibleMax));
    setFormError(null);
    setFormOpen(true);
  };

  const openEdit = (preset: NumberLabPreset) => {
    setEditingId(preset.id);
    setDraft({
      ...preset,
      title: preset.title || '',
      area: preset.area || 'format',
      valueKind: preset.valueKind || 'amount',
      unitLabel: preset.unitLabel || '',
      expectedAnswer: preset.expectedAnswer || '',
    });
    setMinStr(String(preset.plausibleMin));
    setMaxStr(String(preset.plausibleMax));
    setFormError(null);
    setFormOpen(true);
  };

  const handleMove = (id: string, dir: -1 | 1) => {
    const idx = presets.findIndex((p) => p.id === id);
    const target = idx + dir;
    if (idx === -1 || target < 0 || target >= presets.length) return;
    const copy = [...presets];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    onChange(copy);
  };

  const handleDelete = (id: string) => {
    onChange(presets.filter((p) => p.id !== id));
    if (editingId === id) {
      setFormOpen(false);
      setEditingId(null);
    }
  };

  const handleApplyPreset = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedTitle = (draft.title || '').trim();
    const trimmedContext = draft.context.trim();
    const trimmedText = draft.text.trim();
    const trimmedNote = draft.plausibleNote.trim();
    const trimmedTask = draft.task.trim();
    const trimmedExpected = (draft.expectedAnswer || '').trim();
    const trimmedExplanation = draft.explanation.trim();
    const trimmedUnit = (draft.unitLabel || '').trim();

    if (!trimmedContext || !trimmedText) {
      setFormError('Context and Example Value(s) are required.');
      return;
    }

    const parsedMin = Number(minStr.trim());
    const parsedMax = Number(maxStr.trim());
    if (!Number.isFinite(parsedMin) || !Number.isFinite(parsedMax)) {
      setFormError('Plausible Min and Plausible Max must be valid numbers.');
      return;
    }
    if (parsedMin > parsedMax) {
      setFormError('Plausible Min cannot be greater than Plausible Max.');
      return;
    }

    const finalized: NumberLabPreset = {
      ...draft,
      ...(trimmedTitle ? { title: trimmedTitle } : { title: undefined }),
      area: draft.area || 'format',
      context: trimmedContext,
      text: trimmedText,
      valueKind: draft.valueKind || 'amount',
      ...(trimmedUnit ? { unitLabel: trimmedUnit } : { unitLabel: undefined }),
      plausibleMin: parsedMin,
      plausibleMax: parsedMax,
      plausibleNote: trimmedNote,
      task: trimmedTask,
      ...(trimmedExpected
        ? { expectedAnswer: trimmedExpected }
        : { expectedAnswer: undefined }),
      explanation: trimmedExplanation,
    };

    if (editingId) {
      onChange(presets.map((p) => (p.id === editingId ? finalized : p)));
    } else {
      onChange([...presets, finalized]);
    }
    setFormOpen(false);
    setEditingId(null);
    setFormError(null);
  };

  return (
    <div className="bg-[#0B172A] border border-[#233E66] rounded-xl p-4 sm:p-5 flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h4 className="text-sm font-semibold text-white">
            Number Lab Examples &amp; Presets ({presets.length})
          </h4>
          <p className="text-xs text-slate-400 mt-0.5">
            Create, edit, reorder, and delete examples across Format Explorer,
            Build a Number, Number in Words, Context (+/−), Identifiers, and
            Textbook Workspace.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={openAdd}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#142847] border border-[#233E66] text-teal-200 hover:border-teal-400/60 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Add Example</span>
          </button>
          <button
            type="button"
            onClick={() => void onSaveSection()}
            disabled={saving}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-teal-600 hover:bg-teal-500 text-white cursor-pointer disabled:opacity-50"
          >
            <Save className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{saving ? 'Saving...' : 'Save'}</span>
          </button>
        </div>
      </div>

      {/* Area Filter */}
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => setAreaFilter('all')}
          className={`px-2.5 py-1 text-[11px] font-medium rounded-lg border cursor-pointer ${
            areaFilter === 'all'
              ? 'bg-teal-500/20 border-teal-400 text-teal-100 font-semibold'
              : 'bg-[#0F1E36] border-[#233B61] text-slate-300 hover:text-white'
          }`}
        >
          All ({presets.length})
        </button>
        {(Object.keys(NUMBER_LAB_AREA_LABELS) as NumberLabArea[]).map(
          (areaKey) => {
            const count = presets.filter(
              (p) => (p.area || 'format') === areaKey
            ).length;
            return (
              <button
                key={areaKey}
                type="button"
                onClick={() => setAreaFilter(areaKey)}
                className={`px-2.5 py-1 text-[11px] font-medium rounded-lg border cursor-pointer ${
                  areaFilter === areaKey
                    ? 'bg-teal-500/20 border-teal-400 text-teal-100 font-semibold'
                    : 'bg-[#0F1E36] border-[#233B61] text-slate-300 hover:text-white'
                }`}
              >
                {NUMBER_LAB_AREA_LABELS[areaKey]} ({count})
              </button>
            );
          }
        )}
      </div>

      {/* Preset List */}
      {visiblePresets.length === 0 ? (
        <div className="border border-dashed border-[#233B61] rounded-xl p-4 text-xs text-slate-400 text-center">
          No examples in this filter yet. Click &ldquo;Add Example&rdquo; above
          to create one.
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {visiblePresets.map((preset) => {
            const globalIdx = presets.findIndex((p) => p.id === preset.id);
            const areaKey = preset.area || 'format';
            return (
              <div
                key={preset.id}
                className="bg-[#0F1E36] border border-[#233B61] rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-3"
              >
                <div className="min-w-0 flex-1 flex flex-col gap-0.5">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-mono text-teal-300">
                      #{globalIdx + 1}
                    </span>
                    <span className="font-semibold text-white truncate">
                      {getPresetDisplayTitle(preset)}
                    </span>
                    <span className="text-slate-500" aria-hidden="true">
                      ·
                    </span>
                    <span className="font-mono text-sky-200">{preset.text}</span>
                    <span className="px-1.5 py-0.5 text-[10px] font-mono rounded bg-[#142847] text-sky-200 border border-[#233E66]">
                      {NUMBER_LAB_AREA_LABELS[areaKey]}
                    </span>
                    <span className="text-slate-400">{preset.writtenIn}</span>
                    {preset.valueKind && (
                      <span className="px-1.5 py-0.5 text-[10px] font-mono rounded bg-[#142847] text-teal-200 border border-[#233E66]">
                        {preset.valueKind}
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-slate-400 truncate">
                    Context: {preset.context}
                    {preset.expectedAnswer
                      ? ` · Expected: ${preset.expectedAnswer}`
                      : ''}
                  </div>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleMove(preset.id, -1)}
                    disabled={globalIdx === 0}
                    aria-label={`Move preset ${globalIdx + 1} up`}
                    title="Move up"
                    className="p-1.5 rounded-lg bg-[#142847] border border-[#233E66] text-slate-300 hover:text-white disabled:opacity-40 cursor-pointer"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMove(preset.id, 1)}
                    disabled={globalIdx === presets.length - 1}
                    aria-label={`Move preset ${globalIdx + 1} down`}
                    title="Move down"
                    className="p-1.5 rounded-lg bg-[#142847] border border-[#233E66] text-slate-300 hover:text-white disabled:opacity-40 cursor-pointer"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => openEdit(preset)}
                    aria-label={`Edit preset ${globalIdx + 1}`}
                    title="Edit"
                    className="p-1.5 rounded-lg bg-[#142847] border border-[#233E66] text-sky-200 hover:text-white cursor-pointer"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(preset.id)}
                    aria-label={`Delete preset ${globalIdx + 1}`}
                    title="Delete"
                    className="p-1.5 rounded-lg bg-[#142847] border border-[#233E66] text-rose-300 hover:bg-rose-500/15 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Example Form */}
      {formOpen && (
        <form
          onSubmit={handleApplyPreset}
          noValidate
          className="bg-[#0F1E36] border border-teal-400/40 rounded-xl p-4 flex flex-col gap-3.5"
        >
          <h5 className="text-xs font-semibold uppercase tracking-wider text-teal-300">
            {editingId ? 'Edit Number Lab Example' : 'New Number Lab Example'}
          </h5>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="flex flex-col gap-1">
              <label
                htmlFor="nl-preset-title"
                className="text-xs font-semibold text-sky-300"
              >
                Example Title
              </label>
              <input
                id="nl-preset-title"
                type="text"
                value={draft.title || ''}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, title: e.target.value }))
                }
                placeholder="e.g., US Online Store Price"
                className="px-3 py-2 text-sm bg-[#0B172A] border border-[#233E66] rounded-lg text-white focus:outline-none focus:border-teal-400"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label
                htmlFor="nl-preset-area"
                className="text-xs font-semibold text-sky-300"
              >
                Exploration Area
              </label>
              <select
                id="nl-preset-area"
                value={draft.area || 'format'}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    area: e.target.value as NumberLabArea,
                  }))
                }
                className="px-3 py-2 text-sm bg-[#0B172A] border border-[#233E66] rounded-lg text-white focus:outline-none focus:border-teal-400"
              >
                {(Object.keys(NUMBER_LAB_AREA_LABELS) as NumberLabArea[]).map(
                  (areaKey) => (
                    <option key={areaKey} value={areaKey}>
                      {NUMBER_LAB_AREA_LABELS[areaKey]}
                    </option>
                  )
                )}
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label
                htmlFor="nl-preset-context"
                className="text-xs font-semibold text-sky-300"
              >
                Context
              </label>
              <input
                id="nl-preset-context"
                type="text"
                value={draft.context}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, context: e.target.value }))
                }
                placeholder="e.g., Price on a US online store"
                className="px-3 py-2 text-sm bg-[#0B172A] border border-[#233E66] rounded-lg text-white focus:outline-none focus:border-teal-400"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="flex flex-col gap-1">
              <label
                htmlFor="nl-preset-text"
                className="text-xs font-semibold text-sky-300"
              >
                Example Value(s) (exact)
              </label>
              <input
                id="nl-preset-text"
                type="text"
                value={draft.text}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, text: e.target.value }))
                }
                placeholder="e.g., $1,299.50 or 10.3"
                className="px-3 py-2 text-sm font-mono bg-[#0B172A] border border-[#233E66] rounded-lg text-white focus:outline-none focus:border-teal-400"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label
                htmlFor="nl-preset-written-in"
                className="text-xs font-semibold text-sky-300"
              >
                Number Format / Convention
              </label>
              <select
                id="nl-preset-written-in"
                value={draft.writtenIn}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    writtenIn: e.target.value as NumberLabFormat,
                  }))
                }
                className="px-3 py-2 text-sm bg-[#0B172A] border border-[#233E66] rounded-lg text-white focus:outline-none focus:border-teal-400"
              >
                <option value="SA">SA (space thousands, comma decimal)</option>
                <option value="US">US (comma thousands, point decimal)</option>
                <option value="European">
                  European (point thousands, comma decimal)
                </option>
              </select>
            </div>

            <div className="flex flex-col gap-1">
              <label
                htmlFor="nl-preset-kind"
                className="text-xs font-semibold text-sky-300"
              >
                Value Kind
              </label>
              <select
                id="nl-preset-kind"
                value={draft.valueKind || 'amount'}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    valueKind: e.target.value as NumberLabValueKind,
                  }))
                }
                className="px-3 py-2 text-sm bg-[#0B172A] border border-[#233E66] rounded-lg text-white focus:outline-none focus:border-teal-400"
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

            <div className="flex flex-col gap-1">
              <label
                htmlFor="nl-preset-unit"
                className="text-xs font-semibold text-sky-300"
              >
                Unit Label (Optional)
              </label>
              <input
                id="nl-preset-unit"
                type="text"
                value={draft.unitLabel || ''}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, unitLabel: e.target.value }))
                }
                placeholder="e.g., °C, km, Flat #, overs"
                className="px-3 py-2 text-sm bg-[#0B172A] border border-[#233E66] rounded-lg text-white focus:outline-none focus:border-teal-400"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="flex flex-col gap-1">
              <label
                htmlFor="nl-preset-min"
                className="text-xs font-semibold text-sky-300"
              >
                Plausible Min
              </label>
              <input
                id="nl-preset-min"
                type="number"
                step="any"
                value={minStr}
                onChange={(e) => setMinStr(e.target.value)}
                className="px-3 py-2 text-sm font-mono bg-[#0B172A] border border-[#233E66] rounded-lg text-white focus:outline-none focus:border-teal-400"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label
                htmlFor="nl-preset-max"
                className="text-xs font-semibold text-sky-300"
              >
                Plausible Max
              </label>
              <input
                id="nl-preset-max"
                type="number"
                step="any"
                value={maxStr}
                onChange={(e) => setMaxStr(e.target.value)}
                className="px-3 py-2 text-sm font-mono bg-[#0B172A] border border-[#233E66] rounded-lg text-white focus:outline-none focus:border-teal-400"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label
                htmlFor="nl-preset-plausible-note"
                className="text-xs font-semibold text-sky-300"
              >
                Plausible Note
              </label>
              <input
                id="nl-preset-plausible-note"
                type="text"
                value={draft.plausibleNote}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, plausibleNote: e.target.value }))
                }
                placeholder="e.g., A laptop bag usually costs R200–R3 000."
                className="px-3 py-2 text-sm bg-[#0B172A] border border-[#233E66] rounded-lg text-white focus:outline-none focus:border-teal-400"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="flex flex-col gap-1">
              <label
                htmlFor="nl-preset-task"
                className="text-xs font-semibold text-sky-300"
              >
                Learner Task
              </label>
              <input
                id="nl-preset-task"
                type="text"
                value={draft.task}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, task: e.target.value }))
                }
                placeholder="e.g., Convert this price to SA format and explain the comma."
                className="px-3 py-2 text-sm bg-[#0B172A] border border-[#233E66] rounded-lg text-white focus:outline-none focus:border-teal-400"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label
                htmlFor="nl-preset-expected"
                className="text-xs font-semibold text-sky-300"
              >
                Expected Answer
              </label>
              <input
                id="nl-preset-expected"
                type="text"
                value={draft.expectedAnswer || ''}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    expectedAnswer: e.target.value,
                  }))
                }
                placeholder="e.g., $1 299,50 or Floor 12, Unit 14"
                className="px-3 py-2 text-sm font-mono bg-[#0B172A] border border-[#233E66] rounded-lg text-white focus:outline-none focus:border-teal-400"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <label
              htmlFor="nl-preset-explanation"
              className="text-xs font-semibold text-sky-300"
            >
              Model Explanation
            </label>
            <textarea
              id="nl-preset-explanation"
              rows={2}
              value={draft.explanation}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, explanation: e.target.value }))
              }
              placeholder="Explain what happens when separators or format rules change..."
              className="px-3 py-2 text-sm bg-[#0B172A] border border-[#233E66] rounded-lg text-white focus:outline-none focus:border-teal-400"
            />
          </div>

          {formError && (
            <div className="text-xs text-rose-300 bg-rose-500/15 border border-rose-400/40 rounded-lg px-3 py-2">
              {formError}
            </div>
          )}

          <div className="flex items-center gap-2">
            <button
              type="submit"
              className="px-3.5 py-2 text-xs font-semibold rounded-lg bg-teal-600 hover:bg-teal-500 text-white cursor-pointer"
            >
              {editingId ? 'Update Example' : 'Add to List'}
            </button>
            <button
              type="button"
              onClick={() => {
                setFormOpen(false);
                setEditingId(null);
                setFormError(null);
              }}
              className="px-3.5 py-2 text-xs font-medium rounded-lg bg-[#142847] border border-[#233E66] text-slate-200 hover:text-white cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
