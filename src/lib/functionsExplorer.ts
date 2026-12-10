export type FunctionType =
  | 'linear'
  | 'quadratic'
  | 'hyperbola'
  | 'exponential'
  | 'sin'
  | 'cos'
  | 'tan';

export interface FunctionSpec {
  type: FunctionType;
  a: number;
  b: number; // Exponential base (b > 0, b !== 1), used only when type === 'exponential'
  q: number;
  visible: boolean;
}

export interface ViewWindow {
  xMin: number;
  xMax: number;
  yMin: number;
  yMax: number;
}

export interface TableRange {
  start: number;
  end: number;
  step: number;
}

export interface TableRow {
  x: number;
  primaryY: number | null;
  secondaryY: number | null;
}

export type SpecialPointKind = 'x-intercept' | 'y-intercept' | 'turning-point';

export interface SpecialPoint {
  x: number;
  y: number;
  kind: SpecialPointKind;
  label: string;
}

export interface PropertyRow {
  label: string;
  value: string;
}

export interface FunctionTypeMeta {
  type: FunctionType;
  label: string;
  shortLabel: string;
  category: 'algebraic' | 'exponential' | 'trig';
  parentFormulaLatex: string;
  transformedFormulaLatex: string;
  isTrig: boolean;
  hasBaseParam: boolean;
  defaultParams: { a: number; b: number; q: number };
  defaultWindow: ViewWindow;
  defaultTableRange: TableRange;
}

export const FUNCTION_TYPE_LIST: FunctionTypeMeta[] = [
  {
    type: 'linear',
    label: 'Linear',
    shortLabel: 'Linear',
    category: 'algebraic',
    parentFormulaLatex: 'y = x',
    transformedFormulaLatex: 'y = ax + q',
    isTrig: false,
    hasBaseParam: false,
    defaultParams: { a: 1, b: 2, q: 0 },
    defaultWindow: { xMin: -8, xMax: 8, yMin: -8, yMax: 8 },
    defaultTableRange: { start: -4, end: 4, step: 1 },
  },
  {
    type: 'quadratic',
    label: 'Quadratic (Parabola)',
    shortLabel: 'Quadratic',
    category: 'algebraic',
    parentFormulaLatex: 'y = x^2',
    transformedFormulaLatex: 'y = ax^2 + bx + c',
    isTrig: false,
    hasBaseParam: false,
    defaultParams: { a: 1, b: 0, q: 0 },
    defaultWindow: { xMin: -6, xMax: 6, yMin: -6, yMax: 10 },
    defaultTableRange: { start: -4, end: 4, step: 1 },
  },
  {
    type: 'hyperbola',
    label: 'Hyperbola',
    shortLabel: 'Hyperbola',
    category: 'algebraic',
    parentFormulaLatex: 'y = \\frac{1}{x}',
    transformedFormulaLatex: 'y = \\frac{a}{x} + q',
    isTrig: false,
    hasBaseParam: false,
    defaultParams: { a: 1, b: 2, q: 0 },
    defaultWindow: { xMin: -8, xMax: 8, yMin: -8, yMax: 8 },
    defaultTableRange: { start: -4, end: 4, step: 1 },
  },
  {
    type: 'exponential',
    label: 'Exponential',
    shortLabel: 'Exponential',
    category: 'exponential',
    parentFormulaLatex: 'y = b^x',
    transformedFormulaLatex: 'y = a \\cdot b^x + q',
    isTrig: false,
    hasBaseParam: true,
    defaultParams: { a: 1, b: 2, q: 0 },
    defaultWindow: { xMin: -6, xMax: 6, yMin: -4, yMax: 12 },
    defaultTableRange: { start: -3, end: 3, step: 1 },
  },
  {
    type: 'sin',
    label: 'Sine',
    shortLabel: 'sin θ',
    category: 'trig',
    parentFormulaLatex: 'y = \\sin\\theta',
    transformedFormulaLatex: 'y = a\\sin\\theta + q',
    isTrig: true,
    hasBaseParam: false,
    defaultParams: { a: 1, b: 2, q: 0 },
    defaultWindow: { xMin: -15, xMax: 375, yMin: -3.5, yMax: 3.5 },
    defaultTableRange: { start: 0, end: 360, step: 45 },
  },
  {
    type: 'cos',
    label: 'Cosine',
    shortLabel: 'cos θ',
    category: 'trig',
    parentFormulaLatex: 'y = \\cos\\theta',
    transformedFormulaLatex: 'y = a\\cos\\theta + q',
    isTrig: true,
    hasBaseParam: false,
    defaultParams: { a: 1, b: 2, q: 0 },
    defaultWindow: { xMin: -15, xMax: 375, yMin: -3.5, yMax: 3.5 },
    defaultTableRange: { start: 0, end: 360, step: 45 },
  },
  {
    type: 'tan',
    label: 'Tangent',
    shortLabel: 'tan θ',
    category: 'trig',
    parentFormulaLatex: 'y = \\tan\\theta',
    transformedFormulaLatex: 'y = a\\tan\\theta + q',
    isTrig: true,
    hasBaseParam: false,
    defaultParams: { a: 1, b: 2, q: 0 },
    defaultWindow: { xMin: -15, xMax: 375, yMin: -5, yMax: 5 },
    defaultTableRange: { start: 0, end: 360, step: 45 },
  },
];

