import {
  AlertCircle,
  FlipHorizontal2,
  FlipVertical2,
  RotateCcw,
  RotateCw,
} from 'lucide-react';
import {
  InputCoords,
  RectangleCoords,
  TRANSFORMATION_MAP,
  TRANSFORMATIONS,
  TransformationType,
  VERTEX_IDS,
  VertexId,
  VertexLabels,
  applyTransformation,
  formatCoordValue,
} from '../types/geometry';

interface CoordinatePanelProps {
  coords: RectangleCoords;
  maxAxis: number;
  inputs: InputCoords;
  errors: Partial<Record<VertexId, string>>;
  vertexLabels: VertexLabels;
  labelInputs: VertexLabels;
  labelErrors: Partial<Record<VertexId, string>>;
  snapToGrid: boolean;
  activeTransform: TransformationType | null;
  selectedVertex: VertexId;
  onSnapChange: (snap: boolean) => void;
  onSelectTransform: (type: TransformationType) => void;
  onClearTransform: () => void;
  onSelectVertex: (id: VertexId) => void;
  onLabelChange: (id: VertexId, value: string) => void;
  onLabelBlur: (id: VertexId) => void;
  onInputChange: (id: VertexId, axis: 'x' | 'y', value: string) => void;
  onInputBlur: (id: VertexId, axis: 'x' | 'y') => void;
  onStepCoordinate: (id: VertexId, axis: 'x' | 'y', delta: number) => void;
  onReset: () => void;
}

function getTransformIcon(id: TransformationType) {
  switch (id) {
    case 'rotate_90_cw':
      return <RotateCw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />;
    case 'rotate_90_ccw':
      return <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />;
    case 'rotate_180':
      return <RotateCw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />;
    case 'reflect_x':
      return <FlipVertical2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />;
    case 'reflect_y':
    case 'reflect_y_x':
    case 'reflect_y_neg_x':
      return <FlipHorizontal2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />;
  }
}

