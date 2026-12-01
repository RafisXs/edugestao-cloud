'use strict';

const express = require('express');
const { autenticar } = require('../middleware/auth');
const { responderComContrato, responderErro } = require('../contracts/responder');

const router = express.Router();

router.post('/', (req, res) => {
  const { email, senha } = req.body ?? {};
  const token = autenticar(email, senha);
  if (!token) return responderErro(res, 401, 'Credenciais inválidas');
  return responderComContrato(res, 'Login', { token, usuario: { nome: 'Professor(a) de Teste' } });
});

module.exports = router;
