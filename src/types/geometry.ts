export type VertexId = 'A' | 'B' | 'C' | 'D';

export type VertexLabels = Record<VertexId, string>;

export const DEFAULT_VERTEX_LABELS: VertexLabels = {
  A: 'A',
  B: 'B',
  C: 'C',
  D: 'D',
};

export interface PointCoord {
  x: number;
  y: number;
}

export type RectangleCoords = Record<VertexId, PointCoord>;

export interface CoordStringPair {
  x: string;
  y: string;
}

export type InputCoords = Record<VertexId, CoordStringPair>;

export type TransformationType =
  | 'rotate_90_cw'
  | 'rotate_90_ccw'
  | 'rotate_180'
  | 'reflect_x'
  | 'reflect_y'
  | 'reflect_y_x'
  | 'reflect_y_neg_x';

export interface TransformationMeta {
  id: TransformationType;
  category: 'rotation' | 'reflection';
  label: string;
  shortLabel: string;
  rule: string;
  description: string;
}

export interface RectanglePreset {
  id: string;
  label: string;
  coords: RectangleCoords;
}

export const DEFAULT_MAX_AXIS = 10;
export const GRID_MIN = -10;
export const GRID_MAX = 10;

export function getAxisBoundsPad(maxAxis: number): number {
  const safeMax = Number.isFinite(maxAxis) && maxAxis > 0 ? maxAxis : DEFAULT_MAX_AXIS;
  return safeMax + Math.max(1, Number((safeMax * 0.1).toFixed(4)));
}

export function getAxisGridSpec(maxAxis: number): {
  majorStep: number;
  minorElements: number;
} {
  const safeMax = Number.isFinite(maxAxis) && maxAxis > 0 ? maxAxis : DEFAULT_MAX_AXIS;
  const rawStep = safeMax / 5;
  const mag = Math.pow(10, Math.floor(Math.log10(rawStep)));
  const norm = rawStep / mag;

  let stepMultiplier = 1;
  if (norm <= 1.2) {
    stepMultiplier = 1;
  } else if (norm <= 2.4) {
    stepMultiplier = 2;
  } else if (norm <= 6) {
    stepMultiplier = 5;
  } else {
    stepMultiplier = 10;
  }

  const majorStep = Number((stepMultiplier * mag).toPrecision(6));
  const minorElements = stepMultiplier === 5 && majorStep >= 5 ? 4 : 1;
  return { majorStep, minorElements };
}

export const VERTEX_IDS: VertexId[] = ['A', 'B', 'C', 'D'];

export const DEFAULT_RECTANGLE: RectangleCoords = {
  A: { x: 1, y: 5 },
  B: { x: 6, y: 5 },
  C: { x: 6, y: 2 },
  D: { x: 1, y: 2 },
};

export const RECTANGLE_PRESETS: RectanglePreset[] = [
  {
    id: 'default',
    label: '5×3 Rectangle',
    coords: DEFAULT_RECTANGLE,
  },
  {
    id: 'tall',
    label: '2×5 Rectangle',
    coords: {
      A: { x: 2, y: 6 },
      B: { x: 4, y: 6 },
      C: { x: 4, y: 1 },
      D: { x: 2, y: 1 },
    },
  },
  {
    id: 'quadrant2',
    label: 'Quadrant II',
    coords: {
      A: { x: -7, y: 5 },
      B: { x: -2, y: 5 },
      C: { x: -2, y: 2 },
      D: { x: -7, y: 2 },
    },
  },
  {
    id: 'spanning',
    label: 'Axis-Crossing',
    coords: {
      A: { x: -2, y: 3 },
      B: { x: 4, y: 3 },
      C: { x: 4, y: -1 },
      D: { x: -2, y: -1 },
    },
  },
];

