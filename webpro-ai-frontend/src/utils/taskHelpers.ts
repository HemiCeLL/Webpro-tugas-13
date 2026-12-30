import type { Priority, Task } from '../api';

export interface ValidationResult {
  valid: boolean;
  error: string | null;
}

export const MIN_TITLE_LENGTH = 3;
export const MAX_TITLE_LENGTH = 100;

const MONTHS_ID = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'Mei',
  'Jun',
  'Jul',
  'Agu',
  'Sep',
  'Okt',
  'Nov',
  'Des',
] as const;

export function validateTaskTitle(title: string): ValidationResult {
  const trimmed = title.trim();

  if (trimmed.length === 0) {
    return { valid: false, error: 'Judul task tidak boleh kosong.' };
  }

  if (trimmed.length < MIN_TITLE_LENGTH) {
    return {
      valid: false,
      error: `Judul task minimal ${MIN_TITLE_LENGTH} karakter.`,
    };
  }

  if (trimmed.length > MAX_TITLE_LENGTH) {
    return {
      valid: false,
      error: `Judul task maksimal ${MAX_TITLE_LENGTH} karakter.`,
    };
  }

  return { valid: true, error: null };
}

export function filterTasks(
  tasks: readonly Task[],
  query: string,
  priority: Priority | 'all' = 'all'
): Task[] {
  const normalizedQuery = query.trim().toLowerCase();

  return tasks.filter((task) => {
    const matchesPriority = priority === 'all' || task.priority === priority;
    if (!matchesPriority) {
      return false;
    }

    if (normalizedQuery.length === 0) {
      return true;
    }

    const inTitle = task.title.toLowerCase().includes(normalizedQuery);
    const inDescription = (task.description ?? '').toLowerCase().includes(normalizedQuery);
    return inTitle || inDescription;
  });
}

export function formatTaskDate(isoDate: string): string {
  if (!isoDate || isoDate.trim().length === 0) {
    return '-';
  }

  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) {
    return '-';
  }

  const day = String(parsed.getUTCDate()).padStart(2, '0');
  const month = MONTHS_ID[parsed.getUTCMonth()];
  const year = parsed.getUTCFullYear();

  return `${day} ${month} ${year}`;
}
