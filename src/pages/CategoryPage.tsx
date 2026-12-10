import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { TopicCard } from '../components/CategoryCard';
import { useCurriculum } from '../context/CurriculumContext';

interface CategoryPageProps {
  streamId: string;
  categorySlug: string;
  onNavigate: (path: string) => void;
}

export default function CategoryPage({
  streamId,
  categorySlug,
  onNavigate,
}: CategoryPageProps) {
  const {
    loading,
    getSubjectByIdOrSlug,
    getGradesForSubject,
    getCategoriesForSubject,
    getCategoryBySubjectAndSlug,
    getTopicsForCategory,
  } = useCurriculum();

  const [gradeFilter, setGradeFilter] = useState<number | 'all'>('all');

  const stream = getSubjectByIdOrSlug(streamId);
  const category = stream
    ? getCategoryBySubjectAndSlug(stream.id, categorySlug)
    : undefined;

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 text-sm text-slate-400">
        Loading category...
      </div>
    );
  }

  if (!stream || !category) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 flex flex-col gap-4">
        <p className="text-slate-300 text-sm">
          This topic category could not be found or is currently inactive.
        </p>
        <button
          type="button"
          onClick={() => onNavigate('/explore')}
          className="self-start px-4 py-2 text-xs font-semibold rounded-lg bg-[#142847] border border-[#233E66] text-sky-300 hover:text-white cursor-pointer"
        >
          Back to Explore Topics
        </button>
      </div>
    );
  }

  const streamGrades = getGradesForSubject(stream.id);
  const streamCategories = getCategoriesForSubject(stream.id);
  const topics = getTopicsForCategory(stream.id, category.id, gradeFilter);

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
      {/* Breadcrumb & Filters */}
      <div className="flex flex-col gap-4 border-b border-[#1E3659] pb-6">
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
          <a
            href="/explore"
            onClick={(e) => handleLinkClick(e, '/explore')}
            className="inline-flex items-center gap-1.5 text-sky-300 hover:text-sky-200 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Explore Topics</span>
          </a>
          <span>/</span>
          <span className="text-teal-300">{stream.label}</span>
          <span>/</span>
          <span className="text-slate-200 font-medium">{category.name}</span>
        </div>

        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-mono uppercase tracking-wider text-teal-300">
              {stream.label} · Category{' '}
              {String(category.displayOrder).padStart(2, '0')}
            </span>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white mt-1">
              {category.name}
            </h1>
            {category.description && (
              <p className="text-sm text-slate-300 mt-1">
                {category.description}
              </p>
            )}
          </div>

          {/* Grade Filter */}
          <div
            className="flex flex-wrap items-center gap-1.5"
            role="group"
            aria-label="Filter category topics by grade"
          >
            <button
              type="button"
              onClick={() => setGradeFilter('all')}
              aria-pressed={gradeFilter === 'all'}
              className={`min-h-[36px] px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                gradeFilter === 'all'
                  ? 'bg-teal-500/20 border-teal-400 text-teal-100 font-semibold'
                  : 'bg-[#0F1E36] border-[#233B61] text-slate-300 hover:bg-[#142847] hover:text-white'
              }`}
            >
              All Grades
            </button>
            {streamGrades.map((g) => {
              const active = gradeFilter === g.gradeNumber;
              return (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setGradeFilter(g.gradeNumber)}
                  aria-pressed={active}
                  className={`min-h-[36px] px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                    active
                      ? 'bg-teal-500/20 border-teal-400 text-teal-100 font-semibold'
                      : 'bg-[#0F1E36] border-[#233B61] text-slate-300 hover:bg-[#142847] hover:text-white'
                  }`}
                >
                  {g.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Stream-scoped Category Switcher */}
        <nav
          className="flex items-center gap-1.5 overflow-x-auto pb-1"
          aria-label={`Switch category in ${stream.shortName}`}
        >
          {streamCategories.map((cat) => {
            const active = cat.id === category.id;
            const path = `/explore/${stream.slug}/${cat.slug}`;
            return (
              <a
                key={cat.id}
                href={path}
                onClick={(e) => handleLinkClick(e, path)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-sky-500/20 border-sky-400/60 text-sky-200'
                    : 'bg-[#0F1E36] border-[#233B61] text-slate-300 hover:bg-[#142847] hover:text-white'
                }`}
              >
                {cat.name}
              </a>
            );
          })}
        </nav>
      </div>

      {/* Topics List or Structural Placeholder */}
      {topics.length > 0 ? (
        <section
          aria-label={`${category.name} topics`}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
        >
          {topics.map((topic) => (
            <TopicCard
              key={topic.id}
              topic={topic}
              streamLabel={stream.shortName}
              categoryName={category.name}
              onNavigate={onNavigate}
            />
          ))}
        </section>
      ) : (
        <section className="bg-[#0F1E36] border border-dashed border-[#2A4773] rounded-2xl p-8 sm:p-10 text-center flex flex-col items-center gap-2">
          <h2 className="text-base font-semibold text-white">
            {stream.label} · {category.name}
          </h2>
          <p className="text-sm text-slate-400 max-w-md">
            {gradeFilter === 'all'
              ? `Topics for ${category.name} (${stream.shortName}) will be added here.`
              : `No Grade ${gradeFilter} topics have been published in ${category.name} (${stream.shortName}) yet.`}
          </p>
        </section>
      )}
    </div>
  );
}
