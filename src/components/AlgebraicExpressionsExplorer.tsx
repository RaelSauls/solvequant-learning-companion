import { useMemo, useRef, useState } from 'react';
import { Calculator, Info, RotateCcw } from 'lucide-react';

type NumberAnalysis = {
  value: number;
  exact: string;
  kind: 'Rational' | 'Irrational';
  sets: { name: string; belongs: boolean }[];
  fraction: string | null;
  explanation: string;
  status?: 'Undefined' | 'Indeterminate' | 'Non-real';
};

type ParsedRational = { numerator: bigint; denominator: bigint };

function gcdBigInt(a: bigint, b: bigint): bigint {
  let x = a < 0n ? -a : a;
  let y = b < 0n ? -b : b;
  while (y !== 0n) [x, y] = [y, x % y];
  return x || 1n;
}

function parseRational(text: string): ParsedRational | null {
  const fraction = text.match(/^([+-]?\d+)\/([+-]?\d+)$/);
  if (fraction) {
    const numerator = BigInt(fraction[1]);
    const denominator = BigInt(fraction[2]);
    if (denominator === 0n) return null;
    const sign = denominator < 0n ? -1n : 1n;
    const divisor = gcdBigInt(numerator, denominator);
    return { numerator: (numerator / divisor) * sign, denominator: (denominator / divisor) * sign };
  }

  const recurring = text.match(/^([+-]?)(\d*)\.(\d*)\((\d+)\)$/);
  if (recurring) {
    const sign = recurring[1] === '-' ? -1n : 1n;
    const whole = recurring[2] || '0';
    const nonRepeating = recurring[3];
    const repeating = recurring[4];
    const prefix = BigInt(whole + nonRepeating);
    const combined = BigInt(whole + nonRepeating + repeating);
    const repeatingFactor = 10n ** BigInt(repeating.length) - 1n;
    const scale = 10n ** BigInt(nonRepeating.length);
    const denominator = scale * repeatingFactor;
    const numerator = (combined - prefix) * sign;
    const divisor = gcdBigInt(numerator, denominator);
    return { numerator: numerator / divisor, denominator: denominator / divisor };
  }

  if (!/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(text)) return null;
  const negative = text.startsWith('-');
  const unsigned = text.replace(/^[+-]/, '');
  const [whole, decimal = ''] = unsigned.split('.');
  const denominator = 10n ** BigInt(decimal.length);
  const numerator = BigInt((whole || '0') + decimal) * (negative ? -1n : 1n);
  const divisor = gcdBigInt(numerator, denominator);
  return { numerator: numerator / divisor, denominator: denominator / divisor };
}

function integerNthRoot(value: bigint, degree: number): bigint | null {
  if (value < 0n || degree < 1 || degree > 12) return null;
  if (value < 2n || degree === 1) return value;
  let low = 1n;
  let high = value;
  while (low <= high) {
    const middle = (low + high) / 2n;
    const power = middle ** BigInt(degree);
    if (power === value) return middle;
    if (power < value) low = middle + 1n;
    else high = middle - 1n;
  }
  return null;
}

function formatFraction(value: ParsedRational): string {
  return value.denominator === 1n ? `${value.numerator}/1` : `${value.numerator}/${value.denominator}`;
}

function getDecimalType(kind: NumberAnalysis['kind'], rational: ParsedRational | null): string {
  if (kind === 'Irrational' || !rational) return 'Non-terminating, non-recurring decimal';
  let denominator = rational.denominator;
  while (denominator % 2n === 0n) denominator /= 2n;
  while (denominator % 5n === 0n) denominator /= 5n;
  return denominator === 1n ? 'Terminating decimal' : 'Recurring decimal';
}

