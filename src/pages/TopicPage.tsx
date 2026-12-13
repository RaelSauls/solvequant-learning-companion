import { useEffect, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import FunctionsExplorer from '../components/FunctionsExplorer';
import AlgebraicExpressionsExplorer from '../components/AlgebraicExpressionsExplorer';
import AlgebraicExpressionBuilder from '../components/AlgebraicExpressionBuilder';
import { MathRenderer } from '../components/MathRenderer';
import NumberLab from '../components/NumberLab';
import TransformationsActivity from '../components/TransformationsActivity';
import {
  formatGradesLabel,
  useCurriculum,
} from '../context/CurriculumContext';
import { api } from '../lib/api';
import {
  VISUALISATION_REGISTRY,
  type TopicContentBundle,
} from '../types/cms';

interface TopicPageProps {
  topicSlug?: string;
  previewBundle?: TopicContentBundle;
  onNavigate: (path: string) => void;
}

const TRANSFORMATIONS_LEARNER_DESCRIPTION =
  'In this topic, you will reflect and rotate shapes, predict where each vertex will land, and check your predictions on the interactive plane. You will discover the rules that describe each transformation, such as (x, y) → (−x, y) for a reflection in the y-axis, and use them to explain your answers.';

export default function TopicPage({
  topicSlug,
  previewBundle,
  onNavigate,
}: TopicPageProps) {
  const { getSubjectByIdOrSlug, getCategoryById } = useCurriculum();
  const [bundle, setBundle] = useState<TopicContentBundle | null>(
    previewBundle ?? null
  );
  const [loading, setLoading] = useState(!previewBundle);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (previewBundle) {
      setBundle(previewBundle);
      setLoading(false);
      setNotFound(false);
      return;
    }
    if (!topicSlug) {
      setNotFound(true);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setNotFound(false);

    api
      .getPublicTopic(topicSlug)
      .then((data) => {
        if (!cancelled) {
          setBundle(data);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setBundle(null);
          setNotFound(true);
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [topicSlug, previewBundle]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 text-sm text-slate-400">
        Loading topic content...
      </div>
    );
  }

  if (notFound || !bundle) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 flex flex-col gap-4">
        <div className="bg-[#0F1E36] border border-[#233B61] rounded-2xl p-6 flex flex-col gap-3">
          <h1 className="text-xl font-bold text-white">Topic unavailable</h1>
          <p className="text-sm text-slate-300">
            This topic does not exist or is currently saved as an unpublished
            draft.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('/explore')}
            className="self-start px-4 py-2 text-xs font-semibold rounded-lg bg-teal-600 hover:bg-teal-500 text-white cursor-pointer"
          >
            Browse Published Topics
          </button>
        </div>
      </div>
    );
  }

  const { topic, sections } = bundle;
  const stream = getSubjectByIdOrSlug(topic.subjectId);
  const category = getCategoryById(topic.categoryId);
  const isTransformationsTopic =
    topic.slug === 'transformations-of-shapes' ||
    topic.id === 'topic-transformations-of-shapes' ||
    topic.title.trim().toLowerCase() === 'transformations of shapes';

  const pathwayGrades = topic.grades.filter((g) => g >= 10);
  const primaryPathwayGrade = pathwayGrades[0];
  const isGrade9RevisionOnly =
    pathwayGrades.length === 0 && topic.grades.includes(9);

  const briefIntroduction =
    topic.shortDescription.trim() ||
    topic.introduction.trim() ||
    (isTransformationsTopic ? TRANSFORMATIONS_LEARNER_DESCRIPTION : '');

  const activeToolSections = sections.filter(
    (sec) =>
      Boolean(sec.visualisationKey) ||
      sec.visualisationImages.length > 0 ||
      sec.visualisationCaption.trim() !== ''
  );

  const handleLinkClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    path: string
  ) => {
    if (previewBundle) {
      e.preventDefault();
      return;
    }
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      return;
    }
    e.preventDefault();
    onNavigate(path);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 flex flex-col gap-6">
      {/* A. Topic Heading & Brief Introduction */}
      <div className="bg-[#0F1E36] border border-[#233B61] rounded-2xl p-4 sm:p-6 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
          <nav
            aria-label="Topic breadcrumbs"
            className="flex flex-wrap items-center gap-2 text-slate-400"
          >
            <a
              href="/explore"
              onClick={(e) => handleLinkClick(e, '/explore')}
              className="inline-flex items-center gap-1 text-sky-300 hover:text-sky-200 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Explore Topics</span>
            </a>
            {stream && (
              <>
                <span>/</span>
                <span className="text-teal-300">{stream.label}</span>
              </>
            )}
            {category && stream && (
              <>
                <span>/</span>
                <a
                  href={`/explore/${stream.slug}/${category.slug}`}
                  onClick={(e) =>
                    handleLinkClick(
                      e,
                      `/explore/${stream.slug}/${category.slug}`
                    )
                  }
                  className="text-sky-300 hover:text-sky-200 transition-colors"
                >
                  {category.name}
                </a>
              </>
            )}
            <span>/</span>
            <span className="text-slate-200 font-medium">{topic.title}</span>
          </nav>

          {primaryPathwayGrade && stream ? (
            <a
              href={`/pathways/${stream.slug}/grade-${primaryPathwayGrade}`}
              onClick={(e) =>
                handleLinkClick(
                  e,
                  `/pathways/${stream.slug}/grade-${primaryPathwayGrade}`
                )
              }
              className="px-2.5 py-1 rounded-lg bg-[#142847] border border-[#233E66] hover:border-sky-400/50 text-xs font-mono text-teal-300 transition-colors"
            >
              {stream.shortName} · {formatGradesLabel(pathwayGrades)} Pathway
            </a>
          ) : isGrade9RevisionOnly && stream ? (
            <a
              href={
                category
                  ? `/explore/${stream.slug}/${category.slug}`
                  : '/explore'
              }
              onClick={(e) =>
                handleLinkClick(
                  e,
                  category
                    ? `/explore/${stream.slug}/${category.slug}`
                    : '/explore'
                )
              }
              className="px-2.5 py-1 rounded-lg bg-[#142847] border border-[#233E66] hover:border-sky-400/50 text-xs font-mono text-sky-300 transition-colors"
            >
              {stream.shortName} · Grade 9 Prerequisite / Revision
            </a>
          ) : null}
        </div>

        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
            {topic.title}
          </h1>
          {briefIntroduction && (
            <div className="text-sm text-slate-300 mt-1.5 leading-relaxed">
              <MathRenderer content={briefIntroduction} />
            </div>
          )}
        </div>
      </div>

      {/* B. Interactive Learning Tool(s) */}
      {activeToolSections.length === 0 ? (
        <div className="bg-[#0F1E36] border border-dashed border-[#2A4773] rounded-2xl p-8 text-center text-sm text-slate-400">
          No interactive learning tool has been attached to this topic yet.
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          {activeToolSections.map((sec) => {
            const registryItem = VISUALISATION_REGISTRY.find(
              (r) => r.key === sec.visualisationKey
            );
            const showToolHeading =
              activeToolSections.length > 1 ||
              (!isTransformationsTopic && sec.visualisationTitle.trim() !== '');
            const headingText =
              sec.visualisationTitle.trim() ||
              registryItem?.name ||
              'Interactive Tool';

            return (
              <section
                key={sec.id}
                id={`visualisation-${sec.id}`}
                aria-label={headingText}
                className="flex flex-col gap-3"
              >
                {showToolHeading && (
                  <div className="flex items-center justify-between gap-3 px-1">
                    <h2 className="text-base sm:text-lg font-semibold text-white">
                      <MathRenderer content={headingText} inline />
                    </h2>
                    <span className="text-xs font-mono text-teal-300">
                      Interactive Tool
                    </span>
                  </div>
                )}

                {sec.visualisationKey === 'transformations-of-shapes' && (
                  <TransformationsActivity hideHeader={isTransformationsTopic} />
                )}

                {sec.visualisationKey === 'number-detective' && (
                  <NumberLab config={sec.visualisationConfig} />
                )}

                {sec.visualisationKey === 'functions-and-graphs' && (
                  <FunctionsExplorer
                    key={`${sec.id}-${sec.updatedAt}`}
                    config={sec.visualisationConfig}
                  />
                )}

                {sec.visualisationKey === 'algebraic-expressions' && (
                  <AlgebraicExpressionsExplorer />
                )}

                {sec.visualisationKey === 'algebraic-expression-builder' && (
                  <AlgebraicExpressionBuilder />
                )}

                {sec.visualisationCaption.trim() && (
                  <div className="bg-[#0F1E36] border border-[#233B61] rounded-xl px-4 py-3 text-sm text-slate-200">
                    <MathRenderer content={sec.visualisationCaption} />
                  </div>
                )}

                {sec.visualisationImages.length > 0 && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {sec.visualisationImages.map((img) => (
                      <figure
                        key={img.id}
                        className="bg-[#0F1E36] border border-[#233B61] rounded-2xl p-4 flex flex-col gap-2"
                      >
                        <img
                          src={img.url}
                          alt={img.alt || img.caption || topic.title}
                          referrerPolicy="no-referrer"
                          className="w-full max-h-80 object-contain rounded-xl bg-[#0B172A] p-2"
                        />
                        {img.caption && (
                          <figcaption className="text-xs text-slate-300">
                            <MathRenderer content={img.caption} />
                          </figcaption>
                        )}
                      </figure>
                    ))}
                  </div>
                )}
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