export const FUNCTION_META_MAP: Record<FunctionType, FunctionTypeMeta> =
  FUNCTION_TYPE_LIST.reduce(
    (acc, item) => {
      acc[item.type] = item;
      return acc;
    },
    {} as Record<FunctionType, FunctionTypeMeta>
  );

export function isTrigFunction(type: FunctionType): boolean {
  return type === 'sin' || type === 'cos' || type === 'tan';
}

export function cleanFloat(val: number, precision = 10): number {
  if (!Number.isFinite(val)) return val;
  const factor = Math.pow(10, precision);
  const rounded = Math.round(val * factor) / factor;
  return Object.is(rounded, -0) || Math.abs(rounded) < 1e-11 ? 0 : rounded;
}

export function formatNum(val: number, maxDecimals = 3): string {
  const cleaned = cleanFloat(val, maxDecimals + 2);
  if (!Number.isFinite(cleaned)) return 'Undefined';
  const rounded = Number(cleaned.toFixed(maxDecimals));
  const normalized = Object.is(rounded, -0) ? 0 : rounded;
  if (normalized < 0) {
    return `−${Math.abs(normalized)}`;
  }
  return String(normalized);
}

export function formatAsciiNum(val: number, maxDecimals = 3): string {
  const cleaned = cleanFloat(val, maxDecimals + 2);
  if (!Number.isFinite(cleaned)) return '';
  const rounded = Number(cleaned.toFixed(maxDecimals));
  const normalized = Object.is(rounded, -0) ? 0 : rounded;
  return String(normalized);
}

export function formatCoordPair(
  x: number,
  y: number,
  isTrig = false,
  decimals = 2
): string {
  const xStr = `${formatNum(x, decimals)}${isTrig ? '°' : ''}`;
  const yStr = formatNum(y, decimals);
  return `(${xStr}; ${yStr})`;
}

export function evaluateFunction(
  spec: Pick<FunctionSpec, 'type' | 'a' | 'b' | 'q'>,
  x: number
): number | null {
  const { type, a, b, q } = spec;
  if (!Number.isFinite(x) || !Number.isFinite(a) || !Number.isFinite(q)) {
    return null;
  }

  switch (type) {
    case 'linear':
      return cleanFloat(a * x + q);
    case 'quadratic':
      if (!Number.isFinite(b)) return null;
      return cleanFloat(a * x * x + b * x + q);
    case 'hyperbola': {
      if (Math.abs(x) < 1e-9) return null;
      return cleanFloat(a / x + q);
    }
    case 'exponential': {
      if (!Number.isFinite(b) || b <= 0 || Math.abs(b - 1) < 1e-9) {
        return null;
      }
      const res = a * Math.pow(b, x) + q;
      return Number.isFinite(res) ? cleanFloat(res) : null;
    }
    case 'sin': {
      const mod = ((x % 360) + 360) % 360;
      let raw: number;
      if (Math.abs(mod) < 1e-9 || Math.abs(mod - 180) < 1e-9 || Math.abs(mod - 360) < 1e-9) {
        raw = 0;
      } else if (Math.abs(mod - 90) < 1e-9) {
        raw = 1;
      } else if (Math.abs(mod - 270) < 1e-9) {
        raw = -1;
      } else if (Math.abs(mod - 30) < 1e-9 || Math.abs(mod - 150) < 1e-9) {
        raw = 0.5;
      } else if (Math.abs(mod - 210) < 1e-9 || Math.abs(mod - 330) < 1e-9) {
        raw = -0.5;
      } else {
        raw = Math.sin((x * Math.PI) / 180);
      }
      return cleanFloat(a * raw + q);
    }
    case 'cos': {
      const mod = ((x % 360) + 360) % 360;
      let raw: number;
      if (Math.abs(mod - 90) < 1e-9 || Math.abs(mod - 270) < 1e-9) {
        raw = 0;
      } else if (Math.abs(mod) < 1e-9 || Math.abs(mod - 360) < 1e-9) {
        raw = 1;
      } else if (Math.abs(mod - 180) < 1e-9) {
        raw = -1;
      } else if (Math.abs(mod - 60) < 1e-9 || Math.abs(mod - 300) < 1e-9) {
        raw = 0.5;
      } else if (Math.abs(mod - 120) < 1e-9 || Math.abs(mod - 240) < 1e-9) {
        raw = -0.5;
      } else {
        raw = Math.cos((x * Math.PI) / 180);
      }
      return cleanFloat(a * raw + q);
    }
    case 'tan': {
      const mod180 = ((x % 180) + 180) % 180;
      if (Math.abs(mod180 - 90) < 1e-6) {
        return null;
      }
      let raw: number;
      if (Math.abs(mod180) < 1e-9 || Math.abs(mod180 - 180) < 1e-9) {
        raw = 0;
      } else if (Math.abs(mod180 - 45) < 1e-9) {
        raw = 1;
      } else if (Math.abs(mod180 - 135) < 1e-9) {
        raw = -1;
      } else {
        raw = Math.tan((x * Math.PI) / 180);
      }
      if (!Number.isFinite(raw) || Math.abs(raw) > 1e6) return null;
      return cleanFloat(a * raw + q);
    }
  }
}