function analyseInput(input: string): NumberAnalysis | null {
  const valueText = input.trim().replace(/\s+/g, '').toLowerCase();
  if (!valueText) return null;

  const division = valueText.match(/^([+-]?\d+)\/([+-]?\d+)$/);
  if (division && BigInt(division[2]) === 0n) {
    const isZeroOverZero = BigInt(division[1]) === 0n;
    return {
      value: Number.NaN,
      exact: valueText,
      kind: 'Rational',
      sets: [
        { name: 'Natural numbers', belongs: false },
        { name: 'Whole numbers', belongs: false },
        { name: 'Integers', belongs: false },
        { name: 'Rational numbers', belongs: false },
        { name: 'Irrational numbers', belongs: false },
        { name: 'Real numbers', belongs: false },
      ],
      fraction: null,
      status: isZeroOverZero ? 'Indeterminate' : 'Undefined',
      explanation: isZeroOverZero
        ? 'Zero divided by zero is indeterminate. Every number multiplied by zero gives zero, so the expression has no unique value.'
        : 'Division by zero is undefined because no number multiplied by zero can produce a non-zero numerator.',
    };
  }

  let value: number;
  let exact = valueText;
  let kind: NumberAnalysis['kind'] = 'Rational';
  let fraction: string | null = null;
  let explanation = '';
  let exactRational: ParsedRational | null = null;

  if (valueText === 'π' || valueText === 'pi') {
    value = Math.PI;
    exact = 'π';
    kind = 'Irrational';
    explanation = 'π is irrational. Its decimal expansion does not terminate or repeat, so it cannot be written as an exact fraction of two integers.';
  } else {
    let degree = 1;
    let radicandText = '';
    let rootNotation = '';

    const squareRoot = valueText.match(/^√([+-]?(?:\d+\.?\d*|\.\d+))$/) || valueText.match(/^sqrt\(([+-]?(?:\d+\.?\d*|\.\d+))\)$/);
    const indexedRoot = valueText.match(/^ⁿ√\((\d+),([+-]?(?:\d+\.?\d*|\.\d+))\)$/);
    const superscriptRoot = valueText.match(/^([²³⁴⁵⁶⁷⁸⁹])√([+-]?(?:\d+\.?\d*|\.\d+))$/);

    if (squareRoot) {
      degree = 2;
      radicandText = squareRoot[1];
      rootNotation = `√${radicandText}`;
    } else if (indexedRoot) {
      degree = Number(indexedRoot[1]);
      radicandText = indexedRoot[2];
      if (degree < 2 || degree > 12) return null;
      rootNotation = `${degree}th root of ${radicandText}`;
    } else if (superscriptRoot) {
      degree = ['²','³','⁴','⁵','⁶','⁷','⁸','⁹'].indexOf(superscriptRoot[1]) + 2;
      radicandText = superscriptRoot[2];
      rootNotation = `${superscriptRoot[1]}√${radicandText}`;
    }

    if (radicandText !== '') {
      const radicand = parseRational(radicandText);
      if (!radicand) return null;
      if (radicand.numerator < 0n && degree % 2 === 0) {
        return {
          value: Number.NaN,
          exact: rootNotation,
          kind: 'Rational',
          sets: [
            { name: 'Natural numbers', belongs: false },
            { name: 'Whole numbers', belongs: false },
            { name: 'Integers', belongs: false },
            { name: 'Rational numbers', belongs: false },
            { name: 'Irrational numbers', belongs: false },
            { name: 'Real numbers', belongs: false },
          ],
          fraction: null,
          explanation: 'An even root of a negative number is not a real number. It cannot be placed on the real number line.',
        };
      }

      const negative = radicand.numerator < 0n;
      const absNumerator = negative ? -radicand.numerator : radicand.numerator;
      const numeratorRoot = integerNthRoot(absNumerator, degree);
      const denominatorRoot = integerNthRoot(radicand.denominator, degree);
      value = negative ? -Math.pow(Number(absNumerator) / Number(radicand.denominator), 1 / degree) : Math.pow(Number(radicand.numerator) / Number(radicand.denominator), 1 / degree);
      exact = rootNotation;

      if (numeratorRoot !== null && denominatorRoot !== null) {
        exactRational = { numerator: negative ? -numeratorRoot : numeratorRoot, denominator: denominatorRoot };
        const divisor = gcdBigInt(exactRational.numerator, exactRational.denominator);
        exactRational = { numerator: exactRational.numerator / divisor, denominator: exactRational.denominator / divisor };
        value = Number(exactRational.numerator) / Number(exactRational.denominator);
        kind = 'Rational';
        fraction = formatFraction(exactRational);
        explanation = `The ${degree === 2 ? 'square root' : `${degree}th root`} is exact because both the numerator and denominator have whole-number ${degree === 2 ? 'square roots' : `${degree}th roots`}. The result is rational.`;
      } else {
        kind = 'Irrational';
        fraction = null;
        explanation = `This ${degree === 2 ? 'square root' : `${degree}th root`} cannot be expressed as an exact fraction of two integers. Its decimal expansion is non-terminating and non-repeating, so the result is irrational.`;
      }
    } else {
      exactRational = parseRational(valueText);
      if (!exactRational) return null;
      value = Number(exactRational.numerator) / Number(exactRational.denominator);
      if (!Number.isFinite(value)) return null;
      kind = 'Rational';
      fraction = formatFraction(exactRational);
      exact = valueText;
      explanation = valueText.includes('(')
        ? 'A recurring decimal is rational because its repeating pattern can be converted into an exact fraction of two integers.'
        : valueText.includes('/')
          ? 'A fraction of two integers with a non-zero denominator is a rational number.'
          : 'A terminating decimal can be written as a fraction, so it is rational.';
    }
  }

  if (!Number.isFinite(value)) return null;
  const isInteger = kind === 'Rational' && exactRational !== null && exactRational.denominator === 1n;
  const isNatural = isInteger && exactRational!.numerator > 0n;
  const isWhole = isInteger && exactRational!.numerator >= 0n;
  const sets = [
    { name: 'Natural numbers', belongs: isNatural },
    { name: 'Whole numbers', belongs: isWhole },
    { name: 'Integers', belongs: isInteger },
    { name: 'Rational numbers', belongs: kind === 'Rational' },
    { name: 'Irrational numbers', belongs: kind === 'Irrational' },
    { name: 'Real numbers', belongs: true },
  ];
  return { value, exact, kind, sets, fraction, explanation };
}
