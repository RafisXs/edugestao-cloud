'use strict';

const express = require('express');
const repositorio = require('../data/repositorio');
const { lerInteiroPositivo } = require('../utils/parametros');
const { responderComContrato, responderErro } = require('../contracts/responder');

const router = express.Router();

// GET /api/alunos/:id  ->  contrato "Aluno" (campo: frequenciaPercentual)
router.get('/:id', (req, res) => {
  const id = lerInteiroPositivo(req.params.id);
  if (id === null) return responderErro(res, 400, 'Identificador de aluno inválido');
  const aluno = repositorio.buscarAluno(id);
  if (!aluno) return responderErro(res, 404, 'Aluno não encontrado');
  return responderComContrato(res, 'Aluno', aluno);
});

module.exports = router;
