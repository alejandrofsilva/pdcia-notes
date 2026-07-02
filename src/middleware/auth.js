// auth.js — middleware de autenticação
// BUG: não verifica o token de verdade, qualquer string passa
// BUG: user_id sempre hardcoded como 'user-001'

function auth(req, res, next) {
  var t = req.headers['authorization']

  if (!t) {
    return res.status(401).json({ error: 'Token required' })
  }

  // BUG: qualquer token passa, não há verificação de JWT real
  var token = t.replace('Bearer ', '')
  if (token.length > 0) {
    req.userId = 'user-001' // TODO: extrair userId real do JWT
    next()
  } else {
    res.status(401).json({ error: 'Invalid token' })
  }
}

module.exports = auth
