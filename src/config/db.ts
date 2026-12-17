import Database from "better-sqlite3";

const db: Database.Database = new Database("movie-tracker.db");

db.pragma("journal_mode = WAL"); 
db.pragma("foreign_keys = ON");

db.exec(`
    CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE NOT NULL,
    username TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL, 
    display_name TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
    )
    `);

db.exec(`
    CREATE TABLE IF NOT EXISTS titles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    type TEXT NOT NULL,
    release_year INTEGER,
    created_by INTEGER REFERENCES users(id) ON DELETE SET NULL
    )
    `);
    db.exec(`CREATE UNIQUE INDEX IF NOT EXISTS idx_titles_unique
        ON titles (name COLLATE NOCASE, type COLLATE NOCASE, release_year)`);

db.exec(`
    CREATE TABLE IF NOT EXISTS watch_entries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    title_id INTEGER NOT NULL,
    status TEXT NOT NULL,
    rating INTEGER,
    review_TEXT  TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (title_id) REFERENCES titles(id) ON DELETE CASCADE
    )
    `);

db.exec(`
    CREATE TABLE IF NOT EXISTS follows (
    follower_id INTEGER NOT NULL,
    following_id INTEGER NOT NULL,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (follower_id, following_id),
    FOREIGN KEY (follower_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (following_id) REFERENCES users(id) ON DELETE CASCADE,
    CHECK (follower_id != following_id)
    )
    `);

    console.log("Tables created!");


export default db;