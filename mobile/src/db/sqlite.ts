import * as SQLite from 'expo-sqlite';

let dbPromise: Promise<SQLite.SQLiteDatabase> | null = null;

export async function getDb() {
  if (!dbPromise) {
    dbPromise = SQLite.openDatabaseAsync('bhakti_local.db').then(async (db) => {
      await db.execAsync(`
        CREATE TABLE IF NOT EXISTS reading_progress (
          book_id TEXT PRIMARY KEY,
          book_type TEXT NOT NULL,
          title TEXT NOT NULL,
          current_page INTEGER NOT NULL DEFAULT 1,
          total_pages INTEGER NOT NULL DEFAULT 0,
          updated_at TEXT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS local_bookmarks (
          id TEXT PRIMARY KEY,
          book_id TEXT NOT NULL,
          page_number INTEGER NOT NULL,
          label TEXT,
          created_at TEXT NOT NULL
        );
      `);
      return db;
    });
  }
  return dbPromise;
}

export async function saveReadingProgress(
  bookId: string,
  bookType: 'admin' | 'personal',
  title: string,
  currentPage: number,
  totalPages: number,
) {
  const db = await getDb();
  await db.runAsync(
    `INSERT INTO reading_progress (book_id, book_type, title, current_page, total_pages, updated_at)
     VALUES (?, ?, ?, ?, ?, ?)
     ON CONFLICT(book_id) DO UPDATE SET
       current_page = excluded.current_page,
       total_pages = excluded.total_pages,
       updated_at = excluded.updated_at`,
    [bookId, bookType, title, currentPage, totalPages, new Date().toISOString()],
  );
}
