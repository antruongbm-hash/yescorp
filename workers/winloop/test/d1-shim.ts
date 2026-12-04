// D1 giả lập bằng node:sqlite để chạy Worker thật trong test (cùng engine SQLite với D1).
import { DatabaseSync } from 'node:sqlite';
import { readdirSync, readFileSync } from 'node:fs';

const norm = (v: unknown) => (v === undefined ? null : typeof v === 'boolean' ? (v ? 1 : 0) : v);

class Stmt {
  constructor(private db: DatabaseSync, public sql: string, public params: unknown[] = []) {}
  bind(...values: unknown[]) {
    return new Stmt(this.db, this.sql, values.map(norm));
  }
  exec() {
    const st = this.db.prepare(this.sql);
    if (/^\s*(select|with)\b/i.test(this.sql)) {
      const rows = st.all(...(this.params as any[])).map((r) => ({ ...r }));
      return { results: rows, success: true, meta: { changes: 0, last_row_id: 0, rows_read: rows.length, rows_written: 0 } };
    }
    const r = st.run(...(this.params as any[]));
    return { results: [], success: true, meta: { changes: Number(r.changes), last_row_id: Number(r.lastInsertRowid), rows_read: 0, rows_written: Number(r.changes) } };
  }
  async first(col?: string) {
    const r = this.db.prepare(this.sql).get(...(this.params as any[])) as Record<string, unknown> | undefined;
    if (!r) return null;
    return col ? r[col] : { ...r };
  }
  async all() {
    return this.exec();
  }
  async run() {
    return this.exec();
  }
}

export function makeDb(): { db: DatabaseSync; D1: D1Database } {
  const db = new DatabaseSync(':memory:');
  db.exec('PRAGMA foreign_keys = ON');
  const dir = new URL('../migrations/', import.meta.url);
  const files = readdirSync(dir).filter((f) => f.endsWith('.sql')).sort();
  db.exec(readFileSync(new URL(files[0], dir), 'utf8'));
  db.exec(readFileSync(new URL('../seed/seed.sql', import.meta.url), 'utf8'));
  // Các migration sau chạy sau seed, giống hub thật (đã seed rồi mới thêm 0002+). Chạy 2 lần để chắc idempotent.
  for (const f of files.slice(1)) for (let i = 0; i < 2; i++) db.exec(readFileSync(new URL(f, dir), 'utf8'));
  const D1 = {
    prepare: (sql: string) => new Stmt(db, sql),
    async batch(stmts: Stmt[]) {
      db.exec('BEGIN');
      try {
        const out = stmts.map((s) => s.exec());
        db.exec('COMMIT');
        return out;
      } catch (e) {
        db.exec('ROLLBACK');
        throw e;
      }
    },
  } as unknown as D1Database;
  return { db, D1 };
}
