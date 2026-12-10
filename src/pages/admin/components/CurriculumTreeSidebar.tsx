import {
  BookOpen,
  ChevronDown,
  ChevronRight,
  Folder,
  GraduationCap,
  Layers,
  Plus,
} from 'lucide-react';
import type {
  CategoryItem,
  GradeItem,
  SectionItem,
  SubjectItem,
  TopicItem,
} from '../../../types/cms';
import {
  categoryKey,
  gradeKey,
  subjectKey,
  topicKey,
  type CreateTreeTarget,
  type SelectedTreeNode,
} from './curriculumTreeTypes';

interface CurriculumTreeSidebarProps {
  subjects: SubjectItem[];
  grades: GradeItem[];
  categories: CategoryItem[];
  topics: TopicItem[];
  sectionsByTopicId?: Record<string, SectionItem[]>;
  expandedKeys: Set<string>;
  selectedKey: string | null;
  onToggleExpand: (key: string) => void;
  onSelectNode: (node: SelectedTreeNode) => void;
  onStartCreate: (target: CreateTreeTarget) => void;
}

export default function CurriculumTreeSidebar({
  subjects,
  grades,
  categories,
  topics,
  sectionsByTopicId = {},
  expandedKeys,
  selectedKey,
  onToggleExpand,
  onSelectNode,
  onStartCreate,
}: CurriculumTreeSidebarProps) {
  const sortedSubjects = [...subjects].sort(
    (a, b) => a.displayOrder - b.displayOrder
  );

  const renderTopicItem = (
    topic: TopicItem,
    subjectId: string,
    gradeId: string | null,
    gradeNumber: number | null,
    categoryId: string,
    indentClass: string
  ) => {
    const tKey = topicKey(subjectId, gradeId, categoryId, topic.id);
    const tSelected = selectedKey === tKey;
    const toolCount =
      topic.toolKeys?.length ??
      (sectionsByTopicId[topic.id]?.filter((s) => Boolean(s.visualisationKey))
        .length ||
        (topic.visualisationKey ? 1 : 0));

    return (
      <div key={tKey} className="flex flex-col">
        <button
          type="button"
          onClick={() =>
            onSelectNode({
              type: 'topic',
              id: topic.id,
              subjectId,
              gradeId,
              gradeNumber,
              categoryId,
              key: tKey,
            })
          }
          className={`flex items-center gap-1.5 pr-2 py-1.5 rounded-lg text-left transition-colors cursor-pointer ${
            tSelected
              ? 'bg-teal-500/20 border border-teal-400/60 text-white'
              : 'border border-transparent hover:bg-[#142847]/70 text-slate-200'
          }`}
          style={{ paddingLeft: indentClass }}
        >
          <BookOpen
            className="w-3.5 h-3.5 text-teal-300 shrink-0"
            aria-hidden="true"
          />
          <span className="text-xs font-medium truncate flex-1">
            {topic.title}
          </span>
          {toolCount > 0 && (
            <span className="shrink-0 px-1.5 py-0.5 text-[10px] font-mono rounded bg-[#142847] border border-[#233E66] text-sky-300 leading-none">
              {toolCount} {toolCount === 1 ? 'tool' : 'tools'}
            </span>
          )}
          {topic.status === 'draft' && (
            <span className="shrink-0 px-1.5 py-0.5 text-[10px] font-mono rounded bg-amber-500/20 border border-amber-400/40 text-amber-200 leading-none">
              Draft
            </span>
          )}
        </button>
      </div>
    );
  };

  return (
    <aside
      aria-label="Curriculum hierarchy"
      className="bg-[#0F1E36] border border-[#233B61] rounded-2xl flex flex-col overflow-hidden"
    >
      <div className="px-4 py-3 border-b border-[#1E3659] flex items-center justify-between gap-2 bg-[#0D1C34]">
        <div>
          <h2 className="text-sm font-semibold text-white">Curriculum Tree</h2>
          <p className="text-[11px] text-slate-400">
            Subject → Grade → Category → Topic
          </p>
        </div>
        <button
          type="button"
          onClick={() => onStartCreate({ type: 'subject' })}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-teal-600 hover:bg-teal-500 text-white shrink-0 cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Add subject</span>
        </button>
      </div>

      <div className="p-2.5 flex flex-col gap-1 max-h-[calc(100vh-14rem)] overflow-y-auto">
        {sortedSubjects.length === 0 ? (
          <div className="p-6 text-center text-xs text-slate-400">
            No subjects yet. Click &ldquo;Add subject&rdquo; above to begin.
          </div>
        ) : (
          sortedSubjects.map((subj) => {
            const sKey = subjectKey(subj.id);
            const sExpanded = expandedKeys.has(sKey);
            const sSelected = selectedKey === sKey;
            const subjectGrades = grades
              .filter((g) => g.subjectId === subj.id)
              .sort(
                (a, b) =>
                  a.displayOrder - b.displayOrder ||
                  a.gradeNumber - b.gradeNumber
              );
            const subjectGradeNumbers = new Set(
              subjectGrades.map((g) => g.gradeNumber)
            );
            const subjectTopics = topics.filter((t) => t.subjectId === subj.id);
            const grade9Topics = subjectTopics.filter((t) =>
              t.grades.includes(9)
            );
            const orphanTopics = subjectTopics.filter(
              (t) =>
                !t.grades.some((gn) => subjectGradeNumbers.has(gn)) &&
                !t.grades.includes(9)
            );
            const unassignedCategories = categories
              .filter(
                (c) =>
                  c.subjectId === subj.id &&
                  (!c.assignedGrades.some((gn) => subjectGradeNumbers.has(gn)) ||
                    orphanTopics.some((t) => t.categoryId === c.id))
              )
              .sort((a, b) => a.displayOrder - b.displayOrder);

            const prereqKey = gradeKey(subj.id, 'prereq-9');
            const prereqExpanded = expandedKeys.has(prereqKey);
            const grade9Categories = categories
              .filter(
                (c) =>
                  c.subjectId === subj.id &&
                  grade9Topics.some((t) => t.categoryId === c.id)
              )
              .sort((a, b) => a.displayOrder - b.displayOrder);

            return (
              <div key={sKey} className="flex flex-col">
                <div
                  className={`flex items-center gap-1 px-1.5 py-1.5 rounded-lg transition-colors ${
                    sSelected
                      ? 'bg-teal-500/20 border border-teal-400/60 text-white'
                      : 'border border-transparent hover:bg-[#142847]/70'
                  } ${!subj.isActive ? 'opacity-55 text-slate-400' : 'text-white'}`}
                >
                  <button
                    type="button"
                    onClick={() => onToggleExpand(sKey)}
                    aria-expanded={sExpanded}
                    aria-label={`${sExpanded ? 'Collapse' : 'Expand'} ${subj.name}`}
                    className="p-0.5 rounded text-slate-400 hover:text-white shrink-0 cursor-pointer"
                  >
                    {sExpanded ? (
                      <ChevronDown className="w-3.5 h-3.5" />
                    ) : (
                      <ChevronRight className="w-3.5 h-3.5" />
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      onSelectNode({
                        type: 'subject',
                        id: subj.id,
                        key: sKey,
                      })
                    }
                    className="flex-1 min-w-0 flex items-center gap-1.5 text-left py-0.5 cursor-pointer"
                  >
                    <Layers
                      className="w-3.5 h-3.5 text-teal-400 shrink-0"
                      aria-hidden="true"
                    />
                    <span className="text-xs font-semibold truncate">
                      {subj.shortName || subj.name}
                    </span>
                    {!subj.isActive && (
                      <span className="text-[10px] font-mono text-slate-500 shrink-0">
                        (Inactive)
                      </span>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onStartCreate({
                        type: 'grade',
                        subjectId: subj.id,
                        parentKey: sKey,
                      });
                    }}
                    aria-label={`Add grade to ${subj.name}`}
                    title="Add grade"
                    className="p-1 rounded text-slate-400 hover:text-teal-200 hover:bg-[#1A3359] shrink-0 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                {sExpanded && (
                  <div className="flex flex-col gap-0.5 mt-0.5">
                    {subjectGrades.length === 0 &&
                    grade9Topics.length === 0 &&
                    unassignedCategories.length === 0 ? (
                      <div
                        className="text-[11px] text-slate-500 italic py-1"
                        style={{ paddingLeft: '28px' }}
                      >
                        No grades yet
                      </div>
                    ) : (
                      <>
                        {subjectGrades.map((grade) => {
                          const gKey = gradeKey(subj.id, grade.id);
                          const gExpanded = expandedKeys.has(gKey);
                          const gSelected = selectedKey === gKey;
                          const gradeCategories = categories
                            .filter(
                              (c) =>
                                c.subjectId === subj.id &&
                                c.assignedGrades.includes(grade.gradeNumber)
                            )
                            .sort((a, b) => a.displayOrder - b.displayOrder);

                          return (
                            <div key={gKey} className="flex flex-col">
                              <div
                                className={`flex items-center gap-1 pr-1.5 py-1 rounded-lg transition-colors ${
                                  gSelected
                                    ? 'bg-teal-500/20 border border-teal-400/60 text-white'
                                    : 'border border-transparent hover:bg-[#142847]/70'
                                } ${
                                  !subj.isActive || !grade.isActive
                                    ? 'opacity-55 text-slate-400'
                                    : 'text-slate-100'
                                }`}
                                style={{ paddingLeft: '16px' }}
                              >
                                <button
                                  type="button"
                                  onClick={() => onToggleExpand(gKey)}
                                  aria-expanded={gExpanded}
                                  aria-label={`${gExpanded ? 'Collapse' : 'Expand'} ${grade.name}`}
                                  className="p-0.5 rounded text-slate-400 hover:text-white shrink-0 cursor-pointer"
                                >
                                  {gExpanded ? (
                                    <ChevronDown className="w-3.5 h-3.5" />
                                  ) : (
                                    <ChevronRight className="w-3.5 h-3.5" />
                                  )}
                                </button>

                                <button
                                  type="button"
                                  onClick={() =>
                                    onSelectNode({
                                      type: 'grade',
                                      id: grade.id,
                                      subjectId: subj.id,
                                      key: gKey,
                                    })
                                  }
                                  className="flex-1 min-w-0 flex items-center gap-1.5 text-left py-0.5 cursor-pointer"
                                >
                                  <GraduationCap
                                    className="w-3.5 h-3.5 text-sky-300 shrink-0"
                                    aria-hidden="true"
                                  />
                                  <span className="text-xs font-medium truncate">
                                    {grade.name}
                                  </span>
                                  {!grade.isActive && (
                                    <span className="text-[10px] font-mono text-slate-500 shrink-0">
                                      (Inactive)
                                    </span>
                                  )}
                                </button>

                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onStartCreate({
                                      type: 'category',
                                      subjectId: subj.id,
                                      gradeId: grade.id,
                                      gradeNumber: grade.gradeNumber,
                                      parentKey: gKey,
                                    });
                                  }}
                                  aria-label={`Add category to ${grade.name}`}
                                  title="Add category"
                                  className="p-1 rounded text-slate-400 hover:text-teal-200 hover:bg-[#1A3359] shrink-0 cursor-pointer"
                                >
                                  <Plus className="w-3.5 h-3.5" />
                                </button>
                              </div>

                              {gExpanded && (
                                <div className="flex flex-col gap-0.5 mt-0.5">
                                  {gradeCategories.length === 0 ? (
                                    <div
                                      className="text-[11px] text-slate-500 italic py-1"
                                      style={{ paddingLeft: '42px' }}
                                    >
                                      No categories
                                    </div>
                                  ) : (
                                    gradeCategories.map((cat) => {
                                      const cKey = categoryKey(
                                        subj.id,
                                        grade.id,
                                        cat.id
                                      );
                                      const cExpanded = expandedKeys.has(cKey);
                                      const cSelected = selectedKey === cKey;
                                      const catTopics = topics
                                        .filter(
                                          (t) =>
                                            t.subjectId === subj.id &&
                                            t.categoryId === cat.id &&
                                            t.grades.includes(grade.gradeNumber)
                                        )
                                        .sort(
                                          (a, b) =>
                                            a.displayOrder - b.displayOrder
                                        );

                                      return (
                                        <div key={cKey} className="flex flex-col">
                                          <div
                                            className={`flex items-center gap-1 pr-1.5 py-1 rounded-lg transition-colors ${
                                              cSelected
                                                ? 'bg-teal-500/20 border border-teal-400/60 text-white'
                                                : 'border border-transparent hover:bg-[#142847]/70'
                                            } ${
                                              !subj.isActive ||
                                              !grade.isActive ||
                                              !cat.isActive
                                                ? 'opacity-55 text-slate-400'
                                                : 'text-slate-200'
                                            }`}
                                            style={{ paddingLeft: '30px' }}
                                          >
                                            <button
                                              type="button"
                                              onClick={() =>
                                                onToggleExpand(cKey)
                                              }
                                              aria-expanded={cExpanded}
                                              aria-label={`${cExpanded ? 'Collapse' : 'Expand'} ${cat.name}`}
                                              className="p-0.5 rounded text-slate-400 hover:text-white shrink-0 cursor-pointer"
                                            >
                                              {cExpanded ? (
                                                <ChevronDown className="w-3.5 h-3.5" />
                                              ) : (
                                                <ChevronRight className="w-3.5 h-3.5" />
                                              )}
                                            </button>

                                            <button
                                              type="button"
                                              onClick={() =>
                                                onSelectNode({
                                                  type: 'category',
                                                  id: cat.id,
                                                  subjectId: subj.id,
                                                  gradeId: grade.id,
                                                  gradeNumber:
                                                    grade.gradeNumber,
                                                  key: cKey,
                                                })
                                              }
                                              className="flex-1 min-w-0 flex items-center gap-1.5 text-left py-0.5 cursor-pointer"
                                            >
                                              <Folder
                                                className="w-3.5 h-3.5 text-amber-300 shrink-0"
                                                aria-hidden="true"
                                              />
                                              <span className="text-xs font-medium truncate">
                                                {cat.name}
                                              </span>
                                              {!cat.isActive && (
                                                <span className="text-[10px] font-mono text-slate-500 shrink-0">
                                                  (Inactive)
                                                </span>
                                              )}
                                            </button>

                                            <button
                                              type="button"
                                              onClick={(e) => {
                                                e.stopPropagation();
                                                onStartCreate({
                                                  type: 'topic',
                                                  subjectId: subj.id,
                                                  gradeId: grade.id,
                                                  gradeNumber:
                                                    grade.gradeNumber,
                                                  categoryId: cat.id,
                                                  parentKey: cKey,
                                                });
                                              }}
                                              aria-label={`Add topic to ${cat.name}`}
                                              title="Add topic"
                                              className="p-1 rounded text-slate-400 hover:text-teal-200 hover:bg-[#1A3359] shrink-0 cursor-pointer"
                                            >
                                              <Plus className="w-3.5 h-3.5" />
                                            </button>
                                          </div>

                                          {cExpanded && (
                                            <div className="flex flex-col gap-0.5 mt-0.5">
                                              {catTopics.length === 0 ? (
                                                <div
                                                  className="text-[11px] text-slate-500 italic py-1"
                                                  style={{ paddingLeft: '54px' }}
                                                >
                                                  No topics
                                                </div>
                                              ) : (
                                                catTopics.map((topic) =>
                                                  renderTopicItem(
                                                    topic,
                                                    subj.id,
                                                    grade.id,
                                                    grade.gradeNumber,
                                                    cat.id,
                                                    '48px'
                                                  )
                                                )
                                              )}
                                            </div>
                                          )}
                                        </div>
                                      );
                                    })
                                  )}
                                </div>
                              )}
                            </div>
                          );
                        })}

                        {/* Grade 9 Prerequisite / Revision branch (when applicable) */}
                        {grade9Categories.length > 0 && (
                          <div className="flex flex-col mt-0.5">
                            <div
                              className="flex items-center gap-1 pr-1.5 py-1 rounded-lg border border-transparent hover:bg-[#142847]/70 text-sky-200"
                              style={{ paddingLeft: '16px' }}
                            >
                              <button
                                type="button"
                                onClick={() => onToggleExpand(prereqKey)}
                                aria-expanded={prereqExpanded}
                                aria-label={`${prereqExpanded ? 'Collapse' : 'Expand'} Grade 9 Revision`}
                                className="p-0.5 rounded text-slate-400 hover:text-white shrink-0 cursor-pointer"
                              >
                                {prereqExpanded ? (
                                  <ChevronDown className="w-3.5 h-3.5" />
                                ) : (
                                  <ChevronRight className="w-3.5 h-3.5" />
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={() => onToggleExpand(prereqKey)}
                                className="flex-1 min-w-0 flex items-center gap-1.5 text-left py-0.5 cursor-pointer"
                              >
                                <GraduationCap
                                  className="w-3.5 h-3.5 text-sky-300 shrink-0"
                                  aria-hidden="true"
                                />
                                <span className="text-xs font-medium truncate">
                                  Grade 9 (Revision)
                                </span>
                              </button>
                            </div>

                            {prereqExpanded && (
                              <div className="flex flex-col gap-0.5 mt-0.5">
                                {grade9Categories.map((cat) => {
                                  const cKey = categoryKey(
                                    subj.id,
                                    'prereq-9',
                                    cat.id
                                  );
                                  const cExpanded = expandedKeys.has(cKey);
                                  const catTopics = grade9Topics
                                    .filter((t) => t.categoryId === cat.id)
                                    .sort(
                                      (a, b) => a.displayOrder - b.displayOrder
                                    );
                                  return (
                                    <div key={cKey} className="flex flex-col">
                                      <div
                                        className="flex items-center gap-1 pr-1.5 py-1 rounded-lg border border-transparent hover:bg-[#142847]/70 text-slate-200"
                                        style={{ paddingLeft: '30px' }}
                                      >
                                        <button
                                          type="button"
                                          onClick={() => onToggleExpand(cKey)}
                                          aria-expanded={cExpanded}
                                          aria-label={`${cExpanded ? 'Collapse' : 'Expand'} ${cat.name}`}
                                          className="p-0.5 rounded text-slate-400 hover:text-white shrink-0 cursor-pointer"
                                        >
                                          {cExpanded ? (
                                            <ChevronDown className="w-3.5 h-3.5" />
                                          ) : (
                                            <ChevronRight className="w-3.5 h-3.5" />
                                          )}
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => onToggleExpand(cKey)}
                                          className="flex-1 min-w-0 flex items-center gap-1.5 text-left py-0.5 cursor-pointer"
                                        >
                                          <Folder
                                            className="w-3.5 h-3.5 text-amber-300 shrink-0"
                                            aria-hidden="true"
                                          />
                                          <span className="text-xs font-medium truncate">
                                            {cat.name}
                                          </span>
                                        </button>
                                        <button
                                          type="button"
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            onStartCreate({
                                              type: 'topic',
                                              subjectId: subj.id,
                                              gradeId: null,
                                              gradeNumber: 9,
                                              categoryId: cat.id,
                                              parentKey: cKey,
                                            });
                                          }}
                                          aria-label={`Add Grade 9 revision topic to ${cat.name}`}
                                          title="Add Grade 9 revision topic"
                                          className="p-1 rounded text-slate-400 hover:text-teal-200 hover:bg-[#1A3359] shrink-0 cursor-pointer"
                                        >
                                          <Plus className="w-3.5 h-3.5" />
                                        </button>
                                      </div>

                                      {cExpanded && (
                                        <div className="flex flex-col gap-0.5 mt-0.5">
                                          {catTopics.map((topic) =>
                                            renderTopicItem(
                                              topic,
                                              subj.id,
                                              null,
                                              9,
                                              cat.id,
                                              '48px'
                                            )
                                          )}
                                        </div>
                                      )}
                                    </div>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        )}
                      </>
                    )}

                    {/* Fallback branch only shown if a topic or category has no matching grade */}
                    {unassignedCategories.length > 0 && (
                      <div className="flex flex-col mt-1">
                        <div
                          className="text-[10px] font-mono text-amber-300/80 uppercase tracking-wider py-1"
                          style={{ paddingLeft: '20px' }}
                        >
                          Other / Unassigned
                        </div>
                        {unassignedCategories.map((cat) => {
                          const cKey = categoryKey(subj.id, null, cat.id);
                          const cExpanded = expandedKeys.has(cKey);
                          const cSelected = selectedKey === cKey;
                          const catTopics = orphanTopics
                            .filter((t) => t.categoryId === cat.id)
                            .sort((a, b) => a.displayOrder - b.displayOrder);
                          return (
                            <div key={cKey} className="flex flex-col">
                              <div
                                className={`flex items-center gap-1 pr-1.5 py-1 rounded-lg transition-colors ${
                                  cSelected
                                    ? 'bg-teal-500/20 border border-teal-400/60 text-white'
                                    : 'border border-transparent hover:bg-[#142847]/70 text-slate-300'
                                }`}
                                style={{ paddingLeft: '24px' }}
                              >
                                <button
                                  type="button"
                                  onClick={() => onToggleExpand(cKey)}
                                  className="p-0.5 rounded text-slate-400 hover:text-white shrink-0 cursor-pointer"
                                >
                                  {cExpanded ? (
                                    <ChevronDown className="w-3.5 h-3.5" />
                                  ) : (
                                    <ChevronRight className="w-3.5 h-3.5" />
                                  )}
                                </button>
                                <button
                                  type="button"
                                  onClick={() =>
                                    onSelectNode({
                                      type: 'category',
                                      id: cat.id,
                                      subjectId: subj.id,
                                      gradeId: null,
                                      gradeNumber: null,
                                      key: cKey,
                                    })
                                  }
                                  className="flex-1 min-w-0 flex items-center gap-1.5 text-left py-0.5 cursor-pointer"
                                >
                                  <Folder className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                                  <span className="text-xs truncate">
                                    {cat.name}
                                  </span>
                                </button>
                              </div>
                              {cExpanded &&
                                catTopics.map((topic) =>
                                  renderTopicItem(
                                    topic,
                                    subj.id,
                                    null,
                                    null,
                                    cat.id,
                                    '44px'
                                  )
                                )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </aside>
  );
}
