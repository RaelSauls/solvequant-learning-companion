import { ArrowRight } from 'lucide-react';
import { formatGradesLabel } from '../../../context/CurriculumContext';
import {
  VISUALISATION_REGISTRY,
  type AdminOverviewResponse,
} from '../../../types/cms';

interface DashboardOverviewViewProps {
  overview: AdminOverviewResponse;
  onOpenCurriculumTarget: (
    type: 'subject' | 'grade' | 'category' | 'topic',
    id?: string
  ) => void;
  onEditTopicContent: (topicId: string) => void;
  onPreviewTopic: (topicId: string) => void;
}

function formatToolNames(toolKeys?: string[]): string {
  if (!toolKeys || toolKeys.length === 0) return 'None assigned';
  return toolKeys
    .map((key) => {
      const found = VISUALISATION_REGISTRY.find((r) => r.key === key);
      if (!found) return key;
      return found.name.replace(/\s*\(.*?\)\s*$/, '');
    })
    .join(', ');
}

export default function DashboardOverviewView({
  overview,
  onOpenCurriculumTarget,
  onEditTopicContent,
  onPreviewTopic,
}: DashboardOverviewViewProps) {
  const { totals, subjects, topics, categories } = overview;

  const stats: {
    label: string;
    value: string;
    detail: string;
    targetType: 'subject' | 'grade' | 'category' | 'topic';
    targetId?: string;
  }[] = [
    {
      label: 'Subjects',
      value: String(totals.subjects),
      detail: `${totals.activeSubjects} active`,
      targetType: 'subject',
    },
    {
      label: 'Grades',
      value: String(totals.grades),
      detail: 'Across active subjects',
      targetType: 'grade',
    },
    {
      label: 'Topic Categories',
      value: String(totals.categories),
      detail: 'Curriculum groupings',
      targetType: 'category',
    },
    {
      label: 'Total Topics',
      value: String(totals.topics),
      detail: `${totals.publishedTopics} published · ${totals.draftTopics} draft`,
      targetType: 'topic',
      targetId: topics[0]?.id,
    },
    {
      label: 'Published Topics',
      value: String(totals.publishedTopics),
      detail: 'Live for teachers & learners',
      targetType: 'topic',
      targetId: topics.find((t) => t.status === 'published')?.id || topics[0]?.id,
    },
    {
      label: 'Draft Topics',
      value: String(totals.draftTopics),
      detail: 'In progress / unpublished',
      targetType: 'topic',
      targetId: topics.find((t) => t.status === 'draft')?.id || topics[0]?.id,
    },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-tight text-white">
          Dashboard
        </h1>
        <p className="text-sm text-slate-400">
          SolveQuant Learning Companion overview of subjects, grades,
          categories, topics, interactive tools, and publication status.
        </p>
      </div>

      {/* Summary KPI Grid */}
      <section
        aria-label="Platform content summary"
        className="grid grid-cols-2 lg:grid-cols-3 gap-4"
      >
        {stats.map((stat) => (
          <button
            key={stat.label}
            type="button"
            onClick={() => onOpenCurriculumTarget(stat.targetType, stat.targetId)}
            className="text-left bg-[#0F1E36] border border-[#233B61] hover:border-teal-400/50 rounded-xl p-4 flex flex-col gap-1 transition-colors cursor-pointer"
          >
            <span className="text-xs text-slate-400">{stat.label}</span>
            <span className="text-2xl font-bold font-mono tabular-nums text-white">
              {stat.value}
            </span>
            <span className="text-[11px] text-slate-400">{stat.detail}</span>
          </button>
        ))}
      </section>

      {/* Topics Overview */}
      <section className="bg-[#0F1E36] border border-[#233B61] rounded-2xl p-5 flex flex-col gap-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-base font-semibold text-white">
            Topics Overview
          </h2>
          <button
            type="button"
            onClick={() => onOpenCurriculumTarget('topic', topics[0]?.id)}
            className="inline-flex items-center gap-1 text-xs font-semibold text-teal-300 hover:text-teal-200 cursor-pointer"
          >
            <span>Manage in Curriculum</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>

        {topics.length === 0 ? (
          <p className="text-sm text-slate-400">
            No topics created yet. Create your first topic under Curriculum.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="border-b border-[#1E3659] text-xs text-slate-400">
                  <th className="py-2.5 pr-4 font-medium">Topic</th>
                  <th className="py-2.5 pr-4 font-medium">Subject</th>
                  <th className="py-2.5 pr-4 font-medium">Category</th>
                  <th className="py-2.5 pr-4 font-medium">Grades</th>
                  <th className="py-2.5 pr-4 font-medium">Interactive Tool(s)</th>
                  <th className="py-2.5 pr-4 font-medium">Status</th>
                  <th className="py-2.5 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#182C4A]">
                {topics.map((topic) => {
                  const subj = subjects.find((s) => s.id === topic.subjectId);
                  const cat = categories.find((c) => c.id === topic.categoryId);
                  const toolKeys =
                    topic.toolKeys && topic.toolKeys.length > 0
                      ? topic.toolKeys
                      : topic.visualisationKey
                        ? [topic.visualisationKey]
                        : [];

                  return (
                    <tr key={topic.id} className="hover:bg-[#142847]/40">
                      <td className="py-3 pr-4 font-medium text-white">
                        {topic.title}
                      </td>
                      <td className="py-3 pr-4 text-slate-300">
                        {subj?.shortName || topic.subjectId}
                      </td>
                      <td className="py-3 pr-4 text-slate-300">
                        {cat?.name || topic.categoryId}
                      </td>
                      <td className="py-3 pr-4 text-xs font-mono text-sky-300 whitespace-nowrap">
                        {formatGradesLabel(topic.grades)}
                      </td>
                      <td className="py-3 pr-4 text-xs text-slate-300">
                        {toolKeys.length > 0 ? (
                          <span className="text-teal-200">
                            {formatToolNames(toolKeys)}
                          </span>
                        ) : (
                          <span className="text-slate-500">None assigned</span>
                        )}
                      </td>
                      <td className="py-3 pr-4">
                        <span
                          className={`text-xs font-mono ${
                            topic.status === 'published'
                              ? 'text-emerald-300'
                              : 'text-amber-300'
                          }`}
                        >
                          {topic.status === 'published' ? 'Published' : 'Draft'}
                        </span>
                      </td>
                      <td className="py-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => onPreviewTopic(topic.id)}
                            className="px-2.5 py-1 text-xs rounded-lg bg-[#142847] border border-[#233E66] text-sky-200 hover:text-white cursor-pointer"
                          >
                            Preview
                          </button>
                          <button
                            type="button"
                            onClick={() => onEditTopicContent(topic.id)}
                            className="px-2.5 py-1 text-xs rounded-lg bg-teal-600/25 border border-teal-400/50 text-teal-200 hover:bg-teal-600/40 cursor-pointer"
                          >
                            Edit Topic
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
