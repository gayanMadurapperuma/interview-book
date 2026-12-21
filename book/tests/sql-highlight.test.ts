/**
 * The editor overlay must show exactly the text in the textarea, or the caret drifts
 * away from the coloured characters. These tests check the tokenizer loses nothing.
 */
import { describe, expect, it } from 'vitest';
import { highlight, tokenize, type TokenKind } from '../src/lib/sql-highlight';
import { SQL_ITEMS } from '../src/data/sql';

const unescape = (html: string) =>
  html.replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const kinds = (sql: string) => tokenize(sql).filter((t) => t.kind !== 'space').map((t) => [t.kind, t.text] as [TokenKind, string]);

describe('SQL highlighter', () => {
  it('round-trips every query in the book exactly', () => {
    for (const item of SQL_ITEMS) {
      expect(tokenize(item.sql).map((t) => t.text).join(''), item.id).toBe(item.sql);
      expect(unescape(highlight(item.sql)).replace(/ $/, ''), item.id).toBe(item.sql.replace(/ $/, ''));
    }
  });

  it('does not colour keywords or comment markers inside strings', () => {
    expect(kinds(`SELECT 'select -- not a comment' AS x`)).toEqual([
      ['keyword', 'SELECT'], ['string', `'select -- not a comment'`], ['keyword', 'AS'], ['word', 'x'],
    ]);
  });

  it("handles '' escapes, comments, casts, JSON operators and functions", () => {
    expect(kinds(`'it''s'`)).toEqual([['string', `'it''s'`]]);
    expect(kinds('-- note\nSELECT 1')).toEqual([['comment', '-- note'], ['keyword', 'SELECT'], ['number', '1']]);
    expect(kinds(`(p ->> 'id')::int`)).toEqual([
      ['punct', '('], ['word', 'p'], ['operator', '->>'], ['string', `'id'`], ['punct', ')'], ['operator', '::'], ['type', 'int'],
    ]);
    expect(kinds('COUNT(*) FILTER (WHERE x)')[0]).toEqual(['function', 'COUNT']);
    expect(kinds('o.status')).toEqual([['word', 'o'], ['punct', '.'], ['word', 'status']]);
  });

  it('copes with unfinished input while typing', () => {
    for (const s of [`SELECT 'abc`, '/* open', `"quoted`, '']) {
      expect(tokenize(s).map((t) => t.text).join('')).toBe(s);
    }
  });

  it('escapes HTML', () => {
    expect(highlight(`SELECT '<b>' WHERE a < b & c`)).not.toMatch(/<b>/);
  });
});
