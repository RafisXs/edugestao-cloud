'use strict';

const { validar } = require('./validator');

/** Responde com o DTO somente se ele respeitar o contrato (validação de DTO no back-end). */
function responderComContrato(res, nomeContrato, dado, status = 200) {
  const { valido, erros } = validar(nomeContrato, dado);
  if (!valido) {
    console.error(`[contrato] resposta inválida para "${nomeContrato}":`, erros);
    return res.status(500).json({ erro: 'A resposta gerada violou o contrato da API' });
  }
  return res.status(status).json(dado);
}

function responderErro(res, status, mensagem, detalhes) {
  const corpo = { erro: mensagem };
  if (detalhes && detalhes.length > 0) corpo.detalhes = detalhes;
  return res.status(status).json(corpo);
}

module.exports = { responderComContrato, responderErro };
