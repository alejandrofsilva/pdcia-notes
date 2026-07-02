// notes.js — versão com suporte a tags (feat/add-tags)
// Código correto: prepared statements, paginação, error handling, validação
const express = require('express')
const router = express.Router()
const { v4: uuidv4 } = require('uuid')
const db = require('../database')
const auth = require('../middleware/auth')

const VALID_COLORS = ['yellow', 'green', 'blue', 'pink', 'white']

/**
 * GET /notes — lista notas com paginação
 * Usa JOIN para evitar N+1 e prepared statement para segurança
 */
router.get('/', auth, (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1)
    const limit = Math.min(100, parseInt(req.query.limit) || 20)
    const offset = (page - 1) * limit

    const notes = db.prepare(
      `SELECT n.*, u.username
       FROM notes n
       LEFT JOIN users u ON n.user_id = u.id
       WHERE n.user_id = ?
       ORDER BY n.updated_at DESC
       LIMIT ? OFFSET ?`
    ).all(req.userId, limit, offset)

    const { count: total } = db.prepare(
      'SELECT COUNT(*) as count FROM notes WHERE user_id = ?'
    ).get(req.userId)

    res.json({
      data: notes,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) }
    })
  } catch (err) {
    console.error('Error fetching notes:', err)
    res.status(500).json({ error: 'Internal server error' })
  }
})

/**
 * GET /notes/search — busca com prepared statement (sem SQL injection)
 */
router.get('/search', auth, (req, res) => {
  try {
    const { q = '', page = 1, limit = 20 } = req.query
    const pageNum = Math.max(1, parseInt(page))
    const limitNum = Math.min(100, parseInt(limit))
    const offset = (pageNum - 1) * limitNum

    const notes = db.prepare(
      `SELECT * FROM notes
       WHERE user_id = ? AND (title LIKE ? OR content LIKE ?)
       ORDER BY updated_at DESC LIMIT ? OFFSET ?`
    ).all(req.userId, `%${q}%`, `%${q}%`, limitNum, offset)

    res.json({ data: notes, query: q })
  } catch (err) {
    console.error('Error searching notes:', err)
    res.status(500).json({ error: 'Internal server error' })
  }
})

/** GET /notes/:id */
router.get('/:id', auth, (req, res) => {
  try {
    const note = db.prepare(
      'SELECT * FROM notes WHERE id = ? AND user_id = ?'
    ).get(req.params.id, req.userId)

    if (!note) return res.status(404).json({ error: 'Note not found' })
    res.json(note)
  } catch (err) {
    res.status(500).json({ error: 'Internal server error' })
  }
})

/** POST /notes — com validação completa e suporte a tags */
router.post('/', auth, (req, res) => {
  try {
    const { title, content, color, tags } = req.body

    if (!title || typeof title !== 'string' || !title.trim()) {
      return res.status(400).json({ error: 'title is required' })
    }
    if (title.length > 200) {
      return res.status(400).json({ error: 'title must be 200 chars or less' })
    }

    const noteId = uuidv4()
    const safeColor = VALID_COLORS.includes(color) ? color : 'yellow'
    const safeTags = Array.isArray(tags) ? JSON.stringify(tags) : '[]'

    db.prepare(
      'INSERT INTO notes (id, title, content, color, user_id, tags) VALUES (?, ?, ?, ?, ?, ?)'
    ).run(noteId, title.trim(), content || '', safeColor, req.userId, safeTags)

    const created = db.prepare('SELECT * FROM notes WHERE id = ?').get(noteId)
    res.status(201).json(created)
  } catch (err) {
    console.error('Error creating note:', err)
    res.status(500).json({ error: 'Internal server error' })
  }
})

/** PUT /notes/:id */
router.put('/:id', auth, (req, res) => {
  try {
    const existing = db.prepare(
      'SELECT * FROM notes WHERE id = ? AND user_id = ?'
    ).get(req.params.id, req.userId)

    if (!existing) return res.status(404).json({ error: 'Note not found' })

    const { title, content, color, tags } = req.body
    const safeColor = VALID_COLORS.includes(color) ? color : existing.color
    const safeTags = Array.isArray(tags) ? JSON.stringify(tags) : existing.tags

    db.prepare(
      `UPDATE notes SET title = ?, content = ?, color = ?, tags = ?, updated_at = datetime('now')
       WHERE id = ? AND user_id = ?`
    ).run(
      (title && title.trim()) || existing.title,
      content !== undefined ? content : existing.content,
      safeColor,
      safeTags,
      req.params.id,
      req.userId
    )

    res.json(db.prepare('SELECT * FROM notes WHERE id = ?').get(req.params.id))
  } catch (err) {
    res.status(500).json({ error: 'Internal server error' })
  }
})

/** DELETE /notes/:id */
router.delete('/:id', auth, (req, res) => {
  try {
    const result = db.prepare(
      'DELETE FROM notes WHERE id = ? AND user_id = ?'
    ).run(req.params.id, req.userId)

    if (result.changes === 0) {
      return res.status(404).json({ error: 'Note not found' })
    }
    res.status(204).send()
  } catch (err) {
    res.status(500).json({ error: 'Internal server error' })
  }
})

module.exports = router
