import { ArrowRight } from 'lucide-react';
import { useCurriculum } from '../context/CurriculumContext';

interface GradePathwaysPageProps {
  onNavigate: (path: string) => void;
}

export default function GradePathwaysPage({
  onNavigate,
}: GradePathwaysPageProps) {
  const {
    subjects,
    loading,
    getGradesForSubject,
    getCategoriesForSubject,
    getTopicsForSubjectAndGrade,
  } = useCurriculum();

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
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10 flex flex-col gap-8">
      <div className="flex flex-col gap-1.5 border-b border-[#1E3659] pb-6">
        <span className="text-xs font-mono uppercase tracking-wider text-sky-300">
          Step 1 of 2 · Select Stream
        </span>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
          Grade Pathways
        </h1>
        <p className="text-sm text-slate-300 max-w-2xl">
          First select your mathematics stream, then select your grade level.
        </p>
      </div>

      {loading ? (
        <div className="bg-[#0F1E36] border border-[#233B61] rounded-2xl p-8 text-center text-sm text-slate-400">
          Loading mathematics streams...
        </div>
      ) : (
        <section
          aria-label="Mathematics stream selection"
          className="grid grid-cols-1 md:grid-cols-2 gap-6"
        >
          {subjects.map((stream, index) => {
            const streamGrades = getGradesForSubject(stream.id);
            const streamCategories = getCategoriesForSubject(stream.id);
            const streamPath = `/pathways/${stream.slug}`;
            const isPrimary = index % 2 === 0;

            return (
              <div
                key={stream.id}
                className="bg-[#0F1E36] border border-[#233B61] hover:border-teal-400/50 rounded-2xl p-6 flex flex-col justify-between gap-6 transition-colors"
              >
                <div className="flex flex-col gap-3">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`text-xs font-mono uppercase tracking-wider ${
                        isPrimary ? 'text-teal-300' : 'text-sky-300'
                      }`}
                    >
                      CAPS Stream
                    </span>
                    <span className="text-xs font-mono text-slate-400 tabular-nums">
                      {streamCategories.length} categories
                    </span>
                  </div>

                  <a
                    href={streamPath}
                    onClick={(e) => handleLinkClick(e, streamPath)}
                    className="group inline-flex items-center justify-between gap-2 text-xl sm:text-2xl font-bold text-white hover:text-teal-200 transition-colors"
                  >
                    <span>{stream.label}</span>
                    <ArrowRight
                      className="w-5 h-5 text-slate-400 group-hover:text-teal-300 group-hover:translate-x-0.5 transition-all shrink-0"
                      aria-hidden="true"
                    />
                  </a>

                  <p className="text-xs text-slate-400">
                    {stream.description ||
                      `Available grades: ${streamGrades.map((g) => g.name).join(', ')}`}
                  </p>

                  {/* Direct quick links to grades for this stream */}
                  <div className="flex flex-wrap items-center gap-2 pt-2">
                    {streamGrades.map((g) => {
                      const gradeTopics = getTopicsForSubjectAndGrade(
                        stream.id,
                        g.gradeNumber
                      );
                      const gradePath = `/pathways/${stream.slug}/grade-${g.gradeNumber}`;
                      return (
                        <a
                          key={g.id}
                          href={gradePath}
                          onClick={(e) => handleLinkClick(e, gradePath)}
                          className="px-3 py-1.5 text-xs font-medium rounded-lg bg-[#142847] border border-[#233E66] hover:border-sky-400/60 text-slate-100 hover:text-white transition-colors"
                        >
                          {g.name}
                          {gradeTopics.length > 0
                            ? ` (${gradeTopics.length})`
                            : ''}
                        </a>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-4 border-t border-[#1C3357] flex items-center justify-between">
                  <a
                    href={streamPath}
                    onClick={(e) => handleLinkClick(e, streamPath)}
                    className="text-sm font-semibold text-teal-300 hover:text-teal-200 inline-flex items-center gap-1.5 transition-colors"
                  >
                    <span>Select {stream.shortName}</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </a>
                </div>
              </div>
            );
          })}
        </section>
      )}
    </div>
  );
}
