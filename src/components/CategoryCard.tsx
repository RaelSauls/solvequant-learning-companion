import { ArrowRight } from 'lucide-react';
import { formatGradesLabel } from '../context/CurriculumContext';
import type { CategoryItem, TopicItem } from '../types/cms';

interface CategoryCardProps {
  category: CategoryItem;
  topics: TopicItem[];
  href: string;
  onNavigate: (path: string) => void;
  emptyPlaceholder?: string;
}

export function CategoryCard({
  category,
  topics,
  href,
  onNavigate,
  emptyPlaceholder = 'Topics for this category will be added here.',
}: CategoryCardProps) {
  const handleClick = (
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
    <div className="bg-[#0F1E36] border border-[#233B61] rounded-xl p-5 flex flex-col justify-between gap-4 hover:border-sky-400/50 transition-colors">
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-3">
          <span className="text-xs font-mono font-semibold text-teal-300 tabular-nums">
            {String(category.displayOrder).padStart(2, '0')}
          </span>
          <span className="text-xs font-mono text-slate-400 tabular-nums">
            {topics.length === 1 ? '1 topic' : `${topics.length} topics`}
          </span>
        </div>

        <a
          href={href}
          onClick={(e) => handleClick(e, href)}
          className="group inline-flex items-center justify-between gap-2 text-lg font-semibold text-white hover:text-sky-300 transition-colors"
        >
          <span>{category.name}</span>
          <ArrowRight
            className="w-4 h-4 text-slate-400 group-hover:text-sky-300 group-hover:translate-x-0.5 transition-all shrink-0"
            aria-hidden="true"
          />
        </a>

        {topics.length > 0 ? (
          <ul className="flex flex-col gap-2 pt-1">
            {topics.map((topic) => {
              const topicHref = `/topics/${topic.slug}`;
              return (
                <li key={topic.id}>
                  <a
                    href={topicHref}
                    onClick={(e) => handleClick(e, topicHref)}
                    className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-[#142847] border border-[#233E66] hover:border-teal-400/60 text-sm font-medium text-slate-100 hover:text-white transition-colors"
                  >
                    <span className="truncate">{topic.title}</span>
                    <span className="text-[11px] font-mono text-teal-300 whitespace-nowrap shrink-0">
                      {formatGradesLabel(topic.grades)}
                    </span>
                  </a>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="text-xs text-slate-400 leading-relaxed">
            {emptyPlaceholder}
          </p>
        )}
      </div>

      <div className="pt-2 border-t border-[#1C3357] flex items-center justify-between">
        <a
          href={href}
          onClick={(e) => handleClick(e, href)}
          className="text-xs font-medium text-sky-300 hover:text-sky-200 inline-flex items-center gap-1 transition-colors"
        >
          <span>Open {category.shortLabel}</span>
          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}

interface TopicCardProps {
  topic: TopicItem;
  streamLabel?: string;
  categoryName?: string;
  onNavigate: (path: string) => void;
}

export function TopicCard({
  topic,
  streamLabel,
  categoryName,
  onNavigate,
}: TopicCardProps) {
  const path = `/topics/${topic.slug}`;

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
      return;
    }
    e.preventDefault();
    onNavigate(path);
  };

  return (
    <a
      href={path}
      onClick={handleClick}
      className="group bg-[#0F1E36] border border-[#233B61] hover:border-teal-400/60 rounded-xl p-5 flex flex-col justify-between gap-4 transition-colors"
    >
      <div className="flex flex-col gap-2">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-medium text-sky-300">
            {streamLabel ? `${streamLabel} · ` : ''}
            {categoryName}
          </span>
          <span className="font-mono text-teal-300 tabular-nums">
            {formatGradesLabel(topic.grades)}
          </span>
        </div>
        <h3 className="text-base sm:text-lg font-semibold text-white group-hover:text-teal-200 transition-colors">
          {topic.title}
        </h3>
        <p className="text-sm text-slate-300">{topic.shortDescription}</p>
      </div>

      <div className="flex items-center justify-between pt-3 border-t border-[#1C3357] text-xs font-semibold text-teal-300">
        <span>Open interactive topic</span>
        <ArrowRight
          className="w-4 h-4 group-hover:translate-x-0.5 transition-transform"
          aria-hidden="true"
        />
      </div>
    </a>
  );
}
