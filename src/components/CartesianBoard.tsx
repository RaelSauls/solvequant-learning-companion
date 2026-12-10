import { useEffect, useId, useRef } from 'react';
import JXG from 'jsxgraph';
import {
  ORIGINAL_COLOR,
  ORIGINAL_FILL,
  RectangleCoords,
  SELECTED_COLOR,
  SELECTED_HIGHLIGHT,
  TRANSFORMED_COLOR,
  TRANSFORMED_FILL,
  TransformationType,
  VERTEX_IDS,
  VertexId,
  VertexLabels,
  applyTransformation,
  clampCoordinateToRange,
  formatCoordValue,
  getAxisBoundsPad,
  getAxisGridSpec,
  interpolateTransformation,
  roundCoordinate,
} from '../types/geometry';

interface CartesianBoardProps {
  coords: RectangleCoords;
  maxAxis: number;
  maxAxisInput: string;
  maxAxisError: string | null;
  snapToGrid: boolean;
  activeTransform: TransformationType | null;
  animationTrigger: number;
  selectedVertex: VertexId;
  vertexLabels: VertexLabels;
  onMaxAxisInputChange: (val: string) => void;
  onMaxAxisBlur: () => void;
  onVertexDrag: (id: VertexId, x: number, y: number) => void;
  onShapeDrag: (nextCoords: RectangleCoords) => void;
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export default function CartesianBoard({
  coords,
  maxAxis,
  maxAxisInput,
  maxAxisError,
  snapToGrid,
  activeTransform,
  animationTrigger,
  selectedVertex,
  vertexLabels,
  onMaxAxisInputChange,
  onMaxAxisBlur,
  onVertexDrag,
  onShapeDrag,
}: CartesianBoardProps) {
  const reactId = useId();
  const boardDomId = `jxg-board-${reactId.replace(/:/g, '')}`;
  const containerRef = useRef<HTMLDivElement | null>(null);
  const boardRef = useRef<JXG.Board | null>(null);

  const origPointsRef = useRef<Record<'A' | 'B' | 'C' | 'D', JXG.Point> | null>(
    null
  );
  const transPointsRef = useRef<Record<'A' | 'B' | 'C' | 'D', JXG.Point> | null>(
    null
  );
  const transPolyRef = useRef<JXG.Polygon | null>(null);
  const originMarkerRef = useRef<JXG.Point | null>(null);
  const mirrorLineRef = useRef<JXG.Line | null>(null);
  const gridRef = useRef<JXG.Grid | null>(null);
  const xAxisRef = useRef<JXG.Axis | null>(null);
  const yAxisRef = useRef<JXG.Axis | null>(null);
  const originTextRef = useRef<JXG.Text | null>(null);

  const maxAxisRef = useRef(maxAxis);
  maxAxisRef.current = maxAxis;

  const activeTransformRef = useRef(activeTransform);
  activeTransformRef.current = activeTransform;

  const snapRef = useRef(snapToGrid);
  snapRef.current = snapToGrid;

  const onVertexDragRef = useRef(onVertexDrag);
  onVertexDragRef.current = onVertexDrag;

  const onShapeDragRef = useRef(onShapeDrag);
  onShapeDragRef.current = onShapeDrag;

  const coordsRef = useRef(coords);
  coordsRef.current = coords;

  const selectedVertexRef = useRef(selectedVertex);
  selectedVertexRef.current = selectedVertex;

  const vertexLabelsRef = useRef(vertexLabels);
  vertexLabelsRef.current = vertexLabels;

  const initialCoordsRef = useRef(coords);
  const isPolyDraggingRef = useRef(false);
  const activeDragKindRef = useRef<'none' | 'vertex' | 'poly'>('none');
  const polyStartRef = useRef<RectangleCoords | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const prevTriggerRef = useRef<number>(animationTrigger);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const initCoords = initialCoordsRef.current;
    const initMax = maxAxisRef.current;
    const initPad = getAxisBoundsPad(initMax);
    const initGridSpec = getAxisGridSpec(initMax);

    const board = JXG.JSXGraph.initBoard(boardDomId, {
      boundingbox: [-initPad, initPad, initPad, -initPad],
      keepaspectratio: true,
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
      drag: { enabled: true },
    });

    // Background minor & major Cartesian grid
    const grid = board.create('grid', [], {
      majorStep: initGridSpec.majorStep,
      minorElements: initGridSpec.minorElements,
      forceSquare: true,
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
        strokeOpacity: 0.7,
        strokeWidth: 1,
        drawZero: false,
      },
    });

