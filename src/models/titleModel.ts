import db from "../config/db";
import { Title } from "../types/title";

export function createTitle(name: string, type: string, release_year: number, created_by: number): number | bigint {
   const stmt = db.prepare(`INSERT INTO titles (name, type, release_year, created_by) VALUES (?, ?, ?, ?)` );
   const info = stmt.run(name, type, release_year, created_by);
   return info.lastInsertRowid;
}

export function findTitleByAll(name: string, type: string, release_year: number): Title | undefined {
   const stmt = db.prepare(`SELECT * FROM titles WHERE name = ? COLLATE NOCASE AND type = ? AND release_year = ?`);
   const info = stmt.get(name, type, release_year);
   return info as Title | undefined;
}

export function updateTitle(name: string, type: string, release_year: number, id: number, created_by: number): boolean {
   const stmt = db.prepare(`UPDATE titles SET name = ?, type = ?, release_year = ? WHERE id = ? AND created_by = ?` );
   const info = stmt.run(name, type, release_year, id, created_by);
   return info.changes > 0;
}

export function getAllTitles(): Title[] {
   const stmt = db.prepare(`SELECT * FROM titles`);
   const info = stmt.all();
   return info as Title[];
}

export function findTitleById(id: number): Title | undefined {
    const stmt = db.prepare(`SELECT * FROM titles WHERE id = ?`);
    const info = stmt.get(id);
    return info as Title | undefined;
} 

export function getTitlesPage(limit: number, offset: number):  Title[] {
   const stmt = db.prepare(`SELECT * FROM titles ORDER BY id DESC LIMIT ? OFFSET ?`);
   return stmt.all(limit, offset) as Title[];
}

export function countTitles(): number {
   const stmt = db.prepare(`SELECT COUNT(*) AS total FROM titles`);
   const row = stmt.get() as { total: number };
   return row.total;
 }

export function deleteTitle(id: number, created_by: number): boolean {
  const stmt = db.prepare(`DELETE FROM titles WHERE id = ? AND created_by = ?`);
  const info =  stmt.run(id, created_by);
  return info.changes > 0;
}

   







