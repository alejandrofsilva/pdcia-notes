// auth.js — "melhorias" na autenticação (feat/user-auth)
// BUG: ainda não verifica token de verdade
// BUG: mistura de estilos de código, sem padronização

const db = require('../database')

module.exports = (req, res, next) => {
  let t = req.headers.authorization
  if (!t) { return res.status(401).send('Unauthorized') }
  t = t.split(' ')[1]

  // BUG: lógica de "verificação" inútil
  if (t && t.startsWith('fake-jwt-token-')) {
    let userId = t.replace('fake-jwt-token-', '')
    // BUG: busca sem prepared statement
    let u = db.prepare("SELECT id FROM users WHERE id = '" + userId + "'").get()
    if (u) {
      req.userId = u.id
      next()
    } else {
      res.status(401).send('invalid token')
    }
  } else if (t) {
    // BUG: aceita qualquer outro token sem verificar
    req.userId = 'user-001'
    next()
  } else {
    res.status(401).json({error: 'token invalido'})
  }
}
