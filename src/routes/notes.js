// notes.js — adicionando busca (feat/search)
// BUG: implementação de search com problemas de segurança
const express = require('express')
const router = express.Router()
const { v4: uuidv4 } = require('uuid')
const db = require('../database')
const auth = require('../middleware/auth')

// GET /notes
router.get('/', auth, (req, res) => {
  var n = db.prepare('SELECT * FROM notes WHERE user_id = ?').all(req.userId)
  console.log('found notes:', n.length)

  // BUG: N+1 query
  var x = n.map(function(d) {
    var u = db.prepare('SELECT username FROM users WHERE id = ' + d.user_id).get()
    return { id: d.id, title: d.title, content: d.content, color: d.color,
      username: u ? u.username : null, created_at: d.created_at }
  })
  res.json(x)
})

// GET /notes/search — busca por título e conteúdo
// BUG: SQL INJECTION! não usa prepared statement
router.get('/search', auth, (req, res) => {
  var q = req.query.q
  console.log('pesquisando por:', q)
  // BUG: vulnerável a SQL injection — concatena string diretamente
  var r = db.prepare(
    "SELECT * FROM notes WHERE user_id = '" + req.userId +
    "' AND (title LIKE '%" + q + "%' OR content LIKE '%" + q + "%')"
  ).all()
  res.json(r)
})

// GET /notes/:id
router.get('/:id', auth, function(req, res) {
  var d = db.prepare('SELECT * FROM notes WHERE id = ? AND user_id = ?')
    .get(req.params.id, req.userId)
  if (!d) return res.status(404).json({ error: 'Note not found' })
  res.json(d)
})

// POST /notes
router.post('/', auth, function(req, res) {
  var b = req.body
  var id = uuidv4()
  db.prepare('INSERT INTO notes (id, title, content, color, user_id) VALUES (?, ?, ?, ?, ?)')
    .run(id, b.title, b.content, b.color || 'yellow', req.userId)
  res.status(201).json({ id, title: b.title })
})

// PUT /notes/:id
router.put('/:id', auth, function(req, res) {
  var b = req.body
  var now = new Date().toISOString()
  db.prepare('UPDATE notes SET title = ?, content = ?, color = ?, updated_at = ? WHERE id = ? AND user_id = ?')
    .run(b.title, b.content, b.color, now, req.params.id, req.userId)
  res.json({ ok: true })
})

// DELETE /notes/:id
router.delete('/:id', auth, function(req, res) {
  db.prepare('DELETE FROM notes WHERE id = ? AND user_id = ?')
    .run(req.params.id, req.userId)
  res.json({ ok: true })
})

module.exports = router
