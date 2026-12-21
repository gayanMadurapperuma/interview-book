/**
 * Browser side of the SQL playground. Postgres (PGlite) is downloaded only when a
 * reader first presses Run, then seeded once with the practice dataset and shared
 * by every editor on the page. Every run is rolled back, so the data never changes.
 */
import { run, sameRows, type Db, type Result } from './sql-runner';
import { highlight } from './sql-highlight';

/** One shared connection: queue runs so two blocks' BEGIN … ROLLBACK never interleave. */
let queue: Promise<unknown> = Promise.resolve();
function serial<T>(task: () => Promise<T>): Promise<T> {
  const next = queue.then(task, task);
  queue = next.catch(() => undefined);
  return next;
}

let dbPromise: Promise<Db> | undefined;

function database(): Promise<Db> {
  dbPromise ??= (async () => {
    const [{ PGlite }, schema, seed] = await Promise.all([
      import('@electric-sql/pglite'),
      import('../data/sql/schema.sql?raw'),
      import('../data/sql/seed.sql?raw'),
    ]);
    const db = new PGlite();
    await db.exec(schema.default);
    await db.exec(seed.default);
    return db as unknown as Db;
  })();
  dbPromise.catch(() => { dbPromise = undefined; });
  return dbPromise;
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function table(res: Result): string {
  const LIMIT = 50;
  const head = res.columns.map((c) => `<th>${esc(c)}</th>`).join('');
  const body = res.rows.slice(0, LIMIT).map((r) =>
    `<tr>${r.map((v) => (v === null ? '<td class="rt-null">NULL</td>' : `<td>${esc(v)}</td>`)).join('')}</tr>`).join('');
  const n = res.rows.length;
  const meta = `${n} row${n === 1 ? '' : 's'}${n > LIMIT ? ` (first ${LIMIT} shown)` : ''}`;
  return res.columns.length
    ? `<div class="rt-wrap"><table class="rt"><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table><p class="rt-meta">${meta}</p></div>`
    : `<p class="rt-meta">Statement ran (no rows returned).</p>`;
}

function setup(block: HTMLElement) {
  if (block.dataset.ready) return;
  block.dataset.ready = '1';
  const editor = block.querySelector<HTMLTextAreaElement>('.sql-editor')!;
  const hl = block.querySelector<HTMLElement>('.sql-hl');
  const out = block.querySelector<HTMLElement>('.sql-out')!;
  const status = block.querySelector<HTMLElement>('.sql-status')!;
  const initial = editor.value;
  const expected: Result | null = block.dataset.expected ? JSON.parse(block.dataset.expected) : null;
  const ordered = block.dataset.ordered === 'true';

  async function go(check: boolean) {
    status.textContent = dbPromise ? 'Running…' : 'Starting Postgres in your browser (first run only)…';
    status.className = 'sql-status';
    let db: Db;
    try { db = await database(); } catch {
      status.textContent = 'Could not load the in-browser Postgres. The expected output below still shows the answer.';
      status.className = 'sql-status bad';
      return;
    }
    const t0 = performance.now();
    const res = await serial(() => run(db, editor.value));
    const ms = Math.round(performance.now() - t0);
    if (!res.ok) {
      out.innerHTML = `<pre class="sql-error">${esc(res.error)}</pre>`;
      status.textContent = 'Error';
      status.className = 'sql-status bad';
      return;
    }
    out.innerHTML = table(res);
    out.dataset.live = '1';
    if (check && expected) {
      const good = sameRows(res, expected, ordered);
      status.textContent = good ? '✓ Matches the expected output' : `✗ Not yet: the expected output has ${expected.rows.length} row(s) and ${expected.columns.length} column(s)${ordered ? ', in order' : ''}.`;
      status.className = `sql-status ${good ? 'good' : 'bad'}`;
    } else {
      status.textContent = `Ran in ${ms} ms · changes are rolled back`;
    }
  }

  block.querySelector('[data-run]')?.addEventListener('click', () => go(false));
  block.querySelector('[data-check]')?.addEventListener('click', () => go(true));
  const syncScroll = () => { if (hl) { hl.scrollTop = editor.scrollTop; hl.scrollLeft = editor.scrollLeft; } };
  const grow = () => { editor.style.height = 'auto'; editor.style.height = `${Math.min(editor.scrollHeight + 2, 520)}px`; };
  /** Re-colour after any change, including ones made from code (Reset, Load, Tab). */
  const refresh = () => { if (hl) hl.innerHTML = highlight(editor.value); grow(); syncScroll(); };

  block.querySelector('[data-reset]')?.addEventListener('click', () => { editor.value = initial; status.textContent = ''; refresh(); });
  block.querySelector('[data-load]')?.addEventListener('click', () => {
    editor.value = block.dataset.solution ?? editor.value;
    refresh();
    editor.focus();
  });
  editor.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) { e.preventDefault(); go(Boolean(expected)); }
    else if (e.key === 'Tab' && !e.shiftKey) {
      e.preventDefault();
      const { selectionStart: a, selectionEnd: b } = editor;
      editor.setRangeText('  ', a, b, 'end');
      refresh();
    }
  });
  editor.addEventListener('input', refresh);
  editor.addEventListener('scroll', syncScroll);
  refresh();
}

export function initSql() {
  document.querySelectorAll<HTMLElement>('[data-sql]').forEach(setup);
}
