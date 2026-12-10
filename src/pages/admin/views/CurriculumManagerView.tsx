import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Save,
  Wrench,
} from 'lucide-react';
import { formatGradesLabel } from '../../../context/CurriculumContext';
import { api } from '../../../lib/api';
import {
  VISUALISATION_REGISTRY,
  type AdminOverviewResponse,
  type CategoryItem,
  type GradeItem,
  type SectionItem,
  type SubjectItem,
  type TopicContentBundle,
  type TopicItem,
} from '../../../types/cms';
import {
  CategoryEditorPanel,
  GradeEditorPanel,
  SubjectEditorPanel,
  TopicEditorPanel,
} from '../components/CurriculumEntityForms';
import CurriculumTreeSidebar from '../components/CurriculumTreeSidebar';
import {
  categoryKey,
  gradeKey,
  subjectKey,
  topicKey,
  type CreateTreeTarget,
  type SelectedTreeNode,
  type TreeNodeType,
} from '../components/curriculumTreeTypes';

export interface CurriculumJumpTarget {
  type: 'subject' | 'grade' | 'category' | 'topic';
  id?: string;
  nonce: number;
}

interface CurriculumManagerViewProps {
  overview: AdminOverviewResponse;
  jumpTarget: CurriculumJumpTarget | null;
  onConsumeJumpTarget?: () => void;
  onRefresh: () => Promise<void>;
  onPreviewTopic: (topicId: string) => void;
  onConfirmDelete: (
    title: string,
    message: string,
    onConfirm: () => Promise<void>
  ) => void;
}

const LAST_SELECTED_STORAGE_KEY = 'solvequant_admin_curriculum_last_selected_v1';
const VALID_NODE_TYPES: ReadonlySet<TreeNodeType> = new Set([
  'subject',
  'grade',
  'category',
  'topic',
  'section',
]);

const REUSABLE_TOOLS = VISUALISATION_REGISTRY.filter((t) => t.key !== '');

