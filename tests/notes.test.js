// notes.test.js — testes de exemplo usando o test runner nativo do Node (node --test)
// Estes testes passam com o código atual da main. Ao trabalhar nas issues,
// escreva PRIMEIRO um teste que falha demonstrando o problema (TDD),
// depois implemente a correção até o teste passar.
const { test, before, after } = require('node:test')
const assert = require('node:assert/strict')

// Banco em memória para não sujar o notes.db local
process.env.DATABASE_PATH = ':memory:'

const app = require('../src/index')

let server
let baseUrl

before(async () => {
  server = app.listen(0)
  await new Promise((resolve) => server.once('listening', resolve))
  baseUrl = `http://localhost:${server.address().port}`
})

after(() => {
  server.close()
})

const AUTH = { Authorization: 'Bearer fake-jwt-token-user-001' }

test('GET /health responde 200 com status ok', async () => {
  const res = await fetch(`${baseUrl}/health`)
  assert.equal(res.status, 200)
  const body = await res.json()
  assert.equal(body.status, 'ok')
})

test('GET /notes sem token responde 401', async () => {
  const res = await fetch(`${baseUrl}/notes`)
  assert.equal(res.status, 401)
})

test('POST /notes cria nota e GET /notes/:id a recupera', async () => {
  const createRes = await fetch(`${baseUrl}/notes`, {
    method: 'POST',
    headers: { ...AUTH, 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: 'Nota de teste', content: 'conteúdo', color: 'blue' })
  })
  assert.equal(createRes.status, 201)
  const created = await createRes.json()
  assert.ok(created.id)

  const getRes = await fetch(`${baseUrl}/notes/${created.id}`, { headers: AUTH })
  assert.equal(getRes.status, 200)
  const note = await getRes.json()
  assert.equal(note.title, 'Nota de teste')
})

test('GET /notes/:id de nota inexistente responde 404', async () => {
  const res = await fetch(`${baseUrl}/notes/id-que-nao-existe`, { headers: AUTH })
  assert.equal(res.status, 404)
})

test('DELETE /notes/:id de nota inexistente responde 404', async () => {
  const res = await fetch(`${baseUrl}/notes/id-que-nao-existe`, {
    method: 'DELETE',
    headers: AUTH
  })
  assert.equal(res.status, 404)
})

test('DELETE /notes/:id de nota existente responde 200 e a remove', async () => {
  const createRes = await fetch(`${baseUrl}/notes`, {
    method: 'POST',
    headers: { ...AUTH, 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: 'Para deletar' })
  })
  const { id } = await createRes.json()

  const delRes = await fetch(`${baseUrl}/notes/${id}`, { method: 'DELETE', headers: AUTH })
  assert.equal(delRes.status, 200)

  // agora a nota não existe mais
  const getRes = await fetch(`${baseUrl}/notes/${id}`, { headers: AUTH })
  assert.equal(getRes.status, 404)
})
