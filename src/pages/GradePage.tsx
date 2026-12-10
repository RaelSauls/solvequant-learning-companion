import { ArrowLeft, ArrowRight } from 'lucide-react';
import { CategoryCard } from '../components/CategoryCard';
import { useCurriculum } from '../context/CurriculumContext';

interface GradePageProps {
  streamId: string;
  grade: number;
  onNavigate: (path: string) => void;
}

export default function GradePage({
  streamId,
  grade,
  onNavigate,
}: GradePageProps) {
  const {
    subjects,
    topics,
    loading,
    getSubjectByIdOrSlug,
    getGradesForSubject,
    getCategoriesForSubject,
    getTopicsForCategory,
  } = useCurriculum();

  const stream = getSubjectByIdOrSlug(streamId);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 text-sm text-slate-400">
        Loading grade pathway...
      </div>
    );
  }

  if (!stream) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 flex flex-col gap-4">
        <p className="text-slate-300 text-sm">
          This grade pathway could not be found.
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
  const streamCategories = getCategoriesForSubject(stream.id, grade);
  const prerequisiteRevisionTopics =
    grade === 10
      ? topics.filter(
          (t) =>
            t.subjectId === stream.id &&
            t.grades.includes(9) &&
            !t.grades.includes(10)
        )
      : [];
  const currentIndex = streamGrades.findIndex((g) => g.gradeNumber === grade);
  const prevGrade =
    currentIndex > 0 ? streamGrades[currentIndex - 1] : null;
  const nextGrade =
    currentIndex >= 0 && currentIndex < streamGrades.length - 1
      ? streamGrades[currentIndex + 1]
      : null;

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
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10 flex flex-col gap-6">
      {/* Header, Breadcrumbs & Switchers */}
      <div className="flex flex-col gap-4 border-b border-[#1E3659] pb-6">
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex flex-wrap items-center gap-2 text-slate-400">
            <a
              href="/pathways"
              onClick={(e) => handleLinkClick(e, '/pathways')}
              className="inline-flex items-center gap-1.5 text-sky-300 hover:text-sky-200 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Grade Pathways</span>
            </a>
            <span>/</span>
            <a
              href={`/pathways/${stream.slug}`}
              onClick={(e) => handleLinkClick(e, `/pathways/${stream.slug}`)}
              className="text-sky-300 hover:text-sky-200 transition-colors"
            >
              {stream.label}
            </a>
            <span>/</span>
            <span className="text-slate-200 font-medium">Grade {grade}</span>
          </div>

          <div className="flex items-center gap-2">
            {prevGrade && (
              <a
                href={`/pathways/${stream.slug}/grade-${prevGrade.gradeNumber}`}
                onClick={(e) =>
                  handleLinkClick(
                    e,
                    `/pathways/${stream.slug}/grade-${prevGrade.gradeNumber}`
                  )
                }
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#0F1E36] border border-[#233B61] text-slate-300 hover:text-white hover:border-sky-400/50 transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{prevGrade.name}</span>
              </a>
            )}
            {nextGrade && (
              <a
                href={`/pathways/${stream.slug}/grade-${nextGrade.gradeNumber}`}
                onClick={(e) =>
                  handleLinkClick(
                    e,
                    `/pathways/${stream.slug}/grade-${nextGrade.gradeNumber}`
                  )
                }
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#0F1E36] border border-[#233B61] text-slate-300 hover:text-white hover:border-sky-400/50 transition-colors"
              >
                <span>{nextGrade.name}</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            )}
          </div>
        </div>

        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-mono uppercase tracking-wider text-teal-300">
              {stream.label}
            </span>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white mt-1">
              Grade {grade} · {stream.shortName}
            </h1>
            <p className="text-sm text-slate-300 mt-1">
              CAPS topic categories for Grade {grade} {stream.shortName}.
            </p>
          </div>

          {/* Stream Switcher */}
          <nav
            className="flex flex-wrap items-center gap-1.5"
            aria-label="Switch mathematics stream"
          >
            {subjects.map((s) => {
              const active = s.id === stream.id;
              const path = `/pathways/${s.slug}/grade-${grade}`;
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
                  {s.shortName}
                </a>
              );
            })}
          </nav>
        </div>

        {/* Grade Switcher Tabs */}
        <nav
          className="flex flex-wrap items-center gap-1.5"
          aria-label="Switch grade pathway"
        >
          {streamGrades.map((g) => {
            const active = g.gradeNumber === grade;
            const path = `/pathways/${stream.slug}/grade-${g.gradeNumber}`;
            return (
              <a
                key={g.id}
                href={path}
                onClick={(e) => handleLinkClick(e, path)}
                aria-current={active ? 'page' : undefined}
                className={`min-h-[36px] px-3.5 py-1.5 text-xs font-medium rounded-lg border inline-flex items-center transition-colors ${
                  active
                    ? 'bg-teal-500/20 border-teal-400 text-teal-100 font-semibold'
                    : 'bg-[#0F1E36] border-[#233B61] text-slate-300 hover:bg-[#142847] hover:text-white'
                }`}
              >
                {g.name}
              </a>
            );
          })}
        </nav>
      </div>

      {/* Category Placeholders & Linked Topics for This Stream & Grade */}
      <section
        aria-label={`Grade ${grade} ${stream.shortName} topic categories`}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
      >
        {streamCategories.map((category) => {
          const gradeCategoryTopics = getTopicsForCategory(
            stream.id,
            category.id,
            grade
          );
          return (
            <CategoryCard
              key={category.id}
              category={category}
              topics={gradeCategoryTopics}
              href={`/explore/${stream.slug}/${category.slug}`}
              onNavigate={onNavigate}
              emptyPlaceholder={`Grade ${grade} ${stream.shortName} · ${category.name} topics will be added here.`}
            />
          );
        })}
      </section>

      {prerequisiteRevisionTopics.length > 0 && (
        <section
          aria-label="Grade 9 prerequisite revision tools"
          className="bg-[#0F1E36] border border-[#233B61] rounded-xl p-5 flex flex-col gap-3"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <span className="text-[11px] font-mono uppercase tracking-wider text-sky-300">
                Grade 9 Prerequisite Revision
              </span>
              <h2 className="text-base font-semibold text-white mt-0.5">
                Revision Tools for Incoming Grade 10 Learners
              </h2>
            </div>
            <span className="text-xs text-slate-400">
              Grade 9 revision (not Grade 10 curriculum content)
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {prerequisiteRevisionTopics.map((topic) => (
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