function readLastSelected(): { type: TreeNodeType; id: string } | null {
  try {
    const raw = window.localStorage.getItem(LAST_SELECTED_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { type?: unknown; id?: unknown };
    if (
      typeof parsed?.type === 'string' &&
      VALID_NODE_TYPES.has(parsed.type as TreeNodeType) &&
      typeof parsed?.id === 'string' &&
      parsed.id.length > 0
    ) {
      return { type: parsed.type as TreeNodeType, id: parsed.id };
    }
    return null;
  } catch {
    return null;
  }
}

function writeLastSelected(node: SelectedTreeNode | null) {
  try {
    if (!node) {
      window.localStorage.removeItem(LAST_SELECTED_STORAGE_KEY);
    } else {
      window.localStorage.setItem(
        LAST_SELECTED_STORAGE_KEY,
        JSON.stringify({ type: node.type, id: node.id })
      );
    }
  } catch {
    // Ignore storage errors
  }
}

function resolveExactNode(
  type: TreeNodeType,
  id: string,
  subjects: SubjectItem[],
  grades: GradeItem[],
  categories: CategoryItem[],
  topics: TopicItem[],
  sectionsByTopicId: Record<string, SectionItem[]>
): { node: SelectedTreeNode; ancestors: string[] } | null {
  const sortedGrades = [...grades].sort(
    (a, b) => a.displayOrder - b.displayOrder || a.gradeNumber - b.gradeNumber
  );

  if (type === 'subject') {
    const subj = subjects.find((s) => s.id === id);
    if (!subj) return null;
    return {
      node: { type: 'subject', id: subj.id, key: subjectKey(subj.id) },
      ancestors: [],
    };
  }

  if (type === 'grade') {
    const grade = grades.find((g) => g.id === id);
    if (!grade) return null;
    return {
      node: {
        type: 'grade',
        id: grade.id,
        subjectId: grade.subjectId,
        key: gradeKey(grade.subjectId, grade.id),
      },
      ancestors: [subjectKey(grade.subjectId)],
    };
  }

  if (type === 'category') {
    const cat = categories.find((c) => c.id === id);
    if (!cat) return null;
    const matchingGrade = sortedGrades.find(
      (g) =>
        g.subjectId === cat.subjectId &&
        cat.assignedGrades.includes(g.gradeNumber)
    );
    const sKey = subjectKey(cat.subjectId);
    const gId = matchingGrade ? matchingGrade.id : null;
    const gNum = matchingGrade ? matchingGrade.gradeNumber : null;
    const ancestors = matchingGrade
      ? [sKey, gradeKey(cat.subjectId, matchingGrade.id)]
      : [sKey];
    return {
      node: {
        type: 'category',
        id: cat.id,
        subjectId: cat.subjectId,
        gradeId: gId,
        gradeNumber: gNum,
        key: categoryKey(cat.subjectId, gId, cat.id),
      },
      ancestors,
    };
  }

  if (type === 'topic') {
    const topic = topics.find((t) => t.id === id);
    if (!topic) return null;
    const cat = categories.find((c) => c.id === topic.categoryId);
    const matchingGrade =
      sortedGrades.find(
        (g) =>
          g.subjectId === topic.subjectId &&
          topic.grades.includes(g.gradeNumber) &&
          (!cat || cat.assignedGrades.includes(g.gradeNumber))
      ) ||
      sortedGrades.find(
        (g) =>
          g.subjectId === topic.subjectId &&
          topic.grades.includes(g.gradeNumber)
      );
    const sKey = subjectKey(topic.subjectId);

    if (matchingGrade) {
      const cKey = categoryKey(
        topic.subjectId,
        matchingGrade.id,
        topic.categoryId
      );
      return {
        node: {
          type: 'topic',
          id: topic.id,
          subjectId: topic.subjectId,
          gradeId: matchingGrade.id,
          gradeNumber: matchingGrade.gradeNumber,
          categoryId: topic.categoryId,
          key: topicKey(
            topic.subjectId,
            matchingGrade.id,
            topic.categoryId,
            topic.id
          ),
        },
        ancestors: [
          sKey,
          gradeKey(topic.subjectId, matchingGrade.id),
          cKey,
        ],
      };
    }

    if (topic.grades.includes(9)) {
      const prereqKey = gradeKey(topic.subjectId, 'prereq-9');
      const cKey = categoryKey(topic.subjectId, 'prereq-9', topic.categoryId);
      return {
        node: {
          type: 'topic',
          id: topic.id,
          subjectId: topic.subjectId,
          gradeId: null,
          gradeNumber: 9,
          categoryId: topic.categoryId,
          key: topicKey(topic.subjectId, null, topic.categoryId, topic.id),
        },
        ancestors: [sKey, prereqKey, cKey],
      };
    }

    const cKey = categoryKey(topic.subjectId, null, topic.categoryId);
    return {
      node: {
        type: 'topic',
        id: topic.id,
        subjectId: topic.subjectId,
        gradeId: null,
        gradeNumber: null,
        categoryId: topic.categoryId,
        key: topicKey(topic.subjectId, null, topic.categoryId, topic.id),
      },
      ancestors: [sKey, cKey],
    };
  }

  // Legacy 'section' ID resolves cleanly to its parent topic
  for (const t of topics) {
    const secs = sectionsByTopicId[t.id] || [];
    if (secs.some((s) => s.id === id)) {
      return resolveExactNode(
        'topic',
        t.id,
        subjects,
        grades,
        categories,
        topics,
        sectionsByTopicId
      );
    }
  }
  return null;
}

function resolveNodeForTarget(
  type: 'subject' | 'grade' | 'category' | 'topic' | 'section',
  id: string | undefined,
  subjects: SubjectItem[],
  grades: GradeItem[],
  categories: CategoryItem[],
  topics: TopicItem[],
  sectionsByTopicId: Record<string, SectionItem[]>
): { node: SelectedTreeNode; ancestors: string[] } | null {
  if (id) {
    return resolveExactNode(
      type,
      id,
      subjects,
      grades,
      categories,
      topics,
      sectionsByTopicId
    );
  }

  const sortedSubjects = [...subjects].sort(
    (a, b) => a.displayOrder - b.displayOrder
  );
  const sortedGrades = [...grades].sort(
    (a, b) => a.displayOrder - b.displayOrder || a.gradeNumber - b.gradeNumber
  );
  const sortedCategories = [...categories].sort(
    (a, b) => a.displayOrder - b.displayOrder
  );
  const sortedTopics = [...topics].sort(
    (a, b) => a.displayOrder - b.displayOrder
  );

  let fallbackId: string | undefined;
  if (type === 'subject') fallbackId = sortedSubjects[0]?.id;
  else if (type === 'grade') fallbackId = sortedGrades[0]?.id;
  else if (type === 'category') fallbackId = sortedCategories[0]?.id;
  else fallbackId = sortedTopics[0]?.id;

  if (!fallbackId) return null;
  return resolveExactNode(
    type === 'section' ? 'topic' : type,
    fallbackId,
    subjects,
    grades,
    categories,
    topics,
    sectionsByTopicId
  );
}

interface ReusableToolsManagerProps {
  overview: AdminOverviewResponse;
  onRefreshAll: () => Promise<unknown>;
  onJumpToTopic: (topicId: string) => void;
}

function ReusableToolsManager({
  overview,
  onRefreshAll,
  onJumpToTopic,
}: ReusableToolsManagerProps) {
  const [activeToolKey, setActiveToolKey] = useState<string>(
    REUSABLE_TOOLS[0]?.key || ''
  );
  const [selectedTopicIds, setSelectedTopicIds] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const activeTool =
    REUSABLE_TOOLS.find((t) => t.key === activeToolKey) || REUSABLE_TOOLS[0];

  const getToolAssignedTopicIds = useCallback(
    (toolKey: string) =>
      overview.topics
        .filter((t) => {
          const keys =
            t.toolKeys || (t.visualisationKey ? [t.visualisationKey] : []);
          return keys.includes(toolKey);
        })
        .map((t) => t.id),
    [overview.topics]
  );

  useEffect(() => {
    if (!activeTool) return;
    setSelectedTopicIds(getToolAssignedTopicIds(activeTool.key));
    setSavedNotice(null);
  }, [activeTool?.key, getToolAssignedTopicIds]);

  const sortedSubjects = useMemo(
    () => [...overview.subjects].sort((a, b) => a.displayOrder - b.displayOrder),
    [overview.subjects]
  );

  const toggleTopic = (topicId: string) => {
    setSavedNotice(null);
    setSelectedTopicIds((prev) =>
      prev.includes(topicId)
        ? prev.filter((id) => id !== topicId)
        : [...prev, topicId]
    );
  };

  const handleSaveAssignments = async () => {
    if (!activeTool) return;
    setSaving(true);
    setSavedNotice(null);
    try {
      await api.setVisualisationTopics(activeTool.key, selectedTopicIds);
      await onRefreshAll();
      setSavedNotice(
        `Updated topic assignments for "${activeTool.name}" (${selectedTopicIds.length} ${selectedTopicIds.length === 1 ? 'topic' : 'topics'}).`
      );
    } finally {
      setSaving(false);
    }
  };

  if (!activeTool) {
    return null;
  }

  return (
    <div className="bg-[#0F1E36] border border-[#233B61] rounded-2xl p-5 flex flex-col gap-5">
      <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-[#1E3659]">
        <div>
          <span className="text-[11px] font-mono uppercase tracking-wider text-teal-300">
            Reusable Interactive Tools
          </span>
          <h2 className="text-lg font-bold text-white mt-0.5">
            Assign Tools Across Curriculum Topics
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Each interactive tool can be reused across multiple grades and
            curriculum topics without duplicating the tool.
          </p>
        </div>
      </div>

      {/* Tool Selector Tabs */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {REUSABLE_TOOLS.map((tool) => {
          const isSelected = tool.key === activeTool.key;
          const assignedCount = getToolAssignedTopicIds(tool.key).length;
          return (
            <button
              key={tool.key}
              type="button"
              onClick={() => setActiveToolKey(tool.key)}
              className={`text-left p-4 rounded-xl border transition-colors cursor-pointer flex flex-col gap-1.5 ${
                isSelected
                  ? 'bg-teal-500/15 border-teal-400 text-white'
                  : 'bg-[#0B172A] border-[#233E66] text-slate-300 hover:border-sky-400/50 hover:text-white'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Wrench
                    className="w-4 h-4 text-teal-300 shrink-0"
                    aria-hidden="true"
                  />
                  <span className="text-sm font-semibold">{tool.name}</span>
                </div>
                <span className="px-2 py-0.5 text-[11px] font-mono rounded bg-[#142847] border border-[#233E66] text-sky-300">
                  {assignedCount} {assignedCount === 1 ? 'topic' : 'topics'}
                </span>
              </div>
              <p className="text-xs text-slate-400">{tool.description}</p>
            </button>
          );
        })}
      </div>

      {savedNotice && (
        <div
          role="status"
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500/15 border border-emerald-400/50 text-xs font-medium text-emerald-200"
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{savedNotice}</span>
        </div>
      )}

      {/* Topics Checklist Grouped by Subject */}
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-white">
            Topics using &ldquo;{activeTool.name}&rdquo; (
            {selectedTopicIds.length} selected)
          </h3>
        </div>

        <div className="flex flex-col gap-3">
          {sortedSubjects.map((subj) => {
            const subjTopics = overview.topics
              .filter((t) => t.subjectId === subj.id)
              .sort((a, b) => a.displayOrder - b.displayOrder);
            if (subjTopics.length === 0) return null;

            return (
              <div
                key={subj.id}
                className="bg-[#0B172A]/70 border border-[#1E3659] rounded-xl p-4 flex flex-col gap-2.5"
              >
                <div className="text-xs font-semibold text-sky-300">
                  {subj.label}
                </div>

                <div className="flex flex-col gap-2">
                  {subjTopics.map((topic) => {
                    const checked = selectedTopicIds.includes(topic.id);
                    const catName =
                      overview.categories.find(
                        (c) => c.id === topic.categoryId
                      )?.name || 'Category';

                    return (
                      <div
                        key={topic.id}
                        className={`flex flex-wrap items-center justify-between gap-2 px-3 py-2.5 rounded-lg border transition-colors ${
                          checked
                            ? 'bg-teal-500/15 border-teal-400/60'
                            : 'bg-[#0F1E36] border-[#233B61]'
                        }`}
                      >
                        <label className="flex items-center gap-2.5 flex-1 min-w-[200px] cursor-pointer">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleTopic(topic.id)}
                            className="accent-teal-400 w-4 h-4 shrink-0"
                          />
                          <div className="flex flex-col min-w-0">
                            <span className="text-sm font-medium text-white truncate">
                              {topic.title}
                            </span>
                            <span className="text-[11px] text-slate-400">
                              {catName} · {formatGradesLabel(topic.grades)}
                            </span>
                          </div>
                        </label>

                        <div className="flex items-center gap-2 shrink-0">
                          <span
                            className={`px-2 py-0.5 text-[10px] font-mono rounded border ${
                              topic.status === 'published'
                                ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-200'
                                : 'bg-amber-500/15 border-amber-400/40 text-amber-200'
                            }`}
                          >
                            {topic.status === 'published'
                              ? 'Published'
                              : 'Draft'}
                          </span>
                          <button
                            type="button"
                            onClick={() => onJumpToTopic(topic.id)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium rounded-lg bg-[#142847] border border-[#233E66] text-sky-200 hover:text-white cursor-pointer"
                          >
                            <span>Edit Topic</span>
                            <ArrowRight className="w-3 h-3" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex items-center gap-2 pt-1">
        <button
          type="button"
          onClick={() => void handleSaveAssignments()}
          disabled={saving}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold rounded-lg bg-teal-600 hover:bg-teal-500 text-white cursor-pointer disabled:opacity-50"
        >
          <Save className="w-4 h-4" aria-hidden="true" />
          <span>{saving ? 'Saving...' : 'Save Tool Assignments'}</span>
        </button>
      </div>
    </div>
  );
}

export default function CurriculumManagerView({
  overview,
  jumpTarget,
  onConsumeJumpTarget,
  onRefresh,
  onPreviewTopic,
  onConfirmDelete,
}: CurriculumManagerViewProps) {
  const [bundlesByTopicId, setBundlesByTopicId] = useState<
    Record<string, TopicContentBundle>
  >({});
  const [bundlesLoaded, setBundlesLoaded] = useState(false);
  const [expandedKeys, setExpandedKeys] = useState<Set<string>>(() => new Set());
  const [selectedNode, setSelectedNode] = useState<SelectedTreeNode | null>(
    null
  );
  const [createTarget, setCreateTarget] = useState<CreateTreeTarget | null>(
    null
  );
  const [toolsManagerOpen, setToolsManagerOpen] = useState(false);
  const hasInitializedRef = useRef(false);
  const pendingCreatedIdRef = useRef<string | null>(null);

  const loadBundles = useCallback(async (topicList: TopicItem[]) => {
    const entries = await Promise.all(
      topicList.map(async (t) => {
        const b = await api.getAdminTopicContent(t.id);
        return [t.id, b] as const;
      })
    );
    const map: Record<string, TopicContentBundle> = {};
    for (const [id, b] of entries) {
      map[id] = b;
    }
    setBundlesByTopicId(map);
    setBundlesLoaded(true);
    return map;
  }, []);

  useEffect(() => {
    void loadBundles(overview.topics);
  }, [overview.topics, loadBundles]);

  const sectionsByTopicId = useMemo(() => {
    const map: Record<string, SectionItem[]> = {};
    for (const [topicId, b] of Object.entries(bundlesByTopicId)) {
      map[topicId] = b.sections;
    }
    return map;
  }, [bundlesByTopicId]);

  const expandAncestors = useCallback((keys: string[]) => {
    if (keys.length === 0) return;
    setExpandedKeys((prev) => {
      const next = new Set(prev);
      for (const k of keys) next.add(k);
      return next;
    });
  }, []);

  const selectAndPersist = useCallback((node: SelectedTreeNode | null) => {
    setSelectedNode(node);
    writeLastSelected(node);
  }, []);

  // Apply explicit jump requests (e.g., from Dashboard "Edit Topic")
  useEffect(() => {
    if (!jumpTarget) return;
    setCreateTarget(null);
    setToolsManagerOpen(false);
    const resolved = resolveNodeForTarget(
      jumpTarget.type,
      jumpTarget.id,
      overview.subjects,
      overview.grades,
      overview.categories,
      overview.topics,
      sectionsByTopicId
    );
    if (resolved) {
      selectAndPersist(resolved.node);
      expandAncestors(resolved.ancestors);
    } else {
      selectAndPersist(null);
    }
    hasInitializedRef.current = true;
    onConsumeJumpTarget?.();
  }, [jumpTarget?.nonce]);

  // Restore last selected item from localStorage on initial open
  useEffect(() => {
    if (hasInitializedRef.current || jumpTarget) return;
    const saved = readLastSelected();
    if (!saved) {
      hasInitializedRef.current = true;
      return;
    }
    if (saved.type === 'section' && !bundlesLoaded) {
      return;
    }
    const resolved = resolveExactNode(
      saved.type,
      saved.id,
      overview.subjects,
      overview.grades,
      overview.categories,
      overview.topics,
      sectionsByTopicId
    );
    if (resolved) {
      setSelectedNode(resolved.node);
      if (saved.type === 'section') {
        writeLastSelected(resolved.node);
      }
      expandAncestors(resolved.ancestors);
    } else {
      writeLastSelected(null);
      setSelectedNode(null);
    }
    hasInitializedRef.current = true;
  }, [
    jumpTarget,
    bundlesLoaded,
    overview.subjects,
    overview.grades,
    overview.categories,
    overview.topics,
    sectionsByTopicId,
    expandAncestors,
  ]);

  // Reconcile selected node after overview/bundle updates
  useEffect(() => {
    if (createTarget || !hasInitializedRef.current || !selectedNode) return;

    if (pendingCreatedIdRef.current === selectedNode.id) {
      const createdInStore = resolveExactNode(
        selectedNode.type,
        selectedNode.id,
        overview.subjects,
        overview.grades,
        overview.categories,
        overview.topics,
        sectionsByTopicId
      );
      if (!createdInStore) {
        return;
      }
      pendingCreatedIdRef.current = null;
    }

    let stillExistsAtExactPath = false;
    if (selectedNode.type === 'subject') {
      stillExistsAtExactPath = overview.subjects.some(
        (s) => s.id === selectedNode.id
      );
    } else if (selectedNode.type === 'grade') {
      stillExistsAtExactPath = overview.grades.some(
        (g) => g.id === selectedNode.id && g.subjectId === selectedNode.subjectId
      );
    } else if (selectedNode.type === 'category') {
      const cat = overview.categories.find((c) => c.id === selectedNode.id);
      stillExistsAtExactPath = Boolean(
        cat &&
          cat.subjectId === selectedNode.subjectId &&
          (selectedNode.gradeNumber === null ||
            cat.assignedGrades.includes(selectedNode.gradeNumber))
      );
    } else if (selectedNode.type === 'topic') {
      const topic = overview.topics.find((t) => t.id === selectedNode.id);
      stillExistsAtExactPath = Boolean(
        topic &&
          topic.subjectId === selectedNode.subjectId &&
          topic.categoryId === selectedNode.categoryId &&
          (selectedNode.gradeNumber === null ||
            topic.grades.includes(selectedNode.gradeNumber))
      );
    }

    if (stillExistsAtExactPath) return;

    const relocated = resolveExactNode(
      selectedNode.type,
      selectedNode.id,
      overview.subjects,
      overview.grades,
      overview.categories,
      overview.topics,
      sectionsByTopicId
    );
    if (relocated) {
      selectAndPersist(relocated.node);
      expandAncestors(relocated.ancestors);
      return;
    }

    selectAndPersist(null);
  }, [
    overview.subjects,
    overview.grades,
    overview.categories,
    overview.topics,
    sectionsByTopicId,
    selectedNode,
    createTarget,
    expandAncestors,
    selectAndPersist,
  ]);

  const refreshAll = useCallback(async () => {
    await onRefresh();
    const latest = await api.getAdminOverview();
    const bundleMap = await loadBundles(latest.topics);
    const sectionsMap: Record<string, SectionItem[]> = {};
    for (const [topicId, b] of Object.entries(bundleMap)) {
      sectionsMap[topicId] = b.sections;
    }
    return { overview: latest, sections: sectionsMap };
  }, [onRefresh, loadBundles]);

  const handleToggleExpand = (key: string) => {
    setExpandedKeys((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const handleSelectNode = (node: SelectedTreeNode) => {
    setToolsManagerOpen(false);
    setCreateTarget(null);
    selectAndPersist(node);
  };

  const handleStartCreate = (target: CreateTreeTarget) => {
    setToolsManagerOpen(false);
    if ('parentKey' in target) {
      expandAncestors([target.parentKey]);
    }
    setCreateTarget(target);
  };

  const handleJumpToTopicFromTools = (topicId: string) => {
    setToolsManagerOpen(false);
    setCreateTarget(null);
    const resolved = resolveExactNode(
      'topic',
      topicId,
      overview.subjects,
      overview.grades,
      overview.categories,
      overview.topics,
      sectionsByTopicId
    );
    if (resolved) {
      selectAndPersist(resolved.node);
      expandAncestors(resolved.ancestors);
    }
  };

  // --- Sibling Ordering & Entity Lookup for Selected Node ---
  const sortedSubjects = useMemo(
    () => [...overview.subjects].sort((a, b) => a.displayOrder - b.displayOrder),
    [overview.subjects]
  );

  const selectedSubject =
    selectedNode?.type === 'subject'
      ? sortedSubjects.find((s) => s.id === selectedNode.id) || null
      : null;

  const selectedGrade =
    selectedNode?.type === 'grade'
      ? overview.grades.find((g) => g.id === selectedNode.id) || null
      : null;

  const gradeSiblings = useMemo(() => {
    if (!selectedGrade) return [];
    return overview.grades
      .filter((g) => g.subjectId === selectedGrade.subjectId)
      .sort(
        (a, b) => a.displayOrder - b.displayOrder || a.gradeNumber - b.gradeNumber
      );
  }, [overview.grades, selectedGrade]);

  const selectedCategory =
    selectedNode?.type === 'category'
      ? overview.categories.find((c) => c.id === selectedNode.id) || null
      : null;

  const categorySiblings = useMemo(() => {
    if (selectedNode?.type !== 'category') return [];
    return overview.categories
      .filter(
        (c) =>
          c.subjectId === selectedNode.subjectId &&
          (selectedNode.gradeNumber === null ||
            c.assignedGrades.includes(selectedNode.gradeNumber))
      )
      .sort((a, b) => a.displayOrder - b.displayOrder);
  }, [overview.categories, selectedNode]);

  const selectedTopic =
    selectedNode?.type === 'topic'
      ? overview.topics.find((t) => t.id === selectedNode.id) || null
      : null;

  const topicSiblings = useMemo(() => {
    if (selectedNode?.type !== 'topic') return [];
    return overview.topics
      .filter(
        (t) =>
          t.subjectId === selectedNode.subjectId &&
          t.categoryId === selectedNode.categoryId &&
          (selectedNode.gradeNumber === null ||
            t.grades.includes(selectedNode.gradeNumber))
      )
      .sort((a, b) => a.displayOrder - b.displayOrder);
  }, [overview.topics, selectedNode]);

  // --- Reorder Handlers ---
  const moveSubject = async (dir: -1 | 1) => {
    if (!selectedSubject) return;
    const idx = sortedSubjects.findIndex((s) => s.id === selectedSubject.id);
    const target = idx + dir;
    if (idx === -1 || target < 0 || target >= sortedSubjects.length) return;
    const copy = [...sortedSubjects];
    const [item] = copy.splice(idx, 1);
    copy.splice(target, 0, item);
    await api.reorderSubjects(copy.map((s) => s.id));
    await refreshAll();
  };

  const moveGrade = async (dir: -1 | 1) => {
    if (!selectedGrade) return;
    const idx = gradeSiblings.findIndex((g) => g.id === selectedGrade.id);
    const target = idx + dir;
    if (idx === -1 || target < 0 || target >= gradeSiblings.length) return;
    const copy = [...gradeSiblings];
    const [item] = copy.splice(idx, 1);
    copy.splice(target, 0, item);
    await api.reorderGrades(copy.map((g) => g.id));
    await refreshAll();
  };

  const moveCategory = async (dir: -1 | 1) => {
    if (!selectedCategory || selectedNode?.type !== 'category') return;
    const idx = categorySiblings.findIndex((c) => c.id === selectedCategory.id);
    const target = idx + dir;
    if (idx === -1 || target < 0 || target >= categorySiblings.length) return;
    const swapWith = categorySiblings[target];
    const allSubjectCats = overview.categories
      .filter((c) => c.subjectId === selectedNode.subjectId)
      .sort((a, b) => a.displayOrder - b.displayOrder);
    const i1 = allSubjectCats.findIndex((c) => c.id === selectedCategory.id);
    const i2 = allSubjectCats.findIndex((c) => c.id === swapWith.id);
    if (i1 === -1 || i2 === -1) return;
    const copy = [...allSubjectCats];
    [copy[i1], copy[i2]] = [copy[i2], copy[i1]];
    await api.reorderCategories(copy.map((c) => c.id));
    await refreshAll();
  };

  const moveTopic = async (dir: -1 | 1) => {
    if (!selectedTopic || selectedNode?.type !== 'topic') return;
    const idx = topicSiblings.findIndex((t) => t.id === selectedTopic.id);
    const target = idx + dir;
    if (idx === -1 || target < 0 || target >= topicSiblings.length) return;
    const swapWith = topicSiblings[target];
    const allTopics = [...overview.topics].sort(
      (a, b) => a.displayOrder - b.displayOrder
    );
    const i1 = allTopics.findIndex((t) => t.id === selectedTopic.id);
    const i2 = allTopics.findIndex((t) => t.id === swapWith.id);
    if (i1 === -1 || i2 === -1) return;
    const copy = [...allTopics];
    [copy[i1], copy[i2]] = [copy[i2], copy[i1]];
    await api.reorderTopics(copy.map((t) => t.id));
    await refreshAll();
  };

  // --- Delete Handlers ---
  const handleDeleteSubject = (subj: SubjectItem) => {
    onConfirmDelete(
      `Delete Subject "${subj.label}"`,
      'Deleting a subject will also remove its associated grades, categories, and topics. Are you sure?',
      async () => {
        await api.deleteSubject(subj.id);
        selectAndPersist(null);
        await refreshAll();
      }
    );
  };

  const handleDeleteGrade = (grade: GradeItem) => {
    onConfirmDelete(
      `Delete ${grade.name}`,
      `Remove ${grade.name} from this subject?`,
      async () => {
        await api.deleteGrade(grade.id);
        selectAndPersist({
          type: 'subject',
          id: grade.subjectId,
          key: subjectKey(grade.subjectId),
        });
        await refreshAll();
      }
    );
  };

  const handleDeleteCategory = (cat: CategoryItem) => {
    if (selectedNode?.type !== 'category') return;
    const parentGradeId = selectedNode.gradeId;
    const parentSubjectId = selectedNode.subjectId;
    onConfirmDelete(
      `Delete Category "${cat.name}"`,
      'Deleting this category will remove all topics inside it. Are you sure?',
      async () => {
        await api.deleteCategory(cat.id);
        if (parentGradeId) {
          selectAndPersist({
            type: 'grade',
            id: parentGradeId,
            subjectId: parentSubjectId,
            key: gradeKey(parentSubjectId, parentGradeId),
          });
        } else {
          selectAndPersist({
            type: 'subject',
            id: parentSubjectId,
            key: subjectKey(parentSubjectId),
          });
        }
        await refreshAll();
      }
    );
  };

  const handleDeleteTopic = (topic: TopicItem) => {
    if (selectedNode?.type !== 'topic') return;
    const { subjectId, gradeId, gradeNumber, categoryId } = selectedNode;
    onConfirmDelete(
      `Delete Topic "${topic.title}"`,
      'This will permanently delete the topic and its interactive tool configuration.',
      async () => {
        await api.deleteTopic(topic.id);
        selectAndPersist({
          type: 'category',
          id: categoryId,
          subjectId,
          gradeId,
          gradeNumber,
          key: categoryKey(subjectId, gradeId, categoryId),
        });
        await refreshAll();
      }
    );
  };

  // --- Render Right Panel ---
  const renderRightPanel = () => {
    if (toolsManagerOpen) {
      return (
        <ReusableToolsManager
          overview={overview}
          onRefreshAll={refreshAll}
          onJumpToTopic={handleJumpToTopicFromTools}
        />
      );
    }

    if (createTarget) {
      if (createTarget.type === 'subject') {
        return (
          <SubjectEditorPanel
            subject={null}
            canMoveUp={false}
            canMoveDown={false}
            onMove={async () => {}}
            onDelete={() => {}}
            onCancelCreate={() => setCreateTarget(null)}
            onSaved={async (created) => {
              pendingCreatedIdRef.current = created.id;
              await refreshAll();
              const newNode: SelectedTreeNode = {
                type: 'subject',
                id: created.id,
                key: subjectKey(created.id),
              };
              setCreateTarget(null);
              selectAndPersist(newNode);
            }}
          />
        );
      }

      if (createTarget.type === 'grade') {
        return (
          <GradeEditorPanel
            grade={null}
            defaultSubjectId={createTarget.subjectId}
            subjects={sortedSubjects}
            canMoveUp={false}
            canMoveDown={false}
            onMove={async () => {}}
            onDelete={() => {}}
            onCancelCreate={() => setCreateTarget(null)}
            onSaved={async (created) => {
              pendingCreatedIdRef.current = created.id;
              await refreshAll();
              const newNode: SelectedTreeNode = {
                type: 'grade',
                id: created.id,
                subjectId: created.subjectId,
                key: gradeKey(created.subjectId, created.id),
              };
              setCreateTarget(null);
              expandAncestors([subjectKey(created.subjectId)]);
              selectAndPersist(newNode);
            }}
          />
        );
      }

      if (createTarget.type === 'category') {
        return (
          <CategoryEditorPanel
            category={null}
            defaultSubjectId={createTarget.subjectId}
            defaultGradeNumber={createTarget.gradeNumber}
            subjects={sortedSubjects}
            grades={overview.grades}
            canMoveUp={false}
            canMoveDown={false}
            onMove={async () => {}}
            onDelete={() => {}}
            onCancelCreate={() => setCreateTarget(null)}
            onSaved={async (created) => {
              pendingCreatedIdRef.current = created.id;
              const { overview: fresh } = await refreshAll();
              const matchGrade =
                fresh.grades.find(
                  (g) =>
                    g.id === createTarget.gradeId &&
                    created.assignedGrades.includes(g.gradeNumber)
                ) ||
                fresh.grades.find(
                  (g) =>
                    g.subjectId === created.subjectId &&
                    created.assignedGrades.includes(g.gradeNumber)
                );
              const gId = matchGrade ? matchGrade.id : null;
              const gNum = matchGrade ? matchGrade.gradeNumber : null;
              const sKey = subjectKey(created.subjectId);
              const newNode: SelectedTreeNode = {
                type: 'category',
                id: created.id,
                subjectId: created.subjectId,
                gradeId: gId,
                gradeNumber: gNum,
                key: categoryKey(created.subjectId, gId, created.id),
              };
              setCreateTarget(null);
              expandAncestors(
                matchGrade
                  ? [sKey, gradeKey(created.subjectId, matchGrade.id)]
                  : [sKey]
              );
              selectAndPersist(newNode);
            }}
          />
        );
      }

      if (createTarget.type === 'topic') {
        return (
          <TopicEditorPanel
            topic={null}
            bundle={null}
            mediaAssets={overview.mediaAssets}
            allTopics={overview.topics}
            onAssetsChanged={async () => {
              await refreshAll();
            }}
            defaultSubjectId={createTarget.subjectId}
            defaultCategoryId={createTarget.categoryId}
            defaultGradeNumber={createTarget.gradeNumber}
            subjects={sortedSubjects}
            grades={overview.grades}
            categories={overview.categories}
            canMoveUp={false}
            canMoveDown={false}
            onMove={async () => {}}
            onPreviewTopic={onPreviewTopic}
            onDelete={() => {}}
            onCancelCreate={() => setCreateTarget(null)}
            onSaved={async (created) => {
              pendingCreatedIdRef.current = created.id;
              const { overview: fresh } = await refreshAll();
              const matchGrade =
                fresh.grades.find(
                  (g) =>
                    g.id === createTarget.gradeId &&
                    created.grades.includes(g.gradeNumber)
                ) ||
                fresh.grades.find(
                  (g) =>
                    g.subjectId === created.subjectId &&
                    created.grades.includes(g.gradeNumber)
                );
              const isGrade9Only = !matchGrade && created.grades.includes(9);
              const gId = matchGrade ? matchGrade.id : null;
              const gNum = matchGrade
                ? matchGrade.gradeNumber
                : isGrade9Only
                  ? 9
                  : null;
              const sKey = subjectKey(created.subjectId);
              const cKey = categoryKey(
                created.subjectId,
                isGrade9Only ? 'prereq-9' : gId,
                created.categoryId
              );
              const newNode: SelectedTreeNode = {
                type: 'topic',
                id: created.id,
                subjectId: created.subjectId,
                gradeId: gId,
                gradeNumber: gNum,
                categoryId: created.categoryId,
                key: topicKey(
                  created.subjectId,
                  gId,
                  created.categoryId,
                  created.id
                ),
              };
              setCreateTarget(null);
              expandAncestors(
                matchGrade
                  ? [sKey, gradeKey(created.subjectId, matchGrade.id), cKey]
                  : isGrade9Only
                    ? [sKey, gradeKey(created.subjectId, 'prereq-9'), cKey]
                    : [sKey, cKey]
              );
              selectAndPersist(newNode);
            }}
          />
        );
      }
    }

    if (selectedNode?.type === 'subject' && selectedSubject) {
      const idx = sortedSubjects.findIndex((s) => s.id === selectedSubject.id);
      return (
        <SubjectEditorPanel
          subject={selectedSubject}
          canMoveUp={idx > 0}
          canMoveDown={idx !== -1 && idx < sortedSubjects.length - 1}
          onMove={moveSubject}
          onDelete={handleDeleteSubject}
          onSaved={async () => {
            await refreshAll();
          }}
        />
      );
    }

    if (selectedNode?.type === 'grade' && selectedGrade) {
      const idx = gradeSiblings.findIndex((g) => g.id === selectedGrade.id);
      return (
        <GradeEditorPanel
          grade={selectedGrade}
          subjects={sortedSubjects}
          canMoveUp={idx > 0}
          canMoveDown={idx !== -1 && idx < gradeSiblings.length - 1}
          onMove={moveGrade}
          onDelete={handleDeleteGrade}
          onSaved={async () => {
            await refreshAll();
          }}
        />
      );
    }

    if (selectedNode?.type === 'category' && selectedCategory) {
      const idx = categorySiblings.findIndex(
        (c) => c.id === selectedCategory.id
      );
      return (
        <CategoryEditorPanel
          category={selectedCategory}
          subjects={sortedSubjects}
          grades={overview.grades}
          canMoveUp={idx > 0}
          canMoveDown={idx !== -1 && idx < categorySiblings.length - 1}
          onMove={moveCategory}
          onDelete={handleDeleteCategory}
          onSaved={async () => {
            await refreshAll();
          }}
        />
      );
    }

    if (selectedNode?.type === 'topic' && selectedTopic) {
      const idx = topicSiblings.findIndex((t) => t.id === selectedTopic.id);
      return (
        <TopicEditorPanel
          topic={selectedTopic}
          bundle={bundlesByTopicId[selectedTopic.id] || null}
          mediaAssets={overview.mediaAssets}
          allTopics={overview.topics}
          onAssetsChanged={async () => {
            await refreshAll();
          }}
          subjects={sortedSubjects}
          grades={overview.grades}
          categories={overview.categories}
          canMoveUp={idx > 0}
          canMoveDown={idx !== -1 && idx < topicSiblings.length - 1}
          onMove={moveTopic}
          onPreviewTopic={onPreviewTopic}
          onDelete={handleDeleteTopic}
          onDuplicate={async (t) => {
            const copy = await api.duplicateTopic(t.id);
            pendingCreatedIdRef.current = copy.id;
            const { overview: fresh, sections: freshSections } =
              await refreshAll();
            const relocated = resolveExactNode(
              'topic',
              copy.id,
              fresh.subjects,
              fresh.grades,
              fresh.categories,
              fresh.topics,
              freshSections
            );
            if (relocated) {
              expandAncestors(relocated.ancestors);
              selectAndPersist(relocated.node);
            }
          }}
          onSaved={async () => {
            await refreshAll();
          }}
        />
      );
    }

    return (
      <div className="bg-[#0F1E36] border border-dashed border-[#233B61] rounded-2xl p-10 text-center text-sm text-slate-400">
        Select a topic or item in the curriculum tree, or click{' '}
        <span className="text-teal-300 font-medium">
          Reusable Interactive Tools
        </span>{' '}
        to assign tools across multiple topics.
      </div>
    );
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold tracking-tight text-white">
            Curriculum &amp; Interactive Tools
          </h1>
          <p className="text-sm text-slate-400">
            Manage subjects, grades, categories, topics, and reusable
            interactive tools from one place.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setToolsManagerOpen((prev) => !prev)}
          aria-pressed={toolsManagerOpen}
          className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-xl border transition-colors cursor-pointer ${
            toolsManagerOpen
              ? 'bg-teal-600 border-teal-400 text-white'
              : 'bg-[#0F1E36] border-[#233E66] text-teal-200 hover:border-teal-400/60 hover:text-white'
          }`}
        >
          <Wrench className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Reusable Interactive Tools</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[320px_minmax(0,1fr)] gap-5 items-start">
        <CurriculumTreeSidebar
          subjects={overview.subjects}
          grades={overview.grades}
          categories={overview.categories}
          topics={overview.topics}
          sectionsByTopicId={sectionsByTopicId}
          expandedKeys={expandedKeys}
          selectedKey={
            toolsManagerOpen || createTarget ? null : selectedNode?.key ?? null
          }
          onToggleExpand={handleToggleExpand}
          onSelectNode={handleSelectNode}
          onStartCreate={handleStartCreate}
        />

        <div className="min-w-0">{renderRightPanel()}</div>
      </div>
    </div>
  );
}
