import type {
  NumberLabArea,
  NumberLabFormat,
  NumberLabPreset,
  NumberLabValueKind,
} from '../types/cms';

export type ThousandsSeparator = 'space' | 'comma' | 'point' | 'none';
export type DecimalSeparator = 'comma' | 'point';
export type CurrencyPrefix = 'none' | 'R' | '$' | '€';

export const ESTIMATE_BUCKETS = [
  'Less than 1',
  'About 1–100',
  'About 100–10 000',
  'More than 10 000',
] as const;

export type EstimateBucket = (typeof ESTIMATE_BUCKETS)[number];

export const VALUE_KIND_LABELS: Record<NumberLabValueKind, string> = {
  amount: 'Financial Amount',
  quantity: 'Quantity / Count',
  measurement: 'Measurement',
  identifier: 'Identifier / Label (Not a Quantity)',
};

export const NUMBER_LAB_AREA_LABELS: Record<NumberLabArea, string> = {
  format: 'Format Explorer',
  builder: 'Build a Number',
  words: 'Number in Words',
  context: 'Positive & Negative in Context',
  identifier: 'Number or Identifier?',
  textbook: 'Textbook Question Workspace',
};

export const DEFAULT_NUMBER_LAB_PRESETS: NumberLabPreset[] = [
  {
    id: 'nl-default-1',
    title: 'US Online Store Price',
    area: 'format',
    context: 'Price on a US online store',
    text: '$1,299.50',
    writtenIn: 'US',
    valueKind: 'amount',
    plausibleMin: 200,
    plausibleMax: 3000,
    plausibleNote: 'A laptop bag or device usually costs between R200 and R3 000.',
    task: 'Switch between US, SA, and European formats and see how misreading the comma changes the price.',
    expectedAnswer: '$1 299,50 in South African format',
    explanation:
      'A comma before three digits is a thousands separator in US format ($1 299,50 in SA format). Misreading that comma as a decimal point makes it look like $1,2995 (almost 1 000 times smaller!).',
  },
  {
    id: 'nl-default-2',
    title: 'German Shop Price Tag',
    area: 'format',
    context: 'Price tag in a German shop',
    text: '1.299,50 €',
    writtenIn: 'European',
    valueKind: 'amount',
    plausibleMin: 200,
    plausibleMax: 3000,
    plausibleNote: 'The same item costs about 1 300 euros in this European shop.',
    task: 'Compare this European price with the US format and explain the swapped point and comma.',
    expectedAnswer: '1 299,50 € (SA) and €1,299.50 (US)',
    explanation:
      'In the European format the point separates thousands and the comma is the decimal—the exact opposite of the US format.',
  },
  {
    id: 'nl-default-3',
    title: 'Calculator Decimal Display',
    area: 'format',
    context: 'Calculator display',
    text: '0.75',
    writtenIn: 'US',
    valueKind: 'quantity',
    plausibleMin: 0,
    plausibleMax: 1,
    plausibleNote: 'A calculator uses a decimal point to show 75 hundredths (less than 1).',
    task: 'Use ×10, ×100 or ×1 000 to make this number worth 750, and write 0.75 in SA format.',
    expectedAnswer: '0,75 in SA format; multiply by 1 000 to get 750',
    explanation:
      'Most scientific calculators use a decimal point (0.75). In South African writing, we write 0,75.',
  },
  {
    id: 'nl-default-4',
    title: 'Expanded Form Builder Target',
    area: 'builder',
    context: 'Place-value construction',
    text: '3 482,65',
    writtenIn: 'SA',
    valueKind: 'quantity',
    plausibleMin: 0,
    plausibleMax: 10000,
    plausibleNote: 'Built from 3 thousands, 4 hundreds, 8 tens, 2 units, 6 tenths and 5 hundredths.',
    task: 'In Build a Number, move the 3 from Thousands to Hundreds (swapping with 4) and observe how the total changes.',
    expectedAnswer: '4 382,65 (increases by 900)',
    explanation:
      '3 482,65 = 3 000 + 400 + 80 + 2 + 0,6 + 0,05. Moving 3 into Hundreds changes its contribution from 3 000 to 300.',
  },
  {
    id: 'nl-default-5',
    title: 'One Billion Population / Budget',
    area: 'words',
    context: 'Large number (one billion)',
    text: '1 000 000 000',
    writtenIn: 'SA',
    valueKind: 'quantity',
    plausibleMin: 100000000,
    plausibleMax: 2000000000,
    plausibleNote: 'One billion equals one thousand million (1 followed by 9 zeroes).',
    task: 'Inspect the Billions column and read how each scale group maps to words.',
    expectedAnswer: 'One billion',
    explanation:
      '1 000 000 000 has a 1 in the Billions place (10^9), so in words it is "one billion".',
  },
  {
    id: 'nl-default-6',
    title: 'Bank Statement Credit / Debit',
    area: 'context',
    context: 'Bank statement',
    text: 'R1 250,50',
    writtenIn: 'SA',
    valueKind: 'amount',
    plausibleMin: 0,
    plausibleMax: 100000,
    plausibleNote: 'A positive balance shows money available (credit); a negative balance shows money owed (debit/overdraft).',
    task: 'Move the balance below R0,00 and compare how credit (+) and debit (−) differ.',
    expectedAnswer: '-R1 250,50 means R1 250,50 owed (debit)',
    explanation:
      'In banking, a positive sign is money available in your account (credit). Crossing below R0 means you owe money (debit or overdraft).',
  },
  {
    id: 'nl-default-7',
    title: 'Winter Night Temperature',
    area: 'context',
    context: 'Winter night temperature',
    text: '-4,5 °C',
    writtenIn: 'SA',
    valueKind: 'measurement',
    unitLabel: '°C',
    plausibleMin: -20,
    plausibleMax: 45,
    plausibleNote:
      'Cold winter nights can drop below 0 °C (the freezing point of water).',
    task: 'Adjust the thermometer through 0 °C and compare -4,5 °C with +4,5 °C.',
    expectedAnswer: '4,5 degrees below freezing point (0 °C)',
    explanation:
      'A negative temperature (-4,5 °C) is 4,5 °C below freezing (0 °C). Crossing 0 °C moves from freezing temperatures into above-freezing temperatures.',
  },
  {
    id: 'nl-default-8',
    title: 'Building Flat Number',
    area: 'identifier',
    context: 'Apartment / flat number',
    text: '1214',
    writtenIn: 'SA',
    valueKind: 'identifier',
    unitLabel: 'Flat #',
    plausibleMin: 1,
    plausibleMax: 9999,
    plausibleNote:
      'Flat 1214 identifies unit 14 on the 12th floor—not a quantity of 1 214 flats.',
    task: 'Identify the floor and unit for 1214, then test why multiplying by 10 makes no sense.',
    expectedAnswer: '12th floor, unit 14 (identifier, not a quantity)',
    explanation:
      '1214 is an identifier label combining floor (12) and unit (14). Multiplying or adding spaces changes the address rather than scaling an amount.',
  },
  {
    id: 'nl-default-9',
    title: 'Cricket Over-and-Ball Scoreboard',
    area: 'identifier',
    context: 'Cricket overs bowled',
    text: '10.3',
    writtenIn: 'US',
    valueKind: 'identifier',
    unitLabel: 'overs',
    plausibleMin: 0,
    plausibleMax: 50,
    plausibleNote:
      'One cricket over has 6 legal balls. 10.3 means 10 completed overs and 3 balls (63 legal balls).',
    task: 'Bowl balls one at a time from 10.3 to see what comes after 10.5.',
    expectedAnswer: '10 completed overs and 3 balls = 63 legal balls; after 10.5 comes 11.0',
    explanation:
      'Cricket notation uses a dot to separate overs from balls (base-6 for balls 0–5), so 10.3 is NOT the decimal 10,3.',
  },
];