    // X and Y coordinate axes
    const xAxis = board.create(
      'axis',
      [
        [0, 0],
        [1, 0],
      ],
      {
        name: 'x',
        withLabel: true,
        fixed: true,
        highlight: false,
        strokeColor: '#94A3B8',
        strokeWidth: 2,
        firstArrow: { type: 4, size: 6 },
        lastArrow: { type: 4, size: 6 },
        label: {
          position: 'rt',
          offset: [-14, 14],
          fontSize: 15,
          color: '#F1F5F9',
          cssStyle:
            'font-weight: 700; font-style: italic; font-family: "Plus Jakarta Sans", sans-serif;',
        },
        ticks: {
          ticksDistance: initGridSpec.majorStep,
          minorTicks: initGridSpec.minorElements,
          insertTicks: false,
          majorHeight: 10,
          minorHeight: 5,
          tickEndings: [1, 1],
          drawZero: false,
          strokeColor: '#94A3B8',
          strokeWidth: 1.5,
          label: {
            fontSize: 12,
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
          fontSize: 15,
          color: '#F1F5F9',
          cssStyle:
            'font-weight: 700; font-style: italic; font-family: "Plus Jakarta Sans", sans-serif;',
        },
        ticks: {
          ticksDistance: initGridSpec.majorStep,
          minorTicks: initGridSpec.minorElements,
          insertTicks: false,
          majorHeight: 10,
          minorHeight: 5,
          tickEndings: [1, 1],
          drawZero: false,
          strokeColor: '#94A3B8',
          strokeWidth: 1.5,
          label: {
            fontSize: 12,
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

    // Origin label
    const originText = board.create(
      'text',
      [-initMax * 0.035, -initMax * 0.04, '0'],
      {
        fixed: true,
        highlight: false,
        fontSize: 12,
        color: '#94A3B8',
        anchorX: 'right',
        anchorY: 'top',
        cssStyle: 'font-family: "IBM Plex Mono", monospace; font-weight: 500;',
      }
    );

    // Helper visualizers: Mirror axis line & Center of rotation marker
    const mirrorLine = board.create(
      'line',
      [
        [-initPad, 0],
        [initPad, 0],
      ],
      {
        visible: false,
        fixed: true,
        highlight: false,
        strokeColor: TRANSFORMED_COLOR,
        strokeWidth: 2.5,
        dash: 2,
        strokeOpacity: 0.85,
      }
    );

    const originMarker = board.create('point', [0, 0], {
      visible: false,
      fixed: true,
      highlight: false,
      withLabel: false,
      face: 'o',
      size: 6,
      strokeColor: TRANSFORMED_COLOR,
      strokeWidth: 2.5,
      fillOpacity: 0,
      showInfobox: false,
    });

    // Transformed rectangle (rendered underneath original draggable vertices for clarity)
    const transPoints = {} as Record<'A' | 'B' | 'C' | 'D', JXG.Point>;
    for (const id of VERTEX_IDS) {
      const pos = initCoords[id];
      const isSelected = id === selectedVertexRef.current;
      const tPt = board.create(
        'point',
        [pos.x, pos.y],
        {
          name: () => {
            const point = transPoints[id];
            const label = vertexLabelsRef.current[id];
            if (!point) return `${label}'`;
            const xVal = formatCoordValue(Number(point.X().toFixed(2)));
            const yVal = formatCoordValue(Number(point.Y().toFixed(2)));
            return `${label}' (${xVal}, ${yVal})`;
          },
          visible: false,
          fixed: true,
          highlight: false,
          face: 'o',
          size: isSelected ? 7 : 5,
          strokeColor: '#0B1629',
          strokeWidth: isSelected ? 2.5 : 2,
          fillColor: isSelected ? SELECTED_COLOR : TRANSFORMED_COLOR,
          showInfobox: false,
          layer: isSelected ? 10 : 8,
          label: {
            autoPosition: true,
            offset: [10, -14],
            fontSize: 12,
            color: isSelected ? SELECTED_HIGHLIGHT : '#FDBA74',
            cssClass: isSelected
              ? 'jxg-vertex-label jxg-label-selected'
              : 'jxg-vertex-label jxg-label-transformed',
            highlightCssClass: isSelected
              ? 'jxg-vertex-label jxg-label-selected'
              : 'jxg-vertex-label jxg-label-transformed',
          },
        } as unknown as JXG.PointAttributes
      );
      transPoints[id] = tPt;
    }

    const transPoly = board.create(
      'polygon',
      [transPoints.A, transPoints.B, transPoints.C, transPoints.D],
      {
        visible: false,
        fixed: true,
        highlight: false,
        hasInnerPoints: false,
        fillColor: TRANSFORMED_FILL,
        fillOpacity: 0.16,
        borders: {
          fixed: true,
          highlight: false,
          strokeColor: TRANSFORMED_COLOR,
          strokeWidth: 2.5,
          dash: 2,
        },
        vertices: {
          visible: false,
        },
      }
    );

    // Original draggable rectangle vertices A, B, C, D
    const origPoints = {} as Record<'A' | 'B' | 'C' | 'D', JXG.Point>;
    for (const id of VERTEX_IDS) {
      const pos = initCoords[id];
      const isSelected = id === selectedVertexRef.current;
      const pt = board.create(
        'point',
        [pos.x, pos.y],
        {
          name: () => {
            const point = origPoints[id];
            const label = vertexLabelsRef.current[id];
            if (!point) return label;
            const xVal = formatCoordValue(Number(point.X().toFixed(2)));
            const yVal = formatCoordValue(Number(point.Y().toFixed(2)));
            return `${label} (${xVal}, ${yVal})`;
          },
          face: 'o',
          size: isSelected ? 8 : 6,
          strokeColor: '#0B1629',
          strokeWidth: isSelected ? 2.5 : 2,
          fillColor: isSelected ? SELECTED_COLOR : ORIGINAL_COLOR,
          highlightStrokeColor: '#F8FAFC',
          highlightStrokeWidth: 2.5,
          highlightFillColor: isSelected ? '#D8B4FE' : '#7DD3FC',
          showInfobox: false,
          snapToGrid: false,
          layer: isSelected ? 10 : 9,
          precision: {
            touch: 36,
            mouse: 14,
            pen: 18,
          },
          label: {
            autoPosition: true,
            offset: [12, 12],
            fontSize: 13,
            color: isSelected ? SELECTED_HIGHLIGHT : '#7DD3FC',
            cssClass: isSelected
              ? 'jxg-vertex-label jxg-label-selected'
              : 'jxg-vertex-label jxg-label-original',
            highlightCssClass: isSelected
              ? 'jxg-vertex-label jxg-label-selected'
              : 'jxg-vertex-label jxg-label-original',
          },
        } as unknown as JXG.PointAttributes
      );

      pt.on('drag', () => {
        activeDragKindRef.current = 'vertex';
        const rawX = pt.X();
        const rawY = pt.Y();
        const curMax = maxAxisRef.current;
        const spec = getAxisGridSpec(curMax);
        const step = snapRef.current
          ? curMax < 2
            ? Math.max(0.1, Number((spec.majorStep / 2).toFixed(2)))
            : 1
          : Math.max(0.05, Number((curMax / 100).toFixed(2)));
        const nextX = clampCoordinateToRange(
          roundCoordinate(rawX, step),
          -curMax,
          curMax
        );
        const nextY = clampCoordinateToRange(
          roundCoordinate(rawY, step),
          -curMax,
          curMax
        );

        if (
          Math.abs(rawX - nextX) > 1e-6 ||
          Math.abs(rawY - nextY) > 1e-6
        ) {
          pt.setPosition(JXG.COORDS_BY_USER, [nextX, nextY]);
        }

        onVertexDragRef.current(id, nextX, nextY);
      });

      pt.on('up', () => {
        if (activeDragKindRef.current === 'vertex') {
          activeDragKindRef.current = 'none';
        }
      });

      origPoints[id] = pt;
    }

    // Original rectangle polygon (whole-shape draggable via interior & edges)
    const origPoly = board.create(
      'polygon',
      [origPoints.A, origPoints.B, origPoints.C, origPoints.D],
      {
        hasInnerPoints: true,
        fillColor: ORIGINAL_FILL,
        fillOpacity: 0.18,
        highlightFillColor: ORIGINAL_FILL,
        highlightFillOpacity: 0.26,
        borders: {
          fixed: true,
          strokeColor: ORIGINAL_COLOR,
          strokeWidth: 2.5,
          highlightStrokeColor: '#7DD3FC',
          highlightStrokeWidth: 3,
        },
        vertices: {
          visible: false,
        },
      }
    );

    origPoly.on('down', () => {
      activeDragKindRef.current = 'none';
      polyStartRef.current = {
        A: { x: origPoints.A.X(), y: origPoints.A.Y() },
        B: { x: origPoints.B.X(), y: origPoints.B.Y() },
        C: { x: origPoints.C.X(), y: origPoints.C.Y() },
        D: { x: origPoints.D.X(), y: origPoints.D.Y() },
      };
    });

    origPoly.on('drag', () => {
      activeDragKindRef.current = 'poly';
      isPolyDraggingRef.current = true;
      const curMax = maxAxisRef.current;
      const curMin = -curMax;
      const xs = VERTEX_IDS.map((id) => origPoints[id].X());
      const ys = VERTEX_IDS.map((id) => origPoints[id].Y());
      const minX = Math.min(...xs);
      const maxX = Math.max(...xs);
      const minY = Math.min(...ys);
      const maxY = Math.max(...ys);

      let shiftX = 0;
      let shiftY = 0;
      if (minX < curMin) shiftX = curMin - minX;
      else if (maxX > curMax) shiftX = curMax - maxX;
      if (minY < curMin) shiftY = curMin - minY;
      else if (maxY > curMax) shiftY = curMax - maxY;

      if (shiftX !== 0 || shiftY !== 0) {
        board.suspendUpdate();
        try {
          for (const id of VERTEX_IDS) {
            const pt = origPoints[id];
            pt.setPosition(JXG.COORDS_BY_USER, [
              pt.X() + shiftX,
              pt.Y() + shiftY,
            ]);
          }
        } finally {
          board.unsuspendUpdate();
        }
      }

      const snapshot: RectangleCoords = {
        A: {
          x: roundCoordinate(origPoints.A.X(), 0.1),
          y: roundCoordinate(origPoints.A.Y(), 0.1),
        },
        B: {
          x: roundCoordinate(origPoints.B.X(), 0.1),
          y: roundCoordinate(origPoints.B.Y(), 0.1),
        },
        C: {
          x: roundCoordinate(origPoints.C.X(), 0.1),
          y: roundCoordinate(origPoints.C.Y(), 0.1),
        },
        D: {
          x: roundCoordinate(origPoints.D.X(), 0.1),
          y: roundCoordinate(origPoints.D.Y(), 0.1),
        },
      };
      onShapeDragRef.current(snapshot);
    });

    origPoly.on('up', () => {
      const wasPolyDrag = activeDragKindRef.current === 'poly';
      const start = polyStartRef.current;
      activeDragKindRef.current = 'none';
      isPolyDraggingRef.current = false;
      polyStartRef.current = null;

      if (!wasPolyDrag || !start) return;

      const curMax = maxAxisRef.current;
      const curMin = -curMax;
      const spec = getAxisGridSpec(curMax);
      const step = snapRef.current
        ? curMax < 2
          ? Math.max(0.1, Number((spec.majorStep / 2).toFixed(2)))
          : 1
        : Math.max(0.05, Number((curMax / 100).toFixed(2)));
      let dx = roundCoordinate(origPoints.A.X() - start.A.x, step);
      let dy = roundCoordinate(origPoints.A.Y() - start.A.y, step);

      // Clamp rigid delta so all four vertices remain inside [-maxAxis, maxAxis]
      const startXs = VERTEX_IDS.map((id) => start[id].x);
      const startYs = VERTEX_IDS.map((id) => start[id].y);
      const minStartX = Math.min(...startXs);
      const maxStartX = Math.max(...startXs);
      const minStartY = Math.min(...startYs);
      const maxStartY = Math.max(...startYs);

      dx = Math.max(curMin - minStartX, Math.min(curMax - maxStartX, dx));
      dy = Math.max(curMin - minStartY, Math.min(curMax - maxStartY, dy));

      const snapped: RectangleCoords = {
        A: {
          x: roundCoordinate(start.A.x + dx, 0.01),
          y: roundCoordinate(start.A.y + dy, 0.01),
        },
        B: {
          x: roundCoordinate(start.B.x + dx, 0.01),
          y: roundCoordinate(start.B.y + dy, 0.01),
        },
        C: {
          x: roundCoordinate(start.C.x + dx, 0.01),
          y: roundCoordinate(start.C.y + dy, 0.01),
        },
        D: {
          x: roundCoordinate(start.D.x + dx, 0.01),
          y: roundCoordinate(start.D.y + dy, 0.01),
        },
      };

      board.suspendUpdate();
      try {
        for (const id of VERTEX_IDS) {
          origPoints[id].setPosition(JXG.COORDS_BY_USER, [
            snapped[id].x,
            snapped[id].y,
          ]);
        }
      } finally {
        board.unsuspendUpdate();
      }
      board.update();
      onShapeDragRef.current(snapped);
    });

    boardRef.current = board;
    origPointsRef.current = origPoints;
    transPointsRef.current = transPoints;
    transPolyRef.current = transPoly;
    originMarkerRef.current = originMarker;
    mirrorLineRef.current = mirrorLine;
    gridRef.current = grid as JXG.Grid;
    xAxisRef.current = xAxis as JXG.Axis;
    yAxisRef.current = yAxis as JXG.Axis;
    originTextRef.current = originText;

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        if (width > 0 && height > 0 && boardRef.current) {
          const pad = getAxisBoundsPad(maxAxisRef.current);
          boardRef.current.resizeContainer(width, height, true, true);
          boardRef.current.setBoundingBox([-pad, pad, pad, -pad], true);
        }
      }
    });
    resizeObserver.observe(container);

    return () => {
      if (animFrameRef.current !== null) {
        cancelAnimationFrame(animFrameRef.current);
        animFrameRef.current = null;
      }
      resizeObserver.disconnect();
      origPointsRef.current = null;
      transPointsRef.current = null;
      transPolyRef.current = null;
      originMarkerRef.current = null;
      mirrorLineRef.current = null;
      gridRef.current = null;
      xAxisRef.current = null;
      yAxisRef.current = null;
      originTextRef.current = null;
      boardRef.current = null;
      JXG.JSXGraph.freeBoard(board);
    };
  }, [boardDomId]);