export const TRANSFORMATIONS: TransformationMeta[] = [
  {
    id: 'rotate_90_cw',
    category: 'rotation',
    label: 'Rotate 90° clockwise',
    shortLabel: '90° clockwise',
    rule: '(x, y) → (y, -x)',
    description: 'Turns 90° clockwise around the origin (0, 0).',
  },
  {
    id: 'rotate_90_ccw',
    category: 'rotation',
    label: 'Rotate 90° anticlockwise',
    shortLabel: '90° anticlockwise',
    rule: '(x, y) → (-y, x)',
    description: 'Turns 90° anticlockwise around the origin (0, 0).',
  },
  {
    id: 'rotate_180',
    category: 'rotation',
    label: 'Rotate 180°',
    shortLabel: '180° rotation',
    rule: '(x, y) → (-x, -y)',
    description: 'Half-turn (180°) around the origin (0, 0).',
  },
  {
    id: 'reflect_x',
    category: 'reflection',
    label: 'Reflect across the x-axis',
    shortLabel: 'Reflect x-axis',
    rule: '(x, y) → (x, -y)',
    description: 'Flips vertically across the horizontal x-axis (y = 0).',
  },
  {
    id: 'reflect_y',
    category: 'reflection',
    label: 'Reflect across the y-axis',
    shortLabel: 'Reflect y-axis',
    rule: '(x, y) → (-x, y)',
    description: 'Flips horizontally across the vertical y-axis (x = 0).',
  },
  {
    id: 'reflect_y_x',
    category: 'reflection',
    label: 'Reflect in the line y = x',
    shortLabel: 'Reflect y = x',
    rule: '(x, y) → (y, x)',
    description: 'Flips diagonally across the line y = x.',
  },
  {
    id: 'reflect_y_neg_x',
    category: 'reflection',
    label: 'Reflect in the line y = −x',
    shortLabel: 'Reflect y = −x',
    rule: '(x, y) → (-y, -x)',
    description: 'Flips diagonally across the line y = −x.',
  },
];

export const TRANSFORMATION_MAP: Record<TransformationType, TransformationMeta> =
  TRANSFORMATIONS.reduce(
    (acc, item) => {
      acc[item.id] = item;
      return acc;
    },
    {} as Record<TransformationType, TransformationMeta>
  );

export const ORIGINAL_COLOR = '#38BDF8';
export const ORIGINAL_FILL = '#0EA5E9';
export const TRANSFORMED_COLOR = '#FB923C';
export const TRANSFORMED_FILL = '#F97316';
export const SELECTED_COLOR = '#C084FC';
export const SELECTED_HIGHLIGHT = '#E9D5FF';

export function cleanNumber(val: number): number {
  const fixed = Number(val.toFixed(4));
  return Object.is(fixed, -0) ? 0 : fixed;
}

export function clampCoordinateToRange(
  val: number,
  min: number,
  max: number
): number {
  const clamped = Math.max(min, Math.min(max, val));
  return Object.is(clamped, -0) ? 0 : clamped;
}

export function clampCoordinate(val: number): number {
  return clampCoordinateToRange(val, GRID_MIN, GRID_MAX);
}

export function roundCoordinate(val: number, step: number): number {
  const factor = Math.round(1 / step);
  const rounded = Math.round(val * factor) / factor;
  const fixed = Number(rounded.toFixed(2));
  return Object.is(fixed, -0) ? 0 : fixed;
}

export function formatCoordValue(val: number): string {
  const clean = Object.is(val, -0) ? 0 : val;
  if (Number.isInteger(clean)) {
    return String(clean);
  }
  return String(Number(clean.toFixed(2)));
}

export function coordsToInputs(coords: RectangleCoords): InputCoords {
  return {
    A: { x: formatCoordValue(coords.A.x), y: formatCoordValue(coords.A.y) },
    B: { x: formatCoordValue(coords.B.x), y: formatCoordValue(coords.B.y) },
    C: { x: formatCoordValue(coords.C.x), y: formatCoordValue(coords.C.y) },
    D: { x: formatCoordValue(coords.D.x), y: formatCoordValue(coords.D.y) },
  };
}

