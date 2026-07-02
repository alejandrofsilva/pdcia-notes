// database.js — configuração do banco de dados SQLite
// BUG: sem índices nas colunas mais consultadas (user_id, created_at)
// BUG: senha armazenada em plain text (sem hash)
require('dotenv').config()
const Database = require('better-sqlite3')

const DB_PATH = process.env.DATABASE_PATH || './notes.db'

const db = new Database(DB_PATH)

// Habilitar WAL mode para melhor performance
db.pragma('journal_mode = WAL')

// Criar tabelas
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    username TEXT NOT NULL UNIQUE,
    password TEXT NOT NULL,
    email TEXT,
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS notes (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    content TEXT,
    color TEXT DEFAULT 'yellow',
    user_id TEXT,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
  );
`)
// TODO: adicionar índices para melhorar performance das queries

// Inserir usuário de seed para testes
const existingUser = db.prepare('SELECT id FROM users WHERE username = ?').get('admin')
if (!existingUser) {
  db.prepare('INSERT INTO users (id, username, password, email) VALUES (?, ?, ?, ?)')
    .run('user-001', 'admin', 'admin123', 'admin@example.com')
  // BUG: senha em plain text! Deveria usar bcrypt
}

module.exports = db

// Migration: adicionar coluna tags para feat/add-tags
try {
  db.exec("ALTER TABLE notes ADD COLUMN tags TEXT DEFAULT '[]'")
} catch(e) { /* coluna já existe */ }
