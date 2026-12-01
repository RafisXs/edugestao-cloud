'use strict';

const express = require('express');
const repositorio = require('../data/repositorio');
const { gerarResultado, fecharTurma, validarLancamento } = require('../services/gradeService');
const { lerInteiroPositivo } = require('../utils/parametros');
const { responderComContrato, responderErro } = require('../contracts/responder');

const router = express.Router();

// GET /api/notas?turmaId=1
router.get('/', (req, res) => {
  const turmaId = lerInteiroPositivo(req.query.turmaId);
  if (turmaId === null) return responderErro(res, 400, 'Parâmetro turmaId inválido ou ausente');
  if (!repositorio.turmaExiste(turmaId)) return responderErro(res, 404, 'Turma não encontrada');
  const notas = fecharTurma(repositorio.registrosDaTurma(turmaId));
  return responderComContrato(res, 'NotasTurma', { turmaId, notas });
});

// POST /api/notas  { alunoId, avaliacao1, avaliacao2 }
router.post('/', (req, res) => {
  const { alunoId: alunoIdBruto, avaliacao1, avaliacao2 } = req.body ?? {};
  const alunoId = lerInteiroPositivo(alunoIdBruto);
  if (alunoId === null) return responderErro(res, 400, 'alunoId inválido ou ausente');
  const aluno = repositorio.buscarAluno(alunoId);
  if (!aluno) return responderErro(res, 404, 'Aluno não encontrado');

  const detalhes = validarLancamento({ avaliacao1, avaliacao2 });
  if (detalhes.length > 0) return responderErro(res, 400, 'Lançamento inválido', detalhes);

  repositorio.salvarNota(alunoId, avaliacao1, avaliacao2);
  const resultado = gerarResultado({ alunoId, nome: aluno.nome, avaliacao1, avaliacao2 });
  return responderComContrato(res, 'NotaResultado', resultado, 201);
});

// POST /api/notas/lote  { turmaId, notas: [{ alunoId, avaliacao1, avaliacao2 }] }
// Atômico: se qualquer item for inválido, nada é gravado.
// Resolve a Situação 4: uma única confirmação para a turma inteira.
router.post('/lote', (req, res) => {
  const { turmaId: turmaIdBruto, notas } = req.body ?? {};
  const turmaId = lerInteiroPositivo(turmaIdBruto);
  if (turmaId === null) return responderErro(res, 400, 'turmaId inválido ou ausente');
  if (!repositorio.turmaExiste(turmaId)) return responderErro(res, 404, 'Turma não encontrada');
  if (!Array.isArray(notas) || notas.length === 0) {
    return responderErro(res, 400, 'notas deve ser uma lista não vazia');
  }

  const detalhes = [];
  const lancamentos = [];
  for (const item of notas) {
    const alunoId = lerInteiroPositivo(item?.alunoId);
    const aluno = alunoId === null ? null : repositorio.buscarAluno(alunoId);
    if (!aluno || aluno.turmaId !== turmaId) {
      const base = alunoId === null ? {} : { alunoId };
      detalhes.push({ ...base, campo: 'alunoId', motivo: 'aluno inexistente ou fora da turma' });
      continue;
    }
    for (const erro of validarLancamento(item)) detalhes.push({ alunoId, ...erro });
    lancamentos.push({ alunoId, avaliacao1: item.avaliacao1, avaliacao2: item.avaliacao2 });
  }

  if (detalhes.length > 0) return responderErro(res, 400, 'Lançamento em lote inválido', detalhes);

  for (const l of lancamentos) repositorio.salvarNota(l.alunoId, l.avaliacao1, l.avaliacao2);
  const resultado = fecharTurma(repositorio.registrosDaTurma(turmaId));
  return responderComContrato(res, 'NotasTurma', { turmaId, notas: resultado });
});

module.exports = router;
