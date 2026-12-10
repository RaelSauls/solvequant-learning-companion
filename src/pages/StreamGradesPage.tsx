import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useCurriculum } from '../context/CurriculumContext';

interface StreamGradesPageProps {
  streamId: string;
  onNavigate: (path: string) => void;
}

export default function StreamGradesPage({
  streamId,
  onNavigate,
}: StreamGradesPageProps) {
  const {
    subjects,
    topics,
    loading,
    getSubjectByIdOrSlug,
    getGradesForSubject,
    getCategoriesForSubject,
    getTopicsForSubjectAndGrade,
  } = useCurriculum();

  const stream = getSubjectByIdOrSlug(streamId);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 text-sm text-slate-400">
        Loading stream grades...
      </div>
    );
  }

  if (!stream) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 flex flex-col gap-4">
        <p className="text-slate-300 text-sm">
          This mathematics stream could not be found or is inactive.
        </p>
        <button
          type="button"
          onClick={() => onNavigate('/pathways')}
          className="self-start px-4 py-2 text-xs font-semibold rounded-lg bg-[#142847] border border-[#233E66] text-sky-300 hover:text-white cursor-pointer"
        >
          Back to Grade Pathways
        </button>
      </div>
    );
  }

  const streamGrades = getGradesForSubject(stream.id);
  const streamCategories = getCategoriesForSubject(stream.id);
  const prerequisiteTopics = topics.filter(
    (t) =>
      t.subjectId === stream.id &&
      t.grades.includes(9) &&
      !t.grades.some((g) => g >= 10)
  );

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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10 flex flex-col gap-8">
      {/* Header & Stream Switcher */}
      <div className="flex flex-col gap-4 border-b border-[#1E3659] pb-6">
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
          <a
            href="/pathways"
            onClick={(e) => handleLinkClick(e, '/pathways')}
            className="inline-flex items-center gap-1.5 text-sky-300 hover:text-sky-200 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Grade Pathways</span>
          </a>
          <span>/</span>
          <span className="text-slate-200 font-medium">{stream.label}</span>
        </div>

        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-mono uppercase tracking-wider text-teal-300">
              Step 2 of 2 · Select Grade
            </span>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white mt-1">
              {stream.label}
            </h1>
            <p className="text-sm text-slate-300 mt-1">
              Choose a grade level to explore {stream.shortName} topic
              categories.
            </p>
          </div>

          <nav
            className="flex flex-wrap items-center gap-1.5"
            aria-label="Switch mathematics stream"
          >
            {subjects.map((s) => {
              const active = s.id === stream.id;
              const path = `/pathways/${s.slug}`;
              return (
                <a
                  key={s.id}
                  href={path}
                  onClick={(e) => handleLinkClick(e, path)}
                  aria-current={active ? 'page' : undefined}
                  className={`min-h-[36px] px-3 py-1.5 text-xs font-medium rounded-lg border inline-flex items-center transition-colors ${
                    active
                      ? 'bg-sky-500/20 border-sky-400 text-sky-100 font-semibold'
                      : 'bg-[#0F1E36] border-[#233B61] text-slate-300 hover:bg-[#142847] hover:text-white'
                  }`}
                >
                  {s.label}
                </a>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Grade Cards */}
      <section
        aria-label={`${stream.shortName} grades`}
        className="grid grid-cols-1 md:grid-cols-3 gap-5"
      >
        {streamGrades.map((g) => {
          const gradeTopics = getTopicsForSubjectAndGrade(
            stream.id,
            g.gradeNumber
          );
          const gradeCategories = getCategoriesForSubject(
            stream.id,
            g.gradeNumber
          );
          const gradePath = `/pathways/${stream.slug}/grade-${g.gradeNumber}`;

          return (
            <div
              key={g.id}
              className="bg-[#0F1E36] border border-[#233B61] hover:border-teal-400/60 rounded-xl p-5 flex flex-col justify-between gap-4 transition-colors"
            >
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-mono text-teal-300">
                    {stream.shortName}
                  </span>
                  <span className="text-xs font-mono text-slate-400 tabular-nums">
                    {gradeCategories.length || streamCategories.length}{' '}
                    categories
                  </span>
                </div>

                <a
                  href={gradePath}
                  onClick={(e) => handleLinkClick(e, gradePath)}
                  className="group inline-flex items-center justify-between gap-2 text-2xl font-bold text-white hover:text-teal-200 transition-colors"
                >
                  <span>{g.name}</span>
                  <ArrowRight
                    className="w-5 h-5 text-slate-400 group-hover:text-teal-300 group-hover:translate-x-0.5 transition-all shrink-0"
                    aria-hidden="true"
                  />
                </a>

                {gradeTopics.length > 0 ? (
                  <ul className="flex flex-col gap-1.5 pt-1">
                    {gradeTopics.map((topic) => (
                      <li key={topic.id}>
                        <a
                          href={`/topics/${topic.slug}`}
                          onClick={(e) =>
                            handleLinkClick(e, `/topics/${topic.slug}`)
                          }
                          className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-[#142847] border border-[#233E66] hover:border-teal-400/60 text-xs font-medium text-slate-100 hover:text-white transition-colors"
                        >
                          <span className="truncate">{topic.title}</span>
                          <span className="text-[11px] font-mono text-teal-300 shrink-0">
                            {topic.visualisationKey
                              ? 'Interactive'
                              : 'Topic'}
                          </span>
                        </a>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-xs text-slate-400">
                    Topics for {g.name} {stream.shortName} will appear here once
                    published.
                  </p>
                )}
              </div>

              <div className="pt-3 border-t border-[#1C3357]">
                <a
                  href={gradePath}
                  onClick={(e) => handleLinkClick(e, gradePath)}
                  className="text-xs font-semibold text-sky-300 hover:text-sky-200 inline-flex items-center gap-1 transition-colors"
                >
                  <span>Open {g.name}</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          );
        })}
      </section>

      {prerequisiteTopics.length > 0 && (
        <section
          aria-label="Grade 9 prerequisite and revision tools"
          className="bg-[#0F1E36] border border-[#233B61] rounded-xl p-5 flex flex-col gap-3"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <span className="text-[11px] font-mono uppercase tracking-wider text-sky-300">
                Prerequisite Learning &amp; Revision
              </span>
              <h2 className="text-base font-semibold text-white mt-0.5">
                Grade 9 Revision Tools
              </h2>
            </div>
            <span className="text-xs text-slate-400">
              Background concepts supporting Grades 10–12
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {prerequisiteTopics.map((topic) => (
              <a
                key={topic.id}
                href={`/topics/${topic.slug}`}
                onClick={(e) => handleLinkClick(e, `/topics/${topic.slug}`)}
                className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-lg bg-[#142847] border border-[#233E66] hover:border-teal-400/60 text-sm font-medium text-slate-100 hover:text-white transition-colors"
              >
                <span className="truncate">{topic.title}</span>
                <span className="text-[11px] font-mono text-teal-300 shrink-0">
                  Grade 9 Revision
                </span>
              </a>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
