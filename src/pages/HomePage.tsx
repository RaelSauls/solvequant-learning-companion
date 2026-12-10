import { ArrowRight, Compass, Layers } from 'lucide-react';
import { useCurriculum } from '../context/CurriculumContext';

interface HomePageProps {
  onNavigate: (path: string) => void;
}

export default function HomePage({ onNavigate }: HomePageProps) {
  const { subjects, getAllDistinctGradeNumbers } = useCurriculum();
  const gradeNumbers = getAllDistinctGradeNumbers();
  const gradeLabel =
    gradeNumbers.length > 0
      ? `Grades ${gradeNumbers[0]}–${gradeNumbers[gradeNumbers.length - 1]}`
      : 'Grades 10–12';

  const handleLinkClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    path: string
  ) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      return;
    }
    e.preventDefault();
    onNavigate(path);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-16 flex flex-col gap-10">
      {/* Compact Brand & Introductory Heading */}
      <section className="bg-[#0F1E36] border border-[#233B61] rounded-2xl p-6 sm:p-10 flex flex-col gap-5">
        <div className="flex items-center gap-2.5 text-sm font-semibold text-teal-300">
          <span>SolveQuant Learning Companion</span>
          <span className="text-slate-500">·</span>
          <span className="text-sky-300 font-mono text-xs">{gradeLabel}</span>
        </div>

        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-white max-w-3xl text-balance">
          Making mathematics easier to understand.
        </h1>

        <div className="flex flex-col gap-2 max-w-2xl">
          <p className="text-sm sm:text-base text-slate-300">
            An interactive mathematics teaching and learning platform that helps
            teachers demonstrate concepts, parents support learning at home, and
            students explore and practise mathematics independently.
          </p>
          <p className="text-xs sm:text-sm text-slate-400">
            Visual and interactive mathematical tools across Mathematics (Pure
            Mathematics) and Mathematical Literacy for Grades 10, 11, and 12.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <a
            href="/explore"
            onClick={(e) => handleLinkClick(e, '/explore')}
            className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 text-sm font-semibold text-white bg-teal-600 hover:bg-teal-500 rounded-xl transition-colors"
          >
            <Compass className="w-4 h-4" aria-hidden="true" />
            <span>Explore Topics</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </a>

          <a
            href="/pathways"
            onClick={(e) => handleLinkClick(e, '/pathways')}
            className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2.5 text-sm font-semibold text-sky-100 bg-[#142847] hover:bg-[#19335A] border border-sky-400/40 rounded-xl transition-colors"
          >
            <Layers className="w-4 h-4 text-sky-300" aria-hidden="true" />
            <span>Grade Pathways</span>
            <ArrowRight className="w-4 h-4 text-sky-300" aria-hidden="true" />
          </a>
        </div>
      </section>

      {/* Primary Entry Points */}
      <section
        className="grid grid-cols-1 md:grid-cols-2 gap-6"
        aria-label="Platform entry points"
      >
        <a
          href="/explore"
          onClick={(e) => handleLinkClick(e, '/explore')}
          className="group bg-[#0F1E36] border border-[#233B61] hover:border-teal-400/60 rounded-2xl p-6 flex flex-col justify-between gap-6 transition-colors"
        >
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-teal-500/15 border border-teal-400/35 text-teal-300">
                <Compass className="w-5 h-5" aria-hidden="true" />
              </span>
              <span className="text-xs font-mono text-slate-400 tabular-nums">
                {subjects.length || 2}{' '}
                {subjects.length === 1 ? 'stream' : 'streams'}
              </span>
            </div>
            <h2 className="text-xl font-bold text-white group-hover:text-teal-200 transition-colors">
              Explore Topics
            </h2>
            <p className="text-sm text-slate-300">
              Browse topics by mathematics stream, grade, and topic category.
            </p>
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-[#1C3357] text-sm font-semibold text-teal-300">
            <span>Browse topics and categories</span>
            <ArrowRight
              className="w-4 h-4 group-hover:translate-x-0.5 transition-transform"
              aria-hidden="true"
            />
          </div>
        </a>

        <a
          href="/pathways"
          onClick={(e) => handleLinkClick(e, '/pathways')}
          className="group bg-[#0F1E36] border border-[#233B61] hover:border-sky-400/60 rounded-2xl p-6 flex flex-col justify-between gap-6 transition-colors"
        >
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-sky-500/15 border border-sky-400/35 text-sky-300">
                <Layers className="w-5 h-5" aria-hidden="true" />
              </span>
              <span className="text-xs font-mono text-slate-400 tabular-nums">
                {gradeLabel}
              </span>
            </div>
            <h2 className="text-xl font-bold text-white group-hover:text-sky-200 transition-colors">
              Grade Pathways
            </h2>
            <p className="text-sm text-slate-300">
              Select Mathematics (Pure Mathematics) or Mathematical Literacy,
              then choose your grade level.
            </p>
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-[#1C3357] text-sm font-semibold text-sky-300">
            <span>Select stream and grade</span>
            <ArrowRight
              className="w-4 h-4 group-hover:translate-x-0.5 transition-transform"
              aria-hidden="true"
            />
          </div>
        </a>
      </section>
    </div>
  );
}
