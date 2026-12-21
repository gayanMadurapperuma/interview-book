/** Every volume sits on a declared shelf, and every shelf holds at least one volume or the Demo Lab. */
import { describe, expect, it } from 'vitest';
import { SHELVES, SUBJECTS } from '../src/lib/subjects';

describe('shelves', () => {
  const keys = SHELVES.map((s) => s.key);

  for (const s of SUBJECTS) {
    it(`${s.key} is on a declared shelf and has a tagline`, () => {
      expect(keys).toContain(s.shelf);
      expect(s.tagline.length).toBeGreaterThan(0);
      expect(s.tagline.length).toBeLessThanOrEqual(60);   // one line in the Library menu
    });
  }

  for (const sh of SHELVES) {
    it(`${sh.key} is not empty`, () => {
      const count = SUBJECTS.filter((s) => s.shelf === sh.key).length + (sh.key === 'practice' ? 1 : 0);
      expect(count).toBeGreaterThan(0);
    });
  }
});