function formatCoef(a: number): string {
  const clean = cleanFloat(a, 3);
  if (clean === 1) return '';
  if (clean === -1) return '-';
  return formatAsciiNum(clean, 3);
}

function formatConstantTail(q: number): string {
  const clean = cleanFloat(q, 3);
  if (clean === 0) return '';
  if (clean > 0) return ` + ${formatAsciiNum(clean, 3)}`;
  return ` - ${formatAsciiNum(Math.abs(clean), 3)}`;
}

function formatBaseForLatex(b: number): string {
  const clean = cleanFloat(b, 4);
  if (Math.abs(clean - 0.5) < 1e-9) return '\\left(\\frac{1}{2}\\right)';
  if (Math.abs(clean - 0.25) < 1e-9) return '\\left(\\frac{1}{4}\\right)';
  if (Math.abs(clean - 1 / 3) < 1e-4) return '\\left(\\frac{1}{3}\\right)';
  if (clean < 1 || !Number.isInteger(clean)) {
    return `(${formatAsciiNum(clean, 3)})`;
  }
  return formatAsciiNum(clean, 3);
}

function formatLinearMiddleTermLatex(b: number): string {
  const clean = cleanFloat(b, 3);
  if (clean === 0) return '';
  if (clean === 1) return ' + x';
  if (clean === -1) return ' - x';
  if (clean > 0) return ` + ${formatAsciiNum(clean, 3)}x`;
  return ` - ${formatAsciiNum(Math.abs(clean), 3)}x`;
}

function formatLinearMiddleTermPlain(b: number): string {
  const clean = cleanFloat(b, 3);
  if (clean === 0) return '';
  if (clean === 1) return ' + x';
  if (clean === -1) return ' − x';
  if (clean > 0) return ` + ${formatNum(clean, 3)}x`;
  return ` − ${formatNum(Math.abs(clean), 3)}x`;
}

export function formatFunctionEquationLatex(
  spec: Pick<FunctionSpec, 'type' | 'a' | 'b' | 'q'>,
  lhs = 'y'
): string {
  const a = cleanFloat(spec.a, 3);
  const b = cleanFloat(spec.b, 3);
  const q = cleanFloat(spec.q, 3);
  const tail = formatConstantTail(q);

  if (spec.type === 'quadratic') {
    if (a === 0) {
      if (b === 0) {
        return `${lhs} = ${formatAsciiNum(q, 3)}`;
      }
      return `${lhs} = ${formatCoef(b)}x${tail}`;
    }
    return `${lhs} = ${formatCoef(a)}x^2${formatLinearMiddleTermLatex(b)}${tail}`;
  }

  if (a === 0) {
    if (spec.type === 'hyperbola') {
      return `${lhs} = ${formatAsciiNum(q, 3)} \\ (x \\neq 0)`;
    }
    return `${lhs} = ${formatAsciiNum(q, 3)}`;
  }

  switch (spec.type) {
    case 'linear':
      return `${lhs} = ${formatCoef(a)}x${tail}`;
    case 'hyperbola': {
      const sign = a < 0 ? '-' : '';
      const absA = formatAsciiNum(Math.abs(a), 3);
      return `${lhs} = ${sign}\\frac{${absA}}{x}${tail}`;
    }
    case 'exponential': {
      const baseExpr = `${formatBaseForLatex(b)}^x`;
      if (a === 1) return `${lhs} = ${baseExpr}${tail}`;
      if (a === -1) return `${lhs} = -${baseExpr}${tail}`;
      return `${lhs} = ${formatAsciiNum(a, 3)} \\cdot ${baseExpr}${tail}`;
    }
    case 'sin':
      return `${lhs} = ${formatCoef(a)}\\sin\\theta${tail}`;
    case 'cos':
      return `${lhs} = ${formatCoef(a)}\\cos\\theta${tail}`;
    case 'tan':
      return `${lhs} = ${formatCoef(a)}\\tan\\theta${tail}`;
  }
}

