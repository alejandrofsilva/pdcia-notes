# Guia Superpowers × GitHub

Guia de referência do programa **PDC-IA**: o que é o set de skills **superpowers**, o que cada skill faz e como usá-los na prática com o GitHub, usando os casos de uso preparados neste repositório.

> Para a trilha de exercícios em ordem de dificuldade, veja o [Guia do Aluno](GUIA-DO-ALUNO.md).

---

## 1. O que é o Superpowers

**Superpowers** é um plugin para o Claude Code que instala um conjunto de **skills**: documentos de processo que ensinam o agente a trabalhar com disciplina de engenharia — planejar antes de codar, escrever o teste antes da implementação, provar que algo funciona antes de dizer "pronto".

Sem skills, um agente de IA tende a ir direto para o código: recebe o pedido, edita arquivos, declara sucesso. O superpowers interrompe esse impulso. Cada skill define **quando** deve ser ativado e **qual processo seguir**, e o Claude Code é instruído a consultá-los antes de qualquer ação relevante:

```
Usuário pede algo
      │
      ▼
Algum skill se aplica? ──sim──► Invoca o skill ──► Segue o processo do skill
      │                                                    │
      não                                                  ▼
      │                                          Anuncia: "Using [skill] to [purpose]"
      ▼
Responde normalmente
```

Você percebe que um skill foi ativado quando o Claude anuncia algo como *"Using test-driven-development to implement this fix"*. Também é possível (e recomendado, durante o aprendizado) **pedir explicitamente**: "use o skill de brainstorming antes de implementar".

### Tipos de skill

- **Rígidos** (TDD, systematic-debugging): o processo deve ser seguido à risca — a disciplina é o valor.
- **Flexíveis** (padrões e técnicas): princípios que se adaptam ao contexto.

---

## 2. As principais skills

### Skills de processo (definem COMO abordar o trabalho)

| Skill | O que faz |
|-------|-----------|
| `brainstorming` | Ativado antes de qualquer trabalho criativo (nova feature, mudança de comportamento). Explora a intenção, levanta requisitos e alternativas de design **antes** de escrever código. Faz perguntas em vez de assumir. |
| `writing-plans` | Transforma um spec ou requisitos em um **plano de implementação escrito**, com etapas pequenas e verificáveis, arquivos afetados e critérios de sucesso. |
| `executing-plans` | Executa um plano escrito em sessão separada, com **checkpoints de revisão** entre etapas — você aprova cada fase antes da próxima. |
| `subagent-driven-development` | Executa um plano despachando **subagentes** para tarefas independentes na mesma sessão, mantendo o contexto principal limpo. |
| `dispatching-parallel-agents` | Quando há 2+ tarefas independentes sem estado compartilhado, despacha agentes em paralelo para acelerá-las. |

### Skills de implementação (definem COMO escrever o código)

| Skill | O que faz |
|-------|-----------|
| `test-driven-development` | Disciplina **red → green → refactor**: escreve primeiro um teste que falha demonstrando o comportamento desejado, só então implementa até o teste passar. Proíbe implementação sem teste falhando antes. |
| `systematic-debugging` | Diante de qualquer bug ou comportamento inesperado: **reproduzir → isolar → entender a causa raiz → só então corrigir**. Proíbe "chutar correções" em sequência. |
| `using-git-worktrees` | Cria um workspace isolado (git worktree) para trabalhar em uma feature sem interferir no diretório atual — útil quando há trabalho em andamento na main. |

### Skills de qualidade e finalização (definem QUANDO algo está pronto)

| Skill | O que faz |
|-------|-----------|
| `verification-before-completion` | Antes de dizer "pronto/corrigido/passando": **rodar os comandos de verificação e mostrar a saída**. Evidência antes de afirmação, sempre. |
| `requesting-code-review` | Ao concluir uma tarefa relevante, solicita revisão do código produzido, verificando se atende aos requisitos antes do merge. |
| `receiving-code-review` | Ao **receber** feedback de review: rigor técnico em vez de concordância performática. Cada apontamento é verificado tecnicamente — se o revisor estiver errado, isso é dito com evidência; se estiver certo, corrige-se com teste. |
| `finishing-a-development-branch` | Quando a implementação termina e os testes passam: apresenta as opções estruturadas de integração (merge local, abrir PR, cleanup da branch). |

