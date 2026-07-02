# pdcia-notes

App de anotações estilo Google Notes — repositório educacional para o programa **PDC-IA** da CI&T.

> ⚠️ **Aviso:** Este repositório contém código **intencionalmente problemático** em algumas branches/PRs para fins de treinamento. Não use em produção.

📖 **Aluno do PDC-IA?** Comece pelo [Guia Superpowers × GitHub](GUIA-SUPERPOWERS.md) — o que é o superpowers, o que cada skill faz e como usá-lo em cada caso de uso deste repo. Depois siga a trilha de exercícios do [Guia do Aluno](GUIA-DO-ALUNO.md).

## Como rodar

```bash
# Instalar dependências
npm install

# Copiar o .env de exemplo
cp .env.example .env

# Rodar em modo desenvolvimento
npm run dev

# Abrir no browser
open http://localhost:3000
```

## Rotas da API

| Método | Rota | Descrição |
|--------|------|-----------|
| GET | /notes | Listar todas as notas |
| GET | /notes/:id | Buscar nota por ID |
| POST | /notes | Criar nova nota |
| PUT | /notes/:id | Atualizar nota |
| DELETE | /notes/:id | Deletar nota |
| GET | /notes/search?q=termo | Buscar notas por título |
| POST | /users/register | Registrar usuário |
| POST | /users/login | Login |

## Tecnologias

- **Runtime:** Node.js
- **Framework:** Express.js
- **Banco de dados:** SQLite via better-sqlite3
- **Frontend:** HTML/CSS/JS vanilla

## Estrutura

```
src/
├── index.js          → Entry point
├── database.js       → Configuração do banco
├── routes/
│   ├── notes.js      → Rotas de notas
│   └── users.js      → Rotas de usuários
└── middleware/
    └── auth.js       → Middleware de autenticação
public/
└── index.html        → Interface web
```

## Branches e PRs educacionais

- `main` — código base funcional (com alguns problemas)
- `feat/add-tags` — adiciona tags às notas (código correto, PR aprovado)
- `feat/search` — busca por conteúdo (código com problemas de segurança, PR com review)
- `feat/user-auth` — melhorias na autenticação (código fora do padrão, PR com pedidos de revisão)