export function formatFunctionEquationPlain(
  spec: Pick<FunctionSpec, 'type' | 'a' | 'b' | 'q'>,
  lhs = 'y'
): string {
  const a = cleanFloat(spec.a, 3);
  const b = cleanFloat(spec.b, 3);
  const q = cleanFloat(spec.q, 3);
  const tail = q === 0 ? '' : q > 0 ? ` + ${formatNum(q, 3)}` : ` − ${formatNum(Math.abs(q), 3)}`;

  if (spec.type === 'quadratic') {
    if (a === 0) {
      if (b === 0) {
        return `${lhs} = ${formatNum(q, 3)}`;
      }
      const bCoef = b === 1 ? '' : b === -1 ? '−' : formatNum(b, 3);
      return `${lhs} = ${bCoef}x${tail}`;
    }
    const aCoef = a === 1 ? '' : a === -1 ? '−' : formatNum(a, 3);
    return `${lhs} = ${aCoef}x²${formatLinearMiddleTermPlain(b)}${tail}`;
  }

  if (a === 0) {
    return `${lhs} = ${formatNum(q, 3)}`;
  }

  const coef = a === 1 ? '' : a === -1 ? '−' : formatNum(a, 3);

  switch (spec.type) {
    case 'linear':
      return `${lhs} = ${coef}x${tail}`;
    case 'hyperbola':
      return `${lhs} = ${a < 0 ? '−' : ''}${formatNum(Math.abs(a), 3)}/x${tail}`;
    case 'exponential': {
      const baseStr = b < 1 || !Number.isInteger(b) ? `(${formatNum(b, 3)})` : formatNum(b, 3);
      if (a === 1) return `${lhs} = ${baseStr}ˣ${tail}`;
      if (a === -1) return `${lhs} = −${baseStr}ˣ${tail}`;
      return `${lhs} = ${formatNum(a, 3)}·${baseStr}ˣ${tail}`;
    }
    case 'sin':
      return `${lhs} = ${coef}sin θ${tail}`;
    case 'cos':
      return `${lhs} = ${coef}cos θ${tail}`;
    case 'tan':
      return `${lhs} = ${coef}tan θ${tail}`;
  }
}

export function getContinuousIntervals(
  type: FunctionType,
  xMin: number,
  xMax: number
): Array<[number, number]> {
  if (xMin >= xMax) return [];
  const span = xMax - xMin;

  if (type === 'hyperbola') {
    const eps = Math.max(1e-4, span * 0.0015);
    const segments: Array<[number, number]> = [];
    if (xMin < -eps) {
      segments.push([xMin, Math.min(-eps, xMax)]);
    }
    if (xMax > eps) {
      segments.push([Math.max(eps, xMin), xMax]);
    }
    return segments;
  }

  if (type === 'tan') {
    const eps = Math.max(0.15, span * 0.0012);
    const kStart = Math.floor((xMin - 90) / 180);
    const kEnd = Math.ceil((xMax - 90) / 180);
    const breaks: number[] = [];
    for (let k = kStart; k <= kEnd; k++) {
      const asym = 90 + 180 * k;
      if (asym > xMin && asym < xMax) {
        breaks.push(asym);
      }
    }
    const segments: Array<[number, number]> = [];
    let cursor = xMin;
    for (const b of breaks) {
      const right = b - eps;
      if (right > cursor) {
        segments.push([cursor, right]);
      }
      cursor = b + eps;
    }
    if (xMax > cursor) {
      segments.push([cursor, xMax]);
    }
    return segments;
  }

  return [[xMin, xMax]];
}

export function getAsymptotes(spec: Pick<FunctionSpec, 'type' | 'a' | 'q'>, xMin: number, xMax: number): {
  horizontal: number[];
  vertical: number[];
} {
  if (spec.a === 0) {
    return { horizontal: [], vertical: [] };
  }
  if (spec.type === 'hyperbola') {
    return { horizontal: [spec.q], vertical: [0] };
  }
  if (spec.type === 'exponential') {
    return { horizontal: [spec.q], vertical: [] };
  }
  if (spec.type === 'tan') {
    const kStart = Math.ceil((xMin - 90) / 180);
    const kEnd = Math.floor((xMax - 90) / 180);
    const vertical: number[] = [];
    for (let k = kStart; k <= kEnd; k++) {
      const asym = 90 + 180 * k;
      if (asym >= xMin && asym <= xMax) {
        vertical.push(asym);
      }
    }
    return { horizontal: [], vertical };
  }
  return { horizontal: [], vertical: [] };
}

function uniqueSortedNumbers(nums: number[], tol = 1e-6): number[] {
  const sorted = [...nums].sort((a, b) => a - b);
  const result: number[] = [];
  for (const n of sorted) {
    if (result.length === 0 || Math.abs(n - result[result.length - 1]) > tol) {
      result.push(cleanFloat(n));
    }
  }
  return result;
}

