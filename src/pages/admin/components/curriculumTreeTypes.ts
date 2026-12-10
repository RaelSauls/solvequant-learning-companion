export type TreeNodeType = 'subject' | 'grade' | 'category' | 'topic' | 'section';

export type SelectedTreeNode =
  | { type: 'subject'; id: string; key: string }
  | { type: 'grade'; id: string; subjectId: string; key: string }
  | {
      type: 'category';
      id: string;
      subjectId: string;
      gradeId: string | null;
      gradeNumber: number | null;
      key: string;
    }
  | {
      type: 'topic';
      id: string;
      subjectId: string;
      gradeId: string | null;
      gradeNumber: number | null;
      categoryId: string;
      key: string;
    }
  | {
      type: 'section';
      id: string;
      topicId: string;
      subjectId: string;
      gradeId: string | null;
      gradeNumber: number | null;
      categoryId: string;
      key: string;
    };

export type CreateTreeTarget =
  | { type: 'subject' }
  | { type: 'grade'; subjectId: string; parentKey: string }
  | {
      type: 'category';
      subjectId: string;
      gradeId: string;
      gradeNumber: number;
      parentKey: string;
    }
  | {
      type: 'topic';
      subjectId: string;
      gradeId: string | null;
      gradeNumber: number | null;
      categoryId: string;
      parentKey: string;
    }
  | {
      type: 'section';
      topicId: string;
      subjectId: string;
      gradeId: string | null;
      gradeNumber: number | null;
      categoryId: string;
      parentKey: string;
    };

export function subjectKey(subjectId: string): string {
  return `subj:${subjectId}`;
}

export function gradeKey(subjectId: string, gradeId: string): string {
  return `grade:${subjectId}:${gradeId}`;
}

export function categoryKey(
  subjectId: string,
  gradeId: string | null,
  categoryId: string
): string {
  return `cat:${subjectId}:${gradeId || 'unassigned'}:${categoryId}`;
}

export function topicKey(
  subjectId: string,
  gradeId: string | null,
  categoryId: string,
  topicId: string
): string {
  return `topic:${subjectId}:${gradeId || 'unassigned'}:${categoryId}:${topicId}`;
}

export function sectionKey(
  subjectId: string,
  gradeId: string | null,
  categoryId: string,
  topicId: string,
  sectionId: string
): string {
  return `sec:${subjectId}:${gradeId || 'unassigned'}:${categoryId}:${topicId}:${sectionId}`;
}