  // Synchronize coordinate axis range, ticks, and grid spacing when maxAxis changes
  useEffect(() => {
    const board = boardRef.current;
    if (!board) return;

    const pad = getAxisBoundsPad(maxAxis);
    const spec = getAxisGridSpec(maxAxis);

    board.suspendUpdate();
    try {
      board.setBoundingBox([-pad, pad, pad, -pad], true);
      gridRef.current?.setAttribute({
        majorStep: spec.majorStep,
        minorElements: spec.minorElements,
      } as unknown as JXG.GridAttributes);
      xAxisRef.current?.defaultTicks?.setAttribute({
        ticksDistance: spec.majorStep,
        minorTicks: spec.minorElements,
      });
      yAxisRef.current?.defaultTicks?.setAttribute({
        ticksDistance: spec.majorStep,
        minorTicks: spec.minorElements,
      });
      originTextRef.current?.setPosition(JXG.COORDS_BY_USER, [
        -maxAxis * 0.035,
        -maxAxis * 0.04,
      ]);

      const curTransform = activeTransformRef.current;
      if (curTransform === 'reflect_x') {
        mirrorLineRef.current?.point1.setPosition(JXG.COORDS_BY_USER, [-pad, 0]);
        mirrorLineRef.current?.point2.setPosition(JXG.COORDS_BY_USER, [pad, 0]);
      } else if (curTransform === 'reflect_y') {
        mirrorLineRef.current?.point1.setPosition(JXG.COORDS_BY_USER, [0, -pad]);
        mirrorLineRef.current?.point2.setPosition(JXG.COORDS_BY_USER, [0, pad]);
      } else if (curTransform === 'reflect_y_x') {
        mirrorLineRef.current?.point1.setPosition(JXG.COORDS_BY_USER, [-pad, -pad]);
        mirrorLineRef.current?.point2.setPosition(JXG.COORDS_BY_USER, [pad, pad]);
      } else if (curTransform === 'reflect_y_neg_x') {
        mirrorLineRef.current?.point1.setPosition(JXG.COORDS_BY_USER, [-pad, pad]);
        mirrorLineRef.current?.point2.setPosition(JXG.COORDS_BY_USER, [pad, -pad]);
      }
    } finally {
      board.unsuspendUpdate();
    }
    board.update();
  }, [maxAxis]);

