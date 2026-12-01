'use strict';

const express = require('express');
const repositorio = require('../data/repositorio');
const { gerarResultado } = require('../services/gradeService');
const { lerInteiroPositivo } = require('../utils/parametros');
const { responderComContrato, responderErro } = require('../contracts/responder');

const router = express.Router();

// GET /api/turmas/:turmaId/boletins  (geração de boletins em lote - Situação 3)
router.get('/:turmaId/boletins', (req, res) => {
  const turmaId = lerInteiroPositivo(req.params.turmaId);
  if (turmaId === null) return responderErro(res, 400, 'Identificador de turma inválido');
  if (!repositorio.turmaExiste(turmaId)) return responderErro(res, 404, 'Turma não encontrada');

  const boletins = repositorio.listarAlunosDaTurma(turmaId).map((aluno) => {
    const { media, situacao } = gerarResultado({
      alunoId: aluno.id,
      nome: aluno.nome,
      ...repositorio.obterNota(aluno.id),
    });
    return {
      alunoId: aluno.id,
      nome: aluno.nome,
      media,
      situacao,
      frequenciaPercentual: aluno.frequenciaPercentual,
    };
  });
  return responderComContrato(res, 'BoletinsTurma', { turmaId, boletins });
});

module.exports = router;
