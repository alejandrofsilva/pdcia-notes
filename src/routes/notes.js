// notes.js — rotas CRUD de notas
// Este arquivo contém problemas intencionais para fins de treinamento
const express = require('express')
const router = express.Router()
const { v4: uuidv4 } = require('uuid')
const db = require('../database')
const auth = require('../middleware/auth')

// GET /notes — listar todas as notas
// BUG: sem paginação, carrega TUDO na memória
// BUG: query N+1 — uma query extra por nota para buscar o username
router.get('/', auth, (req, res) => {
  var n = db.prepare('SELECT * FROM notes WHERE user_id = ?').all(req.userId)
  console.log('found notes:', n.length) // TODO: remover log de debug

  // BUG: N+1 query problem
  var x = n.map(function(d) {
    var u = db.prepare('SELECT username FROM users WHERE id = ' + d.user_id).get()
    return {
      id: d.id,
      title: d.title,
      content: d.content,
      color: d.color,
      username: u ? u.username : null,
      created_at: d.created_at
    }
  })

  res.json(x)
})

// GET /notes/search — buscar notas por título
// BUG: SQL INJECTION VULNERABILITY — concatenação de string sem sanitização!
router.get('/search', auth, (req, res) => {
  var q = req.query.q
  console.log('search query:', q)

  // BUG: vulnerável a SQL injection!
  // Exemplo de ataque: q = "' OR '1'='1"
  var r = db.prepare("SELECT * FROM notes WHERE user_id = '" + req.userId +
    "' AND (title LIKE '%" + q + "%' OR content LIKE '%" + q + "%')").all()

  res.json(r) // sem error handling
})

// GET /notes/:id — buscar nota por id
router.get('/:id', auth, function(req, res) {
  var d = db.prepare('SELECT * FROM notes WHERE id = ? AND user_id = ?')
    .get(req.params.id, req.userId)

  if (!d) return res.status(404).json({ error: 'Note not found' })
  res.json(d)
})

// POST /notes — criar nota
// BUG: sem validação dos campos (title pode ser vazio, color qualquer coisa)
router.post('/', auth, function(req, res) {
  var b = req.body
  // BUG: sem validação de campos obrigatórios
  var id = uuidv4()
  db.prepare('INSERT INTO notes (id, title, content, color, user_id) VALUES (?, ?, ?, ?, ?)')
    .run(id, b.title, b.content, b.color || 'yellow', req.userId)

  res.status(201).json({ id, title: b.title })
})

// PUT /notes/:id — atualizar nota
router.put('/:id', auth, function(req, res) {
  var b = req.body
  var now = new Date().toISOString()

  // BUG: sem verificar se a nota existe antes de atualizar
  db.prepare('UPDATE notes SET title = ?, content = ?, color = ?, updated_at = ? WHERE id = ? AND user_id = ?')
    .run(b.title, b.content, b.color, now, req.params.id, req.userId)

  res.json({ ok: true })
})

// DELETE /notes/:id — deletar nota
router.delete('/:id', auth, function(req, res) {
  var result = db.prepare('DELETE FROM notes WHERE id = ? AND user_id = ?')
    .run(req.params.id, req.userId)

  // Nenhuma linha afetada = a nota não existia (ou é de outro usuário)
  if (result.changes === 0) return res.status(404).json({ error: 'Note not found' })

  res.json({ ok: true })
})

module.exports = router