  // Synchronize manual input / reset / preset changes into the original rectangle on JSXGraph
  useEffect(() => {
    if (isPolyDraggingRef.current) return;
    const board = boardRef.current;
    const pts = origPointsRef.current;
    if (!board || !pts) return;

    let changed = false;
    board.suspendUpdate();
    try {
      for (const id of VERTEX_IDS) {
        const pt = pts[id];
        const target = coords[id];
        if (
          Math.abs(pt.X() - target.x) > 1e-6 ||
          Math.abs(pt.Y() - target.y) > 1e-6
        ) {
          pt.setPosition(JXG.COORDS_BY_USER, [target.x, target.y]);
          changed = true;
        }
      }
    } finally {
      board.unsuspendUpdate();
    }

    if (changed) {
      board.update();
    }
  }, [coords]);

  // Manage transformed rectangle visibility, live sync, and smooth motion animation
  useEffect(() => {
    const board = boardRef.current;
    const tPts = transPointsRef.current;
    const tPoly = transPolyRef.current;
    const originMarker = originMarkerRef.current;
    const mirrorLine = mirrorLineRef.current;
    if (!board || !tPts || !tPoly || !originMarker || !mirrorLine) return;

    const setTransformedCoords = (targetCoords: RectangleCoords) => {
      board.suspendUpdate();
      try {
        for (const id of VERTEX_IDS) {
          tPts[id].setPosition(JXG.COORDS_BY_USER, [
            targetCoords[id].x,
            targetCoords[id].y,
          ]);
        }
      } finally {
        board.unsuspendUpdate();
      }
      board.update();
    };

    if (!activeTransform) {
      if (animFrameRef.current !== null) {
        cancelAnimationFrame(animFrameRef.current);
        animFrameRef.current = null;
      }
      board.suspendUpdate();
      try {
        tPoly.setAttribute({ visible: false });
        for (const id of VERTEX_IDS) {
          tPts[id].setAttribute({ visible: false });
        }
        originMarker.setAttribute({ visible: false });
        mirrorLine.setAttribute({ visible: false });
      } finally {
        board.unsuspendUpdate();
      }
      board.update();
      prevTriggerRef.current = animationTrigger;
      return;
    }

    // Show transformed rectangle & appropriate reference marker (origin or mirror axis)
    const isRotation =
      activeTransform === 'rotate_90_cw' ||
      activeTransform === 'rotate_90_ccw' ||
      activeTransform === 'rotate_180';

    board.suspendUpdate();
    try {
      tPoly.setAttribute({ visible: true });
      for (const id of VERTEX_IDS) {
        tPts[id].setAttribute({ visible: true });
      }
      originMarker.setAttribute({ visible: isRotation });

      if (!isRotation) {
        const pad = getAxisBoundsPad(maxAxisRef.current);
        if (activeTransform === 'reflect_x') {
          mirrorLine.point1.setPosition(JXG.COORDS_BY_USER, [-pad, 0]);
          mirrorLine.point2.setPosition(JXG.COORDS_BY_USER, [pad, 0]);
        } else if (activeTransform === 'reflect_y') {
          mirrorLine.point1.setPosition(JXG.COORDS_BY_USER, [0, -pad]);
          mirrorLine.point2.setPosition(JXG.COORDS_BY_USER, [0, pad]);
        } else if (activeTransform === 'reflect_y_x') {
          mirrorLine.point1.setPosition(JXG.COORDS_BY_USER, [-pad, -pad]);
          mirrorLine.point2.setPosition(JXG.COORDS_BY_USER, [pad, pad]);
        } else {
          mirrorLine.point1.setPosition(JXG.COORDS_BY_USER, [-pad, pad]);
          mirrorLine.point2.setPosition(JXG.COORDS_BY_USER, [pad, -pad]);
        }
        mirrorLine.setAttribute({ visible: true });
      } else {
        mirrorLine.setAttribute({ visible: false });
      }
    } finally {
      board.unsuspendUpdate();
    }

    const shouldAnimate = prevTriggerRef.current !== animationTrigger;
    prevTriggerRef.current = animationTrigger;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!shouldAnimate || prefersReducedMotion) {
      if (animFrameRef.current !== null) {
        cancelAnimationFrame(animFrameRef.current);
        animFrameRef.current = null;
      }
      const finalCoords = applyTransformation(coords, activeTransform);
      setTransformedCoords(finalCoords);
      return;
    }

    // Animate transformation from original rectangle to transformed image
    if (animFrameRef.current !== null) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }

