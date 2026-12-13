export type TopicStatus = 'draft' | 'published';
export type DifficultyLevel = 'Beginner' | 'Intermediate' | 'Advanced';
export type TaxonomyLevel = 1 | 2 | 3 | 4;
export type ExerciseQuestionType = 'numerical' | 'text' | 'mcq' | 'open';

export const DIFFICULTY_LEVELS: DifficultyLevel[] = [
  'Beginner',
  'Intermediate',
  'Advanced',
];

export const TAXONOMY_LEVELS: TaxonomyLevel[] = [1, 2, 3, 4];

export const TAXONOMY_LABELS: Record<TaxonomyLevel, string> = {
  1: 'Level 1: Knowing',
  2: 'Level 2: Routine procedures',
  3: 'Level 3: Multi-step procedures',
  4: 'Level 4: Reasoning and reflecting',
};

export interface SubjectItem {
  id: string;
  slug: string;
  name: string;
  shortName: string;
  label: string;
  description: string;
  isActive: boolean;
  displayOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface GradeItem {
  id: string;
  subjectId: string;
  gradeNumber: number;
  name: string;
  description: string;
  isActive: boolean;
  displayOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface CategoryItem {
  id: string;
  slug: string;
  subjectId: string;
  name: string;
  shortLabel: string;
  description: string;
  assignedGrades: number[];
  isActive: boolean;
  displayOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface VisualisationImage {
  id: string;
  url: string;
  caption: string;
  alt: string;
}

export interface TopicItem {
  id: string;
  slug: string;
  title: string;
  shortDescription: string;
  introduction: string;
  subjectId: string;
  categoryId: string;
  grades: number[];
  status: TopicStatus;
  visualisationKey: string;
  visualisationTitle: string;
  visualisationCaption: string;
  visualisationImages: VisualisationImage[];
  displayOrder: number;
  createdAt: string;
  updatedAt: string;
  exampleCount?: number;
  exerciseCount?: number;
  challengeCount?: number;
  toolKeys?: string[];
}

export interface TopicToolConfig {
  id?: string;
  visualisationKey: string;
  visualisationTitle: string;
  visualisationCaption: string;
  visualisationImages: VisualisationImage[];
  visualisationConfig?: Record<string, unknown>;
}

export type NumberDetectiveFormat = 'SA' | 'US' | 'European';

export interface NumberDetectiveItem {
  id: string;
  context: string;
  displayNumber: string;
  format: NumberDetectiveFormat;
  estimateOptions: string[];
  correctEstimate: string;
  saFormat: string;
  wordsCorrect: string;
  wordsDistractors: string[];
  explanation: string;
}

export type NumberLabFormat = 'SA' | 'US' | 'European';
export type NumberLabValueKind =
  | 'amount'
  | 'quantity'
  | 'measurement'
  | 'identifier';
export type NumberLabArea =
  | 'format'
  | 'builder'
  | 'words'
  | 'context'
  | 'identifier'
  | 'textbook';

export interface NumberLabPreset {
  id: string;
  title?: string;
  area?: NumberLabArea;
  context: string;
  text: string;
  writtenIn: NumberLabFormat;
  valueKind?: NumberLabValueKind;
  unitLabel?: string;
  plausibleMin: number;
  plausibleMax: number;
  plausibleNote: string;
  task: string;
  expectedAnswer?: string;
  explanation: string;
}

export interface SectionItem {
  id: string;
  topicId: string;
  title: string;
  purpose: string;
  visualisationKey: string;
  visualisationTitle: string;
  visualisationCaption: string;
  visualisationImages: VisualisationImage[];
  visualisationConfig?: Record<string, unknown>;
  displayOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface WorkedExampleItem {
  id: string;
  topicId: string;
  sectionId: string;
  title: string;
  question: string;
  mathExpression: string;
  imageUrl: string;
  steps: string[];
  finalAnswer: string;
  displayOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface ExerciseOption {
  id: string;
  label: string;
  value: string;
}

export interface ExerciseItem {
  id: string;
  topicId: string;
  sectionId: string;
  difficulty: DifficultyLevel;
  taxonomyLevel: TaxonomyLevel;
  title?: string;
  questionType: ExerciseQuestionType;
  question: string;
  mathExpression: string;
  imageUrl: string;
  options: ExerciseOption[];
  correctAnswer: string;
  explanation: string;
  displayOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface ChallengeQuestionItem {
  id: string;
  topicId: string;
  sectionId: string;
  title: string;
  question: string;
  mathExpression: string;
  imageUrl: string;
  answer: string;
  explanation: string;
  displayOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface TopicContentBundle {
  topic: TopicItem;
  sections: SectionItem[];
  workedExamples: WorkedExampleItem[];
  exercises: ExerciseItem[];
  challengeQuestions: ChallengeQuestionItem[];
}

export interface MediaAssetItem {
  id: string;
  filename: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  url: string;
  altText: string;
  createdAt: string;
}

export interface CurriculumSnapshot {
  subjects: SubjectItem[];
  grades: GradeItem[];
  categories: CategoryItem[];
  topics: TopicItem[];
}

export interface AdminOverviewResponse extends CurriculumSnapshot {
  mediaAssets: MediaAssetItem[];
  totals: {
    subjects: number;
    activeSubjects: number;
    grades: number;
    categories: number;
    topics: number;
    publishedTopics: number;
    draftTopics: number;
    workedExamples: number;
    exercises: number;
    challengeQuestions: number;
  };
}

export interface VisualisationOption {
  key: string;
  name: string;
  description: string;
}

export const VISUALISATION_REGISTRY: VisualisationOption[] = [
  {
    key: '',
    name: 'None (No interactive tool)',
    description: 'Topic has no interactive learning tool assigned yet.',
  },
  {
    key: 'transformations-of-shapes',
    name: 'Transformations of Shapes (JSXGraph Cartesian Plane)',
    description:
      'Interactive rectangle rotations and reflections on the Cartesian plane.',
  },
  {
    key: 'number-detective',
    name: 'Number Lab (Number formats)',
    description:
      'Learners type numbers, change separators and explore how format changes value.',
  },
  {
    key: 'functions-and-graphs',
    name: 'Functions and Graphs Explorer',
    description:
      'Explore Grade 10 linear, quadratic, hyperbola, exponential, and trigonometric functions with live equations, tables of values, and graph properties.',
  },
  {
    key: 'algebraic-expressions',
    name: 'Algebraic Expressions Explorer',
    description:
      'Explore number classification, fractions, decimal approximations, and positions on the number line.',
  },
  {
    key: 'algebraic-expression-builder',
    name: 'Algebraic Expression Builder',
    description:
      'Construct monomials, binomials and trinomials, then explore their terms, coefficients, variables, bases and exponents.',
  },
];
