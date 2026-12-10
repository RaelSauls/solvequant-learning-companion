import { cmsStore } from './cmsStore';
import { read, write } from './remoteStore';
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

// Repository facade: cmsStore holds the CMS rules, remoteStore loads and saves.
export const api = {
  // Public Learner Queries
  async getPublicCurriculum(): Promise<CurriculumSnapshot> {
    return read(() => cmsStore.getPublicCurriculum());
  },
  async getPublicTopic(slug: string): Promise<TopicContentBundle> {
    return read(() => cmsStore.getPublicTopic(slug));
  },

  // Admin Overview
  async getAdminOverview(): Promise<AdminOverviewResponse> {
    return read(() => cmsStore.getAdminOverview());
  },

  // Subjects
  async createSubject(payload: {
    name: string;
    shortName?: string;
    label?: string;
    description?: string;
    isActive?: boolean;
  }): Promise<SubjectItem> {
    return write(() => cmsStore.createSubject(payload));
  },
  async updateSubject(
    id: string,
    payload: Partial<Omit<SubjectItem, 'id' | 'slug' | 'createdAt' | 'updatedAt'>>
  ): Promise<SubjectItem> {
    return write(() => cmsStore.updateSubject(id, payload));
  },
  async deleteSubject(id: string): Promise<{ ok: boolean }> {
    return write(() => cmsStore.deleteSubject(id));
  },
  async reorderSubjects(orderedIds: string[]): Promise<{ ok: boolean }> {
    return write(() => cmsStore.reorderSubjects(orderedIds));
  },

  // Grades
  async createGrade(payload: {
    subjectId: string;
    gradeNumber: number;
    name?: string;
    description?: string;
    isActive?: boolean;
  }): Promise<GradeItem> {
    return write(() => cmsStore.createGrade(payload));
  },
  async updateGrade(
    id: string,
    payload: Partial<Omit<GradeItem, 'id' | 'createdAt' | 'updatedAt'>>
  ): Promise<GradeItem> {
    return write(() => cmsStore.updateGrade(id, payload));
  },
  async deleteGrade(id: string): Promise<{ ok: boolean }> {
    return write(() => cmsStore.deleteGrade(id));
  },
  async reorderGrades(orderedIds: string[]): Promise<{ ok: boolean }> {
    return write(() => cmsStore.reorderGrades(orderedIds));
  },

  // Categories
  async createCategory(payload: {
    subjectId: string;
    name: string;
    shortLabel?: string;
    slug?: string;
    description?: string;
    assignedGrades?: number[];
    isActive?: boolean;
  }): Promise<CategoryItem> {
    return write(() => cmsStore.createCategory(payload));
  },
  async updateCategory(
    id: string,
    payload: Partial<Omit<CategoryItem, 'id' | 'createdAt' | 'updatedAt'>>
  ): Promise<CategoryItem> {
    return write(() => cmsStore.updateCategory(id, payload));
  },
  async deleteCategory(id: string): Promise<{ ok: boolean }> {
    return write(() => cmsStore.deleteCategory(id));
  },
  async reorderCategories(orderedIds: string[]): Promise<{ ok: boolean }> {
    return write(() => cmsStore.reorderCategories(orderedIds));
  },

  // Topics
  async createTopic(payload: {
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
  }): Promise<TopicItem> {
    return write(() => cmsStore.createTopic(payload));
  },
  async updateTopic(
    id: string,
    payload: Partial<Omit<TopicItem, 'id' | 'createdAt' | 'updatedAt'>>
  ): Promise<TopicItem> {
    return write(() => cmsStore.updateTopic(id, payload));
  },
  async duplicateTopic(id: string): Promise<TopicItem> {
    return write(() => cmsStore.duplicateTopic(id));
  },
  async deleteTopic(id: string): Promise<{ ok: boolean }> {
    return write(() => cmsStore.deleteTopic(id));
  },
  async reorderTopics(orderedIds: string[]): Promise<{ ok: boolean }> {
    return write(() => cmsStore.reorderTopics(orderedIds));
  },
  async getAdminTopicContent(id: string): Promise<TopicContentBundle> {
    return read(() => cmsStore.getAdminTopicContent(id));
  },

  // Sections
  async createSection(
    topicId: string,
    payload: { title: string; purpose?: string }
  ): Promise<SectionItem> {
    return write(() => cmsStore.createSection(topicId, payload));
  },
  async updateSection(
    id: string,
    fields: Partial<
      Omit<SectionItem, 'id' | 'topicId' | 'createdAt' | 'updatedAt'>
    >
  ): Promise<SectionItem> {
    return write(() => cmsStore.updateSection(id, fields));
  },
  async deleteSection(id: string): Promise<{ ok: boolean }> {
    return write(() => cmsStore.deleteSection(id));
  },
  async reorderSection(
    id: string,
    direction: 'up' | 'down'
  ): Promise<{ ok: boolean }> {
    return write(() => cmsStore.reorderSection(id, direction));
  },
  async saveTopicTools(
    topicId: string,
    tools: TopicToolConfig[]
  ): Promise<SectionItem[]> {
    return write(() => cmsStore.saveTopicTools(topicId, tools));
  },
  async setVisualisationTopics(
    visualisationKey: string,
    topicIds: string[]
  ): Promise<{ ok: boolean }> {
    return write(() => cmsStore.setVisualisationTopics(visualisationKey, topicIds));
  },

  // Worked Examples
  async createWorkedExample(payload: {
    topicId: string;
    sectionId: string;
    title: string;
    question: string;
    mathExpression?: string;
    imageUrl?: string;
    steps?: string[];
    finalAnswer?: string;
  }): Promise<WorkedExampleItem> {
    return write(() => cmsStore.createWorkedExample(payload));
  },
  async updateWorkedExample(
    id: string,
    payload: Partial<
      Omit<WorkedExampleItem, 'id' | 'topicId' | 'createdAt' | 'updatedAt'>
    >
  ): Promise<WorkedExampleItem> {
    return write(() => cmsStore.updateWorkedExample(id, payload));
  },
  async duplicateWorkedExample(id: string): Promise<WorkedExampleItem> {
    return write(() => cmsStore.duplicateWorkedExample(id));
  },
  async deleteWorkedExample(id: string): Promise<{ ok: boolean }> {
    return write(() => cmsStore.deleteWorkedExample(id));
  },
  async reorderWorkedExamples(orderedIds: string[]): Promise<{ ok: boolean }> {
    return write(() => cmsStore.reorderWorkedExamples(orderedIds));
  },

  // Exercises
  async createExercise(payload: {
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
  }): Promise<ExerciseItem> {
    return write(() => cmsStore.createExercise(payload));
  },
  async updateExercise(
    id: string,
    payload: Partial<
      Omit<ExerciseItem, 'id' | 'topicId' | 'createdAt' | 'updatedAt'>
    >
  ): Promise<ExerciseItem> {
    return write(() => cmsStore.updateExercise(id, payload));
  },
  async duplicateExercise(id: string): Promise<ExerciseItem> {
    return write(() => cmsStore.duplicateExercise(id));
  },
  async deleteExercise(id: string): Promise<{ ok: boolean }> {
    return write(() => cmsStore.deleteExercise(id));
  },
  async reorderExercises(orderedIds: string[]): Promise<{ ok: boolean }> {
    return write(() => cmsStore.reorderExercises(orderedIds));
  },

  // Challenge Questions
  async createChallengeQuestion(payload: {
    topicId: string;
    sectionId: string;
    title?: string;
    question: string;
    mathExpression?: string;
    imageUrl?: string;
    answer?: string;
    explanation?: string;
  }): Promise<ChallengeQuestionItem> {
    return write(() => cmsStore.createChallengeQuestion(payload));
  },
  async updateChallengeQuestion(
    id: string,
    payload: Partial<
      Omit<ChallengeQuestionItem, 'id' | 'topicId' | 'createdAt' | 'updatedAt'>
    >
  ): Promise<ChallengeQuestionItem> {
    return write(() => cmsStore.updateChallengeQuestion(id, payload));
  },
  async duplicateChallengeQuestion(id: string): Promise<ChallengeQuestionItem> {
    return write(() => cmsStore.duplicateChallengeQuestion(id));
  },
  async deleteChallengeQuestion(id: string): Promise<{ ok: boolean }> {
    return write(() => cmsStore.deleteChallengeQuestion(id));
  },
  async reorderChallengeQuestions(
    orderedIds: string[]
  ): Promise<{ ok: boolean }> {
    return write(() => cmsStore.reorderChallengeQuestions(orderedIds));
  },

  // Media
  async listMedia(): Promise<MediaAssetItem[]> {
    return read(() => cmsStore.listMedia());
  },
  async uploadMedia(payload: {
    originalName: string;
    mimeType: string;
    dataUrl: string;
    sizeBytes: number;
    altText?: string;
  }): Promise<MediaAssetItem> {
    return write(() => cmsStore.uploadMedia(payload));
  },
  async deleteMedia(id: string): Promise<{ ok: boolean }> {
    return write(() => cmsStore.deleteMedia(id));
  },

  // Backup & Restore
  async exportBackup(): Promise<string> {
    return read(() => cmsStore.exportBackup());
  },
  async importBackup(json: string): Promise<{
    subjects: number;
    grades: number;
    categories: number;
    topics: number;
    sections: number;
    workedExamples: number;
    exercises: number;
    challengeQuestions: number;
    mediaAssets: number;
  }> {
    return write(() => cmsStore.importBackup(json));
  },
};
