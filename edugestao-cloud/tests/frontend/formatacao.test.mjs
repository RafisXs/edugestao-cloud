import test from 'node:test';
import assert from 'node:assert/strict';
import { formatarNota, formatarPercentual, lerNotaDigitada } from '../../public/js/utils/formatacao.js';
import { mensagemDeErro } from '../../public/js/utils/mensagens.js';
import { ContractError, HttpError, NetworkError } from '../../public/js/services/errors.js';

test('formatarPercentual usa vírgula e uma casa decimal', () => {
  assert.equal(formatarPercentual(96.5), '96,5%');
  assert.equal(formatarPercentual(100), '100,0%');
});

test('formatarPercentual nunca devolve NaN%', () => {
  for (const invalido of [NaN, undefined, null, 'abc', Infinity]) {
    assert.equal(formatarPercentual(invalido), 'Dado indisponível');
  }
});

test('formatarNota', () => {
  assert.equal(formatarNota(7.5), '7,5');
  assert.equal(formatarNota(10), '10');
  assert.equal(formatarNota(7.55), '7,55');
  assert.equal(formatarNota(null), '-');
});

test('lerNotaDigitada aceita vírgula e preserva texto inválido', () => {
  assert.equal(lerNotaDigitada('7,5'), 7.5);
  assert.equal(lerNotaDigitada(' 8 '), 8);
  assert.equal(lerNotaDigitada(''), null);
  assert.equal(lerNotaDigitada('abc'), 'abc');
  assert.equal(lerNotaDigitada('7.5.2'), '7.5.2');
});

test('mensagemDeErro traduz cada tipo de erro', () => {
  assert.match(mensagemDeErro(new HttpError(503)), /temporariamente indisponível/);
  assert.match(mensagemDeErro(new HttpError(401)), /Sessão expirada/);
  assert.match(mensagemDeErro(new HttpError(404)), /não foi encontrado/);
  assert.match(mensagemDeErro(new HttpError(500)), /servidor encontrou um problema/);
  assert.match(mensagemDeErro(new NetworkError(new Error('x'))), /Sem conexão/);
  assert.match(mensagemDeErro(new ContractError('x')), /formato inesperado/);
  assert.match(mensagemDeErro(new Error('qualquer')), /erro inesperado/);
});

test('mensagemDeErro lista os detalhes de validação (HTTP 400)', () => {
  const erro = new HttpError(400, {
    erro: 'Lançamento em lote inválido',
    detalhes: [{ alunoId: 3, campo: 'avaliacao1', motivo: 'deve estar entre 0 e 10' }],
  });
  assert.match(mensagemDeErro(erro), /Aluno 3 - avaliacao1: deve estar entre 0 e 10/);
  assert.equal(mensagemDeErro(new HttpError(400, { erro: 'JSON inválido' })), 'JSON inválido');
});