---

## 3. Casos de uso deste repositório

Cada caso abaixo existe de verdade neste repo (issues e PRs abertos). Para todos eles o pré-requisito é o mesmo: Claude Code com superpowers instalado e `gh` CLI autenticado (`gh auth login`) — é via `gh` que o Claude lê issues, cria PRs e responde reviews.

> ⚠️ A branch `main` é protegida: **todo trabalho entra por PR com o CI verde**. Commit direto na main é rejeitado — de propósito.

### Caso 1 — Corrigir um bug reportado em issue

**Issues:** [#4](../../issues/4) (DELETE retorna 200 para nota inexistente), [#5](../../issues/5) (PUT sem verificação de existência)

O fluxo completo, do chamado ao merge:

```text
Você:  Vamos resolver a issue #4 do repo. Leia a issue, reproduza o bug e corrija.
```

O que deve acontecer (e quais skills disparam):

1. Claude lê a issue com `gh issue view 4` e o código envolvido.
2. **`systematic-debugging`** — reproduz o bug antes de tocar no código (ex.: um `curl` de DELETE com id falso mostrando o 200 indevido).
3. Cria uma branch (`fix/delete-404`), nunca trabalha na main.
4. **`test-driven-development`** — escreve em `tests/` um teste que falha demonstrando o bug (**red**), depois implementa a correção até passar (**green**).
5. **`verification-before-completion`** — roda `npm test` e mostra a saída antes de declarar pronto.
6. **`finishing-a-development-branch`** — oferece abrir o PR; o PR referencia a issue com `Closes #4` para o GitHub fechá-la automaticamente no merge.
7. O CI roda no PR; com o check `test` verde, o merge é liberado.

**Sinal de alerta para observar em aula:** se o Claude corrigir o código *antes* de escrever o teste que falha, o processo de TDD foi furado — peça para recomeçar pelo teste.

### Caso 2 — Corrigir uma vulnerabilidade de segurança

**Issues:** [#6](../../issues/6) (SQL injection no `/search`), [#7](../../issues/7) (senhas em plain text)

Mesmo esqueleto do Caso 1, com duas diferenças didáticas:

- No **#6**, o teste "red" é o próprio ataque: um teste que envia o payload `' OR '1'='1` e comprova que dados vazam. A correção (prepared statements) faz o ataque falhar.
- No **#7** a mudança é maior (nova dependência, migração de dados). Antes de codar, peça o plano:

```text
Você:  Leia a issue #7. Antes de implementar, escreva um plano de como
       migrar as senhas para hash sem quebrar os usuários existentes.
```

Isso deve disparar **`writing-plans`** — e o plano escrito vira descrição do PR, dando material de revisão de design, não só de código.

### Caso 3 — Melhoria de performance

**Issue:** [#8](../../issues/8) (N+1 queries no `GET /notes`)

O desafio aqui é **mudar o como sem mudar o quê**: a resposta da API precisa continuar idêntica. O teste escrito primeiro trava o formato da resposta; a refatoração para `LEFT JOIN` acontece sob essa rede de proteção. É o exemplo puro de *refactor* do ciclo red-green-refactor.

### Caso 4 — Feature com design em aberto

**Issues:** [#9](../../issues/9) (paginação), [#11](../../issues/11) (arquivar notas — intencionalmente vaga)

Este é o caso que exercita a cadeia completa de skills de processo:

```text
Você:  Quero implementar a issue #11 (arquivar notas). A issue deixa
       decisões em aberto de propósito. Vamos pensar juntos antes.
```

1. **`brainstorming`** — o Claude deve fazer perguntas (endpoint dedicado ou campo no PUT? busca inclui arquivadas?) em vez de sair codando. Se ele pular direto para o código, interrompa e cobre o brainstorming.
2. **`writing-plans`** — as decisões viram um plano com etapas verificáveis.
3. **`using-git-worktrees`** — workspace isolado para a feature.
4. **`executing-plans`** ou **`subagent-driven-development`** — execução com checkpoints.
5. TDD + verificação + PR, como nos casos anteriores.
6. As decisões de design tomadas no brainstorming são documentadas **no corpo do PR** — critério de aceite da issue.

### Caso 5 — Responder a um code review (papel de autor)

**PRs:** [#1](../../pull/1) (`feat/search`) e [#2](../../pull/2) (`feat/user-auth`) — ambos já têm comentários de review apontando problemas críticos.

Você assume o papel do autor que recebeu o review:

```text
Você:  Faça checkout da branch feat/search. O PR #1 recebeu comentários de
       review. Leia cada comentário e responda ao review — corrigindo o que
       procede e argumentando tecnicamente o que não procede.
```

Skills em jogo:

- **`receiving-code-review`** — o coração do exercício. O skill exige **verificar** cada apontamento antes de aceitar: reproduzir o SQL injection apontado, medir o N+1, conferir se o comentário se aplica. Concordância cega ("ótimo ponto, vou corrigir!") sem verificação é exatamente o que o skill proíbe.
- TDD para cada correção aceita (o review apontou o bug; o teste red o reproduz).
- Push na branch atualiza o PR automaticamente e dispara o CI.
- Resposta aos comentários via `gh pr comment` / resolução das threads.

### Caso 6 — Auditar um PR "bom demais" (papel de revisor)

**PR:** [#3](../../pull/3) (`feat/add-tags`) — código correto, review aprovado, checklist impecável.

O exercício é de ceticismo saudável:

```text
Você:  Revise o PR #3 antes do merge. O checklist promete "sem SQL injection,
       sem N+1, com paginação, error handling em tudo". Verifique cada
       afirmação contra o diff real e me diga se o approve se sustenta.
```

- **`requesting-code-review`** / **`verification-before-completion`** — cada item do checklist é confrontado com o diff (`gh pr diff 3`), não aceito de fé.
- Se tudo se sustentar: **`finishing-a-development-branch`** conduz o merge (`gh pr merge 3`) e o cleanup da branch.

A lição: um checklist marcado e um review aprovado **não são evidência** — são afirmações. Evidência é o diff e o teste rodando.

---

## 4. Resumo: qual skill para qual situação

| Situação no GitHub | Skills esperados |
|--------------------|------------------|
| Issue de bug | `systematic-debugging` → `test-driven-development` → `verification-before-completion` → PR |
| Issue de feature clara | `test-driven-development` → `verification-before-completion` → PR |
| Issue de feature vaga | `brainstorming` → `writing-plans` → `using-git-worktrees` → `executing-plans` → TDD → PR |
| Recebeu comentários de review no seu PR | `receiving-code-review` (+ TDD nas correções) |
| Vai revisar/mergear o PR de outro | `requesting-code-review` → `finishing-a-development-branch` |
| Terminou e "acha" que está pronto | `verification-before-completion` — sempre |

---

## 5. Dicas para tirar o máximo em aula

1. **Observe os anúncios.** Todo skill ativado é anunciado ("Using X to Y"). Se um skill esperado não disparou, peça: *"use o skill de systematic-debugging aqui"*.
2. **Interrompa atalhos.** Código antes de teste? Correção antes de reprodução? Interrompa e cobre o processo — o valor do treinamento está na disciplina, não na velocidade.
3. **Exija evidência.** "Está pronto" sem saída de `npm test` colada não vale. É literalmente a regra do `verification-before-completion`.
4. **Use o GitHub como palco.** Issues, PRs, reviews e CI deste repo são reais — o histórico das suas interações fica visível e vira material de discussão.
