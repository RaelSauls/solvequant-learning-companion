import type {
  AdminOverviewResponse,
  CategoryItem,
  ChallengeQuestionItem,
  CurriculumSnapshot,
  DifficultyLevel,
  ExerciseItem,
  ExerciseOption,
  ExerciseQuestionType,
  GradeItem,
  MediaAssetItem,
  SectionItem,
  SubjectItem,
  TaxonomyLevel,
  TopicContentBundle,
  TopicItem,
  TopicStatus,
  TopicToolConfig,
  VisualisationImage,
  WorkedExampleItem,
} from '../types/cms';
import {
  cloneNumberLabPresets,
  DEFAULT_NUMBER_LAB_PRESETS,
} from './numberLab';

const STORAGE_KEY = 'solvequant_cms_store_v1';
const BACKUP_APP_ID = 'solvequant-learning-backup';

interface CmsStoreData {
  migrationVersion?: number;
  subjects: SubjectItem[];
  grades: GradeItem[];
  categories: CategoryItem[];
  topics: TopicItem[];
  sections: SectionItem[];
  workedExamples: WorkedExampleItem[];
  exercises: ExerciseItem[];
  challengeQuestions: ChallengeQuestionItem[];
  mediaAssets: MediaAssetItem[];
}

function nowIso(): string {
  return new Date().toISOString();
}

function generateId(prefix = 'id'): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function slugify(input: string): string {
  const base = input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return base || `item-${Math.random().toString(36).slice(2, 7)}`;
}

function createInitialSeed(): CmsStoreData {
  const ts = nowIso();

  const subjects: SubjectItem[] = [
    {
      id: 'pure-mathematics',
      slug: 'pure-mathematics',
      name: 'Mathematics',
      shortName: 'Mathematics',
      label: 'Mathematics (Pure Mathematics)',
      description: 'CAPS Pure Mathematics stream for Grades 10 to 12.',
      isActive: true,
      displayOrder: 1,
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: 'mathematical-literacy',
      slug: 'mathematical-literacy',
      name: 'Mathematical Literacy',
      shortName: 'Mathematical Literacy',
      label: 'Mathematical Literacy',
      description: 'CAPS Mathematical Literacy stream for Grades 10 to 12.',
      isActive: true,
      displayOrder: 2,
      createdAt: ts,
      updatedAt: ts,
    },
  ];

  const grades: GradeItem[] = [];
  for (const subjectId of ['pure-mathematics', 'mathematical-literacy']) {
    [10, 11, 12].forEach((gradeNumber, idx) => {
      grades.push({
        id: `${subjectId}-grade-${gradeNumber}`,
        subjectId,
        gradeNumber,
        name: `Grade ${gradeNumber}`,
        description: `CAPS Grade ${gradeNumber}`,
        isActive: true,
        displayOrder: idx + 1,
        createdAt: ts,
        updatedAt: ts,
      });
    });
  }

  const pureCategories = [
    { slug: 'number-systems', name: 'Number Systems', shortLabel: 'Number Systems' },
    { slug: 'algebra', name: 'Algebra', shortLabel: 'Algebra' },
    { slug: 'geometry', name: 'Geometry', shortLabel: 'Geometry' },
    { slug: 'measurement', name: 'Measurement', shortLabel: 'Measurement' },
    { slug: 'data-handling', name: 'Data Handling', shortLabel: 'Data Handling' },
    { slug: 'probability', name: 'Probability', shortLabel: 'Probability' },
    {
      slug: 'functions-and-graphs',
      name: 'Functions and Graphs',
      shortLabel: 'Functions & Graphs',
    },
  ];

  const litCategories = [
    { slug: 'finance', name: 'Finance', shortLabel: 'Finance' },
    { slug: 'measurement', name: 'Measurement', shortLabel: 'Measurement' },
    {
      slug: 'maps-and-plans',
      name: 'Maps, Plans and Other Representations',
      shortLabel: 'Maps & Plans',
    },
    { slug: 'data-handling', name: 'Data Handling', shortLabel: 'Data Handling' },
    { slug: 'probability', name: 'Probability', shortLabel: 'Probability' },
  ];

  const categories: CategoryItem[] = [
    ...pureCategories.map((cat, idx) => ({
      id: `pure-mathematics-${cat.slug}`,
      slug: cat.slug,
      subjectId: 'pure-mathematics',
      name: cat.name,
      shortLabel: cat.shortLabel,
      description: '',
      assignedGrades: [10, 11, 12],
      isActive: true,
      displayOrder: idx + 1,
      createdAt: ts,
      updatedAt: ts,
    })),
    ...litCategories.map((cat, idx) => ({
      id: `mathematical-literacy-${cat.slug}`,
      slug: cat.slug,
      subjectId: 'mathematical-literacy',
      name: cat.name,
      shortLabel: cat.shortLabel,
      description: '',
      assignedGrades: [10, 11, 12],
      isActive: true,
      displayOrder: idx + 1,
      createdAt: ts,
      updatedAt: ts,
    })),
  ];

  const topics: TopicItem[] = [
    {
      id: 'topic-transformations-of-shapes',
      slug: 'transformations-of-shapes',
      title: 'Transformations of Shapes',
      shortDescription:
        'In this topic, you will reflect and rotate shapes, predict where each vertex will land, and check your predictions on the interactive plane. You will discover the rules that describe each transformation, such as (x, y) → (−x, y) for a reflection in the y-axis, and use them to explain your answers.',
      introduction: '',
      subjectId: 'pure-mathematics',
      categoryId: 'pure-mathematics-geometry',
      grades: [9],
      status: 'published',
      visualisationKey: 'transformations-of-shapes',
      visualisationTitle: 'Transformations of Shapes — Interactive Cartesian Plane',
      visualisationCaption: '',
      visualisationImages: [],
      displayOrder: 1,
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: 'topic-functions-and-graphs',
      slug: 'functions-and-graphs',
      title: 'Functions and Graphs',
      shortDescription:
        'Explore linear, quadratic, hyperbola, exponential, and trigonometric functions interactively by linking equations, tables of values, and graphs on the Cartesian plane.',
      introduction: '',
      subjectId: 'pure-mathematics',
      categoryId: 'pure-mathematics-functions-and-graphs',
      grades: [10],
      status: 'published',
      visualisationKey: 'functions-and-graphs',
      visualisationTitle: 'Functions and Graphs Explorer',
      visualisationCaption: '',
      visualisationImages: [],
      displayOrder: 2,
      createdAt: ts,
      updatedAt: ts,
    },
  ];

  const sections: SectionItem[] = [
    {
      id: 'sec-transformations-of-shapes-1',
      topicId: 'topic-transformations-of-shapes',
      title: 'Transformations of Shapes',
      purpose: '',
      visualisationKey: 'transformations-of-shapes',
      visualisationTitle: 'Transformations of Shapes — Interactive Cartesian Plane',
      visualisationCaption: '',
      visualisationImages: [],
      displayOrder: 1,
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: 'sec-functions-and-graphs-1',
      topicId: 'topic-functions-and-graphs',
      title: 'Functions and Graphs Explorer',
      purpose: '',
      visualisationKey: 'functions-and-graphs',
      visualisationTitle: 'Functions and Graphs Explorer',
      visualisationCaption: '',
      visualisationImages: [],
      displayOrder: 1,
      createdAt: ts,
      updatedAt: ts,
    },
  ];

  return {
    migrationVersion: 3,
    subjects,
    grades,
    categories,
    topics,
    sections,
    workedExamples: [],
    exercises: [],
    challengeQuestions: [],
    mediaAssets: [],
  };
}

let memoryFallback: CmsStoreData | null = null;

function isValidTaxonomyLevel(val: unknown): val is TaxonomyLevel {
  return val === 1 || val === 2 || val === 3 || val === 4;
}

function taxonomyFromDifficulty(difficulty?: DifficultyLevel): TaxonomyLevel {
  if (difficulty === 'Intermediate') return 2;
  if (difficulty === 'Advanced') return 3;
  return 1;
}

function difficultyFromTaxonomy(level: TaxonomyLevel): DifficultyLevel {
  if (level === 2) return 'Intermediate';
  if (level === 3 || level === 4) return 'Advanced';
  return 'Beginner';
}

