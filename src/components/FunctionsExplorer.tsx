import { useCallback, useMemo, useState } from 'react';
import FunctionControlsPanel from './functions-explorer/FunctionControlsPanel';
import FunctionGraphBoard, {
  type SelectedGraphPoint,
} from './functions-explorer/FunctionGraphBoard';
import TableAndPropertiesPanel from './functions-explorer/TableAndPropertiesPanel';
import {
  cleanFloat,
  evaluateFunction,
  formatCoordPair,
  FUNCTION_META_MAP,
  generateTableRows,
  isTrigFunction,
  type FunctionSpec,
  type FunctionType,
  type TableRange,
  type TableRow,
  type ViewWindow,
} from '../lib/functionsExplorer';

interface FunctionsExplorerConfig {
  allowedFunctionTypes?: FunctionType[];
  initialFunctionType?: FunctionType;
}

interface FunctionsExplorerProps {
  config?: Record<string, unknown>;
}

const ALL_FUNCTION_TYPES: FunctionType[] = [
  'linear',
  'quadratic',
  'hyperbola',
  'exponential',
  'sin',
  'cos',
  'tan',
];

function isFunctionType(value: unknown): value is FunctionType {
  return (
    typeof value === 'string' &&
    ALL_FUNCTION_TYPES.includes(value as FunctionType)
  );
}

function getFunctionsExplorerSettings(config?: Record<string, unknown>) {
  const raw = (config ?? {}) as FunctionsExplorerConfig;
  const allowedFunctionTypes = Array.isArray(raw.allowedFunctionTypes)
    ? raw.allowedFunctionTypes.filter(isFunctionType)
    : ALL_FUNCTION_TYPES;
  const availableTypes =
    allowedFunctionTypes.length > 0 ? allowedFunctionTypes : ALL_FUNCTION_TYPES;
  const initialFunctionType =
    isFunctionType(raw.initialFunctionType) &&
    availableTypes.includes(raw.initialFunctionType)
      ? raw.initialFunctionType
      : availableTypes[0];
  return { availableTypes, initialFunctionType };
}