export function cloneNumberLabPresets(
  presets: NumberLabPreset[]
): NumberLabPreset[] {
  return presets.map((p) => ({ ...p }));
}

export function getPresetDisplayTitle(preset: NumberLabPreset): string {
  return (preset.title || '').trim() || preset.context;
}

export function inferValueKind(
  rawKind: unknown,
  context: string
): NumberLabValueKind {
  if (
    rawKind === 'amount' ||
    rawKind === 'quantity' ||
    rawKind === 'measurement' ||
    rawKind === 'identifier'
  ) {
    return rawKind;
  }
  const lower = context.toLowerCase();
  if (
    lower.includes('flat') ||
    lower.includes('building') ||
    lower.includes('cricket') ||
    lower.includes('over') ||
    lower.includes('code') ||
    lower.includes('phone') ||
    lower.includes('identifier') ||
    lower.includes('room')
  ) {
    return 'identifier';
  }
  if (
    lower.includes('temp') ||
    lower.includes('distance') ||
    lower.includes('mass') ||
    lower.includes('length')
  ) {
    return 'measurement';
  }
  if (
    lower.includes('price') ||
    lower.includes('bank') ||
    lower.includes('shop') ||
    lower.includes('store') ||
    lower.includes('rent') ||
    lower.includes('balance')
  ) {
    return 'amount';
  }
  return 'quantity';
}

export function inferPresetArea(
  rawArea: unknown,
  valueKind: NumberLabValueKind,
  context: string
): NumberLabArea {
  if (
    rawArea === 'format' ||
    rawArea === 'builder' ||
    rawArea === 'words' ||
    rawArea === 'context' ||
    rawArea === 'identifier' ||
    rawArea === 'textbook'
  ) {
    return rawArea;
  }
  const lower = context.toLowerCase();
  if (valueKind === 'identifier') return 'identifier';
  if (
    lower.includes('temp') ||
    lower.includes('bank') ||
    lower.includes('balance') ||
    lower.includes('freezing')
  ) {
    return 'context';
  }
  if (lower.includes('word') || lower.includes('billion') || lower.includes('million')) {
    return 'words';
  }
  if (lower.includes('place') || lower.includes('expanded') || lower.includes('build')) {
    return 'builder';
  }
  return 'format';
}

export function extractNumberLabPresets(
  config?: Record<string, unknown>
): NumberLabPreset[] {
  if (!config || !Array.isArray(config.presets)) return [];
  return config.presets
    .filter(
      (raw): raw is Record<string, unknown> =>
        Boolean(raw) && typeof raw === 'object'
    )
    .map((raw, idx) => {
      const writtenIn: NumberLabFormat =
        raw.writtenIn === 'SA' ||
        raw.writtenIn === 'US' ||
        raw.writtenIn === 'European'
          ? raw.writtenIn
          : 'US';
      const context = String(raw.context || '');
      const valueKind = inferValueKind(raw.valueKind, context);
      const area = inferPresetArea(raw.area, valueKind, context);
      const minNum = Number(raw.plausibleMin);
      const maxNum = Number(raw.plausibleMax);
      const unitLabel =
        typeof raw.unitLabel === 'string' && raw.unitLabel.trim()
          ? raw.unitLabel.trim()
          : undefined;
      const title =
        typeof raw.title === 'string' && raw.title.trim()
          ? raw.title.trim()
          : undefined;
      const expectedAnswer =
        typeof raw.expectedAnswer === 'string' && raw.expectedAnswer.trim()
          ? raw.expectedAnswer.trim()
          : undefined;
      return {
        id:
          typeof raw.id === 'string' && raw.id
            ? raw.id
            : `nl-preset-${idx + 1}`,
        ...(title ? { title } : {}),
        area,
        context,
        text: String(raw.text || ''),
        writtenIn,
        valueKind,
        ...(unitLabel ? { unitLabel } : {}),
        plausibleMin: Number.isFinite(minNum) ? minNum : 0,
        plausibleMax: Number.isFinite(maxNum) ? maxNum : 1000,
        plausibleNote: String(raw.plausibleNote || ''),
        task: String(raw.task || ''),
        ...(expectedAnswer ? { expectedAnswer } : {}),
        explanation: String(raw.explanation || ''),
      };
    });
}

export function getEffectiveNumberLabPresets(
  config?: Record<string, unknown>
): NumberLabPreset[] {
  const parsed = extractNumberLabPresets(config);
  if (parsed.length > 0) return parsed;
  return cloneNumberLabPresets(DEFAULT_NUMBER_LAB_PRESETS);
}

export function getDefaultSeparatorsForFormat(format: NumberLabFormat): {
  thousandsSep: ThousandsSeparator;
  decimalSep: DecimalSeparator;
} {
  if (format === 'SA') {
    return { thousandsSep: 'space', decimalSep: 'comma' };
  }
  if (format === 'European') {
    return { thousandsSep: 'point', decimalSep: 'comma' };
  }
  return { thousandsSep: 'comma', decimalSep: 'point' };
}

export function detectFormatFromSeparators(
  thousandsSep: ThousandsSeparator,
  decimalSep: DecimalSeparator
): NumberLabFormat | 'custom' {
  if (thousandsSep === 'space' && decimalSep === 'comma') return 'SA';
  if (thousandsSep === 'comma' && decimalSep === 'point') return 'US';
  if (thousandsSep === 'point' && decimalSep === 'comma') return 'European';
  return 'custom';
}

export function extractCurrencyAndText(rawPresetText: string): {
  currency: CurrencyPrefix;
  unitSuffix: string;
  numberText: string;
} {
  const normalized = rawPresetText.replace(/[\u00A0\u202F\u2009]/g, ' ').trim();
  let currency: CurrencyPrefix = 'none';
  if (normalized.includes('$')) currency = '$';
  else if (normalized.includes('€')) currency = '€';
  else if (/(?:^|\s)R(?:\s|[-+\d])|\bR$/i.test(normalized)) currency = 'R';

  let unitSuffix = '';
  if (/°\s*C/i.test(normalized)) unitSuffix = '°C';
  else if (/\bkm\b/i.test(normalized)) unitSuffix = 'km';
  else if (/\bovers?\b/i.test(normalized)) unitSuffix = 'overs';

  const stripped = normalized
    .replace(/[$€]/g, '')
    .replace(/°\s*C/gi, '')
    .replace(/\bkm\b/gi, '')
    .replace(/\bovers?\b/gi, '')
    .replace(/^R\s*(?=[-+\d])/i, '')
    .replace(/\s*R$/i, '')
    .trim();

  return { currency, unitSuffix, numberText: stripped };
}

export function thousandsSeparatorChar(sep: ThousandsSeparator): string {
  if (sep === 'space') return ' ';
  if (sep === 'comma') return ',';
  if (sep === 'point') return '.';
  return '';
}

export function decimalSeparatorChar(sep: DecimalSeparator): string {
  return sep === 'comma' ? ',' : '.';
}

export function separatorLabel(sep: ThousandsSeparator | DecimalSeparator): string {
  if (sep === 'space') return 'space';
  if (sep === 'comma') return "comma (',')";
  if (sep === 'point') return "point ('.')";
  return 'none';
}

export interface ExactDecimalValue {
  isNegative: boolean;
  intDigits: string;
  fracDigits: string;
}

export interface ParsedNumberLabResult extends ExactDecimalValue {
  valid: boolean;
  empty?: boolean;
  error?: string;
  ambiguityWarning?: string;
  hadNegativeZero?: boolean;
  numericValue: number;
}

