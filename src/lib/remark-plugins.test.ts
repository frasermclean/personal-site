import { describe, expect, it } from 'vitest';
import { getUpdatedDate } from './remark-plugins';

const log = 'aaa 2027-01-02T10:00:00+08:00\nbbb 2026-05-28T10:00:00+08:00\nccc 2026-01-01T10:00:00+08:00';

describe('getUpdatedDate', () => {
  it('uses the newest commit when none are ignored', () => {
    expect(getUpdatedDate(log, '')).toBe('2027-01-02T10:00:00+08:00');
  });

  it('skips ignored commits', () => {
    expect(getUpdatedDate(log, '# Reformat\naaa # comment\n')).toBe('2026-05-28T10:00:00+08:00');
  });

  it('handles CRLF line endings in the ignore file', () => {
    expect(getUpdatedDate(log, '# Reformat\r\naaa\r\n')).toBe('2026-05-28T10:00:00+08:00');
  });

  it('falls back to the newest commit when all are ignored', () => {
    expect(getUpdatedDate(log, 'aaa\nbbb\nccc')).toBe('2027-01-02T10:00:00+08:00');
  });

  it('returns an empty string for a file with no commits', () => {
    expect(getUpdatedDate('', 'aaa')).toBe('');
  });
});