export default function FunctionsExplorer({ config }: FunctionsExplorerProps) {
  const settings = getFunctionsExplorerSettings(config);
  const [primary, setPrimary] = useState<FunctionSpec>(() => {
    const meta = FUNCTION_META_MAP[settings.initialFunctionType];
    return {
      type: settings.initialFunctionType,
      ...meta.defaultParams,
      visible: true,
    };
  });

  const [secondary, setSecondary] = useState<FunctionSpec>(() => {
    const secondaryType = settings.availableTypes.includes('quadratic')
      ? 'quadratic'
      : settings.initialFunctionType;
    const meta = FUNCTION_META_MAP[secondaryType];
    return { type: secondaryType, ...meta.defaultParams, visible: true };
  });

  const [compareEnabled, setCompareEnabled] = useState(false);
  const [editingTarget, setEditingTarget] = useState<'f' | 'g'>('f');

  const [viewWindow, setViewWindow] = useState<ViewWindow>(
    () => FUNCTION_META_MAP[settings.initialFunctionType].defaultWindow
  );
  const [tableRange, setTableRange] = useState<TableRange>(
    () => FUNCTION_META_MAP[settings.initialFunctionType].defaultTableRange
  );

  const [selectedX, setSelectedX] = useState<number | null>(null);
  const [selectedTarget, setSelectedTarget] = useState<'f' | 'g'>('f');

  const handleChangeFunctionType = useCallback(
    (target: 'f' | 'g', nextType: FunctionType) => {
      const nextMeta = FUNCTION_META_MAP[nextType];
      const nextTrig = isTrigFunction(nextType);

      if (target === 'f') {
        const wasTrig = isTrigFunction(primary.type);
        setPrimary((prev) => ({
          ...prev,
          type: nextType,
          a: nextMeta.defaultParams.a,
          b: nextMeta.defaultParams.b,
          q: nextMeta.defaultParams.q,
        }));
        if (wasTrig !== nextTrig || nextType !== primary.type) {
          setViewWindow(nextMeta.defaultWindow);
          setTableRange(nextMeta.defaultTableRange);
        }
        setSelectedX(null);
      } else {
        setSecondary((prev) => ({
          ...prev,
          type: nextType,
          a: nextMeta.defaultParams.a,
          b: nextMeta.defaultParams.b,
          q: nextMeta.defaultParams.q,
        }));
        if (nextTrig && viewWindow.xMax - viewWindow.xMin < 60) {
          setViewWindow(nextMeta.defaultWindow);
          setTableRange(nextMeta.defaultTableRange);
          setSelectedX(null);
        }
      }
    },
    [primary.type, viewWindow.xMax, viewWindow.xMin]
  );

  const handleUpdateSpec = useCallback(
    (target: 'f' | 'g', patch: Partial<FunctionSpec>) => {
      if (target === 'f') {
        setPrimary((prev) => ({ ...prev, ...patch }));
      } else {
        setSecondary((prev) => ({ ...prev, ...patch }));
      }
    },
    []
  );

  const handleResetFunction = useCallback(
    (target: 'f' | 'g') => {
      if (target === 'f') {
        const meta = FUNCTION_META_MAP[primary.type];
        setPrimary((prev) => ({
          ...prev,
          a: meta.defaultParams.a,
          b: meta.defaultParams.b,
          q: meta.defaultParams.q,
          visible: true,
        }));
      } else {
        const meta = FUNCTION_META_MAP[secondary.type];
        setSecondary((prev) => ({
          ...prev,
          a: meta.defaultParams.a,
          b: meta.defaultParams.b,
          q: meta.defaultParams.q,
          visible: true,
        }));
      }
    },
    [primary.type, secondary.type]
  );

  const handleToggleCompare = useCallback(() => {
    setCompareEnabled((prev) => {
      const next = !prev;
      if (!next) {
        setEditingTarget('f');
        if (selectedTarget === 'g') {
          setSelectedTarget('f');
        }
      } else {
        const secTrig = isTrigFunction(secondary.type);
        if (secTrig && viewWindow.xMax - viewWindow.xMin < 60) {
          const meta = FUNCTION_META_MAP[secondary.type];
          setViewWindow(meta.defaultWindow);
          setTableRange(meta.defaultTableRange);
        }
      }
      return next;
    });
  }, [secondary.type, selectedTarget, viewWindow.xMax, viewWindow.xMin]);

  const handleResetWindow = useCallback(() => {
    const anyTrig =
      isTrigFunction(primary.type) ||
      (compareEnabled && secondary.visible && isTrigFunction(secondary.type));
    if (anyTrig) {
      const trigMeta = isTrigFunction(primary.type)
        ? FUNCTION_META_MAP[primary.type]
        : FUNCTION_META_MAP[secondary.type];
      setViewWindow(trigMeta.defaultWindow);
    } else {
      setViewWindow(FUNCTION_META_MAP[primary.type].defaultWindow);
    }
  }, [primary.type, secondary.type, secondary.visible, compareEnabled]);

  const handleResetTableRange = useCallback(() => {
    const anyTrig =
      isTrigFunction(primary.type) ||
      (compareEnabled && secondary.visible && isTrigFunction(secondary.type));
    if (anyTrig) {
      const trigMeta = isTrigFunction(primary.type)
        ? FUNCTION_META_MAP[primary.type]
        : FUNCTION_META_MAP[secondary.type];
      setTableRange(trigMeta.defaultTableRange);
    } else {
      setTableRange(FUNCTION_META_MAP[primary.type].defaultTableRange);
    }
  }, [primary.type, secondary.type, secondary.visible, compareEnabled]);

  const tableRows = useMemo(
    () =>
      generateTableRows(
        primary,
        compareEnabled ? secondary : null,
        tableRange
      ),
    [primary, secondary, compareEnabled, tableRange]
  );

  const handleSelectTableRow = useCallback(
    (row: TableRow, target: 'f' | 'g') => {
      setSelectedX(row.x);
      setSelectedTarget(target);
    },
    []
  );

  const handleGraphSelectPoint = useCallback(
    (ux: number, uy: number) => {
      const xSpan = Math.max(1, viewWindow.xMax - viewWindow.xMin);
      const snapTol = xSpan * 0.035;

      // Snap to nearest table row if close, otherwise select clean x coordinate
      let snappedX = cleanFloat(ux, isTrigFunction(primary.type) ? 1 : 2);
      let minDist = Infinity;
      for (const row of tableRows) {
        const d = Math.abs(row.x - ux);
        if (d < snapTol && d < minDist) {
          minDist = d;
          snappedX = row.x;
        }
      }

      const fVal = primary.visible ? evaluateFunction(primary, snappedX) : null;
      const gVal =
        compareEnabled && secondary.visible
          ? evaluateFunction(secondary, snappedX)
          : null;

      let chosenTarget: 'f' | 'g' = 'f';
      if (fVal !== null && gVal !== null) {
        chosenTarget =
          Math.abs(fVal - uy) <= Math.abs(gVal - uy) ? 'f' : 'g';
      } else if (gVal !== null) {
        chosenTarget = 'g';
      }

      setSelectedX(snappedX);
      setSelectedTarget(chosenTarget);
    },
    [primary, secondary, compareEnabled, tableRows, viewWindow.xMax, viewWindow.xMin]
  );

  const selectedPoint: SelectedGraphPoint | null = useMemo(() => {
    if (selectedX === null) return null;
    const activeTarget: 'f' | 'g' =
      selectedTarget === 'g' && compareEnabled && secondary.visible
        ? 'g'
        : primary.visible
          ? 'f'
          : compareEnabled && secondary.visible
            ? 'g'
            : 'f';
    const spec = activeTarget === 'g' ? secondary : primary;
    if (!spec.visible) return null;
    const y = evaluateFunction(spec, selectedX);
    if (y === null) return null;
    const trig = isTrigFunction(spec.type);
    return {
      x: selectedX,
      y,
      target: activeTarget,
      label: `${activeTarget}${formatCoordPair(selectedX, y, trig, 2)}`,
    };
  }, [selectedX, selectedTarget, primary, secondary, compareEnabled]);

  return (
    <div className="w-full max-w-[1380px] mx-auto flex flex-col gap-5">
      {/* Main Workspace: Large Graph + Controls */}
      <div className="w-full bg-[#0F1E36] border border-[#233B61] rounded-2xl shadow-2xl overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div
            className="lg:col-span-8 min-w-0 border-b lg:border-b-0 lg:border-r border-[#233B61]"
            aria-label="Interactive Cartesian function graph"
          >
            <FunctionGraphBoard
              primary={primary}
              secondary={compareEnabled ? secondary : null}
              compareEnabled={compareEnabled}
              viewWindow={viewWindow}
              selectedPoint={selectedPoint}
              onChangeWindow={setViewWindow}
              onResetWindow={handleResetWindow}
              onGraphSelectPoint={handleGraphSelectPoint}
            />
          </div>

          <div
            className="lg:col-span-4 min-w-0"
            aria-label="Function selection and parameter controls"
          >
            <FunctionControlsPanel
              primary={primary}
              secondary={secondary}
              compareEnabled={compareEnabled}
              editingTarget={editingTarget}
              onChangeEditingTarget={setEditingTarget}
              onToggleCompare={handleToggleCompare}
              onChangeFunctionType={handleChangeFunctionType}
              onUpdateSpec={handleUpdateSpec}
              onResetFunction={handleResetFunction}
              availableFunctionTypes={settings.availableTypes}
            />
          </div>
        </div>
      </div>

      {/* Synchronized Table of Values + Graph Properties */}
      <TableAndPropertiesPanel
        primary={primary}
        secondary={secondary}
        compareEnabled={compareEnabled}
        tableRange={tableRange}
        selectedX={selectedX}
        selectedTarget={selectedTarget}
        onChangeTableRange={setTableRange}
        onResetTableRange={handleResetTableRange}
        onSelectTableRow={handleSelectTableRow}
      />
    </div>
  );
}