export default function CoordinatePanel({
  coords,
  maxAxis,
  inputs,
  errors,
  vertexLabels,
  labelInputs,
  labelErrors,
  snapToGrid,
  activeTransform,
  selectedVertex,
  onSnapChange,
  onSelectTransform,
  onClearTransform,
  onSelectVertex,
  onLabelChange,
  onLabelBlur,
  onInputChange,
  onInputBlur,
  onStepCoordinate,
  onReset,
}: CoordinatePanelProps) {
  const transformedCoords = activeTransform
    ? applyTransformation(coords, activeTransform)
    : null;
  const activeMeta = activeTransform
    ? TRANSFORMATION_MAP[activeTransform]
    : null;
  const focusedLabel = vertexLabels[selectedVertex];
  const shapeName = VERTEX_IDS.map((id) => vertexLabels[id]).join('');

  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>,
    id: VertexId,
    axis: 'x' | 'y'
  ) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      onStepCoordinate(id, axis, snapToGrid ? 1 : 0.5);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      onStepCoordinate(id, axis, snapToGrid ? -1 : -0.5);
    }
  };

  return (
    <aside className="h-full bg-[#102038] p-2.5 sm:p-3 flex flex-col gap-2">
      {/* A. Rectangle Coordinates */}
      <section
        aria-labelledby="section-coordinates-heading"
        className="bg-[#142847] border border-[#233E66] rounded-xl p-2.5 flex flex-col gap-2"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-baseline gap-2 flex-wrap">
            <h2
              id="section-coordinates-heading"
              className="text-xs font-semibold uppercase tracking-wider text-sky-300"
            >
              A. Rectangle Coordinates ({shapeName})
            </h2>
            <span className="text-[11px] text-slate-400 tabular-nums">
              −{formatCoordValue(maxAxis)} to {formatCoordValue(maxAxis)}
            </span>
          </div>

          <div
            className="inline-flex items-center gap-0.5 p-0.5 bg-[#0B172A] border border-[#1E3659] rounded-lg shrink-0"
            role="group"
            aria-label="Drag snapping mode"
          >
            <button
              type="button"
              onClick={() => onSnapChange(true)}
              className={`px-2 py-0.5 text-[11px] font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                snapToGrid
                  ? 'bg-sky-500/20 text-sky-200 border border-sky-400/40'
                  : 'text-slate-400 hover:text-slate-200 border border-transparent'
              }`}
            >
              Whole Units
            </button>
            <button
              type="button"
              onClick={() => onSnapChange(false)}
              className={`px-2 py-0.5 text-[11px] font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                !snapToGrid
                  ? 'bg-sky-500/20 text-sky-200 border border-sky-400/40'
                  : 'text-slate-400 hover:text-slate-200 border border-transparent'
              }`}
            >
              Free (0.1)
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          {VERTEX_IDS.map((id) => {
            const inputPair = inputs[id];
            const coordError = errors[id];
            const labelError = labelErrors[id];
            const errorMsg = labelError || coordError;
            const displayLabel = vertexLabels[id];
            const isSelected = id === selectedVertex;
            const transPt = transformedCoords ? transformedCoords[id] : null;

            return (
              <div key={id} className="flex flex-col gap-1">
                <div className="grid grid-cols-[2.5rem_1fr_1fr] sm:grid-cols-[2.125rem_1fr_1fr_auto] items-center gap-2">
                  <input
                    id={`vertex-label-${id}`}
                    type="text"
                    value={labelInputs[id]}
                    onFocus={(e) => e.currentTarget.select()}
                    onChange={(e) => onLabelChange(id, e.target.value)}
                    onBlur={() => onLabelBlur(id)}
                    aria-label={`Rename vertex ${displayLabel}`}
                    title={`Rename vertex ${displayLabel} (A–Z)`}
                    className={`w-10 h-10 sm:w-8.5 sm:h-8 text-center text-xs font-mono font-semibold uppercase rounded-lg border transition-colors focus:outline-none focus:ring-2 ${
                      isSelected
                        ? 'text-purple-200 bg-purple-500/20 border-purple-400/70 focus:border-purple-300 focus:ring-purple-400/25'
                        : 'text-sky-300 bg-[#0B172A] border-[#26416A] focus:border-sky-400 focus:ring-sky-400/25'
                    }`}
                  />

                  <div className="relative flex items-center">
                    <label
                      htmlFor={`vertex-${id}-x`}
                      className="absolute left-2.5 text-[11px] font-mono font-medium text-slate-400 select-none pointer-events-none"
                    >
                      x=
                    </label>
                    <input
                      id={`vertex-${id}-x`}
                      type="text"
                      inputMode="decimal"
                      value={inputPair.x}
                      onChange={(e) => onInputChange(id, 'x', e.target.value)}
                      onBlur={() => onInputBlur(id, 'x')}
                      onKeyDown={(e) => handleKeyDown(e, id, 'x')}
                      aria-label={`Vertex ${displayLabel} x coordinate`}
                      className="w-full h-10 sm:h-8 pl-8 pr-2 text-xs font-mono tabular-nums text-white bg-[#0B172A] border border-[#26416A] rounded-lg transition-colors focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-400/25"
                    />
                  </div>

                  <div className="relative flex items-center">
                    <label
                      htmlFor={`vertex-${id}-y`}
                      className="absolute left-2.5 text-[11px] font-mono font-medium text-slate-400 select-none pointer-events-none"
                    >
                      y=
                    </label>
                    <input
                      id={`vertex-${id}-y`}
                      type="text"
                      inputMode="decimal"
                      value={inputPair.y}
                      onChange={(e) => onInputChange(id, 'y', e.target.value)}
                      onBlur={() => onInputBlur(id, 'y')}
                      onKeyDown={(e) => handleKeyDown(e, id, 'y')}
                      aria-label={`Vertex ${displayLabel} y coordinate`}
                      className="w-full h-10 sm:h-8 pl-8 pr-2 text-xs font-mono tabular-nums text-white bg-[#0B172A] border border-[#26416A] rounded-lg transition-colors focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-400/25"
                    />
                  </div>

                  <div className="hidden sm:flex items-center justify-end min-w-[92px] font-mono text-[11px] tabular-nums">
                    {transPt ? (
                      <span
                        className={
                          isSelected ? 'text-purple-200 font-semibold' : 'text-orange-300'
                        }
                      >
                        → {displayLabel}&apos;({formatCoordValue(transPt.x)},{' '}
                        {formatCoordValue(transPt.y)})
                      </span>
                    ) : (
                      <span className="text-slate-500">
                        ({formatCoordValue(coords[id].x)},{' '}
                        {formatCoordValue(coords[id].y)})
                      </span>
                    )}
                  </div>
                </div>

                {errorMsg && (
                  <p
                    role="alert"
                    className="flex items-center gap-1.5 text-[11px] text-amber-300 pl-1"
                  >
                    <AlertCircle
                      className="w-3.5 h-3.5 shrink-0"
                      aria-hidden="true"
                    />
                    <span>{errorMsg}</span>
                  </p>
                )}
              </div>
            );
          })}
        </div>

        {/* Mobile Transformed Coordinates Readout */}
        {transformedCoords && (
          <dl className="sm:hidden grid grid-cols-2 gap-1.5 pt-2 border-t border-[#233E66] text-xs">
            {VERTEX_IDS.map((id) => {
              const next = transformedCoords[id];
              const displayLabel = vertexLabels[id];
              const isSelected = id === selectedVertex;
              return (
                <div
                  key={id}
                  className="flex items-center justify-between gap-1.5 px-2 py-1 rounded-md bg-[#0B172A] border border-[#1E3659]"
                >
                  <dt
                    className={`font-semibold ${
                      isSelected ? 'text-purple-300' : 'text-orange-300'
                    }`}
                  >
                    {displayLabel}&apos;
                  </dt>
                  <dd className="font-mono tabular-nums text-slate-200">
                    ({formatCoordValue(next.x)}, {formatCoordValue(next.y)})
                  </dd>
                </div>
              );
            })}
          </dl>
        )}
      </section>

      {/* B. Transformations */}
      <section
        aria-labelledby="section-transforms-heading"
        className="bg-[#142847] border border-[#233E66] rounded-xl p-2.5 flex flex-col gap-1.5"
      >
        <div className="flex items-center justify-between gap-2">
          <h2
            id="section-transforms-heading"
            className="text-xs font-semibold uppercase tracking-wider text-teal-300"
          >
            B. Transformations
          </h2>
          {activeTransform && (
            <button
              type="button"
              onClick={onClearTransform}
              className="px-2 py-0.5 text-[11px] font-medium text-slate-300 hover:text-white bg-[#0B172A] hover:bg-[#193257] border border-[#26416A] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Clear
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
          {TRANSFORMATIONS.map((item) => {
            const isActive = activeTransform === item.id;
            const spanClass =
              item.id === 'rotate_180' ? 'sm:col-span-2' : '';
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTransform(item.id)}
                aria-pressed={isActive}
                className={`${spanClass} min-h-[40px] sm:min-h-[30px] px-2.5 py-1 text-xs font-medium rounded-lg border inline-flex items-center gap-2 transition-colors text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-400 ${
                  isActive
                    ? 'bg-teal-500/20 border-teal-400 text-teal-100 font-semibold'
                    : 'bg-[#0B172A] border-[#26416A] text-slate-200 hover:bg-[#183155] hover:border-sky-400/50 hover:text-white'
                }`}
              >
                {getTransformIcon(item.id)}
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* C. Transformation Rule */}
      <section
        aria-labelledby="section-rule-heading"
        className="bg-[#142847] border border-[#233E66] rounded-xl p-2.5 flex flex-col gap-1.5"
      >
        <div className="flex items-baseline justify-between gap-2">
          <h2
            id="section-rule-heading"
            className="text-xs font-semibold uppercase tracking-wider text-sky-300"
          >
            C. Transformation Rule
          </h2>
          {activeMeta && (
            <span className="text-[11px] font-medium text-teal-300">
              {activeMeta.label}
            </span>
          )}
        </div>

        {activeMeta ? (
          <div className="bg-[#0B172A] border border-[#233E66] rounded-lg px-2.5 py-1.5 flex flex-col gap-0.5">
            <p className="font-mono text-sm font-semibold text-white tabular-nums">
              {activeMeta.rule}
            </p>
            <p className="text-[11px] text-slate-300">{activeMeta.description}</p>
          </div>
        ) : (
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-3 gap-y-0.5 text-[11px] font-mono tabular-nums text-slate-300 bg-[#0B172A] border border-[#233E66] rounded-lg px-2.5 py-1.5">
            {TRANSFORMATIONS.map((item) => (
              <li
                key={item.id}
                className="flex items-center justify-between gap-1.5"
              >
                <span className="font-sans text-slate-400">
                  {item.shortLabel}:
                </span>
                <span className="font-semibold text-slate-100">{item.rule}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* D. Selected Vertex */}
      <section
        aria-labelledby="section-selected-heading"
        className="bg-[#142847] border border-[#233E66] rounded-xl p-2.5 flex flex-col gap-1.5"
      >
        <div className="flex items-center justify-between gap-2">
          <h2
            id="section-selected-heading"
            className="text-xs font-semibold uppercase tracking-wider text-sky-300"
          >
            D. Selected Vertex
          </h2>

          <div
            className="inline-flex items-center gap-1 p-0.5 bg-[#0B172A] border border-[#1E3659] rounded-lg"
            role="group"
            aria-label="Select vertex to highlight"
          >
            {VERTEX_IDS.map((id) => {
              const isSelected = selectedVertex === id;
              const displayLabel = vertexLabels[id];
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onSelectVertex(id)}
                  aria-pressed={isSelected}
                  aria-label={`Highlight vertex ${displayLabel}`}
                  className={`min-w-[32px] min-h-[30px] sm:min-h-[24px] px-2 py-0.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-purple-400 ${
                    isSelected
                      ? 'bg-purple-500 text-white'
                      : 'text-slate-300 hover:bg-[#193257] hover:text-white'
                  }`}
                >
                  {displayLabel}
                </button>
              );
            })}
          </div>
        </div>

        <div className="bg-[#0B172A] border border-purple-400/35 rounded-lg px-2.5 py-1.5 flex items-center justify-between gap-2">
          <span className="text-xs text-slate-300">
            Focus: Vertex <strong className="text-purple-200">{focusedLabel}</strong>
          </span>
          {transformedCoords ? (
            <p
              data-testid="selected-vertex-summary"
              className="text-sm font-mono font-semibold text-purple-200 tabular-nums"
            >
              {focusedLabel}({formatCoordValue(coords[selectedVertex].x)},{' '}
              {formatCoordValue(coords[selectedVertex].y)}) →{' '}
              {focusedLabel}&apos;(
              {formatCoordValue(transformedCoords[selectedVertex].x)},{' '}
              {formatCoordValue(transformedCoords[selectedVertex].y)})
            </p>
          ) : (
            <p
              data-testid="selected-vertex-summary"
              className="text-sm font-mono font-semibold text-purple-200 tabular-nums"
            >
              {focusedLabel}({formatCoordValue(coords[selectedVertex].x)},{' '}
              {formatCoordValue(coords[selectedVertex].y)})
            </p>
          )}
        </div>
      </section>

      {/* E. Reset Control */}
      <section
        aria-label="Reset control"
        className="flex items-center justify-between gap-3 pt-0.5 mt-auto"
      >
        <span className="text-[11px] text-slate-400">
          Restore default rectangle ABCD and clear transformations.
        </span>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center justify-center gap-1.5 min-h-[38px] sm:min-h-[32px] px-4 py-1 text-xs font-semibold text-white bg-teal-600 hover:bg-teal-500 active:bg-teal-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-400"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Reset</span>
        </button>
      </section>
    </aside>
  );
}
