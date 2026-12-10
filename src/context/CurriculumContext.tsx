import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { api } from '../lib/api';
import type {
  CategoryItem,
  CurriculumSnapshot,
  GradeItem,
  SubjectItem,
  TopicItem,
} from '../types/cms';

interface CurriculumContextValue {
  subjects: SubjectItem[];
  grades: GradeItem[];
  categories: CategoryItem[];
  topics: TopicItem[];
  loading: boolean;
  error: string | null;
  refreshCurriculum: () => Promise<void>;
  getSubjectByIdOrSlug: (idOrSlug: string) => SubjectItem | undefined;
  getGradesForSubject: (subjectId: string) => GradeItem[];
  getAllDistinctGradeNumbers: () => number[];
  getCategoriesForSubject: (
    subjectId: string,
    gradeNumber?: number
  ) => CategoryItem[];
  getCategoryBySubjectAndSlug: (
    subjectId: string,
    slugOrId: string
  ) => CategoryItem | undefined;
  getCategoryById: (id: string) => CategoryItem | undefined;
  getTopicSummaryBySlug: (slug: string) => TopicItem | undefined;
  getTopicsForCategory: (
    subjectId: string,
    categoryId: string,
    gradeFilter?: number | 'all'
  ) => TopicItem[];
  getTopicsForSubjectAndGrade: (
    subjectId: string,
    gradeNumber: number
  ) => TopicItem[];
}

const CurriculumContext = createContext<CurriculumContextValue | null>(null);

export function formatGradesLabel(grades: number[]): string {
  if (!grades || grades.length === 0) return 'All Grades';
  const sorted = [...grades].sort((a, b) => a - b);
  if (sorted.length === 1) {
    return sorted[0] === 9 ? 'Grade 9 Revision' : `Grade ${sorted[0]}`;
  }
  return `Grades ${sorted.join(', ')}`;
}

export function CurriculumProvider({ children }: { children: ReactNode }) {
  const [snapshot, setSnapshot] = useState<CurriculumSnapshot>({
    subjects: [],
    grades: [],
    categories: [],
    topics: [],
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refreshCurriculum = useCallback(async () => {
    try {
      const data = await api.getPublicCurriculum();
      setSnapshot(data);
      setError(null);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to load curriculum.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshCurriculum();
  }, [refreshCurriculum]);

  const value = useMemo<CurriculumContextValue>(() => {
    const { subjects, grades, categories, topics } = snapshot;

    const getSubjectByIdOrSlug = (idOrSlug: string) =>
      subjects.find((s) => s.id === idOrSlug || s.slug === idOrSlug);

    const getGradesForSubject = (subjectId: string) =>
      grades
        .filter((g) => g.subjectId === subjectId)
        .sort((a, b) => a.displayOrder - b.displayOrder || a.gradeNumber - b.gradeNumber);

    const getAllDistinctGradeNumbers = () => {
      const seen = new Set<number>();
      for (const g of grades) seen.add(g.gradeNumber);
      return Array.from(seen).sort((a, b) => a - b);
    };

    const getCategoriesForSubject = (
      subjectId: string,
      gradeNumber?: number
    ) =>
      categories
        .filter((c) => {
          if (c.subjectId !== subjectId) return false;
          if (
            gradeNumber !== undefined &&
            c.assignedGrades.length > 0 &&
            !c.assignedGrades.includes(gradeNumber)
          ) {
            return false;
          }
          return true;
        })
        .sort((a, b) => a.displayOrder - b.displayOrder);

    const getCategoryBySubjectAndSlug = (subjectId: string, slugOrId: string) =>
      categories.find(
        (c) =>
          c.subjectId === subjectId &&
          (c.slug === slugOrId || c.id === slugOrId)
      );

    const getCategoryById = (id: string) => categories.find((c) => c.id === id);

    const getTopicSummaryBySlug = (slug: string) =>
      topics.find((t) => t.slug === slug);

    const getTopicsForCategory = (
      subjectId: string,
      categoryId: string,
      gradeFilter: number | 'all' = 'all'
    ) =>
      topics
        .filter(
          (t) =>
            t.subjectId === subjectId &&
            t.categoryId === categoryId &&
            (gradeFilter === 'all' || t.grades.includes(gradeFilter))
        )
        .sort((a, b) => a.displayOrder - b.displayOrder);

    const getTopicsForSubjectAndGrade = (
      subjectId: string,
      gradeNumber: number
    ) =>
      topics
        .filter(
          (t) => t.subjectId === subjectId && t.grades.includes(gradeNumber)
        )
        .sort((a, b) => a.displayOrder - b.displayOrder);

    return {
      subjects,
      grades,
      categories,
      topics,
      loading,
      error,
      refreshCurriculum,
      getSubjectByIdOrSlug,
      getGradesForSubject,
      getAllDistinctGradeNumbers,
      getCategoriesForSubject,
      getCategoryBySubjectAndSlug,
      getCategoryById,
      getTopicSummaryBySlug,
      getTopicsForCategory,
      getTopicsForSubjectAndGrade,
    };
  }, [snapshot, loading, error, refreshCurriculum]);

  return (
    <CurriculumContext.Provider value={value}>
      {children}
    </CurriculumContext.Provider>
  );
}

export function useCurriculum() {
  const ctx = useContext(CurriculumContext);
  if (!ctx) {
    throw new Error('useCurriculum must be used inside CurriculumProvider');
  }
  return ctx;
}