function migrateStore(parsed: Partial<CmsStoreData>): {
  data: CmsStoreData;
  changed: boolean;
} {
  const currentMigrationVersion =
    typeof parsed.migrationVersion === 'number' ? parsed.migrationVersion : 1;
  let changed = !Array.isArray(parsed.sections) || currentMigrationVersion < 3;
  const ts = nowIso();

  const subjects = Array.isArray(parsed.subjects) ? parsed.subjects : [];
  const grades = Array.isArray(parsed.grades) ? parsed.grades : [];
  const categories = Array.isArray(parsed.categories) ? parsed.categories : [];
  const topicsRaw = Array.isArray(parsed.topics) ? parsed.topics : [];
  const topics: TopicItem[] =
    currentMigrationVersion < 2
      ? topicsRaw.map((t) => {
          if (t.id === 'topic-transformations-of-shapes') {
            const isLegacyGrade10 =
              t.grades.length === 1 && t.grades[0] === 10;
            const isLegacyShortDesc =
              t.shortDescription ===
              'Interactive rotations and reflections of a rectangle on the Cartesian plane.';
            return {
              ...t,
              grades: isLegacyGrade10 ? [9] : t.grades,
              shortDescription: isLegacyShortDesc
                ? 'In this topic, you will reflect and rotate shapes, predict where each vertex will land, and check your predictions on the interactive plane. You will discover the rules that describe each transformation, such as (x, y) → (−x, y) for a reflection in the y-axis, and use them to explain your answers.'
                : t.shortDescription,
            };
          }
          return t;
        })
      : topicsRaw;
  const sections: SectionItem[] = Array.isArray(parsed.sections)
    ? [...parsed.sections]
    : [];
  const workedExamplesRaw = Array.isArray(parsed.workedExamples)
    ? parsed.workedExamples
    : [];
  const exercisesRaw = Array.isArray(parsed.exercises) ? parsed.exercises : [];
  const challengeQuestionsRaw = Array.isArray(parsed.challengeQuestions)
    ? parsed.challengeQuestions
    : [];
  const mediaAssets = Array.isArray(parsed.mediaAssets)
    ? parsed.mediaAssets
    : [];

  for (const t of topics) {
    const hasSection = sections.some((s) => s.topicId === t.id);
    if (!hasSection) {
      sections.push({
        id: generateId('sec'),
        topicId: t.id,
        title: t.title,
        purpose: '',
        visualisationKey: t.visualisationKey || '',
        visualisationTitle: t.visualisationTitle || '',
        visualisationCaption: t.visualisationCaption || '',
        visualisationImages: Array.isArray(t.visualisationImages)
          ? t.visualisationImages.map((img) => ({ ...img }))
          : [],
        displayOrder: 1,
        createdAt: t.createdAt || ts,
        updatedAt: ts,
      });
      changed = true;
    }
  }

  // Migration v3: associate Functions and Graphs Explorer with the existing Grade 10 Functions and Graphs topic (never duplicate)
  if (currentMigrationVersion < 3) {
    const fnTopicIdx = topics.findIndex(
      (t) =>
        t.subjectId === 'pure-mathematics' &&
        (t.slug === 'functions-and-graphs' ||
          t.title.trim().toLowerCase() === 'functions and graphs')
    );

    if (fnTopicIdx !== -1) {
      const fnTopic = topics[fnTopicIdx];
      const topicSections = sections
        .filter((s) => s.topicId === fnTopic.id)
        .sort((a, b) => a.displayOrder - b.displayOrder);
      const alreadyHasTool =
        Boolean(fnTopic.visualisationKey) ||
        topicSections.some((s) => Boolean(s.visualisationKey));

      if (!alreadyHasTool) {
        topics[fnTopicIdx] = {
          ...fnTopic,
          visualisationKey: 'functions-and-graphs',
          visualisationTitle:
            fnTopic.visualisationTitle || 'Functions and Graphs Explorer',
        };
        if (topicSections.length > 0) {
          const targetSecId = topicSections[0].id;
          const secIdx = sections.findIndex((s) => s.id === targetSecId);
          if (secIdx !== -1) {
            sections[secIdx] = {
              ...sections[secIdx],
              visualisationKey: 'functions-and-graphs',
              visualisationTitle:
                sections[secIdx].visualisationTitle ||
                'Functions and Graphs Explorer',
              updatedAt: ts,
            };
          }
        } else {
          sections.push({
            id: generateId('sec'),
            topicId: fnTopic.id,
            title: 'Functions and Graphs Explorer',
            purpose: '',
            visualisationKey: 'functions-and-graphs',
            visualisationTitle: 'Functions and Graphs Explorer',
            visualisationCaption: '',
            visualisationImages: [],
            displayOrder: 1,
            createdAt: ts,
            updatedAt: ts,
          });
        }
        changed = true;
      }
    } else {
      const fnCategory = categories.find(
        (c) =>
          c.subjectId === 'pure-mathematics' &&
          (c.slug === 'functions' ||
            c.slug === 'functions-and-graphs' ||
            c.name.trim().toLowerCase().startsWith('function'))
      );
      if (fnCategory) {
        const nextOrder =
          topics.reduce((max, t) => Math.max(max, t.displayOrder), 0) + 1;
        const createdTopicId = 'topic-functions-and-graphs';
        topics.push({
          id: createdTopicId,
          slug: 'functions-and-graphs',
          title: 'Functions and Graphs',
          shortDescription:
            'Explore linear, quadratic, hyperbola, exponential, and trigonometric functions interactively by linking equations, tables of values, and graphs on the Cartesian plane.',
          introduction: '',
          subjectId: 'pure-mathematics',
          categoryId: fnCategory.id,
          grades: [10],
          status: 'published',
          visualisationKey: 'functions-and-graphs',
          visualisationTitle: 'Functions and Graphs Explorer',
          visualisationCaption: '',
          visualisationImages: [],
          displayOrder: nextOrder,
          createdAt: ts,
          updatedAt: ts,
        });
        sections.push({
          id: 'sec-functions-and-graphs-1',
          topicId: createdTopicId,
          title: 'Functions and Graphs Explorer',
          purpose: '',
          visualisationKey: 'functions-and-graphs',
          visualisationTitle: 'Functions and Graphs Explorer',
          visualisationCaption: '',
          visualisationImages: [],
          displayOrder: 1,
          createdAt: ts,
          updatedAt: ts,
        });
        changed = true;
      }
    }
  }

  const firstSectionByTopic = new Map<string, string>();
  const sortedSections = [...sections].sort(
    (a, b) => a.displayOrder - b.displayOrder
  );
  for (const s of sortedSections) {
    if (!firstSectionByTopic.has(s.topicId)) {
      firstSectionByTopic.set(s.topicId, s.id);
    }
  }

  const workedExamples: WorkedExampleItem[] = workedExamplesRaw.map((w) => {
    if (w.sectionId) return w;
    changed = true;
    return {
      ...w,
      sectionId: firstSectionByTopic.get(w.topicId) || '',
    };
  });

  const exercises: ExerciseItem[] = exercisesRaw.map((e) => {
    const hasSection = Boolean(e.sectionId);
    const hasValidLevel = isValidTaxonomyLevel(
      (e as Partial<ExerciseItem>).taxonomyLevel
    );
    if (hasSection && hasValidLevel) return e;
    changed = true;
    const taxonomyLevel: TaxonomyLevel = hasValidLevel
      ? (e as ExerciseItem).taxonomyLevel
      : taxonomyFromDifficulty(e.difficulty);
    return {
      ...e,
      sectionId: e.sectionId || firstSectionByTopic.get(e.topicId) || '',
      difficulty: e.difficulty || difficultyFromTaxonomy(taxonomyLevel),
      taxonomyLevel,
    };
  });

  if (challengeQuestionsRaw.length > 0) {
    changed = true;
    const sortedChallenges = [...challengeQuestionsRaw].sort(
      (a, b) => a.displayOrder - b.displayOrder
    );
    for (const ch of sortedChallenges) {
      const targetSectionId =
        ch.sectionId || firstSectionByTopic.get(ch.topicId) || '';
      const maxLevel4Order = exercises
        .filter((e) => e.sectionId === targetSectionId && e.taxonomyLevel === 4)
        .reduce((max, e) => Math.max(max, e.displayOrder), 0);
      const trimmedTitle = ch.title ? ch.title.trim() : '';
      exercises.push({
        id: generateId('q'),
        topicId: ch.topicId,
        sectionId: targetSectionId,
        difficulty: 'Advanced',
        taxonomyLevel: 4,
        ...(trimmedTitle ? { title: trimmedTitle } : {}),
        questionType: 'open',
        question: ch.question,
        mathExpression: ch.mathExpression || '',
        imageUrl: ch.imageUrl || '',
        options: [],
        correctAnswer: ch.answer || '',
        explanation: ch.explanation || '',
        displayOrder: maxLevel4Order + 1,
        createdAt: ch.createdAt || ts,
        updatedAt: ch.updatedAt || ts,
      });
    }
  }

  const challengeQuestions: ChallengeQuestionItem[] = [];

  return {
    data: {
      migrationVersion: 3,
      subjects,
      grades,
      categories,
      topics,
      sections,
      workedExamples,
      exercises,
      challengeQuestions,
      mediaAssets,
    },
    changed,
  };
}

