import test from 'node:test';
import assert from 'node:assert/strict';
import { criarAlunoService } from '../../public/js/services/alunoService.js';
import { ContractError, HttpError } from '../../public/js/services/errors.js';

const dtoValido = { id: 1, nome: 'Ana Souza', turmaId: 1, frequenciaPercentual: 96.5 };

test('mapeia o DTO válido para o modelo do front-end', async () => {
  const servico = criarAlunoService(async () => dtoValido);
  assert.deepEqual(await servico.buscarAluno(1), { id: 1, nome: 'Ana Souza', turmaId: 1, frequencia: 96.5 });
});

test('Situação 2: campo renomeado (taxaPresenca) gera ContractError, nunca NaN', async () => {
  const quebrado = { id: 1, nome: 'Ana Souza', turmaId: 1, taxaPresenca: 96.5 };
  const servico = criarAlunoService(async () => quebrado);
  await assert.rejects(servico.buscarAluno(1), (erro) => {
    assert.ok(erro instanceof ContractError);
    assert.match(erro.detalhe, /frequenciaPercentual/);
    return true;
  });
});

test('frequência não numérica gera ContractError', async () => {
  const servico = criarAlunoService(async () => ({ ...dtoValido, frequenciaPercentual: '96.5' }));
  await assert.rejects(servico.buscarAluno(1), ContractError);
});

test('resposta que não é objeto gera ContractError', async () => {
  await assert.rejects(criarAlunoService(async () => null).buscarAluno(1), ContractError);
  await assert.rejects(criarAlunoService(async () => []).buscarAluno(1), ContractError);
});

test('erro HTTP 503 do cliente é propagado sem alteração', async () => {
  const servico = criarAlunoService(async () => {
    throw new HttpError(503);
  });
  await assert.rejects(servico.buscarAluno(1), (erro) => erro instanceof HttpError && erro.status === 503);
});