export function transformPoint(
  p: PointCoord,
  type: TransformationType
): PointCoord {
  switch (type) {
    case 'rotate_90_cw':
      return { x: cleanNumber(p.y), y: cleanNumber(-p.x) };
    case 'rotate_90_ccw':
      return { x: cleanNumber(-p.y), y: cleanNumber(p.x) };
    case 'rotate_180':
      return { x: cleanNumber(-p.x), y: cleanNumber(-p.y) };
    case 'reflect_x':
      return { x: cleanNumber(p.x), y: cleanNumber(-p.y) };
    case 'reflect_y':
      return { x: cleanNumber(-p.x), y: cleanNumber(p.y) };
    case 'reflect_y_x':
      return { x: cleanNumber(p.y), y: cleanNumber(p.x) };
    case 'reflect_y_neg_x':
      return { x: cleanNumber(-p.y), y: cleanNumber(-p.x) };
  }
}

export function applyTransformation(
  coords: RectangleCoords,
  type: TransformationType
): RectangleCoords {
  return {
    A: transformPoint(coords.A, type),
    B: transformPoint(coords.B, type),
    C: transformPoint(coords.C, type),
    D: transformPoint(coords.D, type),
  };
}

export function interpolatePoint(
  p: PointCoord,
  type: TransformationType,
  t: number
): PointCoord {
  if (t >= 1) return transformPoint(p, type);
  if (t <= 0) return { x: p.x, y: p.y };

  switch (type) {
    case 'rotate_90_cw': {
      const angle = (-Math.PI / 2) * t;
      return {
        x: p.x * Math.cos(angle) - p.y * Math.sin(angle),
        y: p.x * Math.sin(angle) + p.y * Math.cos(angle),
      };
    }
    case 'rotate_90_ccw': {
      const angle = (Math.PI / 2) * t;
      return {
        x: p.x * Math.cos(angle) - p.y * Math.sin(angle),
        y: p.x * Math.sin(angle) + p.y * Math.cos(angle),
      };
    }
    case 'rotate_180': {
      const angle = Math.PI * t;
      return {
        x: p.x * Math.cos(angle) - p.y * Math.sin(angle),
        y: p.x * Math.sin(angle) + p.y * Math.cos(angle),
      };
    }
    case 'reflect_x':
      return {
        x: p.x,
        y: p.y * (1 - 2 * t),
      };
    case 'reflect_y':
      return {
        x: p.x * (1 - 2 * t),
        y: p.y,
      };
    case 'reflect_y_x':
      return {
        x: p.x * (1 - t) + p.y * t,
        y: p.y * (1 - t) + p.x * t,
      };
    case 'reflect_y_neg_x':
      return {
        x: p.x * (1 - t) + -p.y * t,
        y: p.y * (1 - t) + -p.x * t,
      };
  }
}

export function interpolateTransformation(
  coords: RectangleCoords,
  type: TransformationType,
  t: number
): RectangleCoords {
  return {
    A: interpolatePoint(coords.A, type, t),
    B: interpolatePoint(coords.B, type, t),
    C: interpolatePoint(coords.C, type, t),
    D: interpolatePoint(coords.D, type, t),
  };
}

export function isRectangleShape(coords: RectangleCoords): boolean {
  const { A, B, C, D } = coords;
  const ab = { x: B.x - A.x, y: B.y - A.y };
  const bc = { x: C.x - B.x, y: C.y - B.y };
  const cd = { x: D.x - C.x, y: D.y - C.y };
  const da = { x: A.x - D.x, y: A.y - D.y };

  const lenAB = Math.hypot(ab.x, ab.y);
  const lenBC = Math.hypot(bc.x, bc.y);
  if (lenAB < 1e-4 || lenBC < 1e-4) return false;

  const dot1 = Math.abs(ab.x * bc.x + ab.y * bc.y);
  const dot2 = Math.abs(bc.x * cd.x + bc.y * cd.y);
  const dot3 = Math.abs(cd.x * da.x + cd.y * da.y);

  return dot1 < 1e-2 && dot2 < 1e-2 && dot3 < 1e-2;
}
