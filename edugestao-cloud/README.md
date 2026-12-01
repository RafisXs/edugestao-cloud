# Auditoria Técnica — EduGestão Cloud

Repositório de apoio da **Atividade de Recuperação de Qualidade de Software** (Engenharia de Testes e ISO/IEC 25010).

- **Estudante:** Rafael Felipe Bazotti — **Turma:** 63-2
- **Relatório:** `Recuperacao_Qualidade_EduGestao_RafaelBazotti.pdf` (entregue no Google Classroom)

O projeto reproduz o módulo de lançamento de notas do EduGestão Cloud (API Node.js/Express + front-end em JavaScript puro) e
implementa a suíte de testes e as correções discutidas no relatório, uma para cada situação crítica.

## Como executar

```bash
npm install          # gera o package-lock.json (versione-o no Git)
npm start            # http://localhost:3000
# login de teste: professor.teste@escola.edu / senha-de-teste
```

## Testes

| Comando | O que roda | Situação |
|---|---|---|
| `npm run lint` | verificação de sintaxe de todos os `.js` | — |
| `npm run test:unit` | Jest: regra de média, limites e bordas (`tests/unit`) | 1 e 3 |
| `npm run test:contract` | Jest + Supertest + schemas (Ajv): contrato das respostas da API | 2 |
| `npm run test:integration` | Jest + Supertest: rotas, validações, lote atômico, 401/404/400 | 1, 2, 3, 4 |
| `npm run test:frontend` | `node:test`: serviços HTTP, validação de contrato e mensagens | 2 |
| `npm run start:test` + `npm run test:e2e` | Cypress: fluxos críticos e falhas com `cy.intercept()` | 1, 2, 4 |
| `npm test -- --coverage` | suíte Jest completa com cobertura mínima | — |

Para o Cypress, suba o servidor de teste (`npm run start:test`, que habilita `POST /__test__/reset`) e, em outro terminal,
rode `npm run test:e2e` (ou `npm run cy:open`).

## Como cada situação foi tratada

| Situação | Problema | Onde está a defesa |
|---|---|---|
| 1 — Média trocada | pesos invertidos em `gradeService.js` | `tests/unit/gradeService.test.js` (regressão com 4 e 9 => 7,5), `tests/integration/notas.api.test.js`, `cypress/e2e/lancamento-notas.cy.js` |
| 2 — Quebra de contrato e 503 | campo renomeado, `main.js` monolítico, sem tratamento de erro | `src/contracts/` (schemas + validação de DTO), `tests/contract/`, `public/js/services/` (HTTP e contrato separados do DOM), `cypress/e2e/resiliencia-503.cy.js` e `boletim-contrato.cy.js` |
| 3 — Desempenho | testes só no cadastro; 52 s no boletim em lote | `GET /api/turmas/:id/boletins`, teste de tempo, `tests/performance/carga.k6.js` (400 usuários, p95 <= 5 s, rodar no staging) |
| 4 — Usabilidade | 120+ cliques para lançar notas | `POST /api/notas/lote` + tabela única com um botão "Salvar notas da turma" |

## Estrutura

```
src/            API (routes, services, contracts, middleware, data)
public/         front-end modular: services/ (HTTP + contrato), views/ (DOM), utils/, main.js
tests/          unit, contract, integration, frontend, performance (k6)
cypress/        testes E2E e comandos customizados (cy.login)
openapi.yaml    contrato documentado da API
.github/workflows/ci.yml   pipeline de CI
```

## Pipeline de CI (GitHub Actions)

O workflow roda em todo *pull request* para `main`: lint, testes unitários, de contrato, de integração, cobertura
mínima, testes do front-end e Cypress, nessa ordem (do mais rápido ao mais lento). Para impedir o merge com pipeline
vermelho, configure em *Settings > Branches > Branch protection rule* (`main`): exigir *status checks* (job `qualidade`)
e revisão de pull request.

## Observações

- Os **pesos 0,3 e 0,7** em `src/services/gradeService.js` são ilustrativos; ajuste para os valores da especificação pedagógica
  (e os valores esperados em `tests/unit`).
- O banco é **em memória** (`src/data/repositorio.js`) para o projeto rodar sem infraestrutura.
- Testes de escrita (POST) rodam apenas em ambiente de teste/staging, nunca em produção.

## Experimentos para a apresentação oral

1. Em `gradeService.js`, troque os pesos (0,7 / 0,3) e rode `npm run test:unit`: os testes de média falham (Situação 1).
2. Em `repositorio.js`, renomeie `frequenciaPercentual` para `taxaPresenca` e rode `npm run test:contract`: o contrato falha (Situação 2).
3. No Cypress, rode `resiliencia-503.cy.js` e mostre a mensagem amigável no lugar da tela travada.
