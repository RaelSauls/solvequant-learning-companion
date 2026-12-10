import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, RefreshCw, XCircle } from 'lucide-react';
import {
  CoordStringPair,
  InputCoords,
  PointCoord,
  RectangleCoords,
  TRANSFORMATIONS,
  TRANSFORMATION_MAP,
  TransformationMeta,
  TransformationType,
  VERTEX_IDS,
  VertexId,
  VertexLabels,
  formatCoordValue,
  transformPoint,
} from '../types/geometry';

type QuestionMode = 'single' | 'backward' | 'multi';
export type TransformationCategory = 'all' | 'reflections' | 'rotations';

interface ApplyTransformationActivityProps {
  coords: RectangleCoords;
  vertexLabels: VertexLabels;
  selectedVertex: VertexId;
  activeTransform: TransformationType | null;
  onSelectVertex: (id: VertexId) => void;
}

const EMPTY_INPUT_COORDS: InputCoords = {
  A: { x: '', y: '' },
  B: { x: '', y: '' },
  C: { x: '', y: '' },
  D: { x: '', y: '' },
};

function getTransformsForCategory(
  category: TransformationCategory
): TransformationMeta[] {
  if (category === 'reflections') {
    return TRANSFORMATIONS.filter((t) => t.category === 'reflection');
  }
  if (category === 'rotations') {
    return TRANSFORMATIONS.filter((t) => t.category === 'rotation');
  }
  return TRANSFORMATIONS;
}

function parseAnswerNumber(raw: string): number | null {
  const normalized = raw.trim().replace(/−/g, '-').replace(/,/g, '.');
  if (
    !normalized ||
    normalized === '-' ||
    normalized === '.' ||
    normalized === '-.'
  ) {
    return null;
  }
  const num = Number(normalized);
  if (!Number.isFinite(num)) return null;
  return Object.is(num, -0) ? 0 : num;
}

function pointsEqual(a: PointCoord, b: PointCoord): boolean {
  return Math.abs(a.x - b.x) < 1e-4 && Math.abs(a.y - b.y) < 1e-4;
}

function isNonOrigin(p: PointCoord): boolean {
  return Math.abs(p.x) > 1e-4 || Math.abs(p.y) > 1e-4;
}

function isUnambiguousPoint(p: PointCoord): boolean {
  return (
    Math.abs(p.x) > 1e-4 &&
    Math.abs(p.y) > 1e-4 &&
    Math.abs(Math.abs(p.x) - Math.abs(p.y)) > 1e-4
  );
}

function pickRandomTransformation(
  category: TransformationCategory,
  excludeId?: TransformationType,
  avoidFixedForPoint?: PointCoord
): TransformationType {
  const pool = getTransformsForCategory(category);
  let candidates = pool;

  if (avoidFixedForPoint && isNonOrigin(avoidFixedForPoint)) {
    const moving = candidates.filter(
      (t) => !pointsEqual(transformPoint(avoidFixedForPoint, t.id), avoidFixedForPoint)
    );
    if (moving.length > 0) {
      candidates = moving;
    }
  }

  if (excludeId && candidates.length > 1) {
    const filtered = candidates.filter((t) => t.id !== excludeId);
    if (filtered.length > 0) {
      candidates = filtered;
    }
  }

  const chosen = candidates[Math.floor(Math.random() * candidates.length)];
  return chosen.id;
}

function pickRandomVertex(excludeId?: VertexId): VertexId {
  const candidates =
    excludeId && VERTEX_IDS.length > 1
      ? VERTEX_IDS.filter((id) => id !== excludeId)
      : VERTEX_IDS;
  return candidates[Math.floor(Math.random() * candidates.length)];
}

function formatPointText(p: PointCoord): string {
  return `(${formatCoordValue(p.x)}, ${formatCoordValue(p.y)})`;
}