function detectAmbiguity(body: string): string | undefined {
  const match = body.match(/^([1-9]\d{0,2})([.,])(\d{3})$/);
  if (!match) return undefined;
  const [, head, sep, tail] = match;
  const sepName = sep === ',' ? "comma (',')" : "point ('.')";
  const asDecimal = `${head},${tail}`;
  const asThousands = `${head} ${tail}`;
  return `Ambiguous format: "${body}" has three digits after ${sepName}. Depending on the convention, it could be a decimal (${asDecimal}) or a thousands separator (${asThousands}).`;
}

export function isParsedZero(
  val: Pick<ExactDecimalValue, 'intDigits' | 'fracDigits'>
): boolean {
  return (
    /^0+$/.test(val.intDigits) &&
    (!val.fracDigits || /^0+$/.test(val.fracDigits))
  );
}

/**
 * Pure string / BigInt decimal parser.
 * Integer and decimal digits remain exact strings so place-value, formatting,
 * and number-to-words never suffer JavaScript floating-point rounding.
 */
export function parseNumberLabInput(
  rawText: string,
  thousandsSep: ThousandsSeparator,
  decimalSep: DecimalSeparator
): ParsedNumberLabResult {
  const trimmed = rawText.replace(/[\u00A0\u202F\u2009]/g, ' ').trim();
  if (!trimmed) {
    return {
      valid: false,
      empty: true,
      error: 'Type a number above to explore its value.',
      isNegative: false,
      intDigits: '0',
      fracDigits: '',
      numericValue: 0,
    };
  }

  let isNegative = false;
  let body = trimmed;
  if (body.startsWith('-') || body.startsWith('−') || body.startsWith('+')) {
    isNegative = body.startsWith('-') || body.startsWith('−');
    body = body.slice(1).trim();
  }

  if (!body) {
    return {
      valid: false,
      error: 'Enter digits after the sign.',
      isNegative,
      intDigits: '0',
      fracDigits: '',
      numericValue: 0,
    };
  }

  const tChar = thousandsSeparatorChar(thousandsSep);
  const dChar = decimalSeparatorChar(decimalSep);
  const ambiguityWarning = detectAmbiguity(body);

  if (tChar && tChar === dChar && body.includes(tChar)) {
    return {
      valid: false,
      ambiguityWarning,
      error: `Thousands separator and decimal separator cannot both be ${separatorLabel(decimalSep)}. Change one separator.`,
      isNegative,
      intDigits: '0',
      fracDigits: '',
      numericValue: 0,
    };
  }

  for (let i = 0; i < body.length; i++) {
    const ch = body[i];
    if (ch >= '0' && ch <= '9') continue;
    if (ch === dChar) continue;
    if (tChar && ch === tChar) continue;

    if (ch === ' ') {
      return {
        valid: false,
        ambiguityWarning,
        error:
          'Space is not selected as the thousands separator. Choose "Space" under Thousands separator or remove the space.',
        isNegative,
        intDigits: '0',
        fracDigits: '',
        numericValue: 0,
      };
    }
    if (ch === ',' || ch === '.') {
      const chDesc = ch === ',' ? "Comma (',')" : "Point ('.')";
      return {
        valid: false,
        ambiguityWarning,
        error: `${chDesc} does not match the selected separators (Thousands: ${separatorLabel(thousandsSep)}, Decimal: ${separatorLabel(decimalSep)}).`,
        isNegative,
        intDigits: '0',
        fracDigits: '',
        numericValue: 0,
      };
    }
    return {
      valid: false,
      ambiguityWarning,
      error: `Unexpected character "${ch}". Enter digits using only the selected separators.`,
      isNegative,
      intDigits: '0',
      fracDigits: '',
      numericValue: 0,
    };
  }

  const decimalParts = body.split(dChar);
  if (decimalParts.length > 2) {
    return {
      valid: false,
      ambiguityWarning,
      error: `More than one ${separatorLabel(decimalSep)} found — a number can have only one decimal separator.`,
      isNegative,
      intDigits: '0',
      fracDigits: '',
      numericValue: 0,
    };
  }

  const intPart = decimalParts[0];
  const fracPart = decimalParts.length === 2 ? decimalParts[1] : undefined;

  if (fracPart !== undefined) {
    if (fracPart.length === 0) {
      return {
        valid: false,
        ambiguityWarning,
        error: 'Enter digits after the decimal separator.',
        isNegative,
        intDigits: '0',
        fracDigits: '',
        numericValue: 0,
      };
    }
    if (tChar && fracPart.includes(tChar)) {
      return {
        valid: false,
        ambiguityWarning,
        error: `Thousands separator (${separatorLabel(thousandsSep)}) cannot appear after the decimal separator.`,
        isNegative,
        intDigits: '0',
        fracDigits: '',
        numericValue: 0,
      };
    }
    if (!/^\d+$/.test(fracPart)) {
      return {
        valid: false,
        ambiguityWarning,
        error: 'Only digits can appear after the decimal separator.',
        isNegative,
        intDigits: '0',
        fracDigits: '',
        numericValue: 0,
      };
    }
  }

  let rawIntDigits = '0';
  if (intPart === '') {
    if (fracPart === undefined) {
      return {
        valid: false,
        ambiguityWarning,
        error: 'Enter at least one digit.',
        isNegative,
        intDigits: '0',
        fracDigits: '',
        numericValue: 0,
      };
    }
    rawIntDigits = '0';
  } else if (tChar && intPart.includes(tChar)) {
    const groups = intPart.split(tChar);
    if (
      groups[0].length < 1 ||
      groups[0].length > 3 ||
      !/^\d+$/.test(groups[0]) ||
      (groups.length > 1 && /^0+$/.test(groups[0])) ||
      groups.slice(1).some((g) => !/^\d{3}$/.test(g))
    ) {
      return {
        valid: false,
        ambiguityWarning,
        error: `Invalid thousands grouping: with ${separatorLabel(thousandsSep)} as thousands separator, digits after it must come in groups of 3 (e.g. 1${tChar}299).`,
        isNegative,
        intDigits: '0',
        fracDigits: '',
        numericValue: 0,
      };
    }
    rawIntDigits = groups.join('');
  } else if (/^\d+$/.test(intPart)) {
    rawIntDigits = intPart;
  } else {
    return {
      valid: false,
      ambiguityWarning,
      error: 'Could not read whole-number digits with the chosen separators.',
      isNegative,
      intDigits: '0',
      fracDigits: '',
      numericValue: 0,
    };
  }

  const cleanInt = rawIntDigits.replace(/^0+(?=\d)/, '') || '0';
  const cleanFrac = fracPart ?? '';
  const zeroVal = isParsedZero({ intDigits: cleanInt, fracDigits: cleanFrac });
  const hadNegativeZero = isNegative && zeroVal;
  const finalNegative = isNegative && !zeroVal;

  const numStr = `${finalNegative ? '-' : ''}${cleanInt}${cleanFrac ? `.${cleanFrac}` : ''}`;
  const rawNumeric = Number(numStr);
  const numericValue = Number.isFinite(rawNumeric)
    ? Object.is(rawNumeric, -0)
      ? 0
      : rawNumeric
    : finalNegative
      ? -Number.MAX_VALUE
      : Number.MAX_VALUE;

  return {
    valid: true,
    ambiguityWarning,
    hadNegativeZero,
    isNegative: finalNegative,
    intDigits: cleanInt,
    fracDigits: cleanFrac,
    numericValue,
  };
}

