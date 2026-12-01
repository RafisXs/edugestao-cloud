'use strict';

/**
 * Regras de negócio do lançamento de notas.
 * Módulo puro (sem Express e sem banco): fácil de testar de forma unitária.
 *
 * ATENÇÃO: os pesos abaixo devem refletir a ESPECIFICAÇÃO PEDAGÓGICA.
 * A Situação 1 da atividade foi justamente a troca destes dois valores.
 */
const PESOS = Object.freeze({ avaliacao1: 0.3, avaliacao2: 0.7 });
const MEDIA_APROVACAO = 6.0;
const NOTA_MINIMA = 0;
const NOTA_MAXIMA = 10;
const CAMPOS_NOTA = ['avaliacao1', 'avaliacao2'];

class NotaInvalidaError extends Error {
  constructor(campo, motivo) {
    super(`${campo}: ${motivo}`);
    this.name = 'NotaInvalidaError';
    this.campo = campo;
    this.motivo = motivo;
  }
}

function validarNota(valor, campo = 'nota') {
  if (valor === undefined || valor === null || valor === '') {
    throw new NotaInvalidaError(campo, 'valor obrigatório');
  }
  if (typeof valor !== 'number' || !Number.isFinite(valor)) {
    throw new NotaInvalidaError(campo, 'deve ser um número');
  }
  if (valor < NOTA_MINIMA || valor > NOTA_MAXIMA) {
    throw new NotaInvalidaError(campo, `deve estar entre ${NOTA_MINIMA} e ${NOTA_MAXIMA}`);
  }
  return valor;
}

function arredondar(valor) {
  return Math.round((valor + Number.EPSILON) * 100) / 100;
}

function calcularMedia(avaliacao1, avaliacao2) {
  validarNota(avaliacao1, 'avaliacao1');
  validarNota(avaliacao2, 'avaliacao2');
  return arredondar(avaliacao1 * PESOS.avaliacao1 + avaliacao2 * PESOS.avaliacao2);
}

function obterSituacao(media) {
  if (media === null || media === undefined) return 'PENDENTE';
  return media >= MEDIA_APROVACAO ? 'APROVADO' : 'REPROVADO';
}

/** Valida um lançamento e devolve a lista de erros (vazia se estiver tudo certo). */
function validarLancamento(lancamento) {
  const dados = lancamento ?? {};
  const erros = [];
  for (const campo of CAMPOS_NOTA) {
    try {
      validarNota(dados[campo], campo);
    } catch (erro) {
      if (!(erro instanceof NotaInvalidaError)) throw erro;
      erros.push({ campo: erro.campo, motivo: erro.motivo });
    }
  }
  return erros;
}

function gerarResultado({ alunoId, nome, avaliacao1 = null, avaliacao2 = null }) {
  const lancada = avaliacao1 !== null && avaliacao2 !== null;
  const media = lancada ? calcularMedia(avaliacao1, avaliacao2) : null;
  return { alunoId, nome, avaliacao1, avaliacao2, media, situacao: obterSituacao(media) };
}

function fecharTurma(registros) {
  return registros.map(gerarResultado);
}

module.exports = {
  PESOS,
  MEDIA_APROVACAO,
  NOTA_MINIMA,
  NOTA_MAXIMA,
  NotaInvalidaError,
  validarNota,
  calcularMedia,
  obterSituacao,
  validarLancamento,
  gerarResultado,
  fecharTurma,
};