export function getTrigXInterceptsInInterval(
  type: 'sin' | 'cos' | 'tan',
  a: number,
  q: number,
  minDeg = 0,
  maxDeg = 360
): number[] {
  if (a === 0) return [];
  const target = -q / a;
  const roots: number[] = [];

  if (type === 'sin') {
    if (Math.abs(target) > 1 + 1e-9) return [];
    const clamped = Math.max(-1, Math.min(1, target));
    const base = (Math.asin(clamped) * 180) / Math.PI;
    const kMin = Math.floor((minDeg - 360) / 360);
    const kMax = Math.ceil((maxDeg + 360) / 360);
    for (let k = kMin; k <= kMax; k++) {
      const r1 = base + 360 * k;
      const r2 = 180 - base + 360 * k;
      if (r1 >= minDeg - 1e-6 && r1 <= maxDeg + 1e-6) roots.push(r1);
      if (r2 >= minDeg - 1e-6 && r2 <= maxDeg + 1e-6) roots.push(r2);
    }
  } else if (type === 'cos') {
    if (Math.abs(target) > 1 + 1e-9) return [];
    const clamped = Math.max(-1, Math.min(1, target));
    const base = (Math.acos(clamped) * 180) / Math.PI;
    const kMin = Math.floor((minDeg - 360) / 360);
    const kMax = Math.ceil((maxDeg + 360) / 360);
    for (let k = kMin; k <= kMax; k++) {
      const r1 = base + 360 * k;
      const r2 = 360 - base + 360 * k;
      if (r1 >= minDeg - 1e-6 && r1 <= maxDeg + 1e-6) roots.push(r1);
      if (r2 >= minDeg - 1e-6 && r2 <= maxDeg + 1e-6) roots.push(r2);
    }
  } else {
    const base = (Math.atan(target) * 180) / Math.PI;
    const kMin = Math.floor((minDeg - 180) / 180);
    const kMax = Math.ceil((maxDeg + 180) / 180);
    for (let k = kMin; k <= kMax; k++) {
      const r = base + 180 * k;
      if (r >= minDeg - 1e-6 && r <= maxDeg + 1e-6) {
        const mod180 = ((r % 180) + 180) % 180;
        if (Math.abs(mod180 - 90) > 1e-5) {
          roots.push(r);
        }
      }
    }
  }

  return uniqueSortedNumbers(roots.map((r) => (Math.abs(r) < 1e-6 ? 0 : r)));
}

export function getSpecialPoints(
  spec: Pick<FunctionSpec, 'type' | 'a' | 'b' | 'q'>,
  xMin?: number,
  xMax?: number
): SpecialPoint[] {
  const { type, a, b, q } = spec;
  const points: SpecialPoint[] = [];
  const trig = isTrigFunction(type);
  const lo = trig ? (xMin !== undefined ? Math.max(0, Math.floor(xMin)) : 0) : xMin ?? -1000;
  const hi = trig ? (xMax !== undefined ? Math.min(360, Math.ceil(xMax)) : 360) : xMax ?? 1000;

  // y-intercept
  if (type !== 'hyperbola') {
    const y0 = evaluateFunction(spec, 0);
    if (y0 !== null) {
      points.push({
        x: 0,
        y: y0,
        kind: 'y-intercept',
        label: `y-int ${formatCoordPair(0, y0, trig)}`,
      });
    }
  }

  // x-intercepts
  if (type === 'linear' && a !== 0) {
    const x0 = cleanFloat(-q / a);
    points.push({
      x: x0,
      y: 0,
      kind: 'x-intercept',
      label: `x-int ${formatCoordPair(x0, 0, false)}`,
    });
  } else if (type === 'quadratic') {
    if (a === 0) {
      if (b !== 0) {
        const x0 = cleanFloat(-q / b);
        points.push({
          x: x0,
          y: 0,
          kind: 'x-intercept',
          label: `x-int ${formatCoordPair(x0, 0, false)}`,
        });
      }
    } else {
      const disc = b * b - 4 * a * q;
      const discTol = 1e-9 * Math.max(1, b * b + Math.abs(4 * a * q));
      if (Math.abs(disc) <= discTol) {
        const root = cleanFloat(-b / (2 * a));
        points.push({
          x: root,
          y: 0,
          kind: 'x-intercept',
          label: `x-int ${formatCoordPair(root, 0, false)}`,
        });
      } else if (disc > 0) {
        const sqrtD = Math.sqrt(disc);
        const roots = [(-b - sqrtD) / (2 * a), (-b + sqrtD) / (2 * a)]
          .map((r) => cleanFloat(r))
          .sort((u, v) => u - v);
        for (const root of roots) {
          points.push({
            x: root,
            y: 0,
            kind: 'x-intercept',
            label: `x-int ${formatCoordPair(root, 0, false)}`,
          });
        }
      }
    }
  } else if (type === 'hyperbola' && a !== 0 && q !== 0) {
    const x0 = cleanFloat(-a / q);
    points.push({
      x: x0,
      y: 0,
      kind: 'x-intercept',
      label: `x-int ${formatCoordPair(x0, 0, false)}`,
    });
  } else if (type === 'exponential' && a !== 0 && b > 0 && Math.abs(b - 1) > 1e-9) {
    const rhs = -q / a;
    if (rhs > 0) {
      const x0 = cleanFloat(Math.log(rhs) / Math.log(b));
      points.push({
        x: x0,
        y: 0,
        kind: 'x-intercept',
        label: `x-int ${formatCoordPair(x0, 0, false)}`,
      });
    }
  } else if (trig && a !== 0) {
    const xInts = getTrigXInterceptsInInterval(
      type as 'sin' | 'cos' | 'tan',
      a,
      q,
      Math.min(0, lo),
      Math.max(360, hi)
    );
    for (const r of xInts) {
      points.push({
        x: r,
        y: 0,
        kind: 'x-intercept',
        label: `x-int ${formatCoordPair(r, 0, true)}`,
      });
    }
  }

  // Turning points
  if (type === 'quadratic' && a !== 0) {
    const xv = cleanFloat(-b / (2 * a));
    const yv = cleanFloat(a * xv * xv + b * xv + q);
    points.push({
      x: xv,
      y: yv,
      kind: 'turning-point',
      label: `${a > 0 ? 'Min' : 'Max'} ${formatCoordPair(xv, yv, false)}`,
    });
  } else if (type === 'sin' && a !== 0) {
    const y90 = cleanFloat(a + q);
    const y270 = cleanFloat(-a + q);
    points.push(
      {
        x: 90,
        y: y90,
        kind: 'turning-point',
        label: `${a > 0 ? 'Max' : 'Min'} ${formatCoordPair(90, y90, true)}`,
      },
      {
        x: 270,
        y: y270,
        kind: 'turning-point',
        label: `${a > 0 ? 'Min' : 'Max'} ${formatCoordPair(270, y270, true)}`,
      }
    );
  } else if (type === 'cos' && a !== 0) {
    const y0 = cleanFloat(a + q);
    const y180 = cleanFloat(-a + q);
    points.push({
      x: 180,
      y: y180,
      kind: 'turning-point',
      label: `${a > 0 ? 'Min' : 'Max'} ${formatCoordPair(180, y180, true)}`,
    });
    if (q !== 0 || a !== 0) {
      points.push(
        {
          x: 0,
          y: y0,
          kind: 'turning-point',
          label: `${a > 0 ? 'Max' : 'Min'} ${formatCoordPair(0, y0, true)}`,
        },
        {
          x: 360,
          y: y0,
          kind: 'turning-point',
          label: `${a > 0 ? 'Max' : 'Min'} ${formatCoordPair(360, y0, true)}`,
        }
      );
    }
  }

  return points;
}

