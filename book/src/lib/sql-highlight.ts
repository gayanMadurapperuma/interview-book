/**
 * A tiny SQL highlighter for the playground editors. The editor is a transparent textarea
 * laid over a <pre>; this turns the same text into coloured spans for that <pre>.
 * Colours come from the book's --sh-token-* variables, so the editor matches the
 * Shiki-highlighted solutions in every theme. Shared by the build and the browser.
 */

export type TokenKind = 'comment' | 'string' | 'ident' | 'number' | 'keyword' | 'function' | 'type' | 'operator' | 'punct' | 'word' | 'space';
export interface Token { kind: TokenKind; text: string }

const KEYWORDS = new Set(`
all and any array as asc between by case cast check collate constraint create cross current_date
current_timestamp cycle default delete desc distinct do drop else end except excluded exists explain
false fetch filter first following for foreign from full group having ilike in index inner insert
intersect interval into is join key last lateral left like limit materialized natural not nothing
null nulls of offset on only or order outer over partition preceding primary range recursive
references returning right rollback rows select set similar some table temp temporary then ties to
true unbounded union unique update using values view when where window with within begin commit
analyze costs off exclude conflict if replace current row using
`.trim().split(/\s+/));

const TYPES = new Set(`
int integer bigint smallint numeric decimal real double precision text varchar char boolean bool
date time timestamp timestamptz jsonb json uuid serial bigserial daterange tstzrange int4range
`.trim().split(/\s+/));

// Order matters: comments and strings first so keywords inside them stay uncoloured.
const TOKEN = new RegExp([
  String.raw`(?<comment>--[^\n]*|\/\*[\s\S]*?(?:\*\/|$))`,
  String.raw`(?<string>(?:[eE])?'(?:[^']|'')*(?:'|$))`,
  String.raw`(?<ident>"(?:[^"]|"")*(?:"|$))`,
  String.raw`(?<number>\b\d+(?:\.\d+)?(?:[eE][+-]?\d+)?\b)`,
  String.raw`(?<word>[A-Za-z_][A-Za-z0-9_$]*)`,
  String.raw`(?<space>\s+)`,
  String.raw`(?<operator>::|->>|->|#>>|#>|@>|<@|&&|\|\||<>|!=|<=|>=|[-+*/%<>=~!^|&#@?])`,
  String.raw`(?<punct>[\s\S])`,
].join('|'), 'gy');

export function tokenize(sql: string): Token[] {
  const tokens: Token[] = [];
  TOKEN.lastIndex = 0;
  let m: RegExpExecArray | null;
  let prev = '';
  while ((m = TOKEN.exec(sql))) {
    const g = m.groups!;
    const text = m[0];
    let kind = (Object.keys(g).find((k) => g[k] !== undefined) ?? 'punct') as TokenKind;
    if (kind === 'word') {
      const lower = text.toLowerCase();
      const rest = sql.slice(TOKEN.lastIndex);
      if (prev === '::' || (TYPES.has(lower) && !/^\s*\(/.test(rest) && prev !== '.')) kind = 'type';
      else if (KEYWORDS.has(lower) && prev !== '.') kind = 'keyword';
      else if (/^\s*\(/.test(rest)) kind = 'function';
    }
    tokens.push({ kind, text });
    if (kind !== 'space' && kind !== 'comment') prev = text;
  }
  return tokens;
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/** HTML for the overlay <pre>. A trailing newline is padded so the last empty line keeps its height. */
export function highlight(sql: string): string {
  const html = tokenize(sql)
    .map(({ kind, text }) => (kind === 'space' || kind === 'word' || kind === 'punct' ? esc(text) : `<span class="hl-${kind}">${esc(text)}</span>`))
    .join('');
  return sql.endsWith('\n') || sql === '' ? `${html} ` : html;
}
