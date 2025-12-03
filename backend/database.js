const initSqlJs = require('sql.js');
const fs = require('fs');
const path = require('path');

const dbPath = path.join(__dirname, 'afekt.db');
let db = null;

async function initializeDatabase() {
  const SQL = await initSqlJs();

  // Try to load existing database or create new one
  try {
    if (fs.existsSync(dbPath)) {
      const fileBuffer = fs.readFileSync(dbPath);
      db = new SQL.Database(fileBuffer);
    } else {
      db = new SQL.Database();
    }
  } catch (err) {
    db = new SQL.Database();
  }

  // Enable foreign keys
  db.run('PRAGMA foreign_keys = ON');

  // Create tables
  db.run(`
    CREATE TABLE IF NOT EXISTS events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      date TEXT NOT NULL,
      time TEXT,
      location TEXT,
      guests INTEGER DEFAULT 0,
      budget REAL DEFAULT 0,
      status TEXT DEFAULT 'טיוטה',
      notes TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  db.run(`
    CREATE TABLE IF NOT EXISTS templates (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      type TEXT,
      file_path TEXT,
      thumbnail_path TEXT,
      last_used DATETIME,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Migration: Add thumbnail_path column if it doesn't exist
  try {
    db.run(`ALTER TABLE templates ADD COLUMN thumbnail_path TEXT`);
  } catch (e) {
    // Column already exists, ignore
  }

  db.run(`
    CREATE TABLE IF NOT EXISTS equipment (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      event_id INTEGER,
      item_name TEXT NOT NULL,
      quoted_price REAL DEFAULT 0,
      actual_price REAL DEFAULT 0,
      notes TEXT,
      FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE
    )
  `);

  // Custom event tables for document generation
  db.run(`
    CREATE TABLE IF NOT EXISTS event_tables (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      event_id INTEGER NOT NULL UNIQUE,
      table_data TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE
    )
  `);

  // User profile table (single row for the user)
  db.run(`
    CREATE TABLE IF NOT EXISTS user_profile (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      first_name TEXT,
      last_name TEXT,
      email TEXT,
      phone TEXT,
      address TEXT,
      image_path TEXT,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Insert default profile row if not exists
  db.run(`INSERT OR IGNORE INTO user_profile (id) VALUES (1)`);

  // Migration: Add role column to user_profile if it doesn't exist
  try {
    db.run(`ALTER TABLE user_profile ADD COLUMN role TEXT`);
  } catch (e) {
    // Column already exists, ignore
  }

  // Workers table - global team members
  db.run(`
    CREATE TABLE IF NOT EXISTS workers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      role TEXT,
      phone TEXT,
      email TEXT,
      notes TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Event-Worker junction table for many-to-many relationship
  db.run(`
    CREATE TABLE IF NOT EXISTS event_workers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      event_id INTEGER NOT NULL,
      worker_id INTEGER NOT NULL,
      FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE,
      FOREIGN KEY (worker_id) REFERENCES workers(id) ON DELETE CASCADE,
      UNIQUE(event_id, worker_id)
    )
  `);

  // Insert sample data if tables are empty
  const result = db.exec('SELECT COUNT(*) as count FROM events');
  const count = result.length > 0 ? result[0].values[0][0] : 0;

  if (count === 0) {
    insertSampleData();
  }

  // Save database to file
  saveDatabase();

  return db;
}

function insertSampleData() {
  const events = [
    ['חתונה - משפחת כהן', '2024-12-15', '19:00', 'אולמי הגן, תל אביב', 250, 85000, 'מאושר'],
    ['בר מצווה - דוד לוי', '2024-12-20', '18:30', 'מלון דן, ירושלים', 150, 45000, 'בהמתנה'],
    ['אירוע חברה - הייטק בע"מ', '2024-12-25', '20:00', 'מרכז כנסים, הרצליה', 300, 120000, 'מאושר'],
    ['יום הולדת 50 - שרה', '2025-01-01', '19:30', 'בית פרטי, רמת גן', 80, 25000, 'טיוטה'],
    ['חתונה - משפחת אברהם', '2025-01-10', '18:00', 'אולמי רויאל, חיפה', 200, 75000, 'מאושר'],
  ];

  events.forEach(event => {
    db.run(
      `INSERT INTO events (name, date, time, location, guests, budget, status) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      event
    );
  });

  const templates = [
    ['הצעת מחיר - חתונה', 'הצעת מחיר', '2024-12-10'],
    ['חשבונית מס', 'חשבונית', '2024-12-08'],
    ['הצעת מחיר - בר מצווה', 'הצעת מחיר', '2024-12-05'],
    ['חוזה התקשרות', 'חוזה', '2024-12-01'],
    ['הצעת מחיר - אירוע חברה', 'הצעת מחיר', '2024-11-28'],
    ['קבלה', 'קבלה', '2024-11-25'],
  ];

  templates.forEach(template => {
    db.run(
      `INSERT INTO templates (name, type, last_used) VALUES (?, ?, ?)`,
      template
    );
  });
}

function saveDatabase() {
  if (db) {
    const data = db.export();
    const buffer = Buffer.from(data);
    fs.writeFileSync(dbPath, buffer);
  }
}

function getDb() {
  return db;
}

module.exports = { initializeDatabase, getDb, saveDatabase };
