'use strict';

const path = require('node:path');
const express = require('express');
const repositorio = require('./data/repositorio');
const { exigirAutenticacao } = require('./middleware/auth');
const authRouter = require('./routes/auth');
const alunosRouter = require('./routes/alunos');
const notasRouter = require('./routes/notas');
const turmasRouter = require('./routes/turmas');

const app = express();
app.disable('x-powered-by');
app.use(express.json());

app.get('/health', (req, res) => res.json({ status: 'ok' }));

// Somente em ambiente de teste: devolve os dados ao estado inicial (isolamento dos testes E2E).
if (process.env.NODE_ENV === 'test') {
  app.post('/__test__/reset', (req, res) => {
    repositorio.reset();
    res.status(204).end();
  });
}

app.use('/api/login', authRouter);
app.use('/api', exigirAutenticacao);
app.use('/api/alunos', alunosRouter);
app.use('/api/notas', notasRouter);
app.use('/api/turmas', turmasRouter);
app.use('/api', (req, res) => res.status(404).json({ erro: 'Rota não encontrada' }));

// Front-end (SPA): arquivos estáticos + fallback das rotas do lado do cliente
const publicDir = path.join(__dirname, '..', 'public');
app.use(express.static(publicDir));
app.get(['/turmas/:turmaId/notas', '/alunos/:alunoId/boletim'], (req, res) => {
  res.sendFile(path.join(publicDir, 'index.html'));
});

// eslint-disable-next-line no-unused-vars
app.use((erro, req, res, next) => {
  if (erro.type === 'entity.parse.failed') return res.status(400).json({ erro: 'JSON inválido' });
  console.error(erro);
  return res.status(500).json({ erro: 'Erro interno do servidor' });
});

module.exports = app;