    const duration = 650;
    const startTime = performance.now();
    const startSnapshot = coords;

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      const eased = easeInOutCubic(progress);
      const frameCoords = interpolateTransformation(
        startSnapshot,
        activeTransform,
        eased
      );
      setTransformedCoords(frameCoords);

      if (progress < 1) {
        animFrameRef.current = requestAnimationFrame(tick);
      } else {
        animFrameRef.current = null;
        // Snap cleanly onto exact transformed coordinates from latest coordsRef
        const finalExact = applyTransformation(
          coordsRef.current,
          activeTransform
        );
        setTransformedCoords(finalExact);
      }
    };

    setTransformedCoords(startSnapshot);
    animFrameRef.current = requestAnimationFrame(tick);
  }, [coords, activeTransform, animationTrigger]);

  // Highlight the selected vertex across both original and transformed rectangles
  useEffect(() => {
    const board = boardRef.current;
    const oPts = origPointsRef.current;
    const tPts = transPointsRef.current;
    if (!board || !oPts || !tPts) return;

    board.suspendUpdate();
    try {
      for (const id of VERTEX_IDS) {
        const isSelected = id === selectedVertex;
        const oPt = oPts[id];
        const tPt = tPts[id];

        oPt.setAttribute({
          size: isSelected ? 8 : 6,
          strokeWidth: isSelected ? 2.5 : 2,
          fillColor: isSelected ? SELECTED_COLOR : ORIGINAL_COLOR,
          highlightFillColor: isSelected ? '#D8B4FE' : '#7DD3FC',
          layer: isSelected ? 10 : 9,
        });
        if (oPt.label) {
          oPt.label.setAttribute({
            color: isSelected ? SELECTED_HIGHLIGHT : '#7DD3FC',
            cssClass: isSelected
              ? 'jxg-vertex-label jxg-label-selected'
              : 'jxg-vertex-label jxg-label-original',
            highlightCssClass: isSelected
              ? 'jxg-vertex-label jxg-label-selected'
              : 'jxg-vertex-label jxg-label-original',
          } as unknown as JXG.TextAttributes);
        }

        tPt.setAttribute({
          size: isSelected ? 7 : 5,
          strokeWidth: isSelected ? 2.5 : 2,
          fillColor: isSelected ? SELECTED_COLOR : TRANSFORMED_COLOR,
          layer: isSelected ? 10 : 8,
        });
        if (tPt.label) {
          tPt.label.setAttribute({
            color: isSelected ? SELECTED_HIGHLIGHT : '#FDBA74',
            cssClass: isSelected
              ? 'jxg-vertex-label jxg-label-selected'
              : 'jxg-vertex-label jxg-label-transformed',
            highlightCssClass: isSelected
              ? 'jxg-vertex-label jxg-label-selected'
              : 'jxg-vertex-label jxg-label-transformed',
          } as unknown as JXG.TextAttributes);
        }
      }
    } finally {
      board.unsuspendUpdate();
    }
    board.update();
  }, [selectedVertex]);

  // Refresh dynamic vertex labels on the board whenever a vertex is renamed
  useEffect(() => {
    boardRef.current?.update();
  }, [vertexLabels]);

  const shapeName = VERTEX_IDS.map((id) => vertexLabels[id]).join('');
  const transShapeName = VERTEX_IDS.map((id) => `${vertexLabels[id]}'`).join('');
  const focusedLabel = vertexLabels[selectedVertex];

  const formattedMax = formatCoordValue(maxAxis);

  return (
    <div className="h-full flex flex-col justify-between gap-2 p-3 sm:p-4 bg-[#0D1B32]">
      <div className="flex flex-col gap-2 shrink-0">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-3.5 flex-wrap text-xs">
            <div className="flex items-center gap-3.5 flex-wrap" aria-label="Shape legend">
              <span className="inline-flex items-center gap-1.5 text-slate-200 font-medium">
                <span
                  className="inline-block w-3 h-3 rounded-xs bg-sky-400/25 border-2 border-sky-400"
                  aria-hidden="true"
                />
                <span>Original ({shapeName})</span>
              </span>
              <span className="inline-flex items-center gap-1.5 text-slate-200 font-medium">
                <span
                  className="inline-block w-3 h-3 rounded-xs bg-orange-400/25 border-2 border-dashed border-orange-400"
                  aria-hidden="true"
                />
                <span>Transformed ({transShapeName})</span>
              </span>
              <span className="inline-flex items-center gap-1.5 text-slate-200 font-medium">
                <span
                  className="inline-block w-2.5 h-2.5 rounded-full bg-purple-400 ring-2 ring-purple-400/35"
                  aria-hidden="true"
                />
                <span>
                  Focused ({focusedLabel}
                  {activeTransform ? ` / ${focusedLabel}'` : ''})
                </span>
              </span>
            </div>
          </div>

          <span
            data-testid="axis-range-badge"
            className="text-[11px] font-mono text-slate-400 tabular-nums whitespace-nowrap shrink-0"
          >
            [−{formattedMax}, {formattedMax}] × [−{formattedMax}, {formattedMax}]
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-[#1C3357]">
          <div className="flex flex-wrap items-center gap-2">
            <label
              htmlFor="max-axis-value"
              className="text-xs font-medium text-sky-300"
            >
              Maximum axis value
            </label>
            <input
              id="max-axis-value"
              type="text"
              inputMode="decimal"
              value={maxAxisInput}
              onChange={(e) => onMaxAxisInputChange(e.target.value)}
              onBlur={onMaxAxisBlur}
              className="w-20 h-7 px-2 text-xs font-mono tabular-nums text-white bg-[#0B172A] border border-[#26416A] rounded-md focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-sky-400/25"
            />
          </div>
          {maxAxisError && (
            <p role="alert" className="text-[11px] text-amber-300">
              {maxAxisError}
            </p>
          )}
        </div>
      </div>

      <div className="flex-1 min-h-0 flex items-center justify-center">
        <div
          ref={containerRef}
          id={boardDomId}
          className="jxgbox aspect-square w-full max-w-[660px] min-h-[280px] mx-auto rounded-xl border border-[#233B61]"
          aria-label={`Interactive Cartesian coordinate grid displaying original rectangle ${shapeName} and transformed rectangle ${transShapeName}`}
        />
      </div>

      <p className="text-xs text-slate-400 shrink-0 text-center sm:text-left">
        Drag inside rectangle {shapeName} to move the whole shape, or drag corners{' '}
        {vertexLabels.A}, {vertexLabels.B}, {vertexLabels.C}, or {vertexLabels.D}.
      </p>
    </div>
  );
}
