import { useState } from 'react';
import { CategoryCard, TopicCard } from '../components/CategoryCard';
import { useCurriculum } from '../context/CurriculumContext';

interface ExploreTopicsPageProps {
  onNavigate: (path: string) => void;
}

export default function ExploreTopicsPage({
  onNavigate,
}: ExploreTopicsPageProps) {
  const {
    subjects,
    topics,
    loading,
    getAllDistinctGradeNumbers,
    getCategoriesForSubject,
    getCategoryById,
    getSubjectByIdOrSlug,
    getTopicsForCategory,
  } = useCurriculum();

  const [streamFilter, setStreamFilter] = useState<string>('all');
  const [gradeFilter, setGradeFilter] = useState<number | 'all'>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');

  const gradeNumbers = getAllDistinctGradeNumbers();

  const visibleStreams =
    streamFilter === 'all'
      ? subjects
      : subjects.filter((s) => s.id === streamFilter);

  const availableCategoriesForSelector =
    streamFilter === 'all' ? [] : getCategoriesForSubject(streamFilter);

  const handleStreamChange = (nextStream: string) => {
    setStreamFilter(nextStream);
    setCategoryFilter('all');
  };

  const hasActiveFilter =
    streamFilter !== 'all' ||
    gradeFilter !== 'all' ||
    categoryFilter !== 'all';

  const matchingTopics = topics.filter(
    (topic) =>
      (streamFilter === 'all' || topic.subjectId === streamFilter) &&
      (gradeFilter === 'all' || topic.grades.includes(gradeFilter)) &&
      (categoryFilter === 'all' || topic.categoryId === categoryFilter)
  );

  const handleResetFilters = () => {
    setStreamFilter('all');
    setGradeFilter('all');
    setCategoryFilter('all');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10 flex flex-col gap-7">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#1E3659] pb-5">
        <div className="flex flex-col gap-1.5">
          <span className="text-xs font-mono uppercase tracking-wider text-teal-300">
            Topic Explorer
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
            Explore Topics
          </h1>
          <p className="text-sm text-slate-300">
            Browse CAPS topics independently by mathematics stream, grade, and
            topic category.
          </p>
        </div>

        {hasActiveFilter && (
          <button
            type="button"
            onClick={handleResetFilters}
            className="self-start sm:self-auto px-3 py-1.5 text-xs font-medium rounded-lg bg-[#142847] border border-[#233E66] text-slate-200 hover:text-white hover:border-sky-400/50 transition-colors cursor-pointer shrink-0"
          >
            Clear Filters
          </button>
        )}
      </div>

      {/* Filter Bar: Mathematics Stream, Grade, Topic Category */}
      <section
        aria-label="Topic filters"
        className="bg-[#0F1E36] border border-[#233B61] rounded-2xl p-4 sm:p-5 grid grid-cols-1 lg:grid-cols-12 gap-4"
      >
        {/* Mathematics Stream */}
        <div className="lg:col-span-5 flex flex-col gap-1.5">
          <span className="text-xs font-semibold text-sky-300">
            Mathematics Stream
          </span>
          <div
            className="flex flex-wrap items-center gap-1.5"
            role="group"
            aria-label="Filter by mathematics stream"
          >
            <button
              type="button"
              onClick={() => handleStreamChange('all')}
              aria-pressed={streamFilter === 'all'}
              className={`min-h-[36px] px-3 py-1 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                streamFilter === 'all'
                  ? 'bg-teal-500/20 border-teal-400 text-teal-100 font-semibold'
                  : 'bg-[#0B172A] border-[#233E66] text-slate-300 hover:bg-[#142847] hover:text-white'
              }`}
            >
              All Streams
            </button>
            {subjects.map((stream) => {
              const active = streamFilter === stream.id;
              return (
                <button
                  key={stream.id}
                  type="button"
                  onClick={() => handleStreamChange(stream.id)}
                  aria-pressed={active}
                  className={`min-h-[36px] px-3 py-1 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                    active
                      ? 'bg-teal-500/20 border-teal-400 text-teal-100 font-semibold'
                      : 'bg-[#0B172A] border-[#233E66] text-slate-300 hover:bg-[#142847] hover:text-white'
                  }`}
                >
                  {stream.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Grade */}
        <div className="lg:col-span-4 flex flex-col gap-1.5">
          <span className="text-xs font-semibold text-sky-300">Grade</span>
          <div
            className="flex flex-wrap items-center gap-1.5"
            role="group"
            aria-label="Filter topics by grade"
          >
            <button
              type="button"
              onClick={() => setGradeFilter('all')}
              aria-pressed={gradeFilter === 'all'}
              className={`min-h-[36px] px-3 py-1 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                gradeFilter === 'all'
                  ? 'bg-teal-500/20 border-teal-400 text-teal-100 font-semibold'
                  : 'bg-[#0B172A] border-[#233E66] text-slate-300 hover:bg-[#142847] hover:text-white'
              }`}
            >
              All Grades
            </button>
            {gradeNumbers.map((grade) => {
              const active = gradeFilter === grade;
              return (
                <button
                  key={grade}
                  type="button"
                  onClick={() => setGradeFilter(grade)}
                  aria-pressed={active}
                  className={`min-h-[36px] px-3 py-1 text-xs font-medium rounded-lg border transition-colors cursor-pointer ${
                    active
                      ? 'bg-teal-500/20 border-teal-400 text-teal-100 font-semibold'
                      : 'bg-[#0B172A] border-[#233E66] text-slate-300 hover:bg-[#142847] hover:text-white'
                  }`}
                >
                  Grade {grade}
                </button>
              );
            })}
          </div>
        </div>

        {/* Topic Category */}
        <div className="lg:col-span-3 flex flex-col gap-1.5">
          <label
            htmlFor="filter-category-select"
            className="text-xs font-semibold text-sky-300"
          >
            Topic Category
          </label>
          <select
            id="filter-category-select"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            disabled={streamFilter === 'all'}
            className="min-h-[36px] px-3 py-1 text-xs font-medium text-white bg-[#0B172A] border border-[#233E66] rounded-lg focus:outline-none focus:border-teal-400 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            <option value="all">
              {streamFilter === 'all'
                ? 'Select a stream to filter by category'
                : 'All Categories'}
            </option>
            {availableCategoriesForSelector.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>
      </section>

      {loading ? (
        <div className="bg-[#0F1E36] border border-[#233B61] rounded-2xl p-8 text-center text-sm text-slate-400">
          Loading subjects, categories, and published topics...
        </div>
      ) : (
        <>
          {/* Filtered Matching Topics Results */}
          {hasActiveFilter && (
            <section
              aria-label="Filtered topics"
              className="bg-[#0F1E36] border border-[#233B61] rounded-xl p-5 flex flex-col gap-4"
            >
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-sm font-semibold uppercase tracking-wider text-sky-300">
                  Matching Topics
                </h2>
                <span className="text-xs font-mono text-slate-400 tabular-nums">
                  {matchingTopics.length === 1
                    ? '1 topic'
                    : `${matchingTopics.length} topics`}
                </span>
              </div>

              {matchingTopics.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {matchingTopics.map((topic) => (
                    <TopicCard
                      key={topic.id}
                      topic={topic}
                      streamLabel={
                        getSubjectByIdOrSlug(topic.subjectId)?.shortName
                      }
                      categoryName={getCategoryById(topic.categoryId)?.name}
                      onNavigate={onNavigate}
                    />
                  ))}
                </div>
              ) : (
                <p className="text-sm text-slate-400">
                  No published topics match the selected filters yet.
                </p>
              )}
            </section>
          )}

          {/* Separate Stream Sections & Categories */}
          <div className="flex flex-col gap-8">
            {visibleStreams.map((stream) => {
              const streamCategories = getCategoriesForSubject(
                stream.id,
                gradeFilter === 'all' ? undefined : gradeFilter
              ).filter(
                (cat) => categoryFilter === 'all' || cat.id === categoryFilter
              );

              return (
                <section
                  key={stream.id}
                  aria-label={`${stream.label} categories`}
                  className="flex flex-col gap-4"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#1E3659] pb-2">
                    <h2 className="text-lg font-bold text-white">
                      {stream.label}
                    </h2>
                    <span className="text-xs font-mono text-slate-400 tabular-nums">
                      {streamCategories.length} categories
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {streamCategories.map((category) => {
                      const categoryTopics = getTopicsForCategory(
                        stream.id,
                        category.id,
                        gradeFilter
                      );
                      return (
                        <CategoryCard
                          key={category.id}
                          category={category}
                          topics={categoryTopics}
                          href={`/explore/${stream.slug}/${category.slug}`}
                          onNavigate={onNavigate}
                          emptyPlaceholder={`Topics for ${stream.shortName} · ${category.name} will be added here.`}
                        />
                      );
                    })}
                  </div>
                </section>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