export function numberToExactDecimal(num: number): ExactDecimalValue {
  if (!Number.isFinite(num)) {
    return { isNegative: false, intDigits: '0', fracDigits: '' };
  }
  if (Object.is(num, -0) || num === 0) {
    return { isNegative: false, intDigits: '0', fracDigits: '' };
  }
  const isNegative = num < 0;
  const absStr = Math.abs(num).toString();
  if (absStr.includes('e') || absStr.includes('E')) {
    const fixed = Math.abs(num).toFixed(6).replace(/0+$/, '').replace(/\.$/, '');
    const [i, f] = fixed.split('.');
    return { isNegative, intDigits: i || '0', fracDigits: f || '' };
  }
  const [i, f] = absStr.split('.');
  return { isNegative, intDigits: i || '0', fracDigits: f || '' };
}

function toScaledBigInt(
  val: Pick<ExactDecimalValue, 'isNegative' | 'intDigits' | 'fracDigits'>,
  scale: number
): bigint {
  const paddedFrac = (val.fracDigits || '').padEnd(scale, '0').slice(0, scale);
  const magStr = `${val.intDigits || '0'}${paddedFrac}`.replace(/^0+(?=\d)/, '') || '0';
  const mag = BigInt(magStr);
  return val.isNegative && mag !== 0n ? -mag : mag;
}

function bigIntToExactDecimal(raw: bigint, scale: number): ExactDecimalValue {
  if (raw === 0n) {
    return { isNegative: false, intDigits: '0', fracDigits: '' };
  }
  const isNegative = raw < 0n;
  const absStr = (isNegative ? -raw : raw).toString();
  if (scale === 0) {
    return { isNegative, intDigits: absStr, fracDigits: '' };
  }
  const padded = absStr.padStart(scale + 1, '0');
  const intDigits = padded.slice(0, padded.length - scale).replace(/^0+(?=\d)/, '') || '0';
  const fracDigits = padded.slice(padded.length - scale).replace(/0+$/, '');
  return { isNegative, intDigits, fracDigits };
}

/**
 * Exact BigInt comparison between two parsed values (-1, 0, 1).
 */
export function compareParsedValues(
  a: Pick<ExactDecimalValue, 'isNegative' | 'intDigits' | 'fracDigits'>,
  b: Pick<ExactDecimalValue, 'isNegative' | 'intDigits' | 'fracDigits'>
): -1 | 0 | 1 {
  const scale = Math.max(a.fracDigits.length, b.fracDigits.length);
  const bigA = toScaledBigInt(a, scale);
  const bigB = toScaledBigInt(b, scale);
  if (bigA < bigB) return -1;
  if (bigA > bigB) return 1;
  return 0;
}

export function compareParsedToNumber(
  a: Pick<ExactDecimalValue, 'isNegative' | 'intDigits' | 'fracDigits'>,
  target: number
): -1 | 0 | 1 {
  return compareParsedValues(a, numberToExactDecimal(target));
}

/**
 * Exact decimal addition/subtraction without floating-point rounding.
 */
export function addOrSubtractParsed(
  a: Pick<ExactDecimalValue, 'isNegative' | 'intDigits' | 'fracDigits'>,
  b: Pick<ExactDecimalValue, 'isNegative' | 'intDigits' | 'fracDigits'>,
  op: 'add' | 'sub'
): ExactDecimalValue {
  const scale = Math.max(a.fracDigits.length, b.fracDigits.length);
  const bigA = toScaledBigInt(a, scale);
  const bigB = toScaledBigInt(b, scale);
  const res = op === 'add' ? bigA + bigB : bigA - bigB;
  return bigIntToExactDecimal(res, scale);
}

function groupDigits(digits: string, sepChar: string): string {
  const clean = digits.replace(/^0+(?=\d)/, '') || '0';
  if (!sepChar) return clean;
  return clean.replace(/\B(?=(\d{3})+(?!\d))/g, sepChar);
}

export function formatParsedWithSeparators(
  parsed: Pick<ExactDecimalValue, 'isNegative' | 'intDigits' | 'fracDigits'>,
  thousandsSep: ThousandsSeparator,
  decimalSep: DecimalSeparator
): string {
  const tChar = thousandsSeparatorChar(thousandsSep);
  const dChar = decimalSeparatorChar(decimalSep);
  const intFormatted = groupDigits(parsed.intDigits, tChar);
  const zero = isParsedZero(parsed);
  const sign = parsed.isNegative && !zero ? '-' : '';
  return parsed.fracDigits
    ? `${sign}${intFormatted}${dChar}${parsed.fracDigits}`
    : `${sign}${intFormatted}`;
}

export function formatNumberLabValue(
  parsed: Pick<ExactDecimalValue, 'isNegative' | 'intDigits' | 'fracDigits'>,
  format: NumberLabFormat,
  currency: CurrencyPrefix = 'none',
  unitSuffix = ''
): string {
  const { thousandsSep, decimalSep } = getDefaultSeparatorsForFormat(format);
  const core = formatParsedWithSeparators(parsed, thousandsSep, decimalSep);

  const isNeg = core.startsWith('-');
  const unsigned = isNeg ? core.slice(1) : core;
  const sign = isNeg ? '-' : '';

  if (currency !== 'none') {
    if (currency === '€' && format === 'European') {
      return `${sign}${unsigned} €`;
    }
    return `${sign}${currency}${unsigned}`;
  }

  if (unitSuffix) {
    return `${core} ${unitSuffix}`;
  }

  return core;
}

export function formatPlainNumberSA(value: number): string {
  if (!Number.isFinite(value)) return String(value);
  return formatParsedWithSeparators(numberToExactDecimal(value), 'space', 'comma');
}

/**
 * Exact base-10 decimal shift (positive = multiply by 10^delta, negative = divide by 10^|delta|).
 */
export function shiftParsedByPowerOfTen(
  parsed: Pick<ExactDecimalValue, 'isNegative' | 'intDigits' | 'fracDigits'>,
  powerDelta: number
): ExactDecimalValue {
  const combined = parsed.intDigits + parsed.fracDigits;
  const decimalPos = parsed.intDigits.length + powerDelta;

  let nextInt = '0';
  let nextFrac = '';

  if (decimalPos <= 0) {
    nextInt = '0';
    nextFrac = '0'.repeat(-decimalPos) + combined;
  } else if (decimalPos >= combined.length) {
    nextInt = combined + '0'.repeat(decimalPos - combined.length);
    nextFrac = '';
  } else {
    nextInt = combined.slice(0, decimalPos);
    nextFrac = combined.slice(decimalPos);
  }

  nextInt = nextInt.replace(/^0+(?=\d)/, '') || '0';
  nextFrac = nextFrac.replace(/0+$/, '');

  const zero = isParsedZero({ intDigits: nextInt, fracDigits: nextFrac });
  return {
    isNegative: zero ? false : parsed.isNegative,
    intDigits: nextInt,
    fracDigits: nextFrac,
  };
}

export interface PlaceValueSlotMeta {
  key: string;
  label: string;
  shortLabel: string;
  posFromRight: number; // >= 0 for integer positions; negative for decimal positions
  group: 'millions' | 'thousands' | 'units' | 'decimals';
  isDecimalPart: boolean;
}

