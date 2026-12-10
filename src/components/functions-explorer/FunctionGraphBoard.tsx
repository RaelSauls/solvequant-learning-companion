import { useEffect, useId, useMemo, useRef, useState } from 'react';
import JXG from 'jsxgraph';
import {
  Crosshair,
  RotateCcw,
  SlidersHorizontal,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  cleanFloat,
  evaluateFunction,
  formatCoordPair,
  formatNum,
  getAsymptotes,
  getContinuousIntervals,
  getSmartAxisStep,
  getSpecialPoints,
  isTrigFunction,
  type FunctionSpec,
  type SpecialPoint,
  type ViewWindow,
} from '../../lib/functionsExplorer';

export interface SelectedGraphPoint {
  x: number;
  y: number | null;
  target: 'f' | 'g';
  label?: string;
}

interface FunctionGraphBoardProps {
  primary: FunctionSpec;
  secondary: FunctionSpec | null;
  compareEnabled: boolean;
  viewWindow: ViewWindow;
  selectedPoint: SelectedGraphPoint | null;
  onChangeWindow: (next: ViewWindow) => void;
  onResetWindow: () => void;
  onGraphSelectPoint: (x: number, y: number) => void;
}

const PRIMARY_COLOR = '#38BDF8';
const SECONDARY_COLOR = '#FB923C';
const SELECTED_COLOR = '#E879F9';

function getOriginTextPlacement(w: ViewWindow): {
  x: number;
  y: number;
  visible: boolean;
  anchorX: 'left' | 'right';
  anchorY: 'top' | 'bottom';
} {
  const visible = w.xMin <= 0 && w.xMax >= 0 && w.yMin <= 0 && w.yMax >= 0;
  if (!visible) {
    return { x: 0, y: 0, visible: false, anchorX: 'right', anchorY: 'top' };
  }
  const xSpan = Math.max(0.5, w.xMax - w.xMin);
  const ySpan = Math.max(0.5, w.yMax - w.yMin);
  const dx = xSpan * 0.014;
  const dy = ySpan * 0.022;
  const placeRight = -dx < w.xMin + xSpan * 0.015;
  const placeAbove = -dy < w.yMin + ySpan * 0.02;
  return {
    x: placeRight ? dx : -dx,
    y: placeAbove ? dy : -dy,
    visible: true,
    anchorX: placeRight ? 'left' : 'right',
    anchorY: placeAbove ? 'bottom' : 'top',
  };
}