function readStore(): CmsStoreData {
  if (typeof window === 'undefined') {
    if (!memoryFallback) memoryFallback = createInitialSeed();
    const { data, changed } = migrateStore(memoryFallback);
    if (changed) memoryFallback = data;
    return data;
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seed = createInitialSeed();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
      return seed;
    }
    const parsed = JSON.parse(raw) as Partial<CmsStoreData>;
    const { data, changed } = migrateStore(parsed);
    if (changed) {
      writeStore(data);
    }
    return data;
  } catch {
    if (!memoryFallback) memoryFallback = createInitialSeed();
    return memoryFallback;
  }
}

function writeStore(data: CmsStoreData): void {
  memoryFallback = data;
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      throw new Error(
        'Local browser storage quota exceeded. Remove large unused images and try again.'
      );
    }
  }
}

function ensureUniqueTopicSlug(
  topics: TopicItem[],
  desired: string,
  excludeId?: string
): string {
  const base = slugify(desired);
  let slug = base;
  let suffix = 2;
  while (
    topics.some((t) => t.slug === slug && (!excludeId || t.id !== excludeId))
  ) {
    slug = `${base}-${suffix++}`;
  }
  return slug;
}

export const cmsStore = {
  getPublicCurriculum(): CurriculumSnapshot {
    const store = readStore();
    const subjects = store.subjects
      .filter((s) => s.isActive)
      .sort((a, b) => a.displayOrder - b.displayOrder);
    const activeSubjectIds = new Set(subjects.map((s) => s.id));

    const grades = store.grades
      .filter((g) => g.isActive && activeSubjectIds.has(g.subjectId))
      .sort((a, b) => a.displayOrder - b.displayOrder || a.gradeNumber - b.gradeNumber);

    const categories = store.categories
      .filter((c) => c.isActive && activeSubjectIds.has(c.subjectId))
      .sort((a, b) => a.displayOrder - b.displayOrder);
    const activeCategoryIds = new Set(categories.map((c) => c.id));

    const topics = store.topics
      .filter(
        (t) =>
          t.status === 'published' &&
          activeSubjectIds.has(t.subjectId) &&
          activeCategoryIds.has(t.categoryId)
      )
      .sort((a, b) => a.displayOrder - b.displayOrder);

    return { subjects, grades, categories, topics };
  },

  getPublicTopic(slug: string): TopicContentBundle {
    const store = readStore();
    const topic = store.topics.find(
      (t) => t.slug === slug && t.status === 'published'
    );
    if (!topic) {
      throw new Error('Topic not found or unpublished.');
    }
    const subj = store.subjects.find(
      (s) => s.id === topic.subjectId && s.isActive
    );
    const cat = store.categories.find(
      (c) => c.id === topic.categoryId && c.isActive
    );
    if (!subj || !cat) {
      throw new Error('Topic not found or unpublished.');
    }

    return {
      topic,
      sections: store.sections
        .filter((s) => s.topicId === topic.id)
        .sort((a, b) => a.displayOrder - b.displayOrder),
      workedExamples: store.workedExamples
        .filter((w) => w.topicId === topic.id)
        .sort((a, b) => a.displayOrder - b.displayOrder),
      exercises: store.exercises
        .filter((e) => e.topicId === topic.id)
        .sort(
          (a, b) =>
            (a.taxonomyLevel || 1) - (b.taxonomyLevel || 1) ||
            a.displayOrder - b.displayOrder
        ),
      challengeQuestions: store.challengeQuestions
        .filter((ch) => ch.topicId === topic.id)
        .sort((a, b) => a.displayOrder - b.displayOrder),
    };
  },

  getAdminOverview(): AdminOverviewResponse {
    const store = readStore();
    const subjects = [...store.subjects].sort(
      (a, b) => a.displayOrder - b.displayOrder
    );
    const grades = [...store.grades].sort(
      (a, b) =>
        a.subjectId.localeCompare(b.subjectId) ||
        a.displayOrder - b.displayOrder ||
        a.gradeNumber - b.gradeNumber
    );
    const categories = [...store.categories].sort(
      (a, b) =>
        a.subjectId.localeCompare(b.subjectId) ||
        a.displayOrder - b.displayOrder
    );
    const topics = [...store.topics]
      .sort((a, b) => a.displayOrder - b.displayOrder)
      .map((t) => {
        const toolKeys = Array.from(
          new Set(
            store.sections
              .filter((s) => s.topicId === t.id && Boolean(s.visualisationKey))
              .sort((a, b) => a.displayOrder - b.displayOrder)
              .map((s) => s.visualisationKey)
          )
        );
        return {
          ...t,
          exampleCount: store.workedExamples.filter((w) => w.topicId === t.id)
            .length,
          exerciseCount: store.exercises.filter((e) => e.topicId === t.id)
            .length,
          challengeCount: store.challengeQuestions.filter(
            (c) => c.topicId === t.id
          ).length,
          toolKeys,
        };
      });

    return {
      subjects,
      grades,
      categories,
      topics,
      mediaAssets: [...store.mediaAssets].sort((a, b) =>
        b.createdAt.localeCompare(a.createdAt)
      ),
      totals: {
        subjects: subjects.length,
        activeSubjects: subjects.filter((s) => s.isActive).length,
        grades: grades.length,
        categories: categories.length,
        topics: topics.length,
        publishedTopics: topics.filter((t) => t.status === 'published').length,
        draftTopics: topics.filter((t) => t.status === 'draft').length,
        workedExamples: store.workedExamples.length,
        exercises: store.exercises.length,
        challengeQuestions: store.challengeQuestions.length,
      },
    };
  },

  getAdminTopicContent(topicId: string): TopicContentBundle {
    const store = readStore();
    const topic = store.topics.find((t) => t.id === topicId);
    if (!topic) throw new Error('Topic not found.');
    return {
      topic,
      sections: store.sections
        .filter((s) => s.topicId === topic.id)
        .sort((a, b) => a.displayOrder - b.displayOrder),
      workedExamples: store.workedExamples
        .filter((w) => w.topicId === topic.id)
        .sort((a, b) => a.displayOrder - b.displayOrder),
      exercises: store.exercises
        .filter((e) => e.topicId === topic.id)
        .sort(
          (a, b) =>
            (a.taxonomyLevel || 1) - (b.taxonomyLevel || 1) ||
            a.displayOrder - b.displayOrder
        ),
      challengeQuestions: store.challengeQuestions
        .filter((ch) => ch.topicId === topic.id)
        .sort((a, b) => a.displayOrder - b.displayOrder),
    };
  },

  // Subjects
  createSubject(payload: {
    name: string;
    shortName?: string;
    label?: string;
    description?: string;
    isActive?: boolean;
  }): SubjectItem {
    const store = readStore();
    const name = payload.name.trim();
    const baseSlug = slugify(name);
    let slug = baseSlug;
    let suffix = 2;
    while (store.subjects.some((s) => s.slug === slug || s.id === slug)) {
      slug = `${baseSlug}-${suffix++}`;
    }
    const maxOrder = store.subjects.reduce(
      (max, s) => Math.max(max, s.displayOrder),
      0
    );
    const ts = nowIso();
    const created: SubjectItem = {
      id: slug,
      slug,
      name,
      shortName: (payload.shortName || name).trim(),
      label: (payload.label || name).trim(),
      description: (payload.description || '').trim(),
      isActive: payload.isActive !== false,
      displayOrder: maxOrder + 1,
      createdAt: ts,
      updatedAt: ts,
    };
    writeStore({ ...store, subjects: [...store.subjects, created] });
    return created;
  },

  updateSubject(
    id: string,
    payload: Partial<Omit<SubjectItem, 'id' | 'slug' | 'createdAt' | 'updatedAt'>>
  ): SubjectItem {
    const store = readStore();
    const idx = store.subjects.findIndex((s) => s.id === id);
    if (idx === -1) throw new Error('Subject not found.');
    const existing = store.subjects[idx];
    const updated: SubjectItem = {
      ...existing,
      name: payload.name !== undefined ? payload.name.trim() : existing.name,
      shortName:
        payload.shortName !== undefined
          ? payload.shortName.trim()
          : existing.shortName,
      label:
        payload.label !== undefined ? payload.label.trim() : existing.label,
      description:
        payload.description !== undefined
          ? payload.description.trim()
          : existing.description,
      isActive:
        payload.isActive !== undefined ? payload.isActive : existing.isActive,
      updatedAt: nowIso(),
    };
    const nextSubjects = [...store.subjects];
    nextSubjects[idx] = updated;
    writeStore({ ...store, subjects: nextSubjects });
    return updated;
  },

  deleteSubject(id: string): { ok: boolean } {
    const store = readStore();
    const removedTopicIds = new Set(
      store.topics.filter((t) => t.subjectId === id).map((t) => t.id)
    );
    writeStore({
      ...store,
      subjects: store.subjects.filter((s) => s.id !== id),
      grades: store.grades.filter((g) => g.subjectId !== id),
      categories: store.categories.filter((c) => c.subjectId !== id),
      topics: store.topics.filter((t) => t.subjectId !== id),
      sections: store.sections.filter((s) => !removedTopicIds.has(s.topicId)),
      workedExamples: store.workedExamples.filter(
        (w) => !removedTopicIds.has(w.topicId)
      ),
      exercises: store.exercises.filter((e) => !removedTopicIds.has(e.topicId)),
      challengeQuestions: store.challengeQuestions.filter(
        (ch) => !removedTopicIds.has(ch.topicId)
      ),
    });
    return { ok: true };
  },

  reorderSubjects(orderedIds: string[]): { ok: boolean } {
    const store = readStore();
    const orderMap = new Map(orderedIds.map((id, i) => [id, i + 1]));
    const ts = nowIso();
    writeStore({
      ...store,
      subjects: store.subjects.map((s) =>
        orderMap.has(s.id)
          ? { ...s, displayOrder: orderMap.get(s.id)!, updatedAt: ts }
          : s
      ),
    });
    return { ok: true };
  },

  // Grades
  createGrade(payload: {
    subjectId: string;
    gradeNumber: number;
    name?: string;
    description?: string;
    isActive?: boolean;
  }): GradeItem {
    const store = readStore();
    const maxOrder = store.grades
      .filter((g) => g.subjectId === payload.subjectId)
      .reduce((max, g) => Math.max(max, g.displayOrder), 0);
    const ts = nowIso();
    const created: GradeItem = {
      id: generateId('grade'),
      subjectId: payload.subjectId,
      gradeNumber: Number(payload.gradeNumber),
      name: (payload.name || `Grade ${payload.gradeNumber}`).trim(),
      description: (payload.description || '').trim(),
      isActive: payload.isActive !== false,
      displayOrder: maxOrder + 1,
      createdAt: ts,
      updatedAt: ts,
    };
    writeStore({ ...store, grades: [...store.grades, created] });
    return created;
  },

  updateGrade(
    id: string,
    payload: Partial<Omit<GradeItem, 'id' | 'createdAt' | 'updatedAt'>>
  ): GradeItem {
    const store = readStore();
    const idx = store.grades.findIndex((g) => g.id === id);
    if (idx === -1) throw new Error('Grade not found.');
    const existing = store.grades[idx];
    const updated: GradeItem = {
      ...existing,
      subjectId: payload.subjectId ?? existing.subjectId,
      gradeNumber:
        payload.gradeNumber !== undefined
          ? Number(payload.gradeNumber)
          : existing.gradeNumber,
      name: payload.name !== undefined ? payload.name.trim() : existing.name,
      description:
        payload.description !== undefined
          ? payload.description.trim()
          : existing.description,
      isActive:
        payload.isActive !== undefined ? payload.isActive : existing.isActive,
      updatedAt: nowIso(),
    };
    const next = [...store.grades];
    next[idx] = updated;
    writeStore({ ...store, grades: next });
    return updated;
  },

  deleteGrade(id: string): { ok: boolean } {
    const store = readStore();
    writeStore({
      ...store,
      grades: store.grades.filter((g) => g.id !== id),
    });
    return { ok: true };
  },

  reorderGrades(orderedIds: string[]): { ok: boolean } {
    const store = readStore();
    const orderMap = new Map(orderedIds.map((id, i) => [id, i + 1]));
    const ts = nowIso();
    writeStore({
      ...store,
      grades: store.grades.map((g) =>
        orderMap.has(g.id)
          ? { ...g, displayOrder: orderMap.get(g.id)!, updatedAt: ts }
          : g
      ),
    });
    return { ok: true };
  },

  // Categories
  createCategory(payload: {
    subjectId: string;
    name: string;
    shortLabel?: string;
    slug?: string;
    description?: string;
    assignedGrades?: number[];
    isActive?: boolean;
  }): CategoryItem {
    const store = readStore();
    const name = payload.name.trim();
    const baseSlug = slugify(payload.slug || name);
    let slug = baseSlug;
    let suffix = 2;
    while (
      store.categories.some(
        (c) => c.subjectId === payload.subjectId && c.slug === slug
      )
    ) {
      slug = `${baseSlug}-${suffix++}`;
    }
    const maxOrder = store.categories
      .filter((c) => c.subjectId === payload.subjectId)
      .reduce((max, c) => Math.max(max, c.displayOrder), 0);
    const ts = nowIso();
    const created: CategoryItem = {
      id: generateId('cat'),
      slug,
      subjectId: payload.subjectId,
      name,
      shortLabel: (payload.shortLabel || name).trim(),
      description: (payload.description || '').trim(),
      assignedGrades: payload.assignedGrades || [10, 11, 12],
      isActive: payload.isActive !== false,
      displayOrder: maxOrder + 1,
      createdAt: ts,
      updatedAt: ts,
    };
    writeStore({ ...store, categories: [...store.categories, created] });
    return created;
  },

  updateCategory(
    id: string,
    payload: Partial<Omit<CategoryItem, 'id' | 'createdAt' | 'updatedAt'>>
  ): CategoryItem {
    const store = readStore();
    const idx = store.categories.findIndex((c) => c.id === id);
    if (idx === -1) throw new Error('Category not found.');
    const existing = store.categories[idx];
    const subjectId = payload.subjectId ?? existing.subjectId;
    let slug =
      payload.slug !== undefined ? slugify(payload.slug) : existing.slug;
    if (
      store.categories.some(
        (c) => c.subjectId === subjectId && c.slug === slug && c.id !== id
      )
    ) {
      slug = `${slug}-${Math.random().toString(36).slice(2, 6)}`;
    }
    const updated: CategoryItem = {
      ...existing,
      slug,
      subjectId,
      name: payload.name !== undefined ? payload.name.trim() : existing.name,
      shortLabel:
        payload.shortLabel !== undefined
          ? payload.shortLabel.trim()
          : existing.shortLabel,
      description:
        payload.description !== undefined
          ? payload.description.trim()
          : existing.description,
      assignedGrades: payload.assignedGrades ?? existing.assignedGrades,
      isActive:
        payload.isActive !== undefined ? payload.isActive : existing.isActive,
      updatedAt: nowIso(),
    };
    const next = [...store.categories];
    next[idx] = updated;
    writeStore({ ...store, categories: next });
    return updated;
  },

  deleteCategory(id: string): { ok: boolean } {
    const store = readStore();
    const removedTopicIds = new Set(
      store.topics.filter((t) => t.categoryId === id).map((t) => t.id)
    );
    writeStore({
      ...store,
      categories: store.categories.filter((c) => c.id !== id),
      topics: store.topics.filter((t) => t.categoryId !== id),
      sections: store.sections.filter((s) => !removedTopicIds.has(s.topicId)),
      workedExamples: store.workedExamples.filter(
        (w) => !removedTopicIds.has(w.topicId)
      ),
      exercises: store.exercises.filter((e) => !removedTopicIds.has(e.topicId)),
      challengeQuestions: store.challengeQuestions.filter(
        (ch) => !removedTopicIds.has(ch.topicId)
      ),
    });
    return { ok: true };
  },

  reorderCategories(orderedIds: string[]): { ok: boolean } {
    const store = readStore();
    const orderMap = new Map(orderedIds.map((id, i) => [id, i + 1]));
    const ts = nowIso();
    writeStore({
      ...store,
      categories: store.categories.map((c) =>
        orderMap.has(c.id)
          ? { ...c, displayOrder: orderMap.get(c.id)!, updatedAt: ts }
          : c
      ),
    });
    return { ok: true };
  },

  // Topics
  createTopic(payload: {
    title: string;
    slug?: string;
    shortDescription?: string;
    introduction?: string;
    subjectId: string;
    categoryId: string;
    grades?: number[];
    status?: TopicStatus;
    visualisationKey?: string;
    visualisationTitle?: string;
    visualisationCaption?: string;
    visualisationImages?: VisualisationImage[];
  }): TopicItem {
    const store = readStore();
    const title = payload.title.trim();
    const slug = ensureUniqueTopicSlug(store.topics, payload.slug || title);
    const maxOrder = store.topics.reduce(
      (max, t) => Math.max(max, t.displayOrder),
      0
    );
    const ts = nowIso();
    const created: TopicItem = {
      id: generateId('topic'),
      slug,
      title,
      shortDescription: (payload.shortDescription || '').trim(),
      introduction: payload.introduction || '',
      subjectId: payload.subjectId,
      categoryId: payload.categoryId,
      grades: payload.grades || [],
      status: payload.status === 'published' ? 'published' : 'draft',
      visualisationKey: payload.visualisationKey || '',
      visualisationTitle: payload.visualisationTitle || '',
      visualisationCaption: payload.visualisationCaption || '',
      visualisationImages: payload.visualisationImages || [],
      displayOrder: maxOrder + 1,
      createdAt: ts,
      updatedAt: ts,
    };
    const defaultSection: SectionItem = {
      id: generateId('sec'),
      topicId: created.id,
      title: created.title,
      purpose: '',
      visualisationKey: created.visualisationKey,
      visualisationTitle: created.visualisationTitle,
      visualisationCaption: created.visualisationCaption,
      visualisationImages: created.visualisationImages.map((img) => ({ ...img })),
      displayOrder: 1,
      createdAt: ts,
      updatedAt: ts,
    };
    writeStore({
      ...store,
      topics: [...store.topics, created],
      sections: [...store.sections, defaultSection],
    });
    return created;
  },

  updateTopic(
    id: string,
    payload: Partial<Omit<TopicItem, 'id' | 'createdAt' | 'updatedAt'>>
  ): TopicItem {
    const store = readStore();
    const idx = store.topics.findIndex((t) => t.id === id);
    if (idx === -1) throw new Error('Topic not found.');
    const existing = store.topics[idx];
    const slug =
      payload.slug !== undefined
        ? ensureUniqueTopicSlug(store.topics, payload.slug, id)
        : existing.slug;
    const updated: TopicItem = {
      ...existing,
      slug,
      title: payload.title !== undefined ? payload.title.trim() : existing.title,
      shortDescription:
        payload.shortDescription !== undefined
          ? payload.shortDescription.trim()
          : existing.shortDescription,
      introduction: payload.introduction ?? existing.introduction,
      subjectId: payload.subjectId ?? existing.subjectId,
      categoryId: payload.categoryId ?? existing.categoryId,
      grades: payload.grades ?? existing.grades,
      status:
        payload.status !== undefined
          ? payload.status === 'published'
            ? 'published'
            : 'draft'
          : existing.status,
      visualisationKey: payload.visualisationKey ?? existing.visualisationKey,
      visualisationTitle:
        payload.visualisationTitle ?? existing.visualisationTitle,
      visualisationCaption:
        payload.visualisationCaption ?? existing.visualisationCaption,
      visualisationImages:
        payload.visualisationImages ?? existing.visualisationImages,
      updatedAt: nowIso(),
    };
    const next = [...store.topics];
    next[idx] = updated;
    writeStore({ ...store, topics: next });
    return updated;
  },

  duplicateTopic(id: string): TopicItem {
    const bundle = this.getAdminTopicContent(id);
    const copy = this.createTopic({
      title: `${bundle.topic.title} (Copy)`,
      slug: `${bundle.topic.slug}-copy`,
      shortDescription: bundle.topic.shortDescription,
      introduction: bundle.topic.introduction,
      subjectId: bundle.topic.subjectId,
      categoryId: bundle.topic.categoryId,
      grades: [...bundle.topic.grades],
      status: 'draft',
      visualisationKey: bundle.topic.visualisationKey,
      visualisationTitle: bundle.topic.visualisationTitle,
      visualisationCaption: bundle.topic.visualisationCaption,
      visualisationImages: bundle.topic.visualisationImages.map((img) => ({
        ...img,
      })),
    });

    const storeAfterCreate = readStore();
    const ts = nowIso();
    const sectionIdMap = new Map<string, string>();
    const copiedSections: SectionItem[] = bundle.sections.map((sec, idx) => {
      const newSecId = generateId('sec');
      sectionIdMap.set(sec.id, newSecId);
      return {
        ...sec,
        id: newSecId,
        topicId: copy.id,
        visualisationImages: sec.visualisationImages.map((img) => ({ ...img })),
        visualisationConfig: sec.visualisationConfig
          ? (JSON.parse(JSON.stringify(sec.visualisationConfig)) as Record<
              string,
              unknown
            >)
          : undefined,
        displayOrder: idx + 1,
        createdAt: ts,
        updatedAt: ts,
      };
    });

    if (copiedSections.length > 0) {
      writeStore({
        ...storeAfterCreate,
        sections: [
          ...storeAfterCreate.sections.filter((s) => s.topicId !== copy.id),
          ...copiedSections,
        ],
      });
    }

    const fallbackSectionId =
      copiedSections[0]?.id ||
      readStore().sections.find((s) => s.topicId === copy.id)?.id ||
      '';

    for (const ex of bundle.workedExamples) {
      this.createWorkedExample({
        topicId: copy.id,
        sectionId: sectionIdMap.get(ex.sectionId) || fallbackSectionId,
        title: ex.title,
        question: ex.question,
        mathExpression: ex.mathExpression,
        imageUrl: ex.imageUrl,
        steps: [...ex.steps],
        finalAnswer: ex.finalAnswer,
      });
    }
    for (const q of bundle.exercises) {
      this.createExercise({
        topicId: copy.id,
        sectionId: sectionIdMap.get(q.sectionId) || fallbackSectionId,
        difficulty: q.difficulty,
        taxonomyLevel: q.taxonomyLevel,
        title: q.title,
        questionType: q.questionType,
        question: q.question,
        mathExpression: q.mathExpression,
        imageUrl: q.imageUrl,
        options: q.options.map((o) => ({ ...o })),
        correctAnswer: q.correctAnswer,
        explanation: q.explanation,
      });
    }
    for (const ch of bundle.challengeQuestions) {
      this.createChallengeQuestion({
        topicId: copy.id,
        sectionId: sectionIdMap.get(ch.sectionId) || fallbackSectionId,
        title: ch.title,
        question: ch.question,
        mathExpression: ch.mathExpression,
        imageUrl: ch.imageUrl,
        answer: ch.answer,
        explanation: ch.explanation,
      });
    }

    return copy;
  },

  deleteTopic(id: string): { ok: boolean } {
    const store = readStore();
    writeStore({
      ...store,
      topics: store.topics.filter((t) => t.id !== id),
      sections: store.sections.filter((s) => s.topicId !== id),
      workedExamples: store.workedExamples.filter((w) => w.topicId !== id),
      exercises: store.exercises.filter((e) => e.topicId !== id),
      challengeQuestions: store.challengeQuestions.filter(
        (ch) => ch.topicId !== id
      ),
    });
    return { ok: true };
  },

  reorderTopics(orderedIds: string[]): { ok: boolean } {
    const store = readStore();
    const orderMap = new Map(orderedIds.map((id, i) => [id, i + 1]));
    const ts = nowIso();
    writeStore({
      ...store,
      topics: store.topics.map((t) =>
        orderMap.has(t.id)
          ? { ...t, displayOrder: orderMap.get(t.id)!, updatedAt: ts }
          : t
      ),
    });
    return { ok: true };
  },

  // Sections
  createSection(
    topicId: string,
    payload: { title: string; purpose?: string }
  ): SectionItem {
    const store = readStore();
    if (!store.topics.some((t) => t.id === topicId)) {
      throw new Error('Topic not found.');
    }
    const title = payload.title.trim();
    if (!title) {
      throw new Error('Section title is required.');
    }
    const maxOrder = store.sections
      .filter((s) => s.topicId === topicId)
      .reduce((max, s) => Math.max(max, s.displayOrder), 0);
    const ts = nowIso();
    const created: SectionItem = {
      id: generateId('sec'),
      topicId,
      title,
      purpose: (payload.purpose || '').trim(),
      visualisationKey: '',
      visualisationTitle: '',
      visualisationCaption: '',
      visualisationImages: [],
      displayOrder: maxOrder + 1,
      createdAt: ts,
      updatedAt: ts,
    };
    writeStore({ ...store, sections: [...store.sections, created] });
    return created;
  },

  updateSection(
    id: string,
    fields: Partial<
      Omit<SectionItem, 'id' | 'topicId' | 'createdAt' | 'updatedAt'>
    >
  ): SectionItem {
    const store = readStore();
    const idx = store.sections.findIndex((s) => s.id === id);
    if (idx === -1) throw new Error('Section not found.');
    const existing = store.sections[idx];
    const nextTitle =
      fields.title !== undefined ? fields.title.trim() : existing.title;
    if (!nextTitle) {
      throw new Error('Section title cannot be empty.');
    }
    const updated: SectionItem = {
      ...existing,
      title: nextTitle,
      purpose:
        fields.purpose !== undefined ? fields.purpose.trim() : existing.purpose,
      visualisationKey: fields.visualisationKey ?? existing.visualisationKey,
      visualisationTitle:
        fields.visualisationTitle ?? existing.visualisationTitle,
      visualisationCaption:
        fields.visualisationCaption ?? existing.visualisationCaption,
      visualisationImages:
        fields.visualisationImages ?? existing.visualisationImages,
      visualisationConfig:
        fields.visualisationConfig !== undefined
          ? fields.visualisationConfig
          : existing.visualisationConfig,
      displayOrder: fields.displayOrder ?? existing.displayOrder,
      updatedAt: nowIso(),
    };
    const next = [...store.sections];
    next[idx] = updated;
    writeStore({ ...store, sections: next });
    return updated;
  },

  deleteSection(id: string): { ok: boolean } {
    const store = readStore();
    const target = store.sections.find((s) => s.id === id);
    if (!target) throw new Error('Section not found.');
    const topicSections = store.sections.filter(
      (s) => s.topicId === target.topicId
    );
    if (topicSections.length <= 1) {
      throw new Error(
        'A topic must keep at least one section and cannot have its last section deleted.'
      );
    }

    const remainingTopicSections = topicSections
      .filter((s) => s.id !== id)
      .sort((a, b) => a.displayOrder - b.displayOrder);
    const orderMap = new Map(
      remainingTopicSections.map((s, idx) => [s.id, idx + 1])
    );
    const ts = nowIso();

    writeStore({
      ...store,
      sections: store.sections
        .filter((s) => s.id !== id)
        .map((s) =>
          orderMap.has(s.id)
            ? { ...s, displayOrder: orderMap.get(s.id)!, updatedAt: ts }
            : s
        ),
      workedExamples: store.workedExamples.filter((w) => w.sectionId !== id),
      exercises: store.exercises.filter((e) => e.sectionId !== id),
      challengeQuestions: store.challengeQuestions.filter(
        (ch) => ch.sectionId !== id
      ),
    });
    return { ok: true };
  },

  reorderSection(id: string, direction: 'up' | 'down'): { ok: boolean } {
    const store = readStore();
    const target = store.sections.find((s) => s.id === id);
    if (!target) throw new Error('Section not found.');
    const topicSections = store.sections
      .filter((s) => s.topicId === target.topicId)
      .sort((a, b) => a.displayOrder - b.displayOrder);
    const idx = topicSections.findIndex((s) => s.id === id);
    const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (idx === -1 || swapIdx < 0 || swapIdx >= topicSections.length) {
      return { ok: true };
    }
    const reordered = [...topicSections];
    const [item] = reordered.splice(idx, 1);
    reordered.splice(swapIdx, 0, item);
    const orderMap = new Map(reordered.map((s, i) => [s.id, i + 1]));
    const ts = nowIso();
    writeStore({
      ...store,
      sections: store.sections.map((s) =>
        orderMap.has(s.id)
          ? { ...s, displayOrder: orderMap.get(s.id)!, updatedAt: ts }
          : s
      ),
    });
    return { ok: true };
  },

  saveTopicTools(
    topicId: string,
    tools: TopicToolConfig[]
  ): SectionItem[] {
    const store = readStore();
    const topicIdx = store.topics.findIndex((t) => t.id === topicId);
    if (topicIdx === -1) throw new Error('Topic not found.');
    const topic = store.topics[topicIdx];
    const ts = nowIso();

    const existingSections = store.sections
      .filter((s) => s.topicId === topicId)
      .sort((a, b) => a.displayOrder - b.displayOrder);
    const existingById = new Map(existingSections.map((s) => [s.id, s]));

    const usedIds = new Set<string>();
    const updatedTools: SectionItem[] = [];

    for (let i = 0; i < tools.length; i++) {
      const tool = tools[i];
      let matched =
        tool.id && existingById.has(tool.id) ? existingById.get(tool.id) : undefined;
      if (!matched) {
        matched = existingSections.find(
          (s) => !usedIds.has(s.id) && !s.visualisationKey
        );
      }
      if (matched) {
        usedIds.add(matched.id);
        updatedTools.push({
          ...matched,
          visualisationKey: tool.visualisationKey,
          visualisationTitle: tool.visualisationTitle,
          visualisationCaption: tool.visualisationCaption,
          visualisationImages: tool.visualisationImages.map((img) => ({ ...img })),
          visualisationConfig:
            tool.visualisationConfig !== undefined
              ? tool.visualisationConfig
              : matched.visualisationConfig,
          displayOrder: i + 1,
          updatedAt: ts,
        });
      } else {
        const newId = generateId('sec');
        usedIds.add(newId);
        updatedTools.push({
          id: newId,
          topicId,
          title: tool.visualisationTitle.trim() || topic.title,
          purpose: '',
          visualisationKey: tool.visualisationKey,
          visualisationTitle: tool.visualisationTitle,
          visualisationCaption: tool.visualisationCaption,
          visualisationImages: tool.visualisationImages.map((img) => ({ ...img })),
          visualisationConfig: tool.visualisationConfig,
          displayOrder: i + 1,
          createdAt: ts,
          updatedAt: ts,
        });
      }
    }

    // Preserve any unused sections that carry legacy workedExamples/exercises
    // (or keep 1 empty backing section when tools.length === 0) by clearing their tool fields.
    const preservedEmptySections: SectionItem[] = [];
    for (const sec of existingSections) {
      if (usedIds.has(sec.id)) continue;
      const hasLegacyContent =
        store.workedExamples.some((w) => w.sectionId === sec.id) ||
        store.exercises.some((e) => e.sectionId === sec.id) ||
        store.challengeQuestions.some((ch) => ch.sectionId === sec.id);
      if (hasLegacyContent || (updatedTools.length === 0 && preservedEmptySections.length === 0)) {
        preservedEmptySections.push({
          ...sec,
          visualisationKey: '',
          visualisationTitle: '',
          visualisationCaption: '',
          visualisationImages: [],
          displayOrder: updatedTools.length + preservedEmptySections.length + 1,
          updatedAt: ts,
        });
      }
    }

    if (updatedTools.length === 0 && preservedEmptySections.length === 0) {
      preservedEmptySections.push({
        id: generateId('sec'),
        topicId,
        title: topic.title,
        purpose: '',
        visualisationKey: '',
        visualisationTitle: '',
        visualisationCaption: '',
        visualisationImages: [],
        displayOrder: 1,
        createdAt: ts,
        updatedAt: ts,
      });
    }

    const finalTopicSections = [...updatedTools, ...preservedEmptySections];
    const primaryTool = updatedTools[0];
    const updatedTopic: TopicItem = {
      ...topic,
      visualisationKey: primaryTool?.visualisationKey || '',
      visualisationTitle: primaryTool?.visualisationTitle || '',
      visualisationCaption: primaryTool?.visualisationCaption || '',
      visualisationImages: primaryTool
        ? primaryTool.visualisationImages.map((img) => ({ ...img }))
        : [],
      updatedAt: ts,
    };

    const nextTopics = [...store.topics];
    nextTopics[topicIdx] = updatedTopic;

    writeStore({
      ...store,
      topics: nextTopics,
      sections: [
        ...store.sections.filter((s) => s.topicId !== topicId),
        ...finalTopicSections,
      ],
    });

    return finalTopicSections;
  },

  setVisualisationTopics(
    visualisationKey: string,
    topicIds: string[]
  ): { ok: boolean } {
    if (!visualisationKey) return { ok: true };
    const store = readStore();
    const targetSet = new Set(topicIds);

    for (const topic of store.topics) {
      const topicSections = store.sections
        .filter((s) => s.topicId === topic.id)
        .sort((a, b) => a.displayOrder - b.displayOrder);
      const currentlyHas = topicSections.some(
        (s) => s.visualisationKey === visualisationKey
      );
      const shouldHave = targetSet.has(topic.id);

      if (shouldHave && !currentlyHas) {
        const activeTools: TopicToolConfig[] = topicSections
          .filter(
            (s) =>
              Boolean(s.visualisationKey) ||
              s.visualisationImages.length > 0 ||
              s.visualisationCaption.trim() !== ''
          )
          .map((s) => ({
            id: s.id,
            visualisationKey: s.visualisationKey,
            visualisationTitle: s.visualisationTitle,
            visualisationCaption: s.visualisationCaption,
            visualisationImages: s.visualisationImages,
            visualisationConfig: s.visualisationConfig,
          }));

        activeTools.push({
          visualisationKey,
          visualisationTitle: '',
          visualisationCaption: '',
          visualisationImages: [],
          visualisationConfig:
            visualisationKey === 'number-detective'
              ? { presets: cloneNumberLabPresets(DEFAULT_NUMBER_LAB_PRESETS) }
              : undefined,
        });
        this.saveTopicTools(topic.id, activeTools);
      } else if (!shouldHave && currentlyHas) {
        const remainingTools: TopicToolConfig[] = topicSections
          .filter(
            (s) =>
              s.visualisationKey !== visualisationKey &&
              (Boolean(s.visualisationKey) ||
                s.visualisationImages.length > 0 ||
                s.visualisationCaption.trim() !== '')
          )
          .map((s) => ({
            id: s.id,
            visualisationKey: s.visualisationKey,
            visualisationTitle: s.visualisationTitle,
            visualisationCaption: s.visualisationCaption,
            visualisationImages: s.visualisationImages,
            visualisationConfig: s.visualisationConfig,
          }));
        this.saveTopicTools(topic.id, remainingTools);
      }
    }

    return { ok: true };
  },

  // Worked Examples
  createWorkedExample(payload: {
    topicId: string;
    sectionId: string;
    title: string;
    question: string;
    mathExpression?: string;
    imageUrl?: string;
    steps?: string[];
    finalAnswer?: string;
  }): WorkedExampleItem {
    if (!payload.sectionId) {
      throw new Error('Section is required to create a worked example.');
    }
    const store = readStore();
    const maxOrder = store.workedExamples
      .filter((w) => w.sectionId === payload.sectionId)
      .reduce((max, w) => Math.max(max, w.displayOrder), 0);
    const ts = nowIso();
    const created: WorkedExampleItem = {
      id: generateId('ex'),
      topicId: payload.topicId,
      sectionId: payload.sectionId,
      title: payload.title.trim(),
      question: payload.question,
      mathExpression: payload.mathExpression || '',
      imageUrl: payload.imageUrl || '',
      steps: payload.steps || [],
      finalAnswer: payload.finalAnswer || '',
      displayOrder: maxOrder + 1,
      createdAt: ts,
      updatedAt: ts,
    };
    writeStore({
      ...store,
      workedExamples: [...store.workedExamples, created],
    });
    return created;
  },

  updateWorkedExample(
    id: string,
    payload: Partial<
      Omit<WorkedExampleItem, 'id' | 'topicId' | 'createdAt' | 'updatedAt'>
    >
  ): WorkedExampleItem {
    const store = readStore();
    const idx = store.workedExamples.findIndex((w) => w.id === id);
    if (idx === -1) throw new Error('Worked example not found.');
    const existing = store.workedExamples[idx];
    const updated: WorkedExampleItem = {
      ...existing,
      sectionId: payload.sectionId ?? existing.sectionId,
      title: payload.title !== undefined ? payload.title.trim() : existing.title,
      question: payload.question ?? existing.question,
      mathExpression: payload.mathExpression ?? existing.mathExpression,
      imageUrl: payload.imageUrl ?? existing.imageUrl,
      steps: payload.steps ?? existing.steps,
      finalAnswer: payload.finalAnswer ?? existing.finalAnswer,
      updatedAt: nowIso(),
    };
    const next = [...store.workedExamples];
    next[idx] = updated;
    writeStore({ ...store, workedExamples: next });
    return updated;
  },

  duplicateWorkedExample(id: string): WorkedExampleItem {
    const store = readStore();
    const ex = store.workedExamples.find((w) => w.id === id);
    if (!ex) throw new Error('Worked example not found.');
    return this.createWorkedExample({
      topicId: ex.topicId,
      sectionId: ex.sectionId,
      title: `${ex.title} (Copy)`,
      question: ex.question,
      mathExpression: ex.mathExpression,
      imageUrl: ex.imageUrl,
      steps: [...ex.steps],
      finalAnswer: ex.finalAnswer,
    });
  },

  deleteWorkedExample(id: string): { ok: boolean } {
    const store = readStore();
    writeStore({
      ...store,
      workedExamples: store.workedExamples.filter((w) => w.id !== id),
    });
    return { ok: true };
  },

  reorderWorkedExamples(orderedIds: string[]): { ok: boolean } {
    const store = readStore();
    const orderMap = new Map(orderedIds.map((id, i) => [id, i + 1]));
    const ts = nowIso();
    writeStore({
      ...store,
      workedExamples: store.workedExamples.map((w) =>
        orderMap.has(w.id)
          ? { ...w, displayOrder: orderMap.get(w.id)!, updatedAt: ts }
          : w
      ),
    });
    return { ok: true };
  },

  // Exercises
  createExercise(payload: {
    topicId: string;
    sectionId: string;
    difficulty?: DifficultyLevel;
    taxonomyLevel?: TaxonomyLevel;
    title?: string;
    questionType: ExerciseQuestionType;
    question: string;
    mathExpression?: string;
    imageUrl?: string;
    options?: ExerciseOption[];
    correctAnswer: string;
    explanation?: string;
  }): ExerciseItem {
    if (!payload.sectionId) {
      throw new Error('Section is required to create an exercise.');
    }
    const store = readStore();
    const taxonomyLevel: TaxonomyLevel = isValidTaxonomyLevel(
      payload.taxonomyLevel
    )
      ? payload.taxonomyLevel
      : taxonomyFromDifficulty(payload.difficulty);
    const difficulty: DifficultyLevel =
      payload.difficulty ?? difficultyFromTaxonomy(taxonomyLevel);
    const maxOrder = store.exercises
      .filter(
        (e) =>
          e.sectionId === payload.sectionId && e.taxonomyLevel === taxonomyLevel
      )
      .reduce((max, e) => Math.max(max, e.displayOrder), 0);
    const ts = nowIso();
    const trimmedTitle = payload.title ? payload.title.trim() : '';
    const created: ExerciseItem = {
      id: generateId('q'),
      topicId: payload.topicId,
      sectionId: payload.sectionId,
      difficulty,
      taxonomyLevel,
      ...(trimmedTitle ? { title: trimmedTitle } : {}),
      questionType: payload.questionType,
      question: payload.question,
      mathExpression: payload.mathExpression || '',
      imageUrl: payload.imageUrl || '',
      options: payload.options || [],
      correctAnswer: payload.correctAnswer,
      explanation: payload.explanation || '',
      displayOrder: maxOrder + 1,
      createdAt: ts,
      updatedAt: ts,
    };
    writeStore({ ...store, exercises: [...store.exercises, created] });
    return created;
  },

  updateExercise(
    id: string,
    payload: Partial<
      Omit<ExerciseItem, 'id' | 'topicId' | 'createdAt' | 'updatedAt'>
    >
  ): ExerciseItem {
    const store = readStore();
    const idx = store.exercises.findIndex((e) => e.id === id);
    if (idx === -1) throw new Error('Exercise not found.');
    const existing = store.exercises[idx];
    const nextTaxonomy: TaxonomyLevel = isValidTaxonomyLevel(
      payload.taxonomyLevel
    )
      ? payload.taxonomyLevel
      : existing.taxonomyLevel;
    const nextDifficulty: DifficultyLevel =
      payload.difficulty ??
      (payload.taxonomyLevel !== undefined
        ? difficultyFromTaxonomy(nextTaxonomy)
        : existing.difficulty);
    const nextTitle =
      payload.title !== undefined
        ? payload.title.trim() || undefined
        : existing.title;
    const updated: ExerciseItem = {
      ...existing,
      sectionId: payload.sectionId ?? existing.sectionId,
      difficulty: nextDifficulty,
      taxonomyLevel: nextTaxonomy,
      ...(nextTitle !== undefined ? { title: nextTitle } : {}),
      questionType: payload.questionType ?? existing.questionType,
      question: payload.question ?? existing.question,
      mathExpression: payload.mathExpression ?? existing.mathExpression,
      imageUrl: payload.imageUrl ?? existing.imageUrl,
      options: payload.options ?? existing.options,
      correctAnswer: payload.correctAnswer ?? existing.correctAnswer,
      explanation: payload.explanation ?? existing.explanation,
      updatedAt: nowIso(),
    };
    if (nextTitle === undefined) {
      delete updated.title;
    }
    const next = [...store.exercises];
    next[idx] = updated;
    writeStore({ ...store, exercises: next });
    return updated;
  },

  duplicateExercise(id: string): ExerciseItem {
    const store = readStore();
    const q = store.exercises.find((e) => e.id === id);
    if (!q) throw new Error('Exercise not found.');
    return this.createExercise({
      topicId: q.topicId,
      sectionId: q.sectionId,
      difficulty: q.difficulty,
      taxonomyLevel: q.taxonomyLevel,
      title: q.title ? `${q.title} (Copy)` : undefined,
      questionType: q.questionType,
      question: q.title ? q.question : `${q.question} (Copy)`,
      mathExpression: q.mathExpression,
      imageUrl: q.imageUrl,
      options: q.options.map((o) => ({ ...o })),
      correctAnswer: q.correctAnswer,
      explanation: q.explanation,
    });
  },

  deleteExercise(id: string): { ok: boolean } {
    const store = readStore();
    writeStore({
      ...store,
      exercises: store.exercises.filter((e) => e.id !== id),
    });
    return { ok: true };
  },

  reorderExercises(orderedIds: string[]): { ok: boolean } {
    const store = readStore();
    const orderMap = new Map(orderedIds.map((id, i) => [id, i + 1]));
    const ts = nowIso();
    writeStore({
      ...store,
      exercises: store.exercises.map((e) =>
        orderMap.has(e.id)
          ? { ...e, displayOrder: orderMap.get(e.id)!, updatedAt: ts }
          : e
      ),
    });
    return { ok: true };
  },

  // Challenge Questions
  createChallengeQuestion(payload: {
    topicId: string;
    sectionId: string;
    title?: string;
    question: string;
    mathExpression?: string;
    imageUrl?: string;
    answer?: string;
    explanation?: string;
  }): ChallengeQuestionItem {
    if (!payload.sectionId) {
      throw new Error('Section is required to create a challenge question.');
    }
    const store = readStore();
    const maxOrder = store.challengeQuestions
      .filter((ch) => ch.sectionId === payload.sectionId)
      .reduce((max, ch) => Math.max(max, ch.displayOrder), 0);
    const ts = nowIso();
    const created: ChallengeQuestionItem = {
      id: generateId('ch'),
      topicId: payload.topicId,
      sectionId: payload.sectionId,
      title: (payload.title || '').trim(),
      question: payload.question,
      mathExpression: payload.mathExpression || '',
      imageUrl: payload.imageUrl || '',
      answer: payload.answer || '',
      explanation: payload.explanation || '',
      displayOrder: maxOrder + 1,
      createdAt: ts,
      updatedAt: ts,
    };
    writeStore({
      ...store,
      challengeQuestions: [...store.challengeQuestions, created],
    });
    return created;
  },

  updateChallengeQuestion(
    id: string,
    payload: Partial<
      Omit<ChallengeQuestionItem, 'id' | 'topicId' | 'createdAt' | 'updatedAt'>
    >
  ): ChallengeQuestionItem {
    const store = readStore();
    const idx = store.challengeQuestions.findIndex((ch) => ch.id === id);
    if (idx === -1) throw new Error('Challenge question not found.');
    const existing = store.challengeQuestions[idx];
    const updated: ChallengeQuestionItem = {
      ...existing,
      sectionId: payload.sectionId ?? existing.sectionId,
      title: payload.title !== undefined ? payload.title.trim() : existing.title,
      question: payload.question ?? existing.question,
      mathExpression: payload.mathExpression ?? existing.mathExpression,
      imageUrl: payload.imageUrl ?? existing.imageUrl,
      answer: payload.answer ?? existing.answer,
      explanation: payload.explanation ?? existing.explanation,
      updatedAt: nowIso(),
    };
    const next = [...store.challengeQuestions];
    next[idx] = updated;
    writeStore({ ...store, challengeQuestions: next });
    return updated;
  },

  duplicateChallengeQuestion(id: string): ChallengeQuestionItem {
    const store = readStore();
    const ch = store.challengeQuestions.find((item) => item.id === id);
    if (!ch) throw new Error('Challenge question not found.');
    return this.createChallengeQuestion({
      topicId: ch.topicId,
      sectionId: ch.sectionId,
      title: ch.title ? `${ch.title} (Copy)` : 'Challenge (Copy)',
      question: ch.question,
      mathExpression: ch.mathExpression,
      imageUrl: ch.imageUrl,
      answer: ch.answer,
      explanation: ch.explanation,
    });
  },

  deleteChallengeQuestion(id: string): { ok: boolean } {
    const store = readStore();
    writeStore({
      ...store,
      challengeQuestions: store.challengeQuestions.filter((ch) => ch.id !== id),
    });
    return { ok: true };
  },

  reorderChallengeQuestions(orderedIds: string[]): { ok: boolean } {
    const store = readStore();
    const orderMap = new Map(orderedIds.map((id, i) => [id, i + 1]));
    const ts = nowIso();
    writeStore({
      ...store,
      challengeQuestions: store.challengeQuestions.map((ch) =>
        orderMap.has(ch.id)
          ? { ...ch, displayOrder: orderMap.get(ch.id)!, updatedAt: ts }
          : ch
      ),
    });
    return { ok: true };
  },

  // Media Assets (stored locally as data URLs)
  listMedia(): MediaAssetItem[] {
    return [...readStore().mediaAssets].sort((a, b) =>
      b.createdAt.localeCompare(a.createdAt)
    );
  },

  uploadMedia(payload: {
    originalName: string;
    mimeType: string;
    dataUrl: string;
    sizeBytes: number;
    altText?: string;
  }): MediaAssetItem {
    const store = readStore();
    if (payload.sizeBytes > 2 * 1024 * 1024) {
      throw new Error(
        'Keep temporary local images under 2 MB to stay within browser storage limits.'
      );
    }
    const created: MediaAssetItem = {
      id: generateId('media'),
      filename: payload.originalName,
      originalName: payload.originalName,
      mimeType: payload.mimeType,
      sizeBytes: payload.sizeBytes,
      url: payload.dataUrl,
      altText: (payload.altText || '').trim(),
      createdAt: nowIso(),
    };
    writeStore({ ...store, mediaAssets: [created, ...store.mediaAssets] });
    return created;
  },

  deleteMedia(id: string): { ok: boolean } {
    const store = readStore();
    writeStore({
      ...store,
      mediaAssets: store.mediaAssets.filter((m) => m.id !== id),
    });
    return { ok: true };
  },

  exportBackup(): string {
    return JSON.stringify(
      {
        app: BACKUP_APP_ID,
        storageKey: STORAGE_KEY,
        exportedAt: nowIso(),
        data: readStore(),
      },
      null,
      2
    );
  },

  importBackup(json: string): {
    subjects: number;
    grades: number;
    categories: number;
    topics: number;
    sections: number;
    workedExamples: number;
    exercises: number;
    challengeQuestions: number;
    mediaAssets: number;
  } {
    let parsed: unknown;
    try {
      parsed = JSON.parse(json);
    } catch {
      throw new Error('This file is not valid JSON.');
    }

    if (
      !parsed ||
      typeof parsed !== 'object' ||
      (parsed as { app?: unknown }).app !== BACKUP_APP_ID
    ) {
      throw new Error('This file is not a SolveQuant backup.');
    }

    const rawData = (parsed as { data?: unknown }).data;
    if (!rawData || typeof rawData !== 'object') {
      throw new Error('This file is not a SolveQuant backup.');
    }

    const dataObj = rawData as Record<string, unknown>;
    const requiredLists = ['subjects', 'grades', 'categories', 'topics'] as const;
    for (const key of requiredLists) {
      if (!Array.isArray(dataObj[key])) {
        throw new Error(`Backup is missing the "${key}" list.`);
      }
    }

    const nextStore: CmsStoreData = {
      subjects: dataObj.subjects as SubjectItem[],
      grades: dataObj.grades as GradeItem[],
      categories: dataObj.categories as CategoryItem[],
      topics: dataObj.topics as TopicItem[],
      sections: Array.isArray(dataObj.sections)
        ? (dataObj.sections as SectionItem[])
        : [],
      workedExamples: Array.isArray(dataObj.workedExamples)
        ? (dataObj.workedExamples as WorkedExampleItem[])
        : [],
      exercises: Array.isArray(dataObj.exercises)
        ? (dataObj.exercises as ExerciseItem[])
        : [],
      challengeQuestions: Array.isArray(dataObj.challengeQuestions)
        ? (dataObj.challengeQuestions as ChallengeQuestionItem[])
        : [],
      mediaAssets: Array.isArray(dataObj.mediaAssets)
        ? (dataObj.mediaAssets as MediaAssetItem[])
        : [],
    };

    writeStore(nextStore);
    const migratedStore = readStore();

    return {
      subjects: migratedStore.subjects.length,
      grades: migratedStore.grades.length,
      categories: migratedStore.categories.length,
      topics: migratedStore.topics.length,
      sections: migratedStore.sections.length,
      workedExamples: migratedStore.workedExamples.length,
      exercises: migratedStore.exercises.length,
      challengeQuestions: migratedStore.challengeQuestions.length,
      mediaAssets: migratedStore.mediaAssets.length,
    };
  },
};