export const ALL_INT_SLOTS: PlaceValueSlotMeta[] = [
  { key: 'HTr', label: 'Hundred trillions', shortLabel: '100 000 000 000 000', posFromRight: 14, group: 'millions', isDecimalPart: false },
  { key: 'TTr', label: 'Ten trillions', shortLabel: '10 000 000 000 000', posFromRight: 13, group: 'millions', isDecimalPart: false },
  { key: 'Tr', label: 'Trillions', shortLabel: '1 000 000 000 000', posFromRight: 12, group: 'millions', isDecimalPart: false },
  { key: 'HB', label: 'Hundred billions', shortLabel: '100 000 000 000', posFromRight: 11, group: 'millions', isDecimalPart: false },
  { key: 'TB', label: 'Ten billions', shortLabel: '10 000 000 000', posFromRight: 10, group: 'millions', isDecimalPart: false },
  { key: 'B', label: 'Billions', shortLabel: '1 000 000 000', posFromRight: 9, group: 'millions', isDecimalPart: false },
  { key: 'HM', label: 'Hundred millions', shortLabel: '100 000 000', posFromRight: 8, group: 'millions', isDecimalPart: false },
  { key: 'TM', label: 'Ten millions', shortLabel: '10 000 000', posFromRight: 7, group: 'millions', isDecimalPart: false },
  { key: 'M', label: 'Millions', shortLabel: '1 000 000', posFromRight: 6, group: 'millions', isDecimalPart: false },
  { key: 'HTh', label: 'Hundred thousands', shortLabel: '100 000', posFromRight: 5, group: 'thousands', isDecimalPart: false },
  { key: 'TTh', label: 'Ten thousands', shortLabel: '10 000', posFromRight: 4, group: 'thousands', isDecimalPart: false },
  { key: 'Th', label: 'Thousands', shortLabel: '1 000', posFromRight: 3, group: 'thousands', isDecimalPart: false },
  { key: 'H', label: 'Hundreds', shortLabel: '100', posFromRight: 2, group: 'units', isDecimalPart: false },
  { key: 'T', label: 'Tens', shortLabel: '10', posFromRight: 1, group: 'units', isDecimalPart: false },
  { key: 'U', label: 'Units', shortLabel: '1', posFromRight: 0, group: 'units', isDecimalPart: false },
];

export interface PlaceValueCell {
  key: string;
  label: string;
  shortLabel: string;
  digit: string;
  active: boolean;
  group: 'millions' | 'thousands' | 'units' | 'decimals';
  unitValueText: string;
  contributionText: string;
  isDecimalPart: boolean;
}

export function buildPlaceValueCells(
  parsed: Pick<ExactDecimalValue, 'isNegative' | 'intDigits' | 'fracDigits'>,
  decimalChar = ',',
  options?: { minHighestPos?: number }
): {
  cells: PlaceValueCell[];
  hasHigherDigits: boolean;
  extraDecimalDigits: string;
  expandedSum: string;
} {
  const intStr = parsed.intDigits.replace(/^0+(?=\d)/, '') || '0';
  const fracStr = parsed.fracDigits;
  const hasHigherDigits = intStr.length > 15;
  const extraDecimalDigits = fracStr.length > 3 ? fracStr.slice(3) : '';

  const requestedMinPos = options?.minHighestPos ?? 6; // At least Millions (7 digits) by default; expands automatically up to Trillions!
  const minStartPos = Math.max(requestedMinPos, Math.min(14, intStr.length - 1));
  const visibleIntSlots = ALL_INT_SLOTS.filter(
    (s) => s.posFromRight <= minStartPos
  );

  const cells: PlaceValueCell[] = visibleIntSlots.map((slot) => {
    const idx = intStr.length - 1 - slot.posFromRight;
    if (idx < 0) {
      return {
        key: slot.key,
        label: slot.label,
        shortLabel: slot.shortLabel,
        digit: '—',
        active: false,
        group: slot.group,
        unitValueText: slot.shortLabel,
        contributionText: '0',
        isDecimalPart: false,
      };
    }
    const digit = intStr[idx];
    const contribRaw =
      digit === '0' ? '0' : `${digit}${'0'.repeat(slot.posFromRight)}`;
    return {
      key: slot.key,
      label: slot.label,
      shortLabel: slot.shortLabel,
      digit,
      active: true,
      group: slot.group,
      unitValueText: slot.shortLabel,
      contributionText: groupDigits(contribRaw, ' '),
      isDecimalPart: false,
    };
  });

  const decSlots: {
    key: string;
    label: string;
    idx: number;
    shortLabel: string;
  }[] = [
    { key: 't', label: 'Tenths', idx: 0, shortLabel: `0${decimalChar}1` },
    { key: 'h', label: 'Hundredths', idx: 1, shortLabel: `0${decimalChar}01` },
  ];
  if (fracStr.length >= 3) {
    decSlots.push({
      key: 'th',
      label: 'Thousandths',
      idx: 2,
      shortLabel: `0${decimalChar}001`,
    });
  }

  for (const ds of decSlots) {
    const hasDigit = fracStr.length > ds.idx;
    const digit = hasDigit ? fracStr[ds.idx] : '—';
    const contrib =
      !hasDigit || digit === '0'
        ? '0'
        : `0${decimalChar}${'0'.repeat(ds.idx)}${digit}`;
    cells.push({
      key: ds.key,
      label: ds.label,
      shortLabel: ds.shortLabel,
      digit,
      active: hasDigit,
      group: 'decimals',
      unitValueText: ds.shortLabel,
      contributionText: contrib,
      isDecimalPart: true,
    });
  }

  const nonZeroContribs = cells
    .filter((c) => c.active && c.digit !== '0')
    .map((c) => c.contributionText);
  const expandedCore =
    nonZeroContribs.length > 0 ? nonZeroContribs.join(' + ') : '0';
  const expandedSum =
    parsed.isNegative && !isParsedZero(parsed)
      ? `−(${expandedCore})`
      : expandedCore;

  return { cells, hasHigherDigits, extraDecimalDigits, expandedSum };
}

/**
 * Interactive Place-Value Builder helpers (pure string, supports Billions..Units + Tenths/Hundredths).
 */
export const BUILDER_SLOTS: PlaceValueSlotMeta[] = [
  { key: 'B', label: 'Billions', shortLabel: '1 000 000 000', posFromRight: 9, group: 'millions', isDecimalPart: false },
  { key: 'HM', label: 'Hundred millions', shortLabel: '100 000 000', posFromRight: 8, group: 'millions', isDecimalPart: false },
  { key: 'TM', label: 'Ten millions', shortLabel: '10 000 000', posFromRight: 7, group: 'millions', isDecimalPart: false },
  { key: 'M', label: 'Millions', shortLabel: '1 000 000', posFromRight: 6, group: 'millions', isDecimalPart: false },
  { key: 'HTh', label: 'Hundred thousands', shortLabel: '100 000', posFromRight: 5, group: 'thousands', isDecimalPart: false },
  { key: 'TTh', label: 'Ten thousands', shortLabel: '10 000', posFromRight: 4, group: 'thousands', isDecimalPart: false },
  { key: 'Th', label: 'Thousands', shortLabel: '1 000', posFromRight: 3, group: 'thousands', isDecimalPart: false },
  { key: 'H', label: 'Hundreds', shortLabel: '100', posFromRight: 2, group: 'units', isDecimalPart: false },
  { key: 'T', label: 'Tens', shortLabel: '10', posFromRight: 1, group: 'units', isDecimalPart: false },
  { key: 'U', label: 'Units', shortLabel: '1', posFromRight: 0, group: 'units', isDecimalPart: false },
  { key: 't', label: 'Tenths', shortLabel: '0,1', posFromRight: -1, group: 'decimals', isDecimalPart: true },
  { key: 'h', label: 'Hundredths', shortLabel: '0,01', posFromRight: -2, group: 'decimals', isDecimalPart: true },
];

export type BuilderDigitMap = Record<string, string>;

export function parsedToBuilderDigitMap(
  parsed: Pick<ExactDecimalValue, 'intDigits' | 'fracDigits'>
): BuilderDigitMap {
  const map: BuilderDigitMap = {};
  const intStr = parsed.intDigits.replace(/^0+(?=\d)/, '') || '0';
  const fracStr = parsed.fracDigits || '';

  for (const slot of BUILDER_SLOTS) {
    if (!slot.isDecimalPart) {
      const idx = intStr.length - 1 - slot.posFromRight;
      map[slot.key] = idx >= 0 ? intStr[idx] : '0';
    } else {
      const fIdx = -slot.posFromRight - 1;
      map[slot.key] = fIdx < fracStr.length ? fracStr[fIdx] : '0';
    }
  }
  return map;
}