export default function FunctionGraphBoard({
  primary,
  secondary,
  compareEnabled,
  viewWindow,
  selectedPoint,
  onChangeWindow,
  onResetWindow,
  onGraphSelectPoint,
}: FunctionGraphBoardProps) {
  const reactId = useId();
  const boardDomId = `jxg-fn-board-${reactId.replace(/:/g, '')}`;
  const containerRef = useRef<HTMLDivElement | null>(null);
  const boardRef = useRef<JXG.Board | null>(null);
  const gridRef = useRef<JXG.Grid | null>(null);
  const xAxisRef = useRef<JXG.Axis | null>(null);
  const yAxisRef = useRef<JXG.Axis | null>(null);
  const originTextRef = useRef<JXG.Text | null>(null);
  const dynamicElsRef = useRef<JXG.GeometryElement[]>([]);
  const selectedPtRef = useRef<JXG.Point | null>(null);

  const [showKeyPoints, setShowKeyPoints] = useState(true);
  const [windowEditorOpen, setWindowEditorOpen] = useState(false);

  const [windowDraft, setWindowDraft] = useState({
    xMin: String(viewWindow.xMin),
    xMax: String(viewWindow.xMax),
    yMin: String(viewWindow.yMin),
    yMax: String(viewWindow.yMax),
  });
  const [windowError, setWindowError] = useState<string | null>(null);

  useEffect(() => {
    setWindowDraft({
      xMin: String(cleanFloat(viewWindow.xMin, 2)),
      xMax: String(cleanFloat(viewWindow.xMax, 2)),
      yMin: String(cleanFloat(viewWindow.yMin, 2)),
      yMax: String(cleanFloat(viewWindow.yMax, 2)),
    });
    setWindowError(null);
  }, [viewWindow]);

  const isTrigAxis =
    isTrigFunction(primary.type) ||
    (compareEnabled && secondary !== null && secondary.visible && isTrigFunction(secondary.type));

  const viewWindowRef = useRef(viewWindow);
  viewWindowRef.current = viewWindow;
  const onGraphSelectRef = useRef(onGraphSelectPoint);
  onGraphSelectRef.current = onGraphSelectPoint;
  const isTrigAxisRef = useRef(isTrigAxis);
  isTrigAxisRef.current = isTrigAxis;

  // Initialize JSXGraph board once
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const w = viewWindowRef.current;
    const xSpec = getSmartAxisStep(w.xMax - w.xMin, isTrigAxisRef.current);
    const ySpec = getSmartAxisStep(w.yMax - w.yMin, false);

    const board = JXG.JSXGraph.initBoard(boardDomId, {
      boundingbox: [w.xMin, w.yMax, w.xMax, w.yMin],
      keepaspectratio: false,
      axis: false,
      grid: false,
      showCopyright: false,
      showNavigation: false,
      showInfobox: false,
      pan: { enabled: false },
      zoom: {
        wheel: false,
        pinchHorizontal: false,
        pinchVertical: false,
        factorX: 1,
        factorY: 1,
      },
      drag: { enabled: false },
    });

    const grid = board.create('grid', [], {
      majorStep: [xSpec.majorStep, ySpec.majorStep],
      minorElements: [xSpec.minorElements, ySpec.minorElements],
      forceSquare: false,
      major: {
        face: 'line',
        strokeColor: '#253D63',
        strokeOpacity: 0.9,
        strokeWidth: 1,
        drawZero: false,
      },
      minor: {
        face: 'line',
        strokeColor: '#162845',
        strokeOpacity: 0.65,
        strokeWidth: 1,
        drawZero: false,
      },
    });

    const xAxis = board.create(
      'axis',
      [
        [0, 0],
        [1, 0],
      ],
      {
        name: isTrigAxisRef.current ? 'θ (°)' : 'x',
        withLabel: true,
        fixed: true,
        highlight: false,
        strokeColor: '#94A3B8',
        strokeWidth: 2,
        firstArrow: { type: 4, size: 6 },
        lastArrow: { type: 4, size: 6 },
        label: {
          position: 'rt',
          offset: [-26, 16],
          fontSize: 13,
          color: '#F1F5F9',
          cssStyle:
            'font-weight: 700; font-style: italic; font-family: "Plus Jakarta Sans", sans-serif;',
        },
        ticks: {
          ticksDistance: xSpec.majorStep,
          minorTicks: xSpec.minorElements,
          insertTicks: false,
          majorHeight: 10,
          minorHeight: 5,
          tickEndings: [1, 1],
          drawZero: false,
          strokeColor: '#94A3B8',
          strokeWidth: 1.5,
          generateLabelText: (
            tick: JXG.Coords,
            _center: JXG.Coords,
            val: unknown
          ) => {
            const raw =
              typeof val === 'number' && Number.isFinite(val)
                ? val
                : tick?.usrCoords?.[1];
            if (typeof raw !== 'number' || !Number.isFinite(raw)) return '';
            if (Math.abs(raw) < 1e-9) return '';
            const formatted = formatNum(raw, 2);
            return isTrigAxisRef.current ? `${formatted}°` : formatted;
          },
          label: {
            fontSize: 11,
            color: '#CBD5E1',
            anchorX: 'middle',
            anchorY: 'top',
            offset: [0, -8],
            cssStyle:
              'font-family: "IBM Plex Mono", monospace; font-weight: 500;',
          },
        },
      }
    );

    const yAxis = board.create(
      'axis',
      [
        [0, 0],
        [0, 1],
      ],
      {
        name: 'y',
        withLabel: true,
        fixed: true,
        highlight: false,
        strokeColor: '#94A3B8',
        strokeWidth: 2,
        firstArrow: { type: 4, size: 6 },
        lastArrow: { type: 4, size: 6 },
        label: {
          position: 'rt',
          offset: [14, -12],
          fontSize: 14,
          color: '#F1F5F9',
          cssStyle:
            'font-weight: 700; font-style: italic; font-family: "Plus Jakarta Sans", sans-serif;',
        },
        ticks: {
          ticksDistance: ySpec.majorStep,
          minorTicks: ySpec.minorElements,
          insertTicks: false,
          majorHeight: 10,
          minorHeight: 5,
          tickEndings: [1, 1],
          drawZero: false,
          strokeColor: '#94A3B8',
          strokeWidth: 1.5,
          generateLabelText: (
            tick: JXG.Coords,
            _center: JXG.Coords,
            val: unknown
          ) => {
            const raw =
              typeof val === 'number' && Number.isFinite(val)
                ? val
                : tick?.usrCoords?.[2];
            if (typeof raw !== 'number' || !Number.isFinite(raw)) return '';
            if (Math.abs(raw) < 1e-9) return '';
            return formatNum(raw, 2);
          },
          label: {
            fontSize: 11,
            color: '#CBD5E1',
            anchorX: 'right',
            anchorY: 'middle',
            offset: [-8, 0],
            cssStyle:
              'font-family: "IBM Plex Mono", monospace; font-weight: 500;',
          },
        },
      }
    );

    const originPlacement = getOriginTextPlacement(w);
    const originText = board.create(
      'text',
      [originPlacement.x, originPlacement.y, '0'],
      {
        fixed: true,
        highlight: false,
        visible: originPlacement.visible,
        fontSize: 11,
        color: '#CBD5E1',
        anchorX: originPlacement.anchorX,
        anchorY: originPlacement.anchorY,
        cssStyle: 'font-family: "IBM Plex Mono", monospace; font-weight: 500;',
      }
    );

    const selectedPt = board.create('point', [0, 0], {
      visible: false,
      fixed: true,
      highlight: false,
      name: '',
      face: 'o',
      size: 6,
      strokeColor: '#0B1629',
      strokeWidth: 2.5,
      fillColor: SELECTED_COLOR,
      showInfobox: false,
      layer: 14,
      label: {
        autoPosition: true,
        offset: [10, 14],
        fontSize: 11,
        color: '#F5D0FE',
        cssClass: 'jxg-vertex-label jxg-label-selected',
        highlightCssClass: 'jxg-vertex-label jxg-label-selected',
      },
    } as unknown as JXG.PointAttributes);

    board.on('down', (evt: unknown) => {
      const coords = board.getUsrCoordsOfMouse(evt);
      if (!coords || !Number.isFinite(coords[0]) || !Number.isFinite(coords[1])) {
        return;
      }
      const [ux, uy] = coords;
      onGraphSelectRef.current(ux, uy);
    });

    boardRef.current = board;
    gridRef.current = grid as JXG.Grid;
    xAxisRef.current = xAxis as JXG.Axis;
    yAxisRef.current = yAxis as JXG.Axis;
    originTextRef.current = originText;
    selectedPtRef.current = selectedPt;

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        if (width > 0 && height > 0 && boardRef.current) {
          const curWin = viewWindowRef.current;
          boardRef.current.resizeContainer(width, height, true, true);
          boardRef.current.setBoundingBox(
            [curWin.xMin, curWin.yMax, curWin.xMax, curWin.yMin],
            false
          );
        }
      }
    });
    resizeObserver.observe(container);

    return () => {
      resizeObserver.disconnect();
      dynamicElsRef.current = [];
      selectedPtRef.current = null;
      originTextRef.current = null;
      gridRef.current = null;
      xAxisRef.current = null;
      yAxisRef.current = null;
      boardRef.current = null;
      JXG.JSXGraph.freeBoard(board);
    };
  }, [boardDomId]);

  // Update bounding box, grid, and axes when viewWindow or trig mode changes
  useEffect(() => {
    const board = boardRef.current;
    if (!board) return;

    const xSpan = Math.max(0.5, viewWindow.xMax - viewWindow.xMin);
    const ySpan = Math.max(0.5, viewWindow.yMax - viewWindow.yMin);
    const xSpec = getSmartAxisStep(xSpan, isTrigAxis);
    const ySpec = getSmartAxisStep(ySpan, false);

    board.suspendUpdate();
    try {
      board.setBoundingBox(
        [viewWindow.xMin, viewWindow.yMax, viewWindow.xMax, viewWindow.yMin],
        false
      );
      gridRef.current?.setAttribute({
        majorStep: [xSpec.majorStep, ySpec.majorStep],
        minorElements: [xSpec.minorElements, ySpec.minorElements],
      } as unknown as JXG.GridAttributes);

      if (xAxisRef.current) {
        xAxisRef.current.label?.setText(isTrigAxis ? 'θ (°)' : 'x');
        if (xAxisRef.current.defaultTicks) {
          xAxisRef.current.defaultTicks.setAttribute({
            ticksDistance: xSpec.majorStep,
            minorTicks: xSpec.minorElements,
          });
          xAxisRef.current.defaultTicks.needsUpdate = true;
        }
      }
      if (yAxisRef.current) {
        if (yAxisRef.current.defaultTicks) {
          yAxisRef.current.defaultTicks.setAttribute({
            ticksDistance: ySpec.majorStep,
            minorTicks: ySpec.minorElements,
          });
          yAxisRef.current.defaultTicks.needsUpdate = true;
        }
      }
      if (originTextRef.current) {
        const originPlacement = getOriginTextPlacement(viewWindow);
        originTextRef.current.setPosition(JXG.COORDS_BY_USER, [
          originPlacement.x,
          originPlacement.y,
        ]);
        originTextRef.current.setAttribute({
          visible: originPlacement.visible,
          anchorX: originPlacement.anchorX,
          anchorY: originPlacement.anchorY,
        } as unknown as JXG.TextAttributes);
      }
    } finally {
      board.unsuspendUpdate();
    }
    board.update();
  }, [viewWindow, isTrigAxis]);

  // Render function curves, asymptotes, and key points
  useEffect(() => {
    const board = boardRef.current;
    if (!board) return;

    board.suspendUpdate();
    try {
      for (const el of dynamicElsRef.current) {
        try {
          board.removeObject(el);
        } catch {
          // Ignore already removed objects
        }
      }
      dynamicElsRef.current = [];

      const created: JXG.GeometryElement[] = [];
      const xMin = viewWindow.xMin;
      const xMax = viewWindow.xMax;
      const yMin = viewWindow.yMin;
      const yMax = viewWindow.yMax;
      const ySpan = Math.max(1, yMax - yMin);

      const plotSpec = (
        spec: FunctionSpec,
        strokeColor: string,
        isSecondary: boolean
      ) => {
        if (!spec.visible) return;

        // 1. Asymptotes
        const asym = getAsymptotes(spec, xMin, xMax);
        for (const vx of asym.vertical) {
          const vLine = board.create(
            'line',
            [
              [vx, yMin],
              [vx, yMax],
            ],
            {
              fixed: true,
              highlight: false,
              strokeColor,
              strokeOpacity: 0.55,
              strokeWidth: 1.5,
              dash: 2,
              layer: 4,
            }
          );
          created.push(vLine);

          const labelText = isTrigFunction(spec.type)
            ? `θ = ${formatNum(vx)}°`
            : `x = ${formatNum(vx)}`;
          const vLbl = board.create(
            'text',
            [vx + (xMax - xMin) * 0.015, yMax - ySpan * 0.08, labelText],
            {
              fixed: true,
              highlight: false,
              fontSize: 11,
              color: strokeColor,
              cssStyle:
                'font-family: "IBM Plex Mono", monospace; font-weight: 600; opacity: 0.85;',
              layer: 5,
            }
          );
          created.push(vLbl);
        }

        for (const hy of asym.horizontal) {
          const hLine = board.create(
            'line',
            [
              [xMin, hy],
              [xMax, hy],
            ],
            {
              fixed: true,
              highlight: false,
              strokeColor,
              strokeOpacity: 0.55,
              strokeWidth: 1.5,
              dash: 2,
              layer: 4,
            }
          );
          created.push(hLine);

          const hLbl = board.create(
            'text',
            [xMax - (xMax - xMin) * 0.02, hy + ySpan * 0.035, `y = ${formatNum(hy)}`],
            {
              fixed: true,
              highlight: false,
              fontSize: 11,
              color: strokeColor,
              anchorX: 'right',
              cssStyle:
                'font-family: "IBM Plex Mono", monospace; font-weight: 600; opacity: 0.85;',
              layer: 5,
            }
          );
          created.push(hLbl);
        }

        // 2. Smooth continuous segments
        const intervals = getContinuousIntervals(spec.type, xMin, xMax);
        const yPadClip = ySpan * 6;
        for (const [segMin, segMax] of intervals) {
          const curve = board.create(
            'functiongraph',
            [
              (x: number) => {
                const y = evaluateFunction(spec, x);
                if (y === null || !Number.isFinite(y)) return NaN;
                if (y > yMax + yPadClip || y < yMin - yPadClip) return NaN;
                return y;
              },
              segMin,
              segMax,
            ],
            {
              strokeColor,
              strokeWidth: isSecondary ? 2.6 : 3,
              dash: isSecondary ? 2 : 0,
              highlight: false,
              doAdvancedPlot: false,
              numberPointsHigh: 320,
              numberPointsLow: 160,
              layer: isSecondary ? 7 : 8,
            } as unknown as JXG.FunctiongraphAttributes
          );
          created.push(curve);
        }

        // 3. Key Points (intercepts and turning points)
        if (showKeyPoints) {
          const specials: SpecialPoint[] = getSpecialPoints(spec, xMin, xMax);
          for (const sp of specials) {
            if (
              sp.x < xMin - 1e-6 ||
              sp.x > xMax + 1e-6 ||
              sp.y < yMin - 1e-6 ||
              sp.y > yMax + 1e-6
            ) {
              continue;
            }
            const markerColor =
              sp.kind === 'turning-point'
                ? '#C084FC'
                : sp.kind === 'y-intercept'
                  ? '#FBBF24'
                  : '#34D399';
            const pt = board.create('point', [sp.x, sp.y], {
              fixed: true,
              highlight: false,
              withLabel: false,
              face: sp.kind === 'turning-point' ? '[]' : 'o',
              size: isSecondary ? 3.5 : 4.5,
              strokeColor: '#0B1629',
              strokeWidth: 1.8,
              fillColor: markerColor,
              showInfobox: false,
              layer: 10,
            });
            pt.on('down', () => {
              onGraphSelectRef.current(sp.x, sp.y);
            });
            created.push(pt);
          }
        }
      };

      plotSpec(primary, PRIMARY_COLOR, false);
      if (compareEnabled && secondary) {
        plotSpec(secondary, SECONDARY_COLOR, true);
      }

      dynamicElsRef.current = created;
    } finally {
      board.unsuspendUpdate();
    }
    board.update();
  }, [primary, secondary, compareEnabled, viewWindow, showKeyPoints]);

  // Synchronize selected point marker on graph
  useEffect(() => {
    const board = boardRef.current;
    const selPt = selectedPtRef.current;
    if (!board || !selPt) return;

    board.suspendUpdate();
    try {
      if (selectedPoint && selectedPoint.y !== null && Number.isFinite(selectedPoint.y)) {
        const trig =
          selectedPoint.target === 'g' && secondary
            ? isTrigFunction(secondary.type)
            : isTrigFunction(primary.type);
        selPt.setPosition(JXG.COORDS_BY_USER, [selectedPoint.x, selectedPoint.y]);
        selPt.setAttribute({
          visible: true,
          name:
            selectedPoint.label ||
            formatCoordPair(selectedPoint.x, selectedPoint.y, trig, 2),
          fillColor:
            selectedPoint.target === 'g' ? SECONDARY_COLOR : SELECTED_COLOR,
        });
      } else {
        selPt.setAttribute({ visible: false, name: '' });
      }
    } finally {
      board.unsuspendUpdate();
    }
    board.update();
  }, [selectedPoint, primary.type, secondary]);

  const handleZoom = (factor: number) => {
    const cx = (viewWindow.xMin + viewWindow.xMax) / 2;
    const cy = (viewWindow.yMin + viewWindow.yMax) / 2;
    const halfX = Math.max(0.5, ((viewWindow.xMax - viewWindow.xMin) / 2) * factor);
    const halfY = Math.max(0.5, ((viewWindow.yMax - viewWindow.yMin) / 2) * factor);
    onChangeWindow({
      xMin: cleanFloat(cx - halfX, 2),
      xMax: cleanFloat(cx + halfX, 2),
      yMin: cleanFloat(cy - halfY, 2),
      yMax: cleanFloat(cy + halfY, 2),
    });
  };

  const handleApplyWindowDraft = (e: React.FormEvent) => {
    e.preventDefault();
    const xMin = Number(windowDraft.xMin);
    const xMax = Number(windowDraft.xMax);
    const yMin = Number(windowDraft.yMin);
    const yMax = Number(windowDraft.yMax);
    if (
      !Number.isFinite(xMin) ||
      !Number.isFinite(xMax) ||
      !Number.isFinite(yMin) ||
      !Number.isFinite(yMax)
    ) {
      setWindowError('All window bounds must be valid numbers.');
      return;
    }
    if (xMax <= xMin || yMax <= yMin) {
      setWindowError('Maximum must be greater than minimum for both axes.');
      return;
    }
    setWindowError(null);
    onChangeWindow({ xMin, xMax, yMin, yMax });
  };

  const activeCoordsReadout = useMemo(() => {
    if (selectedPoint) {
      const fY = primary.visible ? evaluateFunction(primary, selectedPoint.x) : null;
      const gY =
        compareEnabled && secondary && secondary.visible
          ? evaluateFunction(secondary, selectedPoint.x)
          : null;
      return {
        mode: 'Selected' as const,
        x: selectedPoint.x,
        fY,
        gY,
      };
    }
    return null;
  }, [selectedPoint, primary, secondary, compareEnabled]);

  return (
    <div className="h-full flex flex-col justify-between gap-2.5 p-3 sm:p-4 bg-[#0D1B32]">
      {/* Graph Toolbar */}
      <div className="flex flex-col gap-2 shrink-0">
        <div className="flex flex-wrap items-center justify-between gap-2">
          {/* Legend */}
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <span className="inline-flex items-center gap-1.5 text-slate-200 font-medium">
              <span
                className="inline-block w-3.5 h-0.5 rounded bg-sky-400"
                aria-hidden="true"
              />
              <span>f</span>
            </span>
            {compareEnabled && secondary && (
              <span className="inline-flex items-center gap-1.5 text-slate-200 font-medium">
                <span
                  className="inline-block w-3.5 h-0.5 border-b-2 border-dashed border-orange-400"
                  aria-hidden="true"
                />
                <span>g</span>
              </span>
            )}
            {showKeyPoints && (
              <>
                <span className="inline-flex items-center gap-1.5 text-slate-300">
                  <span
                    className="inline-block w-2 h-2 rounded-full bg-emerald-400"
                    aria-hidden="true"
                  />
                  <span>x-int</span>
                </span>
                <span className="inline-flex items-center gap-1.5 text-slate-300">
                  <span
                    className="inline-block w-2 h-2 rounded-full bg-amber-400"
                    aria-hidden="true"
                  />
                  <span>y-int</span>
                </span>
                <span className="inline-flex items-center gap-1.5 text-slate-300">
                  <span
                    className="inline-block w-2 h-2 rounded-xs bg-purple-400"
                    aria-hidden="true"
                  />
                  <span>Turning pt</span>
                </span>
              </>
            )}
          </div>

          {/* Window & Zoom Buttons */}
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setShowKeyPoints((v) => !v)}
              aria-pressed={showKeyPoints}
              className={`px-2.5 py-1 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                showKeyPoints
                  ? 'bg-teal-500/15 border-teal-400/50 text-teal-200'
                  : 'bg-[#0B172A] border-[#233E66] text-slate-300 hover:text-white'
              }`}
            >
              Key points
            </button>
            <button
              type="button"
              onClick={() => handleZoom(0.75)}
              aria-label="Zoom in"
              title="Zoom in"
              className="p-1.5 rounded-lg bg-[#0B172A] border border-[#233E66] text-slate-200 hover:border-sky-400/50 hover:text-white cursor-pointer"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => handleZoom(1.333)}
              aria-label="Zoom out"
              title="Zoom out"
              className="p-1.5 rounded-lg bg-[#0B172A] border border-[#233E66] text-slate-200 hover:border-sky-400/50 hover:text-white cursor-pointer"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={onResetWindow}
              aria-label="Reset viewing window"
              title="Reset viewing window"
              className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-lg bg-[#0B172A] border border-[#233E66] text-slate-200 hover:border-sky-400/50 hover:text-white cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset view</span>
            </button>
            <button
              type="button"
              onClick={() => setWindowEditorOpen((v) => !v)}
              aria-expanded={windowEditorOpen}
              className={`inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-lg border cursor-pointer ${
                windowEditorOpen
                  ? 'bg-sky-500/20 border-sky-400/60 text-sky-200'
                  : 'bg-[#0B172A] border-[#233E66] text-slate-300 hover:text-white'
              }`}
            >
              <SlidersHorizontal className="w-3 h-3" />
              <span>Window</span>
            </button>
          </div>
        </div>

        {/* Collapsible Viewing Window Inputs */}
        {windowEditorOpen && (
          <form
            onSubmit={handleApplyWindowDraft}
            className="bg-[#0B172A] border border-[#233E66] rounded-xl p-2.5 flex flex-wrap items-end gap-2.5 text-xs"
          >
            <label className="flex flex-col gap-0.5">
              <span className="text-[11px] text-slate-400">
                {isTrigAxis ? 'θ min (°)' : 'x min'}
              </span>
              <input
                type="number"
                step="any"
                value={windowDraft.xMin}
                onChange={(e) =>
                  setWindowDraft((p) => ({ ...p, xMin: e.target.value }))
                }
                className="w-20 h-7 px-2 font-mono text-white bg-[#0F1E36] border border-[#233E66] rounded"
              />
            </label>
            <label className="flex flex-col gap-0.5">
              <span className="text-[11px] text-slate-400">
                {isTrigAxis ? 'θ max (°)' : 'x max'}
              </span>
              <input
                type="number"
                step="any"
                value={windowDraft.xMax}
                onChange={(e) =>
                  setWindowDraft((p) => ({ ...p, xMax: e.target.value }))
                }
                className="w-20 h-7 px-2 font-mono text-white bg-[#0F1E36] border border-[#233E66] rounded"
              />
            </label>
            <label className="flex flex-col gap-0.5">
              <span className="text-[11px] text-slate-400">y min</span>
              <input
                type="number"
                step="any"
                value={windowDraft.yMin}
                onChange={(e) =>
                  setWindowDraft((p) => ({ ...p, yMin: e.target.value }))
                }
                className="w-20 h-7 px-2 font-mono text-white bg-[#0F1E36] border border-[#233E66] rounded"
              />
            </label>
            <label className="flex flex-col gap-0.5">
              <span className="text-[11px] text-slate-400">y max</span>
              <input
                type="number"
                step="any"
                value={windowDraft.yMax}
                onChange={(e) =>
                  setWindowDraft((p) => ({ ...p, yMax: e.target.value }))
                }
                className="w-20 h-7 px-2 font-mono text-white bg-[#0F1E36] border border-[#233E66] rounded"
              />
            </label>
            <button
              type="submit"
              className="h-7 px-3 font-semibold rounded bg-teal-600 hover:bg-teal-500 text-white cursor-pointer"
            >
              Apply
            </button>
            {windowError && (
              <span className="text-amber-300 text-[11px]">{windowError}</span>
            )}
          </form>
        )}
      </div>

      {/* Main Graph Container */}
      <div className="flex-1 min-h-0 flex items-center justify-center">
        <div
          ref={containerRef}
          id={boardDomId}
          className="jxgbox w-full h-[360px] sm:h-[460px] lg:h-[520px] rounded-xl border border-[#233B61]"
          aria-label="Interactive Cartesian coordinate graph for exploring functions"
        />
      </div>

      {/* Live Coordinate Readout Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs border-t border-[#1C3357] min-h-[28px]">
        {activeCoordsReadout ? (
          <div className="flex flex-wrap items-center gap-3 font-mono tabular-nums">
            <span className="inline-flex items-center gap-1.5 text-slate-400 font-sans">
              <Crosshair className="w-3.5 h-3.5 text-teal-300" aria-hidden="true" />
              <span>{activeCoordsReadout.mode}:</span>
            </span>
            <span className="text-slate-100">
              {isTrigAxis ? 'θ' : 'x'} = {formatNum(activeCoordsReadout.x, 2)}
              {isTrigAxis ? '°' : ''}
            </span>
            {primary.visible && (
              <span className="text-sky-300">
                f ={' '}
                {activeCoordsReadout.fY !== null
                  ? formatNum(activeCoordsReadout.fY, 3)
                  : 'Undefined'}
              </span>
            )}
            {compareEnabled && secondary && secondary.visible && (
              <span className="text-orange-300">
                g ={' '}
                {activeCoordsReadout.gY !== null
                  ? formatNum(activeCoordsReadout.gY, 3)
                  : 'Undefined'}
              </span>
            )}
          </div>
        ) : (
          <span className="text-slate-400">
            Click the graph to inspect coordinates, or click a column in the
            table below.
          </span>
        )}

        <span className="text-[11px] font-mono text-slate-400 tabular-nums shrink-0">
          [{formatNum(viewWindow.xMin, 1)}
          {isTrigAxis ? '°' : ''}; {formatNum(viewWindow.xMax, 1)}
          {isTrigAxis ? '°' : ''}] × [{formatNum(viewWindow.yMin, 1)};{' '}
          {formatNum(viewWindow.yMax, 1)}]
        </span>
      </div>
    </div>
  );
}
