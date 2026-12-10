import {
  extractCurrencyAndText,
  getDefaultSeparatorsForFormat,
  getEstimateBucket,
  parseNumberLabInput,
  type CurrencyPrefix,
  type DecimalSeparator,
  type EstimateBucket,
  type ThousandsSeparator,
} from '../../lib/numberLab';
import type { NumberLabPreset, NumberLabValueKind } from '../../types/cms';

export function capitalizeFirst(value: string): string {
  return value ? value.charAt(0).toUpperCase() + value.slice(1) : value;
}

export function normalizeForMatch(input: string): string {
  return input
    .replace(/[\u00A0\u202F\u2009]/g, ' ')
    .replace(/[$€]/g, '')
    .replace(/^R\s*(?=[-+\d])/i, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

export const PLACE_VALUE_STYLES: Record<
  'millions' | 'thousands' | 'units' | 'decimals',
  { active: string; inactive: string; selected: string; tag: string }
> = {
  millions: {
    active: 'bg-indigo-500/20 border-indigo-400/70 text-indigo-100',
    inactive: 'bg-[#0B172A] border-[#1E3659] text-slate-500',
    selected: 'bg-indigo-500/35 border-indigo-300 ring-2 ring-indigo-300/70 text-white',
    tag: 'text-indigo-300',
  },
  thousands: {
    active: 'bg-sky-500/20 border-sky-400/70 text-sky-100',
    inactive: 'bg-[#0B172A] border-[#1E3659] text-slate-500',
    selected: 'bg-sky-500/35 border-sky-300 ring-2 ring-sky-300/70 text-white',
    tag: 'text-sky-300',
  },
  units: {
    active: 'bg-teal-500/20 border-teal-400/70 text-teal-100',
    inactive: 'bg-[#0B172A] border-[#1E3659] text-slate-500',
    selected: 'bg-teal-500/35 border-teal-300 ring-2 ring-teal-300/70 text-white',
    tag: 'text-teal-300',
  },
  decimals: {
    active: 'bg-amber-500/20 border-amber-400/70 text-amber-100',
    inactive: 'bg-[#0B172A] border-[#1E3659] text-slate-500',
    selected: 'bg-amber-500/35 border-amber-300 ring-2 ring-amber-300/70 text-white',
    tag: 'text-amber-300',
  },
};

export function getPresetInitialControls(preset: NumberLabPreset): {
  typedText: string;
  thousandsSep: ThousandsSeparator;
  decimalSep: DecimalSeparator;
  currency: CurrencyPrefix;
  unitSuffix: string;
  valueKind: NumberLabValueKind;
} {
  const { currency, unitSuffix, numberText } = extractCurrencyAndText(
    preset.text
  );
  const { thousandsSep, decimalSep } = getDefaultSeparatorsForFormat(
    preset.writtenIn
  );
  return {
    typedText: numberText,
    thousandsSep,
    decimalSep,
    currency,
    unitSuffix: preset.unitLabel || unitSuffix,
    valueKind: preset.valueKind || 'amount',
  };
}

export function getPresetTrueBucket(preset: NumberLabPreset): EstimateBucket {
  const { numberText } = extractCurrencyAndText(preset.text);
  const { thousandsSep, decimalSep } = getDefaultSeparatorsForFormat(
    preset.writtenIn
  );
  const parsed = parseNumberLabInput(numberText, thousandsSep, decimalSep);
  return getEstimateBucket(parsed);
}