export function builderDigitMapToParsed(
  map: BuilderDigitMap,
  isNegative: boolean
): ExactDecimalValue {
  const intSlots = BUILDER_SLOTS.filter((s) => !s.isDecimalPart);
  const rawInt = intSlots.map((s) => map[s.key] || '0').join('');
  const intDigits = rawInt.replace(/^0+(?=\d)/, '') || '0';

  const tDigit = map.t || '0';
  const hDigit = map.h || '0';
  let fracDigits = '';
  if (hDigit !== '0') {
    fracDigits = `${tDigit}${hDigit}`;
  } else if (tDigit !== '0') {
    fracDigits = tDigit;
  }

  const zero = isParsedZero({ intDigits, fracDigits });
  return {
    isNegative: zero ? false : isNegative,
    intDigits,
    fracDigits,
  };
}

export function getEstimateBucket(
  parsedOrAbs: Pick<ExactDecimalValue, 'intDigits' | 'fracDigits' | 'isNegative'> | number
): EstimateBucket {
  const val: ExactDecimalValue =
    typeof parsedOrAbs === 'number'
      ? numberToExactDecimal(Math.abs(parsedOrAbs))
      : { isNegative: false, intDigits: parsedOrAbs.intDigits, fracDigits: parsedOrAbs.fracDigits };
  if (compareParsedToNumber(val, 1) < 0) return 'Less than 1';
  if (compareParsedToNumber(val, 100) < 0) return 'About 1–100';
  if (compareParsedToNumber(val, 10000) <= 0) return 'About 100–10 000';
  return 'More than 10 000';
}

// ============================================================================
// NUMBER TO WORDS & WORDS TO NUMBER (Exact string / BigInt — 0 floating point)
// ============================================================================

const ONES_WORDS = [
  'zero',
  'one',
  'two',
  'three',
  'four',
  'five',
  'six',
  'seven',
  'eight',
  'nine',
  'ten',
  'eleven',
  'twelve',
  'thirteen',
  'fourteen',
  'fifteen',
  'sixteen',
  'seventeen',
  'eighteen',
  'nineteen',
];

const TENS_WORDS = [
  '',
  '',
  'twenty',
  'thirty',
  'forty',
  'fifty',
  'sixty',
  'seventy',
  'eighty',
  'ninety',
];

const SCALE_WORDS = ['', 'thousand', 'million', 'billion', 'trillion'];

function threeDigitsToWords(n: number): string {
  if (n === 0) return '';
  const hundreds = Math.floor(n / 100);
  const rem = n % 100;
  const parts: string[] = [];
  if (hundreds > 0) {
    parts.push(`${ONES_WORDS[hundreds]} hundred`);
  }
  if (rem > 0) {
    if (hundreds > 0) parts.push('and');
    if (rem < 20) {
      parts.push(ONES_WORDS[rem]);
    } else {
      const tens = Math.floor(rem / 10);
      const units = rem % 10;
      parts.push(
        units > 0 ? `${TENS_WORDS[tens]}-${ONES_WORDS[units]}` : TENS_WORDS[tens]
      );
    }
  }
  return parts.join(' ');
}

export function integerStringToWords(intDigits: string): {
  supported: boolean;
  words: string;
  reason?: string;
} {
  const clean = intDigits.replace(/^0+(?=\d)/, '') || '0';
  if (clean.length > 15) {
    return {
      supported: false,
      words: '',
      reason:
        'Whole number exceeds 15 digits (supported range is up to 999 trillion).',
    };
  }
  if (clean === '0') {
    return { supported: true, words: 'zero' };
  }

  const chunks: number[] = [];
  for (let i = clean.length; i > 0; i -= 3) {
    const start = Math.max(0, i - 3);
    chunks.push(Number(clean.slice(start, i)));
  }

  const parts: string[] = [];
  for (let scaleIdx = chunks.length - 1; scaleIdx >= 0; scaleIdx--) {
    const chunk = chunks[scaleIdx];
    if (chunk === 0) continue;
    let chunkWords = threeDigitsToWords(chunk);
    if (scaleIdx === 0 && chunk < 100 && parts.length > 0) {
      chunkWords = `and ${chunkWords}`;
    }
    const scale = SCALE_WORDS[scaleIdx];
    parts.push(scale ? `${chunkWords} ${scale}` : chunkWords);
  }

  return { supported: true, words: parts.join(' ') };
}

export interface PlaceValueWordChunk {
  scaleLabel: string;
  digits: string;
  words: string;
}

export function buildPlaceValueWordBreakdown(
  parsed: Pick<ExactDecimalValue, 'intDigits' | 'fracDigits'>,
  decimalSep: DecimalSeparator
): PlaceValueWordChunk[] {
  const clean = parsed.intDigits.replace(/^0+(?=\d)/, '') || '0';
  const result: PlaceValueWordChunk[] = [];
  const scaleTitles = ['Units (Ones–Hundreds)', 'Thousands', 'Millions', 'Billions', 'Trillions'];

  if (clean === '0') {
    result.push({
      scaleLabel: 'Units',
      digits: '0',
      words: 'zero',
    });
  } else {
    const chunks: { digits: string; scaleIdx: number }[] = [];
    let scaleIdx = 0;
    for (let i = clean.length; i > 0; i -= 3) {
      const start = Math.max(0, i - 3);
      chunks.unshift({ digits: clean.slice(start, i), scaleIdx });
      scaleIdx++;
    }
    for (const c of chunks) {
      const val = Number(c.digits);
      if (val === 0) continue;
      const w = threeDigitsToWords(val);
      const scaleSuffix = SCALE_WORDS[c.scaleIdx];
      result.push({
        scaleLabel: scaleTitles[c.scaleIdx] || `Scale 10^${c.scaleIdx * 3}`,
        digits: c.digits,
        words: scaleSuffix ? `${w} ${scaleSuffix}` : w,
      });
    }
  }

  if (parsed.fracDigits) {
    const sepName = decimalSep === 'comma' ? 'comma' : 'point';
    const fracWords = parsed.fracDigits
      .split('')
      .map((d) => ONES_WORDS[Number(d)])
      .join(' ');
    result.push({
      scaleLabel: `Decimal (${parsed.fracDigits.length} dp)`,
      digits: `${decimalSeparatorChar(decimalSep)}${parsed.fracDigits}`,
      words: `${sepName} ${fracWords}`,
    });
  }

  return result;
}

export interface NumberWordsOutput {
  supported: boolean;
  reason?: string;
  standardWords: string;
  fractionalWords?: string;
  currencyWords?: string;
  identifierWords?: string;
}

