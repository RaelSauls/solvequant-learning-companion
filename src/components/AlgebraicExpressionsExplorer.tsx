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

  // Recurring decimal notation: 0.(3), 1.2(3), 0.12(45).
  // Digits in parentheses are the repeating block.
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

  // Handle division by zero explicitly before rational parsing.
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


type ExpressionValue = {
  value: number;
  rational: ParsedRational | null;
  key: string;
  radical?: { degree: number; radicand: ParsedRational };
};

function normaliseRational(numerator: bigint, denominator: bigint): ParsedRational {
  if (denominator === 0n) throw new Error('DIV_ZERO');
  const sign = denominator < 0n ? -1n : 1n;
  const divisor = gcdBigInt(numerator, denominator);
  return { numerator: (numerator / divisor) * sign, denominator: (denominator / divisor) * sign };
}

function addRational(a: ParsedRational, b: ParsedRational): ParsedRational {
  return normaliseRational(a.numerator * b.denominator + b.numerator * a.denominator, a.denominator * b.denominator);
}
function subtractRational(a: ParsedRational, b: ParsedRational): ParsedRational {
  return normaliseRational(a.numerator * b.denominator - b.numerator * a.denominator, a.denominator * b.denominator);
}
function multiplyRational(a: ParsedRational, b: ParsedRational): ParsedRational {
  return normaliseRational(a.numerator * b.numerator, a.denominator * b.denominator);
}
function divideRational(a: ParsedRational, b: ParsedRational): ParsedRational {
  if (b.numerator === 0n) throw new Error(a.numerator === 0n ? 'INDETERMINATE' : 'DIV_ZERO');
  return normaliseRational(a.numerator * b.denominator, a.denominator * b.numerator);
}

