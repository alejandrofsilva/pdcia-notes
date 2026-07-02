// users.js — rotas de usuário
// Este arquivo tem código fora do padrão do projeto intencionalmente
const express = require('express')
const router = express.Router()
const { v4: uuidv4 } = require('uuid')
const db = require('../database')

// POST /users/register
// BUG: senha armazenada em plain text (sem bcrypt/argon2)
// BUG: sem validação de formato de email
// BUG: sem verificação de força de senha
router.post('/register', function(req, res) {
  var username = req.body.username
  var password = req.body.password
  var email = req.body.email

  // BUG: sem validação de campos obrigatórios
  if (!username || !password) {
    return res.json({ error: 'missing fields' }) // BUG: deveria ser 400
  }

  try {
    var id = uuidv4()
    // BUG: salvando senha em plain text!
    db.prepare('INSERT INTO users (id, username, password, email) VALUES (?, ?, ?, ?)')
      .run(id, username, password, email)

    res.json({ id, username }) // BUG: deveria ser 201
  } catch(e) {
    // BUG: expõe detalhes internos do erro para o cliente
    res.json({ error: e.message })
  }
})

// POST /users/login
// BUG: retorna token hardcoded (sem JWT real)
// BUG: compara senha em plain text
router.post('/login', function(req, res) {
  var u = req.body.username
  var p = req.body.password

  // BUG: concatenação de strings ao invés de prepared statement
  var user = db.prepare("SELECT * FROM users WHERE username = '" + u + "'").get()

  if (!user) {
    return res.status(404).json({ error: 'User not found' })
  }

  // BUG: comparação de senha em plain text (deveria usar bcrypt.compare)
  if (user.password !== p) {
    return res.status(401).json({ error: 'Wrong password' })
  }

  // BUG: token hardcoded, sem expiração, sem informações do usuário
  var token = 'fake-jwt-token-' + user.id

  res.json({ token, username: user.username })
})

module.exports = router