export function buildNumberInWords(
  parsed: Pick<ExactDecimalValue, 'isNegative' | 'intDigits' | 'fracDigits'>,
  options: {
    decimalSep: DecimalSeparator;
    currency: CurrencyPrefix;
    valueKind: NumberLabValueKind;
    rawText: string;
  }
): NumberWordsOutput {
  const { decimalSep, currency, valueKind, rawText } = options;

  if (valueKind === 'identifier') {
    const digitWords = rawText
      .trim()
      .split('')
      .map((ch) => {
        if (ch >= '0' && ch <= '9') return ONES_WORDS[Number(ch)];
        if (ch === '.') return 'dot';
        if (ch === ',') return 'comma';
        if (ch === ' ') return 'space';
        return ch;
      })
      .join(' ');
    return {
      supported: true,
      standardWords: `Identifier label: "${digitWords}"`,
      identifierWords: `Read digit-by-digit as a code or label ("${digitWords}"), not as a measured quantity.`,
    };
  }

  if (parsed.intDigits.length > 15) {
    return {
      supported: false,
      standardWords: '',
      reason:
        'Outside supported word-conversion range: whole numbers above 999 trillion (15 digits) are not converted to avoid misleading wording.',
    };
  }

  if (parsed.fracDigits.length > 6) {
    return {
      supported: false,
      standardWords: '',
      reason:
        'Outside supported word-conversion range: decimals with more than 6 decimal places are not converted to words automatically.',
    };
  }

  const intRes = integerStringToWords(parsed.intDigits);
  if (!intRes.supported) {
    return {
      supported: false,
      standardWords: '',
      reason: intRes.reason,
    };
  }

  const zeroVal = isParsedZero(parsed);
  const signPrefix = parsed.isNegative && !zeroVal ? 'negative ' : '';
  const sepWord = decimalSep === 'comma' ? 'comma' : 'point';

  let standardWords = `${signPrefix}${intRes.words}`;
  if (parsed.fracDigits.length > 0) {
    const fracDigitWords = parsed.fracDigits
      .split('')
      .map((d) => ONES_WORDS[Number(d)])
      .join(' ');
    standardWords = `${standardWords} ${sepWord} ${fracDigitWords}`;
  }

  let fractionalWords: string | undefined;
  if (parsed.fracDigits.length >= 1 && parsed.fracDigits.length <= 3) {
    const denomNames = ['', 'tenths', 'hundredths', 'thousandths'];
    const denomSingular = ['', 'tenth', 'hundredth', 'thousandth'];
    const trimmedFrac = parsed.fracDigits.replace(/^0+/, '');
    if (trimmedFrac.length > 0) {
      const fracWordsRes = integerStringToWords(trimmedFrac);
      if (fracWordsRes.supported) {
        const unitName =
          trimmedFrac === '1'
            ? denomSingular[parsed.fracDigits.length]
            : denomNames[parsed.fracDigits.length];
        if (/^0+$/.test(parsed.intDigits)) {
          fractionalWords = `${signPrefix}${fracWordsRes.words} ${unitName}`;
        } else {
          fractionalWords = `${signPrefix}${intRes.words} and ${fracWordsRes.words} ${unitName}`;
        }
      }
    }
  }

  let currencyWords: string | undefined;
  if (currency !== 'none' && parsed.fracDigits.length <= 2) {
    const isSingularMajor = parsed.intDigits === '1';
    const centsDigits = parsed.fracDigits.padEnd(2, '0');
    const trimmedCents = centsDigits.replace(/^0+/, '');
    const majorWord =
      currency === 'R'
        ? 'rand'
        : currency === '$'
          ? isSingularMajor
            ? 'dollar'
            : 'dollars'
          : isSingularMajor
            ? 'euro'
            : 'euros';

    const baseMajor = `${signPrefix}${intRes.words} ${majorWord}`;
    if (trimmedCents.length > 0) {
      const centsRes = integerStringToWords(trimmedCents);
      const centLabel = trimmedCents === '1' ? 'cent' : 'cents';
      if (centsRes.supported) {
        currencyWords = `${baseMajor} and ${centsRes.words} ${centLabel}`;
      }
    } else {
      currencyWords = baseMajor;
    }
  }

  return {
    supported: true,
    standardWords,
    fractionalWords,
    currencyWords,
  };
}

const WORD_NUM_MAP: Record<string, bigint> = {
  zero: 0n,
  one: 1n,
  two: 2n,
  three: 3n,
  four: 4n,
  five: 5n,
  six: 6n,
  seven: 7n,
  eight: 8n,
  nine: 9n,
  ten: 10n,
  eleven: 11n,
  twelve: 12n,
  thirteen: 13n,
  fourteen: 14n,
  fifteen: 15n,
  sixteen: 16n,
  seventeen: 17n,
  eighteen: 18n,
  nineteen: 19n,
  twenty: 20n,
  thirty: 30n,
  forty: 40n,
  fifty: 50n,
  sixty: 60n,
  seventy: 70n,
  eighty: 80n,
  ninety: 90n,
};

const WORD_SCALE_MAP: Record<string, bigint> = {
  thousand: 1000n,
  million: 1000000n,
  billion: 1000000000n,
  trillion: 1000000000000n,
};

export function wordsToExactDecimal(rawInput: string): {
  valid: boolean;
  error?: string;
  parsed?: ExactDecimalValue;
} {
  const cleaned = rawInput
    .toLowerCase()
    .replace(/-/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!cleaned) {
    return {
      valid: false,
      error: 'Type a number in words (e.g. "one hundred thousand" or "three comma seven five").',
    };
  }

  const tokens = cleaned.split(' ').filter(Boolean);
  let idx = 0;
  let isNegative = false;
  if (tokens[0] === 'negative' || tokens[0] === 'minus') {
    isNegative = true;
    idx = 1;
  } else if (tokens[0] === 'positive' || tokens[0] === 'plus') {
    idx = 1;
  }

  const rest = tokens.slice(idx);
  if (rest.length === 0) {
    return { valid: false, error: 'Enter number words after "negative" or "minus".' };
  }

  const sepIdx = rest.findIndex((t) => t === 'comma' || t === 'point' || t === 'dot');
  const intTokens = sepIdx >= 0 ? rest.slice(0, sepIdx) : rest;
  const fracTokens = sepIdx >= 0 ? rest.slice(sepIdx + 1) : [];

  if (intTokens.length === 0) {
    return { valid: false, error: 'Start whole-number words before "comma" or "point" (e.g. "zero comma seven five").' };
  }

  if (sepIdx >= 0 && fracTokens.length === 0) {
    return { valid: false, error: 'Add decimal digit words after "comma" or "point" (e.g. "comma five").' };
  }

  // Parse integer words cleanly with BigInt
  let total = 0n;
  let currentGroup = 0n;
  let sawDigitWord = false;

  for (const tok of intTokens) {
    if (tok === 'and') continue;
    if (tok === 'a') {
      currentGroup = 1n;
      sawDigitWord = true;
      continue;
    }
    if (tok === 'hundred') {
      if (currentGroup === 0n) currentGroup = 1n;
      currentGroup *= 100n;
      sawDigitWord = true;
      continue;
    }
    if (tok in WORD_SCALE_MAP) {
      const scaleVal = WORD_SCALE_MAP[tok];
      if (currentGroup === 0n) {
        return { valid: false, error: `Missing number before "${tok}" (e.g. write "one ${tok}").` };
      }
      total += currentGroup * scaleVal;
      currentGroup = 0n;
      sawDigitWord = true;
      continue;
    }
    if (tok in WORD_NUM_MAP) {
      currentGroup += WORD_NUM_MAP[tok];
      sawDigitWord = true;
      continue;
    }
    return {
      valid: false,
      error: `Unrecognised number word "${tok}". Use standard words like "one", "twenty-four", "hundred", "thousand", "million", "billion", "comma", or "point".`,
    };
  }

  if (!sawDigitWord) {
    return { valid: false, error: 'No valid number words found.' };
  }

  total += currentGroup;
  const intDigits = total.toString();

  // Parse fractional digit words (each word 0..9, or two-digit decimal? Require digit-by-digit for exactness, support 0..9)
  let fracDigits = '';
  for (const fTok of fracTokens) {
    if (fTok in WORD_NUM_MAP) {
      const v = WORD_NUM_MAP[fTok];
      if (v >= 0n && v <= 9n) {
        fracDigits += v.toString();
        continue;
      }
    }
    return {
      valid: false,
      error: `After "${rest[sepIdx]}", read digits individually (e.g. "seven five" instead of "${fTok}") so decimal digits stay exact.`,
    };
  }

  const zero = isParsedZero({ intDigits, fracDigits });
  return {
    valid: true,
    parsed: {
      isNegative: zero ? false : isNegative,
      intDigits,
      fracDigits,
    },
  };
}