function expressionResult(input: string): NumberAnalysis | null {
  const compact = input.trim().replace(/\s+/g, '').replace(/pi/gi, 'π')
    .replace(/ⁿ√\((\d+),([^()]+)\)/g, 'root($1,$2)')
    .replace(/√/g, 'sqrt')
    .replace(/sqrt([+-]?(?:\d+(?:\.\d+)?|\.\d+))/g, 'sqrt($1)');
  if (!compact) return null;

  const tokens = compact.match(/(?:\d+\.\d*\(\d+\)|\.\d+\(\d+\)|\d+\.\d+|\d+\.?|\.\d+|π|sqrt|root|[()+\-*/^,])/g);
  if (!tokens || tokens.join('') !== compact) return null;
  let position = 0;
  const peek = () => tokens[position];
  const take = () => tokens[position++];

  const parsePrimary = (): ExpressionValue => {
    const token = take();
    if (!token) throw new Error('INVALID');
    if (token === '+') return parsePrimary();
    if (token === '-') {
      const item = parsePrimary();
      return {
        value: -item.value,
        rational: item.rational ? normaliseRational(-item.rational.numerator, item.rational.denominator) : null,
        key: `(-${item.key})`,
        radical: item.radical
      };
    }
    if (token === '(') {
      const item = parseAdditive();
      if (take() !== ')') throw new Error('INVALID');
      return item;
    }
    if (token === 'π') return { value: Math.PI, rational: null, key: 'π' };
    if (token === 'sqrt' || token === 'root') {
      if (take() !== '(') throw new Error('INVALID');
      let degree = 2;
      if (token === 'root') {
        const degreeToken = take();
        if (!degreeToken || !/^\d+$/.test(degreeToken) || take() !== ',') throw new Error('INVALID');
        degree = Number(degreeToken);
        if (degree < 2 || degree > 12) throw new Error('INVALID');
      }
      const radicand = parseAdditive();
      if (take() !== ')') throw new Error('INVALID');
      if (radicand.value < 0 && degree % 2 === 0) throw new Error('NON_REAL');
      if (radicand.rational) {
        const negative = radicand.rational.numerator < 0n;
        const absNumerator = negative ? -radicand.rational.numerator : radicand.rational.numerator;
        const nr = integerNthRoot(absNumerator, degree);
        const dr = integerNthRoot(radicand.rational.denominator, degree);
        const value = negative
          ? -Math.pow(Number(absNumerator) / Number(radicand.rational.denominator), 1 / degree)
          : Math.pow(Number(radicand.rational.numerator) / Number(radicand.rational.denominator), 1 / degree);
        if (nr !== null && dr !== null) {
          const rational = normaliseRational(negative ? -nr : nr, dr);
          return { value: Number(rational.numerator) / Number(rational.denominator), rational, key: `root${degree}(${radicand.key})` };
        }
        return { value, rational: null, key: `root${degree}(${radicand.key})`, radical: { degree, radicand: radicand.rational } };
      }
      return { value: Math.sign(radicand.value) * Math.pow(Math.abs(radicand.value), 1 / degree), rational: null, key: `root${degree}(${radicand.key})` };
    }
    const rational = parseRational(token);
    if (!rational) throw new Error('INVALID');
    return { value: Number(rational.numerator) / Number(rational.denominator), rational, key: token };
  };

  const parsePower = (): ExpressionValue => {
    let left = parsePrimary();
    if (peek() === '^') {
      take();
      const right = parseUnary();
      if (!right.rational || right.rational.denominator !== 1n) throw new Error('INVALID');
      const exponent = Number(right.rational.numerator);
      if (!Number.isInteger(exponent) || Math.abs(exponent) > 100) throw new Error('INVALID');
      if (left.value === 0 && exponent < 0) throw new Error('DIV_ZERO');
      const value = Math.pow(left.value, exponent);
      let rational: ParsedRational | null = null;
      if (left.rational) {
        if (exponent >= 0) rational = normaliseRational(left.rational.numerator ** BigInt(exponent), left.rational.denominator ** BigInt(exponent));
        else rational = normaliseRational(left.rational.denominator ** BigInt(-exponent), left.rational.numerator ** BigInt(-exponent));
      } else if (exponent === 0) rational = { numerator: 1n, denominator: 1n };
      else if (left.radical && exponent === left.radical.degree) rational = left.radical.radicand;
      left = { value, rational, key: `(${left.key}^${exponent})` };
    }
    return left;
  };

  const parseUnary = (): ExpressionValue => {
    if (peek() === '+') {
      take();
      return parseUnary();
    }
    if (peek() === '-') {
      take();
      const item = parseUnary();
      return {
        value: -item.value,
        rational: item.rational ? normaliseRational(-item.rational.numerator, item.rational.denominator) : null,
        key: `(-${item.key})`,
        radical: item.radical
      };
    }
    return parsePower();
  };

  const parseMultiplicative = (): ExpressionValue => {
    let left = parseUnary();
    while (peek() === '*' || peek() === '/' || peek() === '(' || peek() === 'sqrt' || peek() === 'root' || peek() === 'π' || (peek() !== undefined && /^(?:\d|\.)/.test(peek()!))) {
      const explicitOperator = peek() === '*' || peek() === '/';
      const operator = explicitOperator ? take() : '*';
      const right = parseUnary();
      if (operator === '/' && right.value === 0) throw new Error(left.value === 0 ? 'INDETERMINATE' : 'DIV_ZERO');
      let rational: ParsedRational | null = null;
      if (left.rational && right.rational) {
        rational = operator === '*' ? multiplyRational(left.rational, right.rational) : divideRational(left.rational, right.rational);
      } else if ((operator === '*' && (left.value === 0 || right.value === 0)) || (operator === '/' && left.value === 0 && right.value !== 0)) {
        rational = { numerator: 0n, denominator: 1n };
      } else if (left.key === right.key && operator === '/') {
        rational = { numerator: 1n, denominator: 1n };
      } else if (operator === '*' && left.radical && left.key === right.key && left.radical.degree === 2) {
        rational = left.radical.radicand;
      }
      left = {
        value: operator === '*' ? left.value * right.value : left.value / right.value,
        rational,
        key: `(${left.key}${operator}${right.key})`
      };
    }
    return left;
  };

  const parseAdditive = (): ExpressionValue => {
    let left = parseMultiplicative();
    while (peek() === '+' || peek() === '-') {
      const operator = take();
      const right = parseMultiplicative();
      let rational: ParsedRational | null = null;
      if (left.rational && right.rational) rational = operator === '+' ? addRational(left.rational, right.rational) : subtractRational(left.rational, right.rational);
      else if (left.key === right.key) rational = { numerator: operator === '-' ? 0n : 2n, denominator: 1n };
      left = {
        value: operator === '+' ? left.value + right.value : left.value - right.value,
        rational,
        key: `(${left.key}${operator}${right.key})`
      };
    }
    return left;
  };

  try {
    const evaluated = parseAdditive();
    if (position !== tokens.length || !Number.isFinite(evaluated.value)) return null;
    const rational = evaluated.rational;
    const kind: NumberAnalysis['kind'] = rational ? 'Rational' : 'Irrational';
    const value = evaluated.value;
    const isInteger = Boolean(rational && rational.denominator === 1n);
    const isNatural = Boolean(isInteger && rational!.numerator > 0n);
    const isWhole = Boolean(isInteger && rational!.numerator >= 0n);
    const sets = [
      { name: 'Natural numbers', belongs: isNatural },
      { name: 'Whole numbers', belongs: isWhole },
      { name: 'Integers', belongs: isInteger },
      { name: 'Rational numbers', belongs: kind === 'Rational' },
      { name: 'Irrational numbers', belongs: kind === 'Irrational' },
      { name: 'Real numbers', belongs: true }
    ];
    const exact = input.trim();
    return {
      value, exact, kind, sets,
      fraction: rational ? formatFraction(rational) : null,
      explanation: rational
        ? `The expression evaluates to ${formatFraction(rational)}. Its exact result can be expressed as a fraction of two integers, so it is rational.`
        : 'The expression has a real value that cannot be expressed as an exact fraction of two integers, so the result is irrational.'
    };
  } catch (error) {
    const reason = error instanceof Error ? error.message : 'INVALID';
    if (reason !== 'NON_REAL' && reason !== 'DIV_ZERO' && reason !== 'INDETERMINATE') return null;
    const status: NumberAnalysis['status'] = reason === 'NON_REAL' ? 'Non-real' : reason === 'INDETERMINATE' ? 'Indeterminate' : 'Undefined';
    return {
      value: Number.NaN, exact: input.trim(), kind: 'Rational',
      sets: [
        { name: 'Natural numbers', belongs: false },
        { name: 'Whole numbers', belongs: false },
        { name: 'Integers', belongs: false },
        { name: 'Rational numbers', belongs: false },
        { name: 'Irrational numbers', belongs: false },
        { name: 'Real numbers', belongs: false }
      ],
      fraction: null, status,
      explanation: reason === 'NON_REAL'
        ? 'An even root of a negative number is not a real number. The expression therefore has a non-real result.'
        : reason === 'INDETERMINATE'
          ? 'Zero divided by zero is indeterminate because there is no unique value for the expression.'
          : 'The expression is undefined because it requires division by zero.'
    };
  }
}

