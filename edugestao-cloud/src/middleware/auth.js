'use strict';

const crypto = require('node:crypto');

const EMAIL = process.env.EDU_EMAIL ?? 'professor.teste@escola.edu';
const SENHA = process.env.EDU_SENHA ?? 'senha-de-teste';
const tokensEmitidos = new Set();

function autenticar(email, senha) {
  if (email !== EMAIL || senha !== SENHA) return null;
  const token = crypto.randomUUID();
  tokensEmitidos.add(token);
  return token;
}

function exigirAutenticacao(req, res, next) {
  const cabecalho = req.headers.authorization ?? '';
  const token = cabecalho.startsWith('Bearer ') ? cabecalho.slice(7) : '';
  if (!tokensEmitidos.has(token)) {
    return res.status(401).json({ erro: 'Não autenticado' });
  }
  return next();
}

module.exports = { autenticar, exigirAutenticacao };