function buildSingleVertexQuestionText(
  transform: TransformationType,
  label: string,
  pt: PointCoord
): string {
  const coordText = formatPointText(pt);
  switch (transform) {
    case 'rotate_90_cw':
      return `A 90° clockwise rotation is performed about the origin. What are the new coordinates of ${label}${coordText}?`;
    case 'rotate_90_ccw':
      return `A 90° anticlockwise rotation is performed about the origin. What are the new coordinates of ${label}${coordText}?`;
    case 'rotate_180':
      return `A 180° rotation is performed about the origin. What are the new coordinates of ${label}${coordText}?`;
    case 'reflect_x':
      return `${label}${coordText} is reflected across the x-axis. What are the new coordinates of ${label}'?`;
    case 'reflect_y':
      return `${label}${coordText} is reflected across the y-axis. What are the new coordinates of ${label}'?`;
    case 'reflect_y_x':
      return `${label}${coordText} is reflected in the line y = x. What are the new coordinates of ${label}'?`;
    case 'reflect_y_neg_x':
      return `${label}${coordText} is reflected in the line y = −x. What are the new coordinates of ${label}'?`;
  }
}

function buildMultiVertexInstructionText(
  transform: TransformationType,
  shapeName: string
): string {
  switch (transform) {
    case 'rotate_90_cw':
      return `Apply a 90° clockwise rotation about the origin to rectangle ${shapeName}. Enter the new coordinates for each vertex.`;
    case 'rotate_90_ccw':
      return `Apply a 90° anticlockwise rotation about the origin to rectangle ${shapeName}. Enter the new coordinates for each vertex.`;
    case 'rotate_180':
      return `Apply a 180° rotation about the origin to rectangle ${shapeName}. Enter the new coordinates for each vertex.`;
    case 'reflect_x':
      return `Reflect rectangle ${shapeName} across the x-axis. Enter the new coordinates for each vertex.`;
    case 'reflect_y':
      return `Reflect rectangle ${shapeName} across the y-axis. Enter the new coordinates for each vertex.`;
    case 'reflect_y_x':
      return `Reflect rectangle ${shapeName} in the line y = x. Enter the new coordinates for each vertex.`;
    case 'reflect_y_neg_x':
      return `Reflect rectangle ${shapeName} in the line y = −x. Enter the new coordinates for each vertex.`;
  }
}