export function computeFunctionProperties(
  spec: Pick<FunctionSpec, 'type' | 'a' | 'b' | 'q'>
): PropertyRow[] {
  const { type, a, b, q } = spec;
  const rows: PropertyRow[] = [];

  if (type === 'quadratic') {
    if (a === 0) {
      rows.push({
        label: 'Classification',
        value:
          b !== 0
            ? 'Linear function (not quadratic since a = 0)'
            : 'Constant function (not quadratic since a = 0)',
      });
      if (b !== 0) {
        const x0 = cleanFloat(-q / b);
        rows.push({
          label: 'x-intercept',
          value: formatCoordPair(x0, 0, false),
        });
      } else {
        rows.push({
          label: 'x-intercepts',
          value: q === 0 ? 'All points on the x-axis (y = 0)' : 'None',
        });
      }
      rows.push({
        label: 'y-intercept',
        value: formatCoordPair(0, q, false),
      });
      rows.push({ label: 'Domain', value: 'x ∈ ℝ' });
      rows.push({
        label: 'Range',
        value: b !== 0 ? 'y ∈ ℝ' : `y = ${formatNum(q)}`,
      });
      rows.push({
        label: 'Behaviour',
        value:
          b === 0
            ? `Constant at y = ${formatNum(q)}`
            : b > 0
              ? 'Increasing for all x ∈ ℝ'
              : 'Decreasing for all x ∈ ℝ',
      });
      return rows;
    }

    const disc = b * b - 4 * a * q;
    const discTol = 1e-9 * Math.max(1, b * b + Math.abs(4 * a * q));
    if (Math.abs(disc) <= discTol) {
      const root = cleanFloat(-b / (2 * a));
      rows.push({
        label: 'x-intercept',
        value: `${formatCoordPair(root, 0, false)} (one repeated root)`,
      });
    } else if (disc > 0) {
      const sqrtD = Math.sqrt(disc);
      const roots = [(-b - sqrtD) / (2 * a), (-b + sqrtD) / (2 * a)]
        .map((r) => cleanFloat(r))
        .sort((u, v) => u - v);
      rows.push({
        label: 'x-intercepts',
        value: `${formatCoordPair(roots[0], 0, false)} and ${formatCoordPair(roots[1], 0, false)}`,
      });
    } else {
      rows.push({
        label: 'x-intercepts',
        value: 'No real x-intercepts (Δ < 0)',
      });
    }

    rows.push({
      label: 'y-intercept',
      value: formatCoordPair(0, q, false),
    });

    const xv = cleanFloat(-b / (2 * a));
    const yv = cleanFloat(a * xv * xv + b * xv + q);
    rows.push({
      label: 'Turning point',
      value: `${formatCoordPair(xv, yv, false)} (${a > 0 ? 'Minimum' : 'Maximum'})`,
    });
    rows.push({
      label: 'Axis of symmetry',
      value: xv === 0 ? 'x = 0 (y-axis)' : `x = ${formatNum(xv)}`,
    });
    rows.push({ label: 'Domain', value: 'x ∈ ℝ' });
    rows.push({
      label: 'Range',
      value:
        a > 0
          ? `y ≥ ${formatNum(yv)}  [${formatNum(yv)}; ∞)`
          : `y ≤ ${formatNum(yv)}  (−∞; ${formatNum(yv)}]`,
    });
    const xvStr = formatNum(xv);
    rows.push({
      label: 'Behaviour',
      value:
        a > 0
          ? `Decreasing for x < ${xvStr} · Increasing for x > ${xvStr}`
          : `Increasing for x < ${xvStr} · Decreasing for x > ${xvStr}`,
    });
    return rows;
  }

  // 1. x-intercepts
  if (a === 0) {
    rows.push({
      label: 'x-intercepts',
      value: q === 0 ? 'All points on the x-axis (y = 0)' : 'None',
    });
  } else if (type === 'linear') {
    const x0 = cleanFloat(-q / a);
    rows.push({
      label: 'x-intercept',
      value: formatCoordPair(x0, 0, false),
    });
  } else if (type === 'hyperbola') {
    if (q === 0) {
      rows.push({ label: 'x-intercept', value: 'None' });
    } else {
      const x0 = cleanFloat(-a / q);
      rows.push({
        label: 'x-intercept',
        value: formatCoordPair(x0, 0, false),
      });
    }
  } else if (type === 'exponential') {
    const rhs = -q / a;
    if (rhs > 0 && b > 0 && Math.abs(b - 1) > 1e-9) {
      const x0 = cleanFloat(Math.log(rhs) / Math.log(b));
      rows.push({
        label: 'x-intercept',
        value: formatCoordPair(x0, 0, false),
      });
    } else {
      rows.push({ label: 'x-intercept', value: 'None' });
    }
  } else {
    const roots = getTrigXInterceptsInInterval(type, a, q, 0, 360);
    rows.push({
      label: 'x-intercepts [0°; 360°]',
      value:
        roots.length > 0
          ? roots.map((r) => formatCoordPair(r, 0, true, 1)).join(', ')
          : 'None',
    });
  }

  // 2. y-intercept
  if (type === 'hyperbola') {
    rows.push({
      label: 'y-intercept',
      value: 'None (undefined at x = 0)',
    });
  } else {
    const y0 = evaluateFunction(spec, 0);
    rows.push({
      label: 'y-intercept',
      value: y0 !== null ? formatCoordPair(0, y0, isTrigFunction(type)) : 'None',
    });
  }

  // 3. Turning point(s) (where applicable)
  if (type === 'sin' && a !== 0) {
    const maxVal = cleanFloat(Math.abs(a) + q);
    const minVal = cleanFloat(-Math.abs(a) + q);
    const maxX = a > 0 ? 90 : 270;
    const minX = a > 0 ? 270 : 90;
    rows.push({
      label: 'Turning points [0°; 360°]',
      value: `Max ${formatCoordPair(maxX, maxVal, true)} · Min ${formatCoordPair(minX, minVal, true)}`,
    });
  } else if (type === 'cos' && a !== 0) {
    const maxVal = cleanFloat(Math.abs(a) + q);
    const minVal = cleanFloat(-Math.abs(a) + q);
    if (a > 0) {
      rows.push({
        label: 'Turning points [0°; 360°]',
        value: `Max (0°; ${formatNum(maxVal)}), (360°; ${formatNum(maxVal)}) · Min (180°; ${formatNum(minVal)})`,
      });
    } else {
      rows.push({
        label: 'Turning points [0°; 360°]',
        value: `Max (180°; ${formatNum(maxVal)}) · Min (0°; ${formatNum(minVal)}), (360°; ${formatNum(minVal)})`,
      });
    }
  }

  // 4. Axis of symmetry (where applicable)
  if (type === 'hyperbola' && a !== 0) {
    const posLine = q === 0 ? 'y = x' : q > 0 ? `y = x + ${formatNum(q)}` : `y = x − ${formatNum(Math.abs(q))}`;
    const negLine = q === 0 ? 'y = −x' : q > 0 ? `y = −x + ${formatNum(q)}` : `y = −x − ${formatNum(Math.abs(q))}`;
    rows.push({
      label: 'Axes of symmetry',
      value: `${posLine} and ${negLine}`,
    });
  }

  // 5. Domain
  if (type === 'hyperbola') {
    rows.push({ label: 'Domain', value: 'x ∈ ℝ, x ≠ 0' });
  } else if (type === 'tan') {
    rows.push({
      label: 'Domain [0°; 360°]',
      value: 'θ ∈ [0°; 360°], θ ≠ 90°, 270°',
    });
  } else if (type === 'sin' || type === 'cos') {
    rows.push({
      label: 'Domain [0°; 360°]',
      value: 'θ ∈ [0°; 360°]',
    });
  } else {
    rows.push({ label: 'Domain', value: 'x ∈ ℝ' });
  }

  // 6. Range
  if (a === 0) {
    rows.push({ label: 'Range', value: `y = ${formatNum(q)}` });
  } else if (type === 'linear' || type === 'tan') {
    rows.push({ label: 'Range', value: 'y ∈ ℝ' });
  } else if (type === 'hyperbola') {
    rows.push({
      label: 'Range',
      value: `y ∈ ℝ, y ≠ ${formatNum(q)}`,
    });
  } else if (type === 'exponential') {
    rows.push({
      label: 'Range',
      value: a > 0 ? `y > ${formatNum(q)}  (${formatNum(q)}; ∞)` : `y < ${formatNum(q)}  (−∞; ${formatNum(q)})`,
    });
  } else if (type === 'sin' || type === 'cos') {
    const low = cleanFloat(q - Math.abs(a));
    const high = cleanFloat(q + Math.abs(a));
    rows.push({
      label: 'Range',
      value: `y ∈ [${formatNum(low)}; ${formatNum(high)}]`,
    });
  }

  // 7. Asymptotes (where applicable)
  if (type === 'hyperbola' && a !== 0) {
    rows.push({
      label: 'Asymptotes',
      value: `Vertical: x = 0 · Horizontal: y = ${formatNum(q)}`,
    });
  } else if (type === 'exponential' && a !== 0) {
    rows.push({
      label: 'Asymptote',
      value: `Horizontal: y = ${formatNum(q)}`,
    });
  } else if (type === 'tan' && a !== 0) {
    rows.push({
      label: 'Asymptotes [0°; 360°]',
      value: 'Vertical: θ = 90° and θ = 270°',
    });
  }

  // 8. Increasing & decreasing behaviour
  if (a === 0) {
    rows.push({
      label: 'Behaviour',
      value: `Constant at y = ${formatNum(q)}`,
    });
  } else if (type === 'linear') {
    rows.push({
      label: 'Behaviour',
      value:
        a > 0
          ? 'Increasing for all x ∈ ℝ'
          : 'Decreasing for all x ∈ ℝ',
    });
  } else if (type === 'hyperbola') {
    rows.push({
      label: 'Behaviour',
      value:
        a > 0
          ? 'Decreasing on (−∞; 0) and (0; ∞)'
          : 'Increasing on (−∞; 0) and (0; ∞)',
    });
  } else if (type === 'exponential') {
    const increasing = (a > 0 && b > 1) || (a < 0 && b < 1);
    rows.push({
      label: 'Behaviour',
      value: increasing
        ? 'Increasing for all x ∈ ℝ'
        : 'Decreasing for all x ∈ ℝ',
    });
  } else if (type === 'sin') {
    rows.push({
      label: 'Behaviour [0°; 360°]',
      value:
        a > 0
          ? 'Increasing on (0°; 90°) and (270°; 360°) · Decreasing on (90°; 270°)'
          : 'Decreasing on (0°; 90°) and (270°; 360°) · Increasing on (90°; 270°)',
    });
  } else if (type === 'cos') {
    rows.push({
      label: 'Behaviour [0°; 360°]',
      value:
        a > 0
          ? 'Decreasing on (0°; 180°) · Increasing on (180°; 360°)'
          : 'Increasing on (0°; 180°) · Decreasing on (180°; 360°)',
    });
  } else if (type === 'tan') {
    rows.push({
      label: 'Behaviour [0°; 360°]',
      value:
        a > 0
          ? 'Increasing on [0°; 90°), (90°; 270°), and (270°; 360°]'
          : 'Decreasing on [0°; 90°), (90°; 270°), and (270°; 360°]',
    });
  }

  return rows;
}

