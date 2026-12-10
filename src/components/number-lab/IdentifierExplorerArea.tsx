import { useMemo, useState } from 'react';
import {
  Building2,
  CheckCircle2,
  CircleDot,
  Info,
  PlusCircle,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import {
  parseCricketOvers,
  parseFlatIdentifier,
  stepCricketOverBall,
} from '../../lib/numberLab';

interface IdentifierExplorerAreaProps {
  teacherMode: boolean;
  onPinIdentifierExample?: (opts: {
    title: string;
    context: string;
    text: string;
    unitLabel: string;
    explanation: string;
  }) => void;
}

export default function IdentifierExplorerArea({
  teacherMode,
  onPinIdentifierExample,
}: IdentifierExplorerAreaProps) {
  const [subTab, setSubTab] = useState<'flat' | 'cricket' | 'compare'>('flat');

  // --- Building / Flat Numbers state ---
  const [flatInput, setFlatInput] = useState('1214');
  const [floorGuess, setFloorGuess] = useState('');
  const [unitGuess, setUnitGuess] = useState('');
  const [flatGuessFeedback, setFlatGuessFeedback] = useState<string | null>(
    null
  );
  const [flatArithMsg, setFlatArithMsg] = useState<string | null>(null);

  // --- Cricket Overs state ---
  const [cricketInput, setCricketInput] = useState('10.3');
  const [ballsPredict, setBallsPredict] = useState('');
  const [cricketCheckMsg, setCricketCheckMsg] = useState<string | null>(null);

  // --- Custom Identifier comparison state ---
  const [customLabel, setCustomLabel] = useState('Student Locker #204');
  const [customCode, setCustomCode] = useState('204');
  const [customMeaning, setCustomMeaning] = useState(
    'Corridor 2, Locker 04 — identifies a specific locker, not 204 lockers.'
  );
  const [customArithWarn, setCustomArithWarn] = useState<string | null>(null);

  const flatParsed = useMemo(() => parseFlatIdentifier(flatInput), [flatInput]);
  const cricketParsed = useMemo(
    () => parseCricketOvers(cricketInput),
    [cricketInput]
  );

  const handleCheckFlatGuess = () => {
    if (!flatParsed.valid) return;
    const normFloor = floorGuess.trim().replace(/^0+(?=\d)/, '') || '0';
    const normUnit = unitGuess.trim().padStart(2, '0');
    const targetFloor = flatParsed.floor;
    const targetUnit = flatParsed.unit;
    const floorOk =
      floorGuess.trim() !== '' &&
      (normFloor === targetFloor ||
        floorGuess.trim().toLowerCase() === targetFloor.toLowerCase());
    const unitOk =
      unitGuess.trim() !== '' &&
      (normUnit === targetUnit ||
        unitGuess.trim().replace(/^0+/, '') === targetUnit.replace(/^0+/, ''));

    if (floorOk && unitOk) {
      setFlatGuessFeedback(
        `Correct! Flat ${flatParsed.code} means Floor ${flatParsed.floor}, Unit ${flatParsed.unit}.`
      );
    } else {
      setFlatGuessFeedback(
        `Not quite. In "${flatParsed.code}", the last two digits (${flatParsed.unit}) give the unit number and the leading digit(s) (${flatParsed.floor}) give the floor.`
      );
    }
  };

  const handleCheckTotalBalls = () => {
    if (!cricketParsed.valid) return;
    const entered = Number(ballsPredict.trim());
    if (!Number.isFinite(entered) || ballsPredict.trim() === '') {
      setCricketCheckMsg('Enter a whole number of legal balls first.');
      return;
    }
    if (entered === cricketParsed.totalBalls) {
      setCricketCheckMsg(
        `Correct! ${cricketParsed.overs} overs × 6 balls + ${cricketParsed.balls} balls = ${cricketParsed.totalBalls} legal balls.`
      );
    } else {
      setCricketCheckMsg(
        `Check carefully: each completed over has 6 legal balls (not 10!). So ${cricketParsed.overs} × 6 + ${cricketParsed.balls} = ${cricketParsed.totalBalls} legal balls.`
      );
    }
  };

  return (
    <div className="p-3.5 sm:p-5 flex flex-col gap-4">
      {/* Sub-navigation */}
      <div className="bg-[#102038] border border-[#233B61] rounded-xl p-3 flex flex-wrap items-center justify-between gap-2">
        <div
          role="tablist"
          aria-label="Identifier scenarios"
          className="flex flex-wrap items-center gap-2"
        >
          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'flat'}
            onClick={() => setSubTab('flat')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border cursor-pointer ${
              subTab === 'flat'
                ? 'bg-amber-500/20 border-amber-400 text-amber-100'
                : 'bg-[#0B172A] border-[#233E66] text-slate-300 hover:text-white'
            }`}
          >
            <Building2 className="w-4 h-4 text-amber-300" aria-hidden="true" />
            <span>Building / Flat Numbers (1214)</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'cricket'}
            onClick={() => setSubTab('cricket')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border cursor-pointer ${
              subTab === 'cricket'
                ? 'bg-teal-500/20 border-teal-400 text-teal-100'
                : 'bg-[#0B172A] border-[#233E66] text-slate-300 hover:text-white'
            }`}
          >
            <CircleDot className="w-4 h-4 text-teal-300" aria-hidden="true" />
            <span>Cricket Overs (10.3)</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'compare'}
            onClick={() => setSubTab('compare')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border cursor-pointer ${
              subTab === 'compare'
                ? 'bg-sky-500/20 border-sky-400 text-sky-100'
                : 'bg-[#0B172A] border-[#233E66] text-slate-300 hover:text-white'
            }`}
          >
            <Info className="w-4 h-4 text-sky-300" aria-hidden="true" />
            <span>Quantity vs Identifier + Custom Builder</span>
          </button>
        </div>
      </div>

      {subTab === 'flat' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Left: Flat Input & Interactive Identification */}
          <div className="lg:col-span-6 bg-[#102038] border border-[#233B61] rounded-xl p-4 flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2">
              <h4 className="text-sm font-semibold text-white">
                Building &amp; Flat Numbers as Identifiers
              </h4>
              <div className="flex items-center gap-1.5">
                {['1214', '1402', '405'].map((sample) => (
                  <button
                    key={sample}
                    type="button"
                    onClick={() => {
                      setFlatInput(sample);
                      setFloorGuess('');
                      setUnitGuess('');
                      setFlatGuessFeedback(null);
                      setFlatArithMsg(null);
                    }}
                    className="px-2 py-1 text-xs font-mono rounded bg-[#0B172A] border border-[#233E66] text-sky-200 hover:border-amber-400/60 cursor-pointer"
                  >
                    {sample}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <label
                htmlFor="id-flat-input"
                className="text-xs font-semibold text-sky-300"
              >
                Enter a Flat / Apartment Number
              </label>
              <input
                id="id-flat-input"
                type="text"
                value={flatInput}
                onChange={(e) => {
                  setFlatInput(e.target.value);
                  setFlatGuessFeedback(null);
                  setFlatArithMsg(null);
                }}
                placeholder="e.g., 1214 or 405"
                className="px-3.5 py-2 text-lg font-mono font-bold bg-[#0B172A] border border-[#233E66] rounded-xl text-white focus:outline-none focus:border-amber-400"
              />
            </div>

            {!flatParsed.valid ? (
              <div
                role="alert"
                className="bg-rose-500/15 border border-rose-400/50 rounded-xl p-3 text-xs text-rose-200"
              >
                {flatParsed.error}
              </div>
            ) : (
              <>
                <div className="bg-[#0B172A] border border-[#233E66] rounded-xl p-3.5 flex flex-col gap-3">
                  <span className="text-xs font-semibold text-amber-300">
                    Identify the Floor &amp; Unit
                  </span>
                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="flex flex-col gap-1">
                      <label
                        htmlFor="id-floor-guess"
                        className="text-xs text-slate-300"
                      >
                        Floor number
                      </label>
                      <input
                        id="id-floor-guess"
                        type="text"
                        value={floorGuess}
                        onChange={(e) => {
                          setFloorGuess(e.target.value);
                          setFlatGuessFeedback(null);
                        }}
                        placeholder="e.g., 12"
                        className="px-3 py-1.5 text-sm font-mono bg-[#102038] border border-[#233E66] rounded-lg text-white"
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label
                        htmlFor="id-unit-guess"
                        className="text-xs text-slate-300"
                      >
                        Unit / Door number
                      </label>
                      <input
                        id="id-unit-guess"
                        type="text"
                        value={unitGuess}
                        onChange={(e) => {
                          setUnitGuess(e.target.value);
                          setFlatGuessFeedback(null);
                        }}
                        placeholder="e.g., 14"
                        className="px-3 py-1.5 text-sm font-mono bg-[#102038] border border-[#233E66] rounded-lg text-white"
                      />
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleCheckFlatGuess}
                      className="px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 cursor-pointer"
                    >
                      Check Floor &amp; Unit
                    </button>
                    {teacherMode && (
                      <button
                        type="button"
                        onClick={() =>
                          setFlatGuessFeedback(
                            `Decoded: Flat ${flatParsed.code} = Floor ${flatParsed.floor}, Unit ${flatParsed.unit}.`
                          )
                        }
                        className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#142847] border border-[#233E66] text-sky-200 cursor-pointer"
                      >
                        Show Answer (Teacher)
                      </button>
                    )}
                  </div>

                  {flatGuessFeedback && (
                    <div
                      data-testid="id-flat-feedback"
                      className={`text-xs rounded-lg px-3 py-2 border flex items-start gap-2 ${
                        flatGuessFeedback.startsWith('Correct') ||
                        flatGuessFeedback.startsWith('Decoded')
                          ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-200'
                          : 'bg-amber-500/15 border-amber-400/40 text-amber-100'
                      }`}
                    >
                      {flatGuessFeedback.startsWith('Correct') ||
                      flatGuessFeedback.startsWith('Decoded') ? (
                        <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                      ) : (
                        <XCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      )}
                      <span>{flatGuessFeedback}</span>
                    </div>
                  )}
                </div>

                {/* Test arithmetic on identifier */}
                <div className="bg-[#0B172A] border border-[#233E66] rounded-xl p-3.5 flex flex-col gap-2">
                  <span className="text-xs font-semibold text-sky-300">
                    Experiment: Does Ordinary Arithmetic Apply?
                  </span>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setFlatArithMsg(
                          `Multiplying ${flatParsed.code} × 10 = ${flatParsed.code}0 turns it into a different floor/door label — it does NOT mean 10 times as many flats!`
                        )
                      }
                      className="px-2.5 py-1.5 text-xs font-mono rounded-lg bg-[#142847] border border-[#233E66] text-amber-200 hover:border-amber-400 cursor-pointer"
                    >
                      Try ×10
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setFlatArithMsg(
                          `Adding ${flatParsed.code} + 100 increases the floor digit by 1 (to a completely different flat one floor up), not adding 100 items.`
                        )
                      }
                      className="px-2.5 py-1.5 text-xs font-mono rounded-lg bg-[#142847] border border-[#233E66] text-amber-200 hover:border-amber-400 cursor-pointer"
                    >
                      Try +100
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setFlatArithMsg(
                          `Inserting a thousands separator ("${flatParsed.code[0]} ${flatParsed.code.slice(1)}") makes it read like a quantity (${flatParsed.code}), hiding the Floor | Unit code structure.`
                        )
                      }
                      className="px-2.5 py-1.5 text-xs rounded-lg bg-[#142847] border border-[#233E66] text-amber-200 hover:border-amber-400 cursor-pointer"
                    >
                      Add Thousands Separator
                    </button>
                  </div>
                  {flatArithMsg && (
                    <div
                      data-testid="id-flat-arith-warning"
                      className="text-xs text-amber-100 bg-amber-500/15 border border-amber-400/40 rounded-lg px-3 py-2"
                    >
                      {flatArithMsg}
                    </div>
                  )}
                </div>
              </>
            )}
          </div>

          {/* Right: Visual Floor/Unit Breakdown */}
          <div className="lg:col-span-6 bg-[#0B172A] border border-[#233E66] rounded-xl p-4 flex flex-col justify-between gap-4">
            {flatParsed.valid ? (
              <>
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-amber-300">
                    Code Structure Breakdown
                  </span>
                  <div className="mt-3 grid grid-cols-2 gap-3">
                    <div className="bg-[#102038] border border-sky-400/50 rounded-xl p-4 text-center">
                      <span className="text-[11px] uppercase tracking-wider text-sky-300 font-semibold">
                        Leading Digit(s) = Floor
                      </span>
                      <div
                        data-testid="id-flat-floor"
                        className="text-3xl font-mono font-bold text-white mt-1"
                      >
                        {flatParsed.floor}
                      </div>
                      <span className="text-xs text-slate-300">
                        Floor {flatParsed.floor}
                      </span>
                    </div>

                    <div className="bg-[#102038] border border-amber-400/50 rounded-xl p-4 text-center">
                      <span className="text-[11px] uppercase tracking-wider text-amber-300 font-semibold">
                        Last 2 Digits = Unit
                      </span>
                      <div
                        data-testid="id-flat-unit"
                        className="text-3xl font-mono font-bold text-white mt-1"
                      >
                        {flatParsed.unit}
                      </div>
                      <span className="text-xs text-slate-300">
                        Unit / Door {flatParsed.unit}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="bg-[#102038] border border-[#233B61] rounded-xl p-3.5 text-xs sm:text-sm text-slate-200 leading-relaxed">
                  <strong>Why it is an identifier:</strong> Flat{' '}
                  <span className="font-mono text-white font-semibold">
                    {flatParsed.code}
                  </span>{' '}
                  names <strong>unit {flatParsed.unit} on floor {flatParsed.floor}</strong>.
                  Spoken digit-by-digit or in pairs (&ldquo;twelve fourteen&rdquo;),
                  the digits act as a locator code rather than a counted quantity.
                </div>
              </>
            ) : (
              <p className="text-sm text-slate-400">
                Enter a valid flat number on the left to view its floor and unit
                structure.
              </p>
            )}
          </div>
        </div>
      )}

      {subTab === 'cricket' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Left: Cricket Over Input & Bowling Simulator */}
          <div className="lg:col-span-6 bg-[#102038] border border-[#233B61] rounded-xl p-4 flex flex-col gap-4">
            <div className="flex items-center justify-between gap-2">
              <h4 className="text-sm font-semibold text-white">
                Cricket Overs &amp; Balls (6 Balls per Over)
              </h4>
              <div className="flex items-center gap-1.5">
                {['10.3', '10.5', '14.3', '0.0'].map((sample) => (
                  <button
                    key={sample}
                    type="button"
                    onClick={() => {
                      setCricketInput(sample);
                      setCricketCheckMsg(null);
                    }}
                    className="px-2 py-1 text-xs font-mono rounded bg-[#0B172A] border border-[#233E66] text-teal-200 hover:border-teal-400/60 cursor-pointer"
                  >
                    {sample}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <label
                htmlFor="id-cricket-input"
                className="text-xs font-semibold text-sky-300"
              >
                Enter Overs Bowled (Over.Ball Notation)
              </label>
              <input
                id="id-cricket-input"
                type="text"
                value={cricketInput}
                onChange={(e) => {
                  setCricketInput(e.target.value);
                  setCricketCheckMsg(null);
                }}
                placeholder="e.g., 10.3"
                className="px-3.5 py-2 text-lg font-mono font-bold bg-[#0B172A] border border-[#233E66] rounded-xl text-white focus:outline-none focus:border-teal-400"
              />
            </div>

            {!cricketParsed.valid ? (
              <div
                role="alert"
                data-testid="id-cricket-error"
                className="bg-amber-500/15 border border-amber-400/50 rounded-xl p-3.5 text-xs sm:text-sm text-amber-100 flex items-start gap-2"
              >
                <XCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-300" />
                <span>{cricketParsed.error}</span>
              </div>
            ) : (
              <>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setCricketInput(
                        stepCricketOverBall(
                          cricketParsed.overs,
                          cricketParsed.balls,
                          1
                        )
                      )
                    }
                    className="px-3 py-2 text-xs font-semibold rounded-lg bg-teal-600 hover:bg-teal-500 text-white cursor-pointer"
                  >
                    +1 Legal Ball (Bowl Next)
                  </button>
                  <button
                    type="button"
                    disabled={cricketParsed.totalBalls === 0}
                    onClick={() =>
                      setCricketInput(
                        stepCricketOverBall(
                          cricketParsed.overs,
                          cricketParsed.balls,
                          -1
                        )
                      )
                    }
                    className="px-3 py-2 text-xs font-semibold rounded-lg bg-[#142847] border border-[#233E66] text-slate-200 hover:text-white disabled:opacity-40 cursor-pointer"
                  >
                    −1 Ball
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCricketInput('10.3');
                      setBallsPredict('');
                      setCricketCheckMsg(null);
                    }}
                    className="inline-flex items-center gap-1 px-3 py-2 text-xs rounded-lg bg-[#0B172A] border border-[#233E66] text-slate-300 hover:text-white cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    <span>Reset 10.3</span>
                  </button>
                </div>

                {/* Practice converting overs to total legal balls */}
                <div className="bg-[#0B172A] border border-[#233E66] rounded-xl p-3.5 flex flex-col gap-2">
                  <label
                    htmlFor="id-cricket-balls-guess"
                    className="text-xs font-semibold text-sky-300"
                  >
                    Calculate total legal balls for {cricketParsed.notation} overs:
                  </label>
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      id="id-cricket-balls-guess"
                      type="number"
                      value={ballsPredict}
                      onChange={(e) => {
                        setBallsPredict(e.target.value);
                        setCricketCheckMsg(null);
                      }}
                      placeholder="e.g., 63"
                      className="w-28 px-3 py-1.5 text-sm font-mono bg-[#102038] border border-[#233E66] rounded-lg text-white"
                    />
                    <button
                      type="button"
                      onClick={handleCheckTotalBalls}
                      className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-teal-600 hover:bg-teal-500 text-white cursor-pointer"
                    >
                      Check Total Balls
                    </button>
                  </div>
                  {cricketCheckMsg && (
                    <p className="text-xs text-teal-100 mt-1">
                      {cricketCheckMsg}
                    </p>
                  )}
                </div>
              </>
            )}
          </div>

          {/* Right: Visual 6-ball over tracker & contrast with ordinary decimals */}
          <div className="lg:col-span-6 bg-[#0B172A] border border-[#233E66] rounded-xl p-4 flex flex-col justify-between gap-4">
            {cricketParsed.valid ? (
              <>
                <div className="flex flex-col gap-3">
                  <span className="text-xs font-semibold uppercase tracking-wider text-teal-300">
                    Current Over Tracker (6 Legal Balls per Over)
                  </span>

                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="bg-[#102038] border border-[#233B61] rounded-xl p-3">
                      <span className="text-[10px] uppercase text-sky-300 font-semibold block">
                        Completed Overs
                      </span>
                      <span className="text-2xl font-mono font-bold text-white">
                        {cricketParsed.overs}
                      </span>
                    </div>
                    <div className="bg-[#102038] border border-[#233B61] rounded-xl p-3">
                      <span className="text-[10px] uppercase text-teal-300 font-semibold block">
                        Balls in Over
                      </span>
                      <span className="text-2xl font-mono font-bold text-white">
                        {cricketParsed.balls} / 6
                      </span>
                    </div>
                    <div className="bg-[#102038] border border-teal-400/50 rounded-xl p-3">
                      <span className="text-[10px] uppercase text-amber-300 font-semibold block">
                        Total Legal Balls
                      </span>
                      <span
                        data-testid="id-cricket-total-balls"
                        className="text-2xl font-mono font-bold text-white"
                      >
                        {cricketParsed.totalBalls}
                      </span>
                    </div>
                  </div>

                  {/* 6 circles representing 1 over */}
                  <div className="flex items-center justify-between gap-2 bg-[#102038] border border-[#233B61] rounded-xl px-4 py-3">
                    <span className="text-xs text-slate-300">
                      Over #{cricketParsed.overs + 1}:
                    </span>
                    <div className="flex items-center gap-2">
                      {[1, 2, 3, 4, 5, 6].map((ballNum) => {
                        const bowled = ballNum <= cricketParsed.balls;
                        return (
                          <div
                            key={ballNum}
                            aria-label={`Ball ${ballNum}: ${bowled ? 'bowled' : 'remaining'}`}
                            className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-mono font-bold border ${
                              bowled
                                ? 'bg-teal-500 border-teal-300 text-slate-950'
                                : 'bg-[#0B172A] border-[#233E66] text-slate-500'
                            }`}
                          >
                            {ballNum}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div
                  data-testid="id-cricket-explanation"
                  className="bg-[#102038] border border-amber-400/40 rounded-xl p-3.5 text-xs sm:text-sm text-slate-100 leading-relaxed"
                >
                  <strong>Why {cricketParsed.notation} ≠ {cricketParsed.overs},{cricketParsed.balls} ordinary decimal:</strong>{' '}
                  In decimal notation, <span className="font-mono">10,3</span> means 10 and{' '}
                  <strong>3 tenths</strong> (so after 10,9 comes 11,0). In cricket,{' '}
                  <span className="font-mono">{cricketParsed.notation}</span> means{' '}
                  <strong>
                    {cricketParsed.overs} completed overs and {cricketParsed.balls}{' '}
                    legal ball{cricketParsed.balls === 1 ? '' : 's'}
                  </strong>{' '}
                  (base-6: after <span className="font-mono">{cricketParsed.overs}.5</span> comes{' '}
                  <span className="font-mono">{cricketParsed.overs + 1}.0</span>), giving{' '}
                  <span className="font-mono">
                    {cricketParsed.overs} × 6 + {cricketParsed.balls} ={' '}
                    {cricketParsed.totalBalls}
                  </span>{' '}
                  legal balls.
                </div>
              </>
            ) : (
              <p className="text-sm text-slate-400">
                Enter valid cricket over notation (e.g. 10.3 with 0–5 balls
                after the dot).
              </p>
            )}
          </div>
        </div>
      )}

      {subTab === 'compare' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Quantity vs Identifier Comparison Table */}
          <div className="lg:col-span-6 bg-[#102038] border border-[#233B61] rounded-xl p-4 flex flex-col gap-3">
            <h4 className="text-sm font-semibold text-white">
              Ordinary Quantities vs Identifiers &amp; Special Conventions
            </h4>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[#233E66] text-sky-300">
                    <th className="py-2 pr-3">Feature</th>
                    <th className="py-2 px-3">Ordinary Quantity</th>
                    <th className="py-2 pl-3">Identifier / Code</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1E3659] text-slate-200">
                  <tr>
                    <td className="py-2 pr-3 font-semibold text-white">Examples</td>
                    <td className="py-2 px-3 font-mono">R1 299,50 · 2,5 kg</td>
                    <td className="py-2 pl-3 font-mono">Flat 1214 · 082 555 0199</td>
                  </tr>
                  <tr>
                    <td className="py-2 pr-3 font-semibold text-white">Arithmetic (+, ×)</td>
                    <td className="py-2 px-3">Makes sense (scales size or cost)</td>
                    <td className="py-2 pl-3 text-amber-200">Meaningless (changes the label!)</td>
                  </tr>
                  <tr>
                    <td className="py-2 pr-3 font-semibold text-white">Leading Zeroes</td>
                    <td className="py-2 px-3">Dropped (012 = 12)</td>
                    <td className="py-2 pl-3 text-amber-200">Kept (082 ≠ 82)</td>
                  </tr>
                  <tr>
                    <td className="py-2 pr-3 font-semibold text-white">Decimal Point</td>
                    <td className="py-2 px-3">Tenths / Hundredths (base-10)</td>
                    <td className="py-2 pl-3 text-amber-200">Cricket 10.3 = 3 of 6 balls (base-6)</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Custom Identifier Example Creator (Teacher & Learner Sandbox) */}
          <div className="lg:col-span-6 bg-[#102038] border border-[#233B61] rounded-xl p-4 flex flex-col gap-3">
            <h4 className="text-sm font-semibold text-white">
              Custom Identifier Example Sandbox
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="flex flex-col gap-1">
                <label
                  htmlFor="id-custom-label"
                  className="text-xs font-semibold text-sky-300"
                >
                  Context / Title
                </label>
                <input
                  id="id-custom-label"
                  type="text"
                  value={customLabel}
                  onChange={(e) => {
                    setCustomLabel(e.target.value);
                    setCustomArithWarn(null);
                  }}
                  className="px-3 py-1.5 text-sm bg-[#0B172A] border border-[#233E66] rounded-lg text-white"
                />
              </div>
              <div className="flex flex-col gap-1">
                <label
                  htmlFor="id-custom-code"
                  className="text-xs font-semibold text-sky-300"
                >
                  Identifier Code
                </label>
                <input
                  id="id-custom-code"
                  type="text"
                  value={customCode}
                  onChange={(e) => {
                    setCustomCode(e.target.value);
                    setCustomArithWarn(null);
                  }}
                  className="px-3 py-1.5 text-sm font-mono font-bold bg-[#0B172A] border border-[#233E66] rounded-lg text-white"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <label
                htmlFor="id-custom-meaning"
                className="text-xs font-semibold text-sky-300"
              >
                What Does It Identify?
              </label>
              <input
                id="id-custom-meaning"
                type="text"
                value={customMeaning}
                onChange={(e) => setCustomMeaning(e.target.value)}
                className="px-3 py-1.5 text-xs sm:text-sm bg-[#0B172A] border border-[#233E66] rounded-lg text-white"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setCustomArithWarn(
                    `"${customCode}" is an identifier for ${customLabel || 'an item'}. Doubling it or multiplying by 10 changes the code rather than increasing a quantity.`
                  )
                }
                className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#0B172A] border border-amber-400/50 text-amber-200 cursor-pointer"
              >
                Test Why ×10 Fails
              </button>

              {teacherMode && onPinIdentifierExample && (
                <button
                  type="button"
                  onClick={() =>
                    onPinIdentifierExample({
                      title: customLabel.trim() || 'Custom Identifier',
                      context: customLabel.trim() || 'Classroom identifier',
                      text: customCode.trim() || '204',
                      unitLabel: 'ID',
                      explanation:
                        customMeaning.trim() ||
                        'This number acts as a label/identifier rather than a counted quantity.',
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 cursor-pointer"
                >
                  <PlusCircle className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Pin Custom Identifier to Lesson</span>
                </button>
              )}
            </div>

            {customArithWarn && (
              <div className="text-xs text-amber-100 bg-amber-500/15 border border-amber-400/40 rounded-lg px-3 py-2">
                {customArithWarn}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
