// index.js — entry point do pdcia-notes
// App de anotações estilo Google Notes (Express + SQLite)
require('dotenv').config()
const express = require('express')
const cors = require('cors')
const path = require('path')

const notesRouter = require('./routes/notes')
const usersRouter = require('./routes/users')

const app = express()
const PORT = process.env.PORT || 3000

// Middlewares
app.use(cors())
app.use(express.json())
app.use(express.static(path.join(__dirname, '..', 'public')))

// Rotas
app.use('/notes', notesRouter)
app.use('/users', usersRouter)

// Health check
app.get('/health', (req, res) => res.json({ status: 'ok' }))

// Só sobe o servidor quando executado diretamente (permite importar o app nos testes)
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`pdcia-notes rodando em http://localhost:${PORT}`)
  })
}

module.exports = app
