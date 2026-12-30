import { describe, expect, it } from 'vitest';
import type { Task } from '../api';
import {
  MAX_TITLE_LENGTH,
  filterTasks,
  formatTaskDate,
  validateTaskTitle,
} from './taskHelpers';

const sampleTasks: Task[] = [
  {
    id: 1,
    title: 'Perbaiki bug login',
    description: 'Token kedaluwarsa tidak menghapus sesi',
    priority: 'high',
    createdAt: '2026-05-14T10:30:00.000Z',
  },
  {
    id: 2,
    title: 'Rapikan CSS halaman utama',
    description: 'Sesuaikan jarak kartu pada layar mobile',
    priority: 'low',
    createdAt: '2026-05-02T08:00:00.000Z',
  },
  {
    id: 3,
    title: 'Tambah unit test helper',
    description: 'Gunakan Vitest untuk fungsi validasi dan filter',
    priority: 'medium',
    createdAt: '2026-05-20T15:45:00.000Z',
  },
];

describe('validateTaskTitle', () => {
  it('returns valid for a normal title with at least 3 characters', () => {
    const title = 'Buat dokumentasi API';

    const result = validateTaskTitle(title);

    expect(result).toEqual({ valid: true, error: null });
  });

  it('accepts titles at exact minimum and maximum length boundaries', () => {
    const minTitle = 'ABC';
    const maxTitle = 'a'.repeat(MAX_TITLE_LENGTH);

    const minResult = validateTaskTitle(minTitle);
    const maxResult = validateTaskTitle(maxTitle);

    expect(minResult).toEqual({ valid: true, error: null });
    expect(maxResult).toEqual({ valid: true, error: null });
  });

  it('rejects empty and whitespace-only titles', () => {
    const emptyTitle = '';
    const whitespaceTitle = '     ';

    const emptyResult = validateTaskTitle(emptyTitle);
    const whitespaceResult = validateTaskTitle(whitespaceTitle);

    expect(emptyResult.valid).toBe(false);
    expect(emptyResult.error).toBe('Judul task tidak boleh kosong.');
    expect(whitespaceResult.valid).toBe(false);
    expect(whitespaceResult.error).toBe('Judul task tidak boleh kosong.');
  });

  it('rejects titles shorter than 3 characters or longer than 100 characters', () => {
    const shortTitle = '  ab  ';
    const longTitle = 'x'.repeat(MAX_TITLE_LENGTH + 1);

    const shortResult = validateTaskTitle(shortTitle);
    const longResult = validateTaskTitle(longTitle);

    expect(shortResult.valid).toBe(false);
    expect(shortResult.error).toBe('Judul task minimal 3 karakter.');
    expect(longResult.valid).toBe(false);
    expect(longResult.error).toBe('Judul task maksimal 100 karakter.');
  });
});

describe('filterTasks', () => {
  it('filters tasks case-insensitively across title and description', () => {
    const query = '  VITEST ';

    const result = filterTasks(sampleTasks, query);

    expect(result).toHaveLength(1);
    expect(result[0].id).toBe(3);
  });

  it('filters tasks by both search query and priority', () => {
    const query = 'bug';
    const priority = 'high' as const;

    const matched = filterTasks(sampleTasks, query, priority);
    const mismatched = filterTasks(sampleTasks, query, 'low');

    expect(matched).toHaveLength(1);
    expect(matched[0].id).toBe(1);
    expect(mismatched).toEqual([]);
  });

  it('returns all tasks without mutating the source array when query is blank', () => {
    const snapshot = [...sampleTasks];

    const result = filterTasks(sampleTasks, '   ', 'all');

    expect(result).toEqual(sampleTasks);
    expect(result).not.toBe(sampleTasks);
    expect(sampleTasks).toEqual(snapshot);
  });

  it('returns an empty array for an empty task list or unmatched query', () => {
    const emptyList: Task[] = [];
    const unmatchedQuery = 'tidak-ditemukan-xyz';

    const fromEmpty = filterTasks(emptyList, 'login');
    const fromUnmatched = filterTasks(sampleTasks, unmatchedQuery);

    expect(fromEmpty).toEqual([]);
    expect(fromUnmatched).toEqual([]);
  });
});

describe('formatTaskDate', () => {
  it('formats a valid ISO date string into Indonesian short date format', () => {
    const isoDate = '2026-05-14T10:30:00.000Z';

    const result = formatTaskDate(isoDate);

    expect(result).toBe('14 Mei 2026');
  });

  it('pads single-digit day values with a leading zero', () => {
    const isoDate = '2026-01-02T00:00:00.000Z';

    const result = formatTaskDate(isoDate);

    expect(result).toBe('02 Jan 2026');
  });

  it('returns a dash for empty or whitespace-only input', () => {
    const emptyDate = '';
    const blankDate = '   ';

    const emptyResult = formatTaskDate(emptyDate);
    const blankResult = formatTaskDate(blankDate);

    expect(emptyResult).toBe('-');
    expect(blankResult).toBe('-');
  });

  it('returns a dash for malformed date strings without throwing', () => {
    const invalidDate = 'not-a-valid-date';

    const result = formatTaskDate(invalidDate);

    expect(result).toBe('-');
  });
});