export default function ApplyTransformationActivity({
  coords,
  vertexLabels,
  selectedVertex,
  activeTransform,
  onSelectVertex,
}: ApplyTransformationActivityProps) {
  const [category, setCategory] = useState<TransformationCategory>('all');
  const [mode, setMode] = useState<QuestionMode>('single');
  const [targetVertexId, setTargetVertexId] = useState<VertexId>(selectedVertex);
  const [questionTransform, setQuestionTransform] = useState<TransformationType>(
    () => pickRandomTransformation('all')
  );
  const [backwardTransform, setBackwardTransform] = useState<TransformationType>(
    () => pickRandomTransformation('all', undefined, coords[selectedVertex])
  );

  // Type A: Single vertex answer inputs
  const [singleAnswer, setSingleAnswer] = useState<CoordStringPair>({
    x: '',
    y: '',
  });
  const [singleFeedback, setSingleFeedback] = useState<{
    status: 'correct' | 'incorrect' | 'invalid';
    message: string;
  } | null>(null);

  // Type B: Work backwards selection & feedback
  const [backwardChoice, setBackwardChoice] =
    useState<TransformationType | null>(null);
  const [backwardFeedback, setBackwardFeedback] = useState<{
    status: 'correct' | 'incorrect' | 'invalid';
    message: string;
  } | null>(null);

  // Type C: Multi-vertex answer inputs & per-vertex check status
  const [multiAnswers, setMultiAnswers] = useState<InputCoords>(() => ({
    A: { ...EMPTY_INPUT_COORDS.A },
    B: { ...EMPTY_INPUT_COORDS.B },
    C: { ...EMPTY_INPUT_COORDS.C },
    D: { ...EMPTY_INPUT_COORDS.D },
  }));
  const [multiVertexStatus, setMultiVertexStatus] = useState<
    Partial<Record<VertexId, 'correct' | 'incorrect' | 'invalid'>>
  >({});
  const [multiFeedback, setMultiFeedback] = useState<{
    status: 'correct' | 'incorrect' | 'invalid';
    message: string;
  } | null>(null);

  const availableTransforms = useMemo(
    () => getTransformsForCategory(category),
    [category]
  );

  // Sync target vertex when user explicitly focuses another vertex in Section D
  useEffect(() => {
    setTargetVertexId(selectedVertex);
    setSingleFeedback(null);
  }, [selectedVertex]);

  // Sync question transformation when user clicks a transformation on the graph
  useEffect(() => {
    if (!activeTransform) return;
    const meta = TRANSFORMATION_MAP[activeTransform];
    if (
      (category === 'reflections' && meta.category !== 'reflection') ||
      (category === 'rotations' && meta.category !== 'rotation')
    ) {
      setCategory('all');
    }
    setQuestionTransform(activeTransform);
    setBackwardTransform(activeTransform);
    setSingleFeedback(null);
    setBackwardFeedback(null);
    setMultiVertexStatus({});
    setMultiFeedback(null);
  }, [activeTransform]);

  // Clear stale check feedback whenever graph coordinates change
  useEffect(() => {
    setSingleFeedback(null);
    setBackwardFeedback(null);
    setMultiVertexStatus({});
    setMultiFeedback(null);
  }, [coords]);

  const shapeName = VERTEX_IDS.map((id) => vertexLabels[id]).join('');

  // Live single vertex values
  const singleVertexLabel = vertexLabels[targetVertexId];
  const singleOrigPoint = coords[targetVertexId];
  const singleExpected = useMemo(
    () => transformPoint(singleOrigPoint, questionTransform),
    [singleOrigPoint, questionTransform]
  );

  // Live Work Backwards vertex & image
  const backwardVertexId = useMemo<VertexId>(() => {
    if (isUnambiguousPoint(coords[targetVertexId])) return targetVertexId;
    const unambiguous = VERTEX_IDS.find((id) => isUnambiguousPoint(coords[id]));
    if (unambiguous) return unambiguous;
    if (isNonOrigin(coords[targetVertexId])) return targetVertexId;
    const nonZero = VERTEX_IDS.find((id) => isNonOrigin(coords[id]));
    return nonZero ?? targetVertexId;
  }, [coords, targetVertexId]);

  const backwardOrigPoint = coords[backwardVertexId];
  const backwardVertexLabel = vertexLabels[backwardVertexId];
  const backwardImagePoint = useMemo(
    () => transformPoint(backwardOrigPoint, backwardTransform),
    [backwardOrigPoint, backwardTransform]
  );

  const resetAllInputsAndFeedback = () => {
    setSingleAnswer({ x: '', y: '' });
    setSingleFeedback(null);
    setBackwardChoice(null);
    setBackwardFeedback(null);
    setMultiAnswers({
      A: { x: '', y: '' },
      B: { x: '', y: '' },
      C: { x: '', y: '' },
      D: { x: '', y: '' },
    });
    setMultiVertexStatus({});
    setMultiFeedback(null);
  };

  const handleCategoryChange = (nextCategory: TransformationCategory) => {
    setCategory(nextCategory);
    const nextQ = pickRandomTransformation(nextCategory, questionTransform);
    const nextBw = pickRandomTransformation(
      nextCategory,
      backwardTransform,
      backwardOrigPoint
    );
    setQuestionTransform(nextQ);
    setBackwardTransform(nextBw);
    resetAllInputsAndFeedback();
  };

  const handleNewQuestion = () => {
    resetAllInputsAndFeedback();

    if (mode === 'backward') {
      const nextBw = pickRandomTransformation(
        category,
        backwardTransform,
        backwardOrigPoint
      );
      setBackwardTransform(nextBw);
      return;
    }

    const nextTransform = pickRandomTransformation(category, questionTransform);
    setQuestionTransform(nextTransform);

    if (category === 'all') {
      const nextMode: QuestionMode = Math.random() < 0.5 ? 'single' : 'multi';
      setMode(nextMode);
      if (nextMode === 'single') {
        setTargetVertexId((prev) => pickRandomVertex(prev));
      }
    } else if (mode === 'single') {
      setTargetVertexId((prev) => pickRandomVertex(prev));
    }
  };

  const handleClearInputs = () => {
    if (mode === 'single') {
      setSingleAnswer({ x: '', y: '' });
      setSingleFeedback(null);
    } else if (mode === 'backward') {
      setBackwardChoice(null);
      setBackwardFeedback(null);
    } else {
      setMultiAnswers({
        A: { x: '', y: '' },
        B: { x: '', y: '' },
        C: { x: '', y: '' },
        D: { x: '', y: '' },
      });
      setMultiVertexStatus({});
      setMultiFeedback(null);
    }
  };

  const handleCheckSingle = () => {
    const xVal = parseAnswerNumber(singleAnswer.x);
    const yVal = parseAnswerNumber(singleAnswer.y);
    if (xVal === null || yVal === null) {
      setSingleFeedback({
        status: 'invalid',
        message: 'Enter valid numbers for both x and y before checking.',
      });
      return;
    }
    if (pointsEqual({ x: xVal, y: yVal }, singleExpected)) {
      setSingleFeedback({
        status: 'correct',
        message: `Correct! ${singleVertexLabel}' is ${formatPointText(singleExpected)}.`,
      });
    } else {
      setSingleFeedback({
        status: 'incorrect',
        message:
          'Incorrect. Check your signs and coordinate order, then try again.',
      });
    }
  };

  const handleCheckBackward = () => {
    if (!backwardChoice) {
      setBackwardFeedback({
        status: 'invalid',
        message: 'Select a transformation before checking your answer.',
      });
      return;
    }

    const candidateImage = transformPoint(backwardOrigPoint, backwardChoice);
    if (pointsEqual(candidateImage, backwardImagePoint)) {
      setBackwardFeedback({
        status: 'correct',
        message: `Correct! ${TRANSFORMATION_MAP[backwardChoice].label} maps ${backwardVertexLabel}${formatPointText(backwardOrigPoint)} to ${backwardVertexLabel}'${formatPointText(backwardImagePoint)}.`,
      });
    } else {
      setBackwardFeedback({
        status: 'incorrect',
        message:
          'Incorrect. Compare how the coordinates and signs changed, then try again.',
      });
    }
  };

  const handleCheckMulti = () => {
    const nextStatus: Partial<
      Record<VertexId, 'correct' | 'incorrect' | 'invalid'>
    > = {};
    const needAttentionLabels: string[] = [];
    let correctCount = 0;
    let hasInvalid = false;

    for (const id of VERTEX_IDS) {
      const labelPrime = `${vertexLabels[id]}'`;
      const xVal = parseAnswerNumber(multiAnswers[id].x);
      const yVal = parseAnswerNumber(multiAnswers[id].y);
      if (xVal === null || yVal === null) {
        nextStatus[id] = 'invalid';
        needAttentionLabels.push(labelPrime);
        hasInvalid = true;
        continue;
      }
      const expected = transformPoint(coords[id], questionTransform);
      if (pointsEqual({ x: xVal, y: yVal }, expected)) {
        nextStatus[id] = 'correct';
        correctCount += 1;
      } else {
        nextStatus[id] = 'incorrect';
        needAttentionLabels.push(labelPrime);
      }
    }

    setMultiVertexStatus(nextStatus);

    if (correctCount === VERTEX_IDS.length) {
      setMultiFeedback({
        status: 'correct',
        message: `Correct! All 4 vertices of ${shapeName}' match the transformation.`,
      });
    } else if (
      hasInvalid &&
      correctCount === 0 &&
      needAttentionLabels.length === 4
    ) {
      setMultiFeedback({
        status: 'invalid',
        message: 'Enter valid numbers for each vertex, then try again.',
      });
    } else {
      setMultiFeedback({
        status: 'incorrect',
        message: `${correctCount} of 4 vertices correct. Check ${needAttentionLabels.join(', ')}, then try again.`,
      });
    }
  };

  return (
    <section
      aria-labelledby="apply-transformation-heading"
      className="bg-[#0F1E36] border border-[#233B61] rounded-2xl p-4 sm:p-6 shadow-xl flex flex-col gap-4"
    >
      {/* Header + Question Type Selector */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1C3357] pb-3">
        <div>
          <h2
            id="apply-transformation-heading"
            className="text-base sm:text-lg font-semibold text-white"
          >
            Apply the Transformation
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Work out the result using the live graph coordinates, then check your answer.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Question type"
          className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#0B172A] border border-[#233E66] rounded-xl"
        >
          {(
            [
              { id: 'single', label: 'A. New Coordinates' },
              { id: 'backward', label: 'B. Work Backwards' },
              { id: 'multi', label: 'C. All Vertices' },
            ] as const
          ).map((tab) => {
            const active = mode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setMode(tab.id)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                  active
                    ? 'bg-teal-500/20 border border-teal-400 text-teal-100'
                    : 'border border-transparent text-slate-300 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Compact Transformation Category Selection + New Question */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div
          role="group"
          aria-label="Transformation category"
          className="inline-flex flex-wrap items-center gap-1 p-1 bg-[#0B172A] border border-[#233E66] rounded-xl"
        >
          {(
            [
              { id: 'all', label: 'All transformations (random)' },
              { id: 'reflections', label: 'Reflections only' },
              { id: 'rotations', label: 'Rotations only' },
            ] as const
          ).map((opt) => {
            const active = category === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={active}
                onClick={() => handleCategoryChange(opt.id)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                  active
                    ? 'bg-sky-500/20 border border-sky-400/70 text-sky-100'
                    : 'border border-transparent text-slate-300 hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={handleNewQuestion}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-sky-600 hover:bg-sky-500 text-white transition-colors cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
          <span>New Question</span>
        </button>
      </div>

      {/* Mode A: Single Vertex */}
      {mode === 'single' && (
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-slate-400">Vertex:</span>
              <div className="inline-flex items-center gap-1 p-0.5 bg-[#0B172A] border border-[#233E66] rounded-lg">
                {VERTEX_IDS.map((id) => {
                  const isSel = targetVertexId === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => {
                        setTargetVertexId(id);
                        onSelectVertex(id);
                        setSingleFeedback(null);
                      }}
                      aria-pressed={isSel}
                      className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                        isSel
                          ? 'bg-purple-500 text-white'
                          : 'text-slate-300 hover:text-white'
                      }`}
                    >
                      {vertexLabels[id]}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <label
                htmlFor="apply-single-transform"
                className="text-xs font-medium text-slate-400"
              >
                Transformation:
              </label>
              <select
                id="apply-single-transform"
                value={questionTransform}
                onChange={(e) => {
                  setQuestionTransform(e.target.value as TransformationType);
                  setSingleFeedback(null);
                }}
                className="px-2.5 py-1.5 text-xs font-medium bg-[#0B172A] border border-[#26416A] rounded-lg text-white focus:outline-none focus:border-teal-400"
              >
                {availableTransforms.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="bg-[#0B172A] border border-[#233E66] rounded-xl p-4 flex flex-col gap-3">
            <p
              data-testid="apply-question-prompt"
              className="text-sm sm:text-base font-medium text-white"
            >
              {buildSingleVertexQuestionText(
                questionTransform,
                singleVertexLabel,
                singleOrigPoint
              )}
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <span className="text-sm font-mono font-semibold text-orange-300">
                {singleVertexLabel}&apos; =
              </span>

              <div className="relative flex items-center w-28">
                <label
                  htmlFor="apply-single-x"
                  className="absolute left-2.5 text-xs font-mono text-slate-400 select-none pointer-events-none"
                >
                  x=
                </label>
                <input
                  id="apply-single-x"
                  type="text"
                  inputMode="decimal"
                  value={singleAnswer.x}
                  onChange={(e) => {
                    setSingleAnswer((prev) => ({ ...prev, x: e.target.value }));
                    setSingleFeedback(null);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleCheckSingle();
                  }}
                  aria-label={`New x coordinate for ${singleVertexLabel}`}
                  className="w-full h-9 pl-8 pr-2 text-sm font-mono tabular-nums text-white bg-[#102038] border border-[#26416A] rounded-lg focus:border-teal-400 focus:outline-none"
                />
              </div>

              <div className="relative flex items-center w-28">
                <label
                  htmlFor="apply-single-y"
                  className="absolute left-2.5 text-xs font-mono text-slate-400 select-none pointer-events-none"
                >
                  y=
                </label>
                <input
                  id="apply-single-y"
                  type="text"
                  inputMode="decimal"
                  value={singleAnswer.y}
                  onChange={(e) => {
                    setSingleAnswer((prev) => ({ ...prev, y: e.target.value }));
                    setSingleFeedback(null);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleCheckSingle();
                  }}
                  aria-label={`New y coordinate for ${singleVertexLabel}`}
                  className="w-full h-9 pl-8 pr-2 text-sm font-mono tabular-nums text-white bg-[#102038] border border-[#26416A] rounded-lg focus:border-teal-400 focus:outline-none"
                />
              </div>

              <button
                type="button"
                onClick={handleCheckSingle}
                className="px-4 py-2 text-xs font-semibold rounded-lg bg-teal-600 hover:bg-teal-500 text-white cursor-pointer"
              >
                Check Answer
              </button>

              <button
                type="button"
                onClick={handleClearInputs}
                className="px-3 py-2 text-xs font-medium rounded-lg bg-[#142847] border border-[#233E66] text-slate-300 hover:text-white cursor-pointer"
              >
                Clear
              </button>
            </div>

            {singleFeedback && (
              <div
                data-testid="apply-feedback"
                role="status"
                className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-xs font-medium ${
                  singleFeedback.status === 'correct'
                    ? 'bg-emerald-500/15 border-emerald-400/50 text-emerald-200'
                    : singleFeedback.status === 'incorrect'
                      ? 'bg-rose-500/15 border-rose-400/50 text-rose-200'
                      : 'bg-amber-500/15 border-amber-400/50 text-amber-200'
                }`}
              >
                {singleFeedback.status === 'correct' ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                ) : (
                  <XCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                )}
                <span>{singleFeedback.message}</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Mode B: Work Backwards */}
      {mode === 'backward' && (
        <div className="flex flex-col gap-3">
          <div className="bg-[#0B172A] border border-[#233E66] rounded-xl p-4 flex flex-col gap-3">
            {!isNonOrigin(backwardOrigPoint) ? (
              <p className="text-sm text-amber-200">
                All vertices are currently at (0, 0). Move a vertex away from the
                origin on the graph to identify a transformation from its coordinates.
              </p>
            ) : (
              <>
                <p
                  data-testid="apply-question-prompt"
                  className="text-sm sm:text-base font-medium text-white"
                >
                  Point{' '}
                  <span className="font-mono text-sky-300">
                    {backwardVertexLabel}
                    {formatPointText(backwardOrigPoint)}
                  </span>{' '}
                  is mapped to{' '}
                  <span className="font-mono text-orange-300">
                    {backwardVertexLabel}&apos;
                    {formatPointText(backwardImagePoint)}
                  </span>
                  . Which transformation was performed?
                </p>

                <div
                  role="radiogroup"
                  aria-label="Choose transformation"
                  className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2"
                >
                  {availableTransforms.map((item) => {
                    const selected = backwardChoice === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => {
                          setBackwardChoice(item.id);
                          setBackwardFeedback(null);
                        }}
                        className={`px-3 py-2 text-xs font-medium rounded-lg border text-left transition-colors cursor-pointer ${
                          selected
                            ? 'bg-teal-500/20 border-teal-400 text-teal-100 font-semibold'
                            : 'bg-[#102038] border-[#26416A] text-slate-200 hover:border-sky-400/50 hover:text-white'
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={handleCheckBackward}
                    className="px-4 py-2 text-xs font-semibold rounded-lg bg-teal-600 hover:bg-teal-500 text-white cursor-pointer"
                  >
                    Check Answer
                  </button>
                  <button
                    type="button"
                    onClick={handleClearInputs}
                    className="px-3 py-2 text-xs font-medium rounded-lg bg-[#142847] border border-[#233E66] text-slate-300 hover:text-white cursor-pointer"
                  >
                    Clear
                  </button>
                </div>

                {backwardFeedback && (
                  <div
                    data-testid="apply-feedback"
                    role="status"
                    className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-xs font-medium ${
                      backwardFeedback.status === 'correct'
                        ? 'bg-emerald-500/15 border-emerald-400/50 text-emerald-200'
                        : backwardFeedback.status === 'incorrect'
                          ? 'bg-rose-500/15 border-rose-400/50 text-rose-200'
                          : 'bg-amber-500/15 border-amber-400/50 text-amber-200'
                    }`}
                  >
                    {backwardFeedback.status === 'correct' ? (
                      <CheckCircle2
                        className="w-4 h-4 shrink-0"
                        aria-hidden="true"
                      />
                    ) : (
                      <XCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                    )}
                    <span>{backwardFeedback.message}</span>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}

      {/* Mode C: Transform All Vertices */}
      {mode === 'multi' && (
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <label
                htmlFor="apply-multi-transform"
                className="text-xs font-medium text-slate-400"
              >
                Transformation:
              </label>
              <select
                id="apply-multi-transform"
                value={questionTransform}
                onChange={(e) => {
                  setQuestionTransform(e.target.value as TransformationType);
                  setMultiVertexStatus({});
                  setMultiFeedback(null);
                }}
                className="px-2.5 py-1.5 text-xs font-medium bg-[#0B172A] border border-[#26416A] rounded-lg text-white focus:outline-none focus:border-teal-400"
              >
                {availableTransforms.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="bg-[#0B172A] border border-[#233E66] rounded-xl p-4 flex flex-col gap-3">
            <p
              data-testid="apply-question-prompt"
              className="text-sm sm:text-base font-medium text-white"
            >
              {buildMultiVertexInstructionText(questionTransform, shapeName)}
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {VERTEX_IDS.map((id) => {
                const label = vertexLabels[id];
                const pt = coords[id];
                const status = multiVertexStatus[id];
                return (
                  <div
                    key={id}
                    data-testid={`apply-multi-row-${id}`}
                    className={`flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-lg border ${
                      status === 'correct'
                        ? 'bg-emerald-500/10 border-emerald-400/50'
                        : status === 'incorrect' || status === 'invalid'
                          ? 'bg-rose-500/10 border-rose-400/50'
                          : 'bg-[#102038] border-[#233E66]'
                    }`}
                  >
                    <span className="text-xs font-mono text-slate-200 tabular-nums">
                      <strong className="text-sky-300">
                        {label}
                        {formatPointText(pt)}
                      </strong>{' '}
                      → <strong className="text-orange-300">{label}&apos;</strong>
                    </span>

                    <div className="flex items-center gap-1.5">
                      <div className="relative flex items-center w-20">
                        <label
                          htmlFor={`apply-multi-${id}-x`}
                          className="absolute left-2 text-[11px] font-mono text-slate-400 select-none pointer-events-none"
                        >
                          x=
                        </label>
                        <input
                          id={`apply-multi-${id}-x`}
                          type="text"
                          inputMode="decimal"
                          value={multiAnswers[id].x}
                          onChange={(e) => {
                            const val = e.target.value;
                            setMultiAnswers((prev) => ({
                              ...prev,
                              [id]: { ...prev[id], x: val },
                            }));
                            setMultiVertexStatus((prev) => {
                              if (!prev[id]) return prev;
                              const next = { ...prev };
                              delete next[id];
                              return next;
                            });
                            setMultiFeedback(null);
                          }}
                          aria-label={`${label}' x coordinate`}
                          className="w-full h-8 pl-6.5 pr-1.5 text-xs font-mono tabular-nums text-white bg-[#0B172A] border border-[#26416A] rounded-md focus:border-teal-400 focus:outline-none"
                        />
                      </div>

                      <div className="relative flex items-center w-20">
                        <label
                          htmlFor={`apply-multi-${id}-y`}
                          className="absolute left-2 text-[11px] font-mono text-slate-400 select-none pointer-events-none"
                        >
                          y=
                        </label>
                        <input
                          id={`apply-multi-${id}-y`}
                          type="text"
                          inputMode="decimal"
                          value={multiAnswers[id].y}
                          onChange={(e) => {
                            const val = e.target.value;
                            setMultiAnswers((prev) => ({
                              ...prev,
                              [id]: { ...prev[id], y: val },
                            }));
                            setMultiVertexStatus((prev) => {
                              if (!prev[id]) return prev;
                              const next = { ...prev };
                              delete next[id];
                              return next;
                            });
                            setMultiFeedback(null);
                          }}
                          aria-label={`${label}' y coordinate`}
                          className="w-full h-8 pl-6.5 pr-1.5 text-xs font-mono tabular-nums text-white bg-[#0B172A] border border-[#26416A] rounded-md focus:border-teal-400 focus:outline-none"
                        />
                      </div>

                      {status === 'correct' && (
                        <CheckCircle2
                          className="w-4 h-4 text-emerald-300 shrink-0"
                          aria-label="Correct"
                        />
                      )}
                      {(status === 'incorrect' || status === 'invalid') && (
                        <XCircle
                          className="w-4 h-4 text-rose-300 shrink-0"
                          aria-label="Needs attention"
                        />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                type="button"
                onClick={handleCheckMulti}
                className="px-4 py-2 text-xs font-semibold rounded-lg bg-teal-600 hover:bg-teal-500 text-white cursor-pointer"
              >
                Check Answer
              </button>
              <button
                type="button"
                onClick={handleClearInputs}
                className="px-3 py-2 text-xs font-medium rounded-lg bg-[#142847] border border-[#233E66] text-slate-300 hover:text-white cursor-pointer"
              >
                Clear
              </button>
            </div>

            {multiFeedback && (
              <div
                data-testid="apply-feedback"
                role="status"
                className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-xs font-medium ${
                  multiFeedback.status === 'correct'
                    ? 'bg-emerald-500/15 border-emerald-400/50 text-emerald-200'
                    : multiFeedback.status === 'incorrect'
                      ? 'bg-rose-500/15 border-rose-400/50 text-rose-200'
                      : 'bg-amber-500/15 border-amber-400/50 text-amber-200'
                }`}
              >
                {multiFeedback.status === 'correct' ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                ) : (
                  <XCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                )}
                <span>{multiFeedback.message}</span>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