export function generateTableRows(
  primary: FunctionSpec,
  secondary: FunctionSpec | null,
  range: TableRange
): TableRow[] {
  const step = Number.isFinite(range.step) && range.step > 0 ? range.step : 1;
  const start = Number.isFinite(range.start) ? range.start : -4;
  const end = Number.isFinite(range.end) ? range.end : 4;
  if (end < start) return [];

  const maxRows = 65;
  const rows: TableRow[] = [];
  for (let i = 0; i < maxRows; i++) {
    const x = cleanFloat(start + i * step, 6);
    if (x > end + 1e-9) break;
    rows.push({
      x,
      primaryY: evaluateFunction(primary, x),
      secondaryY: secondary && secondary.visible ? evaluateFunction(secondary, x) : null,
    });
  }
  return rows;
}

export function getSmartAxisStep(span: number, isTrigX = false): {
  majorStep: number;
  minorElements: number;
} {
  if (isTrigX) {
    if (span >= 540) return { majorStep: 90, minorElements: 1 };
    if (span >= 140) return { majorStep: 45, minorElements: 2 };
    if (span >= 60) return { majorStep: 15, minorElements: 2 };
    return { majorStep: 5, minorElements: 4 };
  }
  const targetTicks = 7;
  const raw = Math.max(0.05, span / targetTicks);
  const exp = Math.floor(Math.log10(raw));
  const pow = Math.pow(10, exp);
  const frac = raw / pow;
  let nice = 1;
  if (frac <= 1.2) nice = 1;
  else if (frac <= 2.5) nice = 2;
  else if (frac <= 5.5) nice = 5;
  else nice = 10;
  const majorStep = cleanFloat(nice * pow, 4);
  const minorElements = nice === 2 ? 1 : nice === 5 ? 4 : 1;
  return { majorStep, minorElements };
}