function getSetExplanation(setName: string, kind: NumberAnalysis['kind']): string {
  switch (setName) {
    case 'Natural numbers':
      return 'It is a counting number starting at 1: 1, 2, 3, 4, …';
    case 'Whole numbers':
      return 'It includes all natural numbers and zero: 0, 1, 2, 3, 4, …';
    case 'Integers':
      return 'It includes all whole numbers and their negative counterparts: …, −3, −2, −1, 0, 1, 2, 3, …';
    case 'Rational numbers':
      return 'It includes all integers, as well as fractions and terminating or recurring decimals. Every rational number can be written as a/b, where a and b are integers and b is not zero.';
    case 'Irrational numbers':
      return 'It cannot be expressed as a fraction of two integers; its decimal expansion is non-terminating and non-repeating.';
    case 'Real numbers':
      return 'It has a position on the real number line.';
    default:
      return kind === 'Rational' ? 'It can be expressed as a fraction of two integers.' : 'It cannot be expressed as a fraction of two integers.';
  }
}

export default function AlgebraicExpressionsExplorer() {
  const [entry, setEntry] = useState('');
  const [decimalPlaces, setDecimalPlaces] = useState(2);
  const [selectedSet, setSelectedSet] = useState('Real numbers');
  const inputRef = useRef<HTMLInputElement>(null);
  const result = useMemo(() => analyseInput(entry) ?? expressionResult(entry), [entry]);
  const isReal = Boolean(result && Number.isFinite(result.value));
  const decimalValue = isReal ? result!.value.toFixed(10) : null;
  const roundedValue = isReal ? result!.value.toFixed(decimalPlaces) : null;
  const decimalType = isReal ? getDecimalType(result!.kind, result!.kind === 'Rational' ? parseRational(result!.fraction ?? '') : null) : null;

  const insertAtCursor = (text: string) => {
    const input = inputRef.current;
    if (!input) {
      setEntry((current) => `${current}${text}`);
      return;
    }
    const start = input.selectionStart ?? entry.length;
    const end = input.selectionEnd ?? entry.length;
    const next = `${entry.slice(0, start)}${text}${entry.slice(end)}`;
    setEntry(next);
    requestAnimationFrame(() => {
      input.focus();
      input.setSelectionRange(start + text.length, start + text.length);
    });
  };

  return (
    <div className="w-full rounded-2xl border border-[#233B61] bg-[#0F1E36] p-4 sm:p-6 flex flex-col gap-5">
      <section className="rounded-xl border border-[#233B61] bg-[#0B172A] p-3 sm:p-5 flex flex-col gap-3">
        <div>
          <p className="text-[11px] uppercase tracking-wide font-semibold text-teal-300">Explore first</p>
          <h3 className="mt-1 text-xl font-bold text-white">The Real Number System</h3>
          <p className="mt-1 text-sm text-slate-300">Each inner set is contained in the set around it. Select a region to explore it, or enter a number below to see every set it belongs to.</p>
        </div>
        <div className="w-full overflow-x-auto">
          <svg viewBox="0 0 700 550" role="img" aria-label="Real numbers contain rational and irrational numbers. Rational numbers contain integers, integers contain whole numbers, and whole numbers contain natural numbers." className="block w-full min-w-[320px] h-auto">
            <circle cx="350" cy="275" r="275" fill="#142847" fillOpacity={isReal ? 0.98 : 1} stroke={isReal ? "#FDE047" : "#64748B"} strokeWidth={isReal ? 7 : 3}
              className="cursor-pointer" onClick={() => setSelectedSet('Real numbers')} />
            <text x="350" y="28" fill="#E2E8F0" fontSize="17" fontWeight="700" textAnchor="middle" pointerEvents="none">REAL NUMBERS</text>

            <circle cx="258" cy="235" r="166" fill={result?.sets.find(s => s.name === 'Rational numbers')?.belongs && isReal ? '#DC2626' : '#164E63'}
              fillOpacity={result?.sets.find(s => s.name === 'Rational numbers')?.belongs && isReal ? 0.96 : 0.45}
              stroke={result?.sets.find(s => s.name === 'Rational numbers')?.belongs && isReal ? '#FCA5A5' : '#38BDF8'}
              strokeWidth={result?.sets.find(s => s.name === 'Rational numbers')?.belongs && isReal ? 7 : 2.5}
              className="cursor-pointer" role="button" tabIndex={0} aria-label="Explore rational numbers"
              onClick={() => setSelectedSet('Rational numbers')}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setSelectedSet('Rational numbers'); }} />
            <text x="258" y="91" fill="#BAE6FD" fontSize="15" fontWeight="700" textAnchor="middle" pointerEvents="none">RATIONAL</text>
            <text x="258" y="106" fill="#BAE6FD" fontSize="10" textAnchor="middle" pointerEvents="none">25, −73, ½, −¾</text>
            <text x="258" y="121" fill="#BAE6FD" fontSize="10" textAnchor="middle" pointerEvents="none">0.75, 0.(3)</text>

            <circle cx="258" cy="246" r="119" fill={result?.sets.find(s => s.name === 'Integers')?.belongs && isReal ? '#DC2626' : '#1D4ED8'}
              fillOpacity={result?.sets.find(s => s.name === 'Integers')?.belongs && isReal ? 0.96 : 0.38}
              stroke={result?.sets.find(s => s.name === 'Integers')?.belongs && isReal ? '#FCA5A5' : '#60A5FA'}
              strokeWidth={result?.sets.find(s => s.name === 'Integers')?.belongs && isReal ? 7 : 2.5}
              className="cursor-pointer" role="button" tabIndex={0} aria-label="Explore integers"
              onClick={() => setSelectedSet('Integers')}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setSelectedSet('Integers'); }} />
            <text x="258" y="151" fill="#DBEAFE" fontSize="14" fontWeight="700" textAnchor="middle" pointerEvents="none">INTEGERS</text>
            <text x="258" y="168" fill="#DBEAFE" fontSize="10" textAnchor="middle" pointerEvents="none">−3, −2, −1, 0, 1, 2, 3</text>

            <circle cx="258" cy="267" r="76" fill={result?.sets.find(s => s.name === 'Whole numbers')?.belongs && isReal ? '#DC2626' : '#0F766E'}
              fillOpacity={result?.sets.find(s => s.name === 'Whole numbers')?.belongs && isReal ? 0.96 : 0.5}
              stroke={result?.sets.find(s => s.name === 'Whole numbers')?.belongs && isReal ? '#FCA5A5' : '#2DD4BF'}
              strokeWidth={result?.sets.find(s => s.name === 'Whole numbers')?.belongs && isReal ? 7 : 2.5}
              className="cursor-pointer" role="button" tabIndex={0} aria-label="Explore whole numbers"
              onClick={() => setSelectedSet('Whole numbers')}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setSelectedSet('Whole numbers'); }} />
            <text x="258" y="216" fill="#CCFBF1" fontSize="12" fontWeight="700" textAnchor="middle" pointerEvents="none">WHOLE</text>
            <text x="258" y="232" fill="#CCFBF1" fontSize="10" textAnchor="middle" pointerEvents="none">0, 1, 2, 3</text>

            <circle cx="258" cy="300" r="39" fill={result?.sets.find(s => s.name === 'Natural numbers')?.belongs && isReal ? '#DC2626' : '#166534'}
              fillOpacity={result?.sets.find(s => s.name === 'Natural numbers')?.belongs && isReal ? 0.98 : 0.75}
              stroke={result?.sets.find(s => s.name === 'Natural numbers')?.belongs && isReal ? '#FCA5A5' : '#86EFAC'}
              strokeWidth={result?.sets.find(s => s.name === 'Natural numbers')?.belongs && isReal ? 7 : 2.5}
              className="cursor-pointer" role="button" tabIndex={0} aria-label="Explore natural numbers"
              onClick={() => setSelectedSet('Natural numbers')}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setSelectedSet('Natural numbers'); }} />
            <text x="258" y="296" fill="#DCFCE7" fontSize="9" fontWeight="700" textAnchor="middle" pointerEvents="none">NATURAL</text>
            <text x="258" y="310" fill="#DCFCE7" fontSize="10" textAnchor="middle" pointerEvents="none">1, 2, 3</text>

            <circle cx="510" cy="236" r="77" fill={result?.sets.find(s => s.name === 'Irrational numbers')?.belongs && isReal ? '#DC2626' : '#713F12'}
              fillOpacity={result?.sets.find(s => s.name === 'Irrational numbers')?.belongs && isReal ? 0.96 : 0.55}
              stroke={result?.sets.find(s => s.name === 'Irrational numbers')?.belongs && isReal ? '#FCA5A5' : '#F59E0B'}
              strokeWidth={result?.sets.find(s => s.name === 'Irrational numbers')?.belongs && isReal ? 7 : 2.5}
              className="cursor-pointer" role="button" tabIndex={0} aria-label="Explore irrational numbers"
              onClick={() => setSelectedSet('Irrational numbers')}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') setSelectedSet('Irrational numbers'); }} />
            <text x="510" y="220" fill="#FDE68A" fontSize="13" fontWeight="700" textAnchor="middle" pointerEvents="none">IRRATIONAL</text>
            <text x="510" y="239" fill="#FDE68A" fontSize="12" textAnchor="middle" pointerEvents="none">√2, π, √3</text>

                      </svg>
        </div>
        {isReal && !result?.status && (
          <div className="rounded-lg border border-yellow-400/50 bg-yellow-300/10 px-3 py-2 text-xs leading-relaxed text-yellow-100">
            <span className="font-semibold">{result.exact} belongs to:</span> {result.sets.filter(s => s.belongs).map(s => s.name).join(', ')}. The red regions show every set that contains this number.
          </div>
        )}
        {result?.status && (
          <div className="rounded-lg border border-amber-500/50 bg-amber-500/10 px-3 py-2 text-xs leading-relaxed text-amber-200">
            {result.status === 'Undefined' ? `${result.exact} is undefined. Division by zero has no defined result, so this expression is not a number and does not belong to any of the real-number sets.` : result.status === 'Indeterminate' ? `${result.exact} is indeterminate. It has no unique value and does not belong to any of the real-number sets.` : `${result.exact} is not a real number, so it cannot be placed in any of the real-number sets.`}
          </div>
        )}
        <div className="flex flex-wrap gap-2">
          {['Natural numbers', 'Whole numbers', 'Integers', 'Rational numbers', 'Irrational numbers', 'Real numbers'].map((name) => (
            <button key={name} type="button" onClick={() => setSelectedSet(name)}
              className={`rounded-full border px-3 py-1.5 text-xs transition-colors ${selectedSet === name ? 'border-teal-300 bg-teal-400/15 text-teal-200' : 'border-[#2A4773] bg-[#142847] text-slate-300 hover:border-teal-400'}`}>
              {name}
            </button>
          ))}
        </div>
        <div className="rounded-lg border border-[#2A4773] bg-[#142847] p-3">
          <p className="text-sm font-semibold text-white">{selectedSet}</p>
          <p className="mt-1 text-xs leading-relaxed text-slate-300">
            {selectedSet === 'Natural numbers' && 'Positive counting numbers: 1, 2, 3, 4, …'}
            {selectedSet === 'Whole numbers' && 'Natural numbers together with zero: 0, 1, 2, 3, 4, …'}
            {selectedSet === 'Integers' && 'Whole numbers and their negative counterparts: …, −3, −2, −1, 0, 1, 2, 3, …'}
            {selectedSet === 'Rational numbers' && 'All natural numbers, whole numbers, integers, fractions, and terminating or recurring decimals that can be written as a/b, where a and b are integers and b is not zero. Examples: 25, −73, ½, −¾, 0.75, 0.(3). A number such as 1/3 sits in the rational-only part because it is not an integer.'}
            {selectedSet === 'Irrational numbers' && 'Numbers that cannot be written as a fraction of two integers. Their decimal expansions do not terminate or repeat. Examples: √2, π, √3.'}
            {selectedSet === 'Real numbers' && 'All rational and irrational numbers. Every real number has a position on the number line.'}
          </p>
          {result && isReal && !result.status && (
            <>
              <p className="mt-2 text-xs font-medium text-teal-200">
                Your entry {result.exact} {result.sets.find(s => s.name === selectedSet)?.belongs ? 'belongs to' : 'does not belong to'} this set.
              </p>
              <p className="mt-1 text-xs text-teal-100">Belongs to: {result.sets.filter(s => s.belongs).map(s => s.name.replace(' numbers', '')).join(' → ')}.</p>
            </>
          )}
        </div>
        <p className="text-[11px] text-slate-400">Red highlights show the number's membership. Sets that do not contain the number remain in their original colours.</p>
      </section>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Calculator className="h-5 w-5 text-teal-300" aria-hidden="true" />
          <h3 className="text-base font-semibold text-white">Explore the real number system</h3>
        </div>
        <button type="button" onClick={() => setEntry('')} className="inline-flex items-center gap-1.5 rounded-lg border border-[#2A4773] bg-[#142847] px-3 py-1.5 text-xs text-slate-300 hover:text-white cursor-pointer">
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" /> Reset
        </button>
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="algebraic-number-input" className="text-sm font-medium text-slate-200">Enter a number or expression</label>
        <input
          ref={inputRef}
          id="algebraic-number-input"
          type="text"
          value={entry}
          onChange={(event) => setEntry(event.target.value)}
          placeholder="Enter a number or expression"
          autoComplete="off"
          spellCheck={false}
          className="w-full rounded-xl border border-[#2A4773] bg-[#0B172A] px-4 py-3 text-lg text-white placeholder:text-slate-500 outline-none focus:border-teal-400"
        />
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => insertAtCursor('√')} className="rounded-lg border border-[#2A4773] bg-[#142847] px-3 py-2 text-sm font-medium text-sky-200 hover:border-teal-400 hover:text-white cursor-pointer" aria-label="Insert square root">√</button>
          <button type="button" onClick={() => insertAtCursor('ⁿ√(')} className="rounded-lg border border-[#2A4773] bg-[#142847] px-3 py-2 text-sm font-medium text-sky-200 hover:border-teal-400 hover:text-white cursor-pointer" aria-label="Insert nth root">ⁿ√</button>
          <button type="button" onClick={() => insertAtCursor('π')} className="rounded-lg border border-[#2A4773] bg-[#142847] px-3 py-2 text-sm font-medium text-sky-200 hover:border-teal-400 hover:text-white cursor-pointer" aria-label="Insert pi">π</button>
        </div>
        <div className="flex flex-col gap-1">
          <p className="text-sm text-slate-300">For an nth root, enter the index and number inside the brackets, separated by a comma. Example: ⁿ√(3,8) means the cube root of 8.</p>
          <p className="text-sm text-slate-300">For a recurring decimal, put the repeating digits in brackets. Examples: 0.(3) means 0.333… and 1.2(3) means 1.2333…</p>
          <p className="text-sm text-slate-300">For powers, use ^ before the exponent. Examples: 3^2 means 3 squared (3 × 3) and 3^3 means 3 cubed (3 × 3 × 3).</p>
        </div>
      </div>

      {result ? (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <section className="rounded-xl border border-[#233B61] bg-[#0B172A] p-4 flex flex-col gap-3">
              <div>
                <p className="text-[11px] uppercase tracking-wide font-semibold text-slate-400">Number classification</p>
                <p className="mt-1 text-3xl font-bold text-white">{result.exact}</p>
                {result.status
                  ? <p className="mt-1 text-sm font-medium text-amber-300">{result.status}</p>
                  : isReal
                    ? <p className="mt-1 text-sm text-slate-300">{result.kind} number</p>
                    : <p className="mt-1 text-sm font-medium text-amber-300">Not a real number</p>}
              </div>
              {!result.status && <div className="border-t border-[#233B61] pt-3">
                <p className="mb-2 text-xs font-semibold text-slate-300">Number sets</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-3 gap-y-2">
                  {result.sets.map((set) => (
                    <div key={set.name} className="flex items-center justify-between gap-2 text-xs">
                      <span className="text-slate-300">{set.name}</span>
                      <span className={set.belongs ? 'font-semibold text-emerald-300' : 'text-slate-500'}>{set.belongs ? 'Yes' : 'No'}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-4 border-t border-[#233B61] pt-3">
                  <p className="mb-2 text-xs font-semibold text-slate-300">Why it belongs to these sets</p>
                  <div className="flex flex-col gap-2">
                    {result.sets.filter((set) => set.belongs).map((set) => (
                      <div key={set.name} className="text-xs leading-relaxed">
                        <span className="font-semibold text-emerald-300">{set.name}:</span>{' '}
                        <span className="text-slate-300">{getSetExplanation(set.name, result.kind)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>}
            </section>

            <section className="rounded-xl border border-[#233B61] bg-[#0B172A] p-4 flex flex-col gap-3">
              <div>
                <p className="text-[11px] uppercase tracking-wide font-semibold text-slate-400">Decimal approximation</p>
                <p className="mt-1 text-2xl font-bold font-mono tabular-nums text-white">{result.status ? 'Not defined' : decimalValue ?? 'Not defined in the real numbers'}</p>
                {!result.status && isReal && decimalType && (
                  <p className="mt-1 text-xs font-medium text-teal-300">{decimalType}</p>
                )}
                {!result.status && isReal && (
                  <div className="mt-3 rounded-lg bg-[#142847] p-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label htmlFor="decimal-places" className="text-xs font-medium text-slate-300">Round to decimal places</label>
                      <select
                        id="decimal-places"
                        value={decimalPlaces}
                        onChange={(event) => setDecimalPlaces(Number(event.target.value))}
                        className="rounded-md border border-[#2A4773] bg-[#0B172A] px-2 py-1.5 text-sm text-white outline-none focus:border-teal-400"
                      >
                        {Array.from({ length: 11 }, (_, index) => (
                          <option key={index} value={index}>{index}</option>
                        ))}
                      </select>
                    </div>
                    <p className="mt-2 text-xs text-slate-400">Rounded result</p>
                    <p className="mt-1 text-xl font-bold font-mono tabular-nums text-teal-300">{roundedValue}</p>
                  </div>
                )}
              </div>
              <div className="border-t border-[#233B61] pt-3">
                <p className="text-xs font-semibold text-slate-300">Fraction form</p>
                <p className="mt-1 text-lg font-semibold text-white">{result.fraction ?? 'No exact fraction'}</p>
                <p className="mt-2 text-xs leading-relaxed text-slate-400">{result.explanation}</p>
              </div>
            </section>
          </div>


        </>
      ) : (
        <div className="flex items-start gap-2 rounded-xl border border-amber-400/20 bg-amber-400/5 p-4 text-sm text-amber-200">
          <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <p>That entry isn't supported yet. Check the expression format. Supported entries include numbers, fractions, recurring decimals, roots, π, brackets and combinations of +, −, ×, ÷ and powers.</p>
        </div>
      )}
    </div>
  );
}
