const initSqlJs = require('sql.js');
const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, '..', 'retailsegment.db');

let db = null;
let inTransaction = false;

/**
 * Initialize sql.js SQLite database (pure JS, no native compilation)
 */
async function initializeDatabase() {
  const SQL = await initSqlJs();

  // Load existing database from file if it exists
  if (fs.existsSync(DB_PATH)) {
    try {
      const fileBuffer = fs.readFileSync(DB_PATH);
      db = new SQL.Database(fileBuffer);
    } catch {
      db = new SQL.Database();
    }
  } else {
    db = new SQL.Database();
  }

  // Create tables if not existing
  db.run(`
    CREATE TABLE IF NOT EXISTS customers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE,
      phone TEXT,
      last_purchase_date TEXT NOT NULL,
      purchase_count INTEGER NOT NULL,
      total_spend REAL NOT NULL,
      channel TEXT,
      recency_score INTEGER DEFAULT 0,
      frequency_score INTEGER DEFAULT 0,
      monetary_score INTEGER DEFAULT 0,
      rfm_score INTEGER DEFAULT 0,
      segment TEXT DEFAULT 'Unsegmented',
      created_at TEXT DEFAULT (datetime('now'))
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS campaigns (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      segment_target TEXT NOT NULL,
      channel TEXT NOT NULL,
      subject TEXT,
      body TEXT NOT NULL,
      created_at TEXT DEFAULT (datetime('now')),
      sent_count INTEGER DEFAULT 0,
      open_rate REAL DEFAULT 0,
      status TEXT DEFAULT 'draft'
    )
  `);

  // Save initial schema
  _saveToFile();

  console.log('✅ Database initialized successfully (sql.js in-memory + file persistence)');
  return db;
}

/**
 * Save in-memory database to disk
 */
function _saveToFile() {
  if (!db) return;
  try {
    const data = db.export();
    const buffer = Buffer.from(data);
    fs.writeFileSync(DB_PATH, buffer);
  } catch (err) {
    console.error('Failed to save database:', err.message);
  }
}

/**
 * Get the database instance
 */
function getDatabase() {
  return db;
}

/**
 * Execute a query and return all rows as objects
 */
function queryAll(sql, params = []) {
  if (!db) throw new Error('Database not initialized');
  try {
    const stmt = db.prepare(sql);
    if (params.length > 0) stmt.bind(params);
    const rows = [];
    while (stmt.step()) {
      rows.push(stmt.getAsObject());
    }
    stmt.free();
    return rows;
  } catch (err) {
    throw new Error(`queryAll failed: ${err.message} | SQL: ${sql}`);
  }
}

/**
 * Execute a query and return first row as object
 */
function queryOne(sql, params = []) {
  const rows = queryAll(sql, params);
  return rows[0] || null;
}

/**
 * Execute a modifying query (INSERT/UPDATE/DELETE)
 * Returns { lastInsertRowid }
 */
function execute(sql, params = []) {
  if (!db) throw new Error('Database not initialized');
  try {
    db.run(sql, params);
    const result = db.exec('SELECT last_insert_rowid() as id');
    const lastId = result[0]?.values[0][0] || 0;
    // Only save to file if not inside a transaction block
    if (!inTransaction) {
      _saveToFile();
    }
    return { lastInsertRowid: lastId };
  } catch (err) {
    throw new Error(`execute failed: ${err.message} | SQL: ${sql}`);
  }
}

/**
 * Execute multiple operations in a transaction block
 * All changes are saved to disk once at the end
 */
function transaction(fn) {
  if (!db) throw new Error('Database not initialized');
  inTransaction = true;
  try {
    fn();
    _saveToFile();
    inTransaction = false;
  } catch (err) {
    inTransaction = false;
    throw err;
  }
}

module.exports = { initializeDatabase, getDatabase, queryAll, queryOne, execute, transaction };
