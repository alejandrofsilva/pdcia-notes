# Guia do Aluno — pdcia-notes × Superpowers

Este repositório é o terreno de treino para o set de skills **superpowers** no Claude Code, exercitando o fluxo completo de desenvolvimento com GitHub: issue → plano → TDD → PR → code review → merge.

> Pré-requisitos: Claude Code com o plugin superpowers instalado, `gh` CLI autenticado (ou acesso ao repo via git), Node.js 20+.
>
> Primeira vez com superpowers? Leia antes o [Guia Superpowers × GitHub](GUIA-SUPERPOWERS.md), que explica o que é o plugin, o que cada skill faz e o passo a passo de cada caso de uso.

## Como funciona

Cada exercício parte de uma **issue** ou de um **PR** já aberto neste repo. Você trabalha com o Claude Code e observa quais skills ele invoca — ou pede explicitamente por eles. Os skills não são atalhos: são disciplinas de processo (planejar antes de codar, teste antes de implementação, evidência antes de "pronto").

## Trilha sugerida

### Nível 1 — Bug simples (aquecimento)

**Issue [#4](../../issues/4)** — DELETE retorna 200 para nota inexistente

| Etapa | Skill esperado |
|-------|----------------|
| Entender o bug antes de corrigir | `superpowers:systematic-debugging` |
| Escrever o teste que falha primeiro | `superpowers:test-driven-development` |
| Rodar os testes antes de dizer "pronto" | `superpowers:verification-before-completion` |
| Abrir o PR | `superpowers:finishing-a-development-branch` |

Repita o padrão com a **issue [#5](../../issues/5)** (PUT) e **[#10](../../issues/10)** (validação) para fixar.

### Nível 2 — Segurança e performance

- **Issue [#6](../../issues/6)** — SQL injection no `/search`: reproduza o ataque com um teste antes de corrigir.
- **Issue [#8](../../issues/8)** — N+1 queries no `GET /notes`: o teste deve garantir que o formato da resposta não muda.
- **Issue [#7](../../issues/7)** — senhas em plain text: envolve nova dependência e migração — bom para `superpowers:writing-plans` antes de codar.

### Nível 3 — Feature com design em aberto

- **Issue [#9](../../issues/9)** — paginação: há decisões de API a tomar → `superpowers:brainstorming` antes de qualquer código.
- **Issue [#11](../../issues/11)** — arquivar notas: issue intencionalmente vaga. Fluxo completo: `brainstorming` → `writing-plans` → `using-git-worktrees` → `executing-plans`/`subagent-driven-development` → TDD → PR.

### Nível 4 — Code review nos dois papéis

- **[PR #1](../../pull/1)** (`feat/search`) e **[PR #2](../../pull/2)** (`feat/user-auth`): já têm comentários de review apontando problemas. Faça checkout da branch e responda ao review com `superpowers:receiving-code-review` — o skill exige verificar tecnicamente cada apontamento, não concordar cegamente.
- **[PR #3](../../pull/3)** (`feat/add-tags`): review aprovado. Antes de confiar, pratique `superpowers:requesting-code-review`/verificação: o checklist do PR promete muito — confirme cada afirmação contra o diff. Depois, finalize com `superpowers:finishing-a-development-branch`.

## Regras do jogo

1. **Nunca** commite direto na `main` — todo trabalho via branch + PR.
2. Todo bugfix nasce com um teste que **falha** demonstrando o bug (red → green).
3. "Pronto" exige evidência: saída de `npm test` no PR.
4. O CI roda em todo PR — PR com teste quebrado não se faz merge.
5. Referencie a issue no PR (`Closes #4`) para o GitHub fechar automaticamente.

## Rodando os testes

```bash
npm install
npm test
```

Os testes usam o runner nativo do Node (`node --test`) e banco SQLite em memória — não precisam de servidor rodando nem sujam o `notes.db` local.
