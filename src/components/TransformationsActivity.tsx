import { useCallback, useState } from 'react';
import ApplyTransformationActivity from './ApplyTransformationActivity';
import CartesianBoard from './CartesianBoard';
import CoordinatePanel from './CoordinatePanel';
import {
  DEFAULT_MAX_AXIS,
  DEFAULT_RECTANGLE,
  DEFAULT_VERTEX_LABELS,
  InputCoords,
  RECTANGLE_PRESETS,
  RectangleCoords,
  TransformationType,
  VERTEX_IDS,
  VertexId,
  VertexLabels,
  clampCoordinateToRange,
  cleanNumber,
  coordsToInputs,
  formatCoordValue,
  roundCoordinate,
} from '../types/geometry';

function cloneCoords(coords: RectangleCoords): RectangleCoords {
  return {
    A: { ...coords.A },
    B: { ...coords.B },
    C: { ...coords.C },
    D: { ...coords.D },
  };
}

interface TransformationsActivityProps {
  hideHeader?: boolean;
}

export default function TransformationsActivity({
  hideHeader = false,
}: TransformationsActivityProps) {
  const [coords, setCoords] = useState<RectangleCoords>(() =>
    cloneCoords(DEFAULT_RECTANGLE)
  );
  const [inputs, setInputs] = useState<InputCoords>(() =>
    coordsToInputs(DEFAULT_RECTANGLE)
  );
  const [errors, setErrors] = useState<Partial<Record<VertexId, string>>>({});
  const [snapToGrid, setSnapToGrid] = useState<boolean>(true);
  const [maxAxis, setMaxAxis] = useState<number>(DEFAULT_MAX_AXIS);
  const [maxAxisInput, setMaxAxisInput] = useState<string>(
    String(DEFAULT_MAX_AXIS)
  );
  const [maxAxisError, setMaxAxisError] = useState<string | null>(null);
  const [activePresetId, setActivePresetId] = useState<string>('default');
  const [activeTransform, setActiveTransform] =
    useState<TransformationType | null>(null);
  const [animationTrigger, setAnimationTrigger] = useState<number>(0);
  const [selectedVertex, setSelectedVertex] = useState<VertexId>('A');
  const [vertexLabels, setVertexLabels] = useState<VertexLabels>(() => ({
    ...DEFAULT_VERTEX_LABELS,
  }));
  const [labelInputs, setLabelInputs] = useState<VertexLabels>(() => ({
    ...DEFAULT_VERTEX_LABELS,
  }));
  const [labelErrors, setLabelErrors] = useState<Partial<Record<VertexId, string>>>(
    {}
  );

  const handleMaxAxisInputChange = useCallback((rawValue: string) => {
    setMaxAxisInput(rawValue);
    const trimmed = rawValue.trim().replace(/−/g, '-').replace(/,/g, '.');
    if (trimmed === '') {
      setMaxAxisError('Enter a positive number (e.g. 10, 50, 100).');
      return;
    }
    if (!/^-?\d*(\.\d*)?$/.test(trimmed)) {
      setMaxAxisError('Enter a valid positive number.');
      return;
    }
    const parsed = Number(trimmed);
    if (!Number.isFinite(parsed) || parsed <= 0) {
      setMaxAxisError('Maximum axis value must be greater than 0.');
      return;
    }
    if (parsed > 10000) {
      setMaxAxisError('Keep maximum axis value at 10 000 or less.');
      return;
    }
    const nextMax = cleanNumber(parsed);
    setMaxAxisError(null);
    setMaxAxis(nextMax);
  }, []);

  const handleMaxAxisBlur = useCallback(() => {
    setMaxAxisInput(formatCoordValue(maxAxis));
    setMaxAxisError(null);
  }, [maxAxis]);

  const handleVertexDrag = useCallback(
    (id: VertexId, x: number, y: number) => {
      setActivePresetId('');
      setCoords((prev) => {
        if (prev[id].x === x && prev[id].y === y) return prev;
        return {
          ...prev,
          [id]: { x, y },
        };
      });
      setInputs((prev) => ({
        ...prev,
        [id]: {
          x: formatCoordValue(x),
          y: formatCoordValue(y),
        },
      }));
      setErrors((prev) => {
        if (!prev[id]) return prev;
        const next = { ...prev };
        delete next[id];
        return next;
      });
    },
    []
  );

  const handleShapeDrag = useCallback((nextCoords: RectangleCoords) => {
    setActivePresetId('');
    const cloned = cloneCoords(nextCoords);
    setCoords(cloned);
    setInputs(coordsToInputs(cloned));
    setErrors({});
  }, []);

  const handleInputChange = useCallback(
    (id: VertexId, axis: 'x' | 'y', rawValue: string) => {
      setActivePresetId('');
      setInputs((prev) => ({
        ...prev,
        [id]: {
          ...prev[id],
          [axis]: rawValue,
        },
      }));

      const trimmed = rawValue.trim();

      if (
        trimmed === '' ||
        trimmed === '-' ||
        trimmed === '.' ||
        trimmed === '-.'
      ) {
        setErrors((prev) => {
          if (!prev[id]) return prev;
          const next = { ...prev };
          delete next[id];
          return next;
        });
        return;
      }

      const minBound = -maxAxis;
      const maxBound = maxAxis;

      const numericPattern = /^-?\d*(\.\d*)?$/;
      if (!numericPattern.test(trimmed)) {
        setErrors((prev) => ({
          ...prev,
          [id]: `Enter a valid number between ${formatCoordValue(minBound)} and ${formatCoordValue(maxBound)}.`,
        }));
        return;
      }

      const parsed = Number(trimmed);
      if (!Number.isFinite(parsed)) {
        setErrors((prev) => ({
          ...prev,
          [id]: `Enter a valid number between ${formatCoordValue(minBound)} and ${formatCoordValue(maxBound)}.`,
        }));
        return;
      }

      if (parsed < minBound || parsed > maxBound) {
        setErrors((prev) => ({
          ...prev,
          [id]: `Keep coordinates between ${formatCoordValue(minBound)} and ${formatCoordValue(maxBound)} to stay on the grid.`,
        }));
        return;
      }

      const cleanVal = Object.is(parsed, -0) ? 0 : Number(parsed.toFixed(2));
      setErrors((prev) => {
        if (!prev[id]) return prev;
        const next = { ...prev };
        delete next[id];
        return next;
      });
      setCoords((prev) => ({
        ...prev,
        [id]: {
          ...prev[id],
          [axis]: cleanVal,
        },
      }));
    },
    [maxAxis]
  );

  const handleInputBlur = useCallback(
    (id: VertexId, axis: 'x' | 'y') => {
      setInputs((prev) => ({
        ...prev,
        [id]: {
          ...prev[id],
          [axis]: formatCoordValue(coords[id][axis]),
        },
      }));
      setErrors((prev) => {
        if (!prev[id]) return prev;
        const next = { ...prev };
        delete next[id];
        return next;
      });
    },
    [coords]
  );

  const handleStepCoordinate = useCallback(
    (id: VertexId, axis: 'x' | 'y', delta: number) => {
      setActivePresetId('');
      setCoords((prev) => {
        const nextVal = clampCoordinateToRange(
          roundCoordinate(prev[id][axis] + delta, Math.abs(delta)),
          -maxAxis,
          maxAxis
        );
        const updated = {
          ...prev,
          [id]: {
            ...prev[id],
            [axis]: nextVal,
          },
        };
        setInputs((prevIn) => ({
          ...prevIn,
          [id]: {
            ...prevIn[id],
            [axis]: formatCoordValue(nextVal),
          },
        }));
        return updated;
      });
      setErrors((prev) => {
        if (!prev[id]) return prev;
        const next = { ...prev };
        delete next[id];
        return next;
      });
    },
    [maxAxis]
  );

  const applyPreset = useCallback(
    (nextCoords: RectangleCoords, presetId: string) => {
      const cloned = cloneCoords(nextCoords);
      setCoords(cloned);
      setInputs(coordsToInputs(cloned));
      setErrors({});
      setActivePresetId(presetId);
    },
    []
  );

  const handleSelectTransform = useCallback((type: TransformationType) => {
    setActiveTransform(type);
    setAnimationTrigger((prev) => prev + 1);
  }, []);

  const handleClearTransform = useCallback(() => {
    setActiveTransform(null);
  }, []);

  const handleLabelChange = useCallback(
    (id: VertexId, rawValue: string) => {
      const prevInput = labelInputs[id];
      const cleaned = rawValue.replace(/\s+/g, '').toUpperCase();

      if (cleaned === '') {
        setLabelInputs((prev) => ({ ...prev, [id]: '' }));
        setLabelErrors((prev) => {
          if (!prev[id]) return prev;
          const next = { ...prev };
          delete next[id];
          return next;
        });
        return;
      }

      let candidate = cleaned;
      if (candidate.length > 1) {
        if (prevInput && candidate.startsWith(prevInput)) {
          candidate = candidate.slice(prevInput.length);
        } else if (prevInput && candidate.endsWith(prevInput)) {
          candidate = candidate.slice(0, candidate.length - prevInput.length);
        }
        candidate = candidate.slice(-1);
      }

      setLabelInputs((prev) => ({ ...prev, [id]: candidate }));

      if (!/^[A-Z]$/.test(candidate)) {
        setLabelErrors((prev) => ({
          ...prev,
          [id]: 'Enter a single letter (A–Z).',
        }));
        return;
      }

      const isDuplicate = VERTEX_IDS.some(
        (otherId) => otherId !== id && vertexLabels[otherId] === candidate
      );

      if (isDuplicate) {
        setLabelErrors((prev) => ({
          ...prev,
          [id]: `Label "${candidate}" is already used by another vertex.`,
        }));
        return;
      }

      setLabelErrors((prev) => {
        if (!prev[id]) return prev;
        const next = { ...prev };
        delete next[id];
        return next;
      });
      setVertexLabels((prev) => ({ ...prev, [id]: candidate }));
    },
    [labelInputs, vertexLabels]
  );

  const handleLabelBlur = useCallback(
    (id: VertexId) => {
      setLabelInputs((prev) => ({ ...prev, [id]: vertexLabels[id] }));
      setLabelErrors((prev) => {
        if (!prev[id]) return prev;
        const next = { ...prev };
        delete next[id];
        return next;
      });
    },
    [vertexLabels]
  );

  const handleReset = useCallback(() => {
    applyPreset(DEFAULT_RECTANGLE, 'default');
    setActiveTransform(null);
    setSelectedVertex('A');
    setVertexLabels({ ...DEFAULT_VERTEX_LABELS });
    setLabelInputs({ ...DEFAULT_VERTEX_LABELS });
    setLabelErrors({});
  }, [applyPreset]);

  const shapeName = VERTEX_IDS.map((id) => vertexLabels[id]).join('');

  return (
    <div className="w-full max-w-[1380px] mx-auto flex flex-col gap-5">
      <div className="w-full bg-[#0F1E36] border border-[#233B61] rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        {/* Interactive Activity Header */}
        {!hideHeader && (
          <div className="bg-[#122440] border-b border-[#233B61] px-3.5 sm:px-5 py-2 flex flex-wrap items-center justify-between gap-2.5 shrink-0">
            <div className="flex items-center gap-3 min-w-0">
              <span className="text-sm sm:text-base font-semibold tracking-tight text-slate-100 truncate">
                Transform Rectangle {shapeName}
              </span>
            </div>

            <nav
              className="flex items-center gap-1.5 overflow-x-auto max-w-full"
              aria-label="Rectangle presets"
            >
              {RECTANGLE_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => applyPreset(preset.coords, preset.id)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    activePresetId === preset.id
                      ? 'bg-sky-500/20 border-sky-400/60 text-sky-200'
                      : 'bg-[#0B172A] border-[#233E66] text-slate-300 hover:bg-[#173054] hover:text-white'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </nav>
          </div>
        )}

        {/* Two-Column Single-Screen Workspace (~60% Graph / ~40% Controls) */}
        <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12">
          <div
            className="lg:col-span-7 min-h-0 border-b lg:border-b-0 lg:border-r border-[#233B61]"
            aria-label="Interactive coordinate plane"
          >
            <CartesianBoard
              coords={coords}
              maxAxis={maxAxis}
              maxAxisInput={maxAxisInput}
              maxAxisError={maxAxisError}
              snapToGrid={snapToGrid}
              activeTransform={activeTransform}
              animationTrigger={animationTrigger}
              selectedVertex={selectedVertex}
              vertexLabels={vertexLabels}
              onMaxAxisInputChange={handleMaxAxisInputChange}
              onMaxAxisBlur={handleMaxAxisBlur}
              onVertexDrag={handleVertexDrag}
              onShapeDrag={handleShapeDrag}
            />
          </div>

          <div
            className="lg:col-span-5 min-h-0"
            aria-label="Transformation controls and coordinate editor"
          >
            <CoordinatePanel
              coords={coords}
              maxAxis={maxAxis}
              inputs={inputs}
              errors={errors}
              vertexLabels={vertexLabels}
              labelInputs={labelInputs}
              labelErrors={labelErrors}
              snapToGrid={snapToGrid}
              activeTransform={activeTransform}
              selectedVertex={selectedVertex}
              onSnapChange={setSnapToGrid}
              onSelectTransform={handleSelectTransform}
              onClearTransform={handleClearTransform}
              onSelectVertex={setSelectedVertex}
              onLabelChange={handleLabelChange}
              onLabelBlur={handleLabelBlur}
              onInputChange={handleInputChange}
              onInputBlur={handleInputBlur}
              onStepCoordinate={handleStepCoordinate}
              onReset={handleReset}
            />
          </div>
        </div>
      </div>

      {/* Apply the Transformation Activity directly below the interactive graph */}
      <ApplyTransformationActivity
        coords={coords}
        vertexLabels={vertexLabels}
        selectedVertex={selectedVertex}
        activeTransform={activeTransform}
        onSelectVertex={setSelectedVertex}
      />
    </div>
  );
}
