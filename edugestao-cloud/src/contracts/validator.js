'use strict';

const Ajv = require('ajv');
const schemas = require('./schemas');

const ajv = new Ajv({ allErrors: true });
const validadores = Object.fromEntries(
  Object.entries(schemas).map(([nome, schema]) => [nome, ajv.compile(schema)])
);

class ContratoVioladoError extends Error {
  constructor(nome, erros) {
    super(`Contrato "${nome}" violado: ${erros.join('; ')}`);
    this.name = 'ContratoViolado';
    this.erros = erros;
  }
}

function descreverErro(erro) {
  const caminho = erro.instancePath ?? erro.dataPath ?? '';
  return `${caminho || '/'} ${erro.message} ${JSON.stringify(erro.params)}`;
}

/** Valida um objeto contra o contrato nomeado. Devolve { valido, erros }. */
function validar(nome, dado) {
  const validador = validadores[nome];
  if (!validador) throw new Error(`Contrato desconhecido: ${nome}`);
  const valido = validador(dado);
  return { valido, erros: valido ? [] : validador.errors.map(descreverErro) };
}

function exigirContrato(nome, dado) {
  const resultado = validar(nome, dado);
  if (!resultado.valido) throw new ContratoVioladoError(nome, resultado.erros);
  return dado;
}

module.exports = { validar, exigirContrato, ContratoVioladoError };