// ============================================================================
// FORMAT EXPLORER: MISINTERPRETATION & SEPARATOR ROLE EXPLAINERS
// ============================================================================

export interface SeparatorMisreadResult {
  hasSwapRisk: boolean;
  headline: string;
  misreadFormatted?: string;
  ratioExplanation: string;
}

export function analyzeSeparatorMisreading(
  parsed: ParsedNumberLabResult,
  thousandsSep: ThousandsSeparator,
  decimalSep: DecimalSeparator,
  typedText: string
): SeparatorMisreadResult {
  const cleanTrim = typedText.trim();
  const oppDecimal: DecimalSeparator = decimalSep === 'comma' ? 'point' : 'comma';
  const oppThousands: ThousandsSeparator =
    thousandsSep === 'comma'
      ? 'point'
      : thousandsSep === 'point'
        ? 'comma'
        : oppDecimal === 'comma'
          ? 'point'
          : 'comma';

  // Case 1: Three digits after a point/comma e.g. 1,299 or 1.299
  const threeDigitMatch = cleanTrim.match(/^-?\s*(\d{1,3})([.,])(\d{3})$/);
  if (threeDigitMatch) {
    const [, head, sep, tail] = threeDigitMatch;
    const isCurrentlyThousands =
      (sep === ',' && thousandsSep === 'comma') ||
      (sep === '.' && thousandsSep === 'point');
    if (isCurrentlyThousands) {
      return {
        hasSwapRisk: true,
        headline: `If "${sep}" were misread as a decimal separator instead of thousands:`,
        misreadFormatted: `${head},${tail}`,
        ratioExplanation: `Instead of ${formatParsedWithSeparators(parsed, 'space', 'comma')}, you would get ${head},${tail} — 1 000 times smaller!`,
      };
    }
    return {
      hasSwapRisk: true,
      headline: `If "${sep}" were misread as a thousands separator instead of a decimal:`,
      misreadFormatted: `${head} ${tail}`,
      ratioExplanation: `Instead of ${formatParsedWithSeparators(parsed, 'space', 'comma')}, you would get ${head} ${tail} — 1 000 times bigger!`,
    };
  }

  // Case 2: Has both thousands separator and decimal (e.g. 1,299.50 or 1.299,50)
  if (parsed.intDigits.length >= 4 && parsed.fracDigits.length > 0) {
    const saValue = formatParsedWithSeparators(parsed, 'space', 'comma');
    const swappedExample = formatParsedWithSeparators(parsed, oppThousands, oppDecimal);
    return {
      hasSwapRisk: true,
      headline: `If a reader swaps thousands and decimal rules:`,
      misreadFormatted: swappedExample,
      ratioExplanation: `Same value (${saValue}) looks like ${swappedExample} in the opposite comma/point convention. Treating a 3-digit grouping marker as a decimal cuts the value by ~1 000×.`,
    };
  }

  // Case 3: Pure decimal (e.g. 0.75 vs 0,75)
  if (parsed.fracDigits.length > 0) {
    const opp = decimalSep === 'comma' ? 'point' : 'comma';
    return {
      hasSwapRisk: false,
      headline: `Decimal marker role (${decimalSep === 'comma' ? 'SA/European comma' : 'US/Calculator point'}):`,
      misreadFormatted: formatParsedWithSeparators(parsed, 'space', opp),
      ratioExplanation: `Here "${decimalSeparatorChar(decimalSep)}" separates ${parsed.intDigits} whole units from ${parsed.fracDigits} fractional digits. Deleting the decimal marker turns ${formatParsedWithSeparators(parsed, 'space', 'comma')} into ${formatParsedWithSeparators({ isNegative: parsed.isNegative, intDigits: (parsed.intDigits + parsed.fracDigits).replace(/^0+(?=\d)/, '') || '0', fracDigits: '' }, 'space', 'comma')} (${Math.pow(10, parsed.fracDigits.length).toLocaleString('en-ZA').replace(/,/g, ' ')}× larger).`,
    };
  }

  return {
    hasSwapRisk: false,
    headline: 'Whole-number grouping:',
    ratioExplanation:
      parsed.intDigits.length >= 4
        ? `Spaces (SA), commas (US), or points (European) group digits in threes so large whole numbers stay readable without changing the value.`
        : `Add a decimal part (like ,50) or grow past 999 to see thousands grouping and decimal separation work side by side.`,
  };
}

// ============================================================================
// IDENTIFIER & CRICKET OVER HELPERS (AREA E)
// ============================================================================

export interface FlatIdentifierParsed {
  valid: boolean;
  code: string;
  floor: string;
  unit: string;
  error?: string;
}

export function parseFlatIdentifier(raw: string): FlatIdentifierParsed {
  const digits = raw.replace(/\s+/g, '').trim();
  if (!digits) {
    return { valid: false, code: '', floor: '', unit: '', error: 'Enter a flat or room code (e.g. 1214 or 405).' };
  }
  if (!/^\d{2,6}$/.test(digits)) {
    return {
      valid: false,
      code: digits,
      floor: '',
      unit: '',
      error: 'Enter 2 to 6 digits for the building/flat code (for example 1214 or 405).',
    };
  }
  if (digits.length <= 2) {
    return { valid: true, code: digits, floor: 'Ground / 0', unit: digits };
  }
  const unit = digits.slice(-2);
  const floor = digits.slice(0, -2).replace(/^0+(?=\d)/, '') || '0';
  return { valid: true, code: digits, floor, unit };
}

export interface CricketOversParsed {
  valid: boolean;
  overs: number;
  balls: number;
  totalBalls: number;
  notation: string;
  error?: string;
}

export function parseCricketOvers(raw: string): CricketOversParsed {
  const clean = raw.trim().replace(',', '.');
  if (!clean) {
    return {
      valid: false,
      overs: 0,
      balls: 0,
      totalBalls: 0,
      notation: '0.0',
      error: 'Enter overs bowled (e.g. 10.3).',
    };
  }
  const match = clean.match(/^(\d{1,3})(?:\.(\d+))?$/);
  if (!match) {
    return {
      valid: false,
      overs: 0,
      balls: 0,
      totalBalls: 0,
      notation: clean,
      error: 'Use over.ball format such as 10.3 or 14.5.',
    };
  }
  const overs = Number(match[1]);
  const ballStr = match[2] ?? '0';
  if (ballStr.length > 1) {
    return {
      valid: false,
      overs,
      balls: 0,
      totalBalls: 0,
      notation: clean,
      error: `In cricket notation, only 1 digit (0 to 5) appears after the dot because 6 balls complete an over. "${clean}" looks like an ordinary two-decimal number.`,
    };
  }
  const balls = Number(ballStr);
  if (balls >= 6) {
    return {
      valid: false,
      overs,
      balls,
      totalBalls: 0,
      notation: clean,
      error: `"${clean}" is invalid in cricket! An over only has 6 legal balls (0 to 5 before rolling over to ${overs + 1}.0).`,
    };
  }
  const totalBalls = overs * 6 + balls;
  return {
    valid: true,
    overs,
    balls,
    totalBalls,
    notation: `${overs}.${balls}`,
  };
}

export function stepCricketOverBall(
  overs: number,
  balls: number,
  deltaBalls: number
): string {
  const nextTotal = Math.max(0, overs * 6 + balls + deltaBalls);
  const nextOvers = Math.floor(nextTotal / 6);
  const nextBalls = nextTotal % 6;
  return `${nextOvers}.${nextBalls}`;
}
