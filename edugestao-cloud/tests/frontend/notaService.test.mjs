import test from 'node:test';
import assert from 'node:assert/strict';
import { criarNotaService } from '../../public/js/services/notaService.js';
import { ContractError } from '../../public/js/services/errors.js';

const dtoValido = {
  turmaId: 1,
  notas: [{ alunoId: 1, nome: 'Ana', avaliacao1: 4, avaliacao2: 9, media: 7.5, situacao: 'APROVADO' }],
};

test('listarNotas chama a rota correta e devolve o DTO validado', async () => {
  let chamada;
  const servico = criarNotaService(async (caminho) => {
    chamada = caminho;
    return dtoValido;
  });
  assert.deepEqual(await servico.listarNotas(1), dtoValido);
  assert.equal(chamada, '/api/notas?turmaId=1');
});

test('salvarLote envia POST com turmaId e notas', async () => {
  let enviado;
  const servico = criarNotaService(async (caminho, opcoes) => {
    enviado = { caminho, opcoes };
    return dtoValido;
  });
  await servico.salvarLote(1, [{ alunoId: 1, avaliacao1: 4, avaliacao2: 9 }]);
  assert.equal(enviado.caminho, '/api/notas/lote');
  assert.equal(enviado.opcoes.method, 'POST');
  assert.equal(enviado.opcoes.body.turmaId, 1);
});

test('média inválida no DTO gera ContractError', async () => {
  const quebrado = { turmaId: 1, notas: [{ ...dtoValido.notas[0], media: 'sete' }] };
  await assert.rejects(criarNotaService(async () => quebrado).listarNotas(1), ContractError);
});

test('situação desconhecida gera ContractError', async () => {
  const quebrado = { turmaId: 1, notas: [{ ...dtoValido.notas[0], situacao: 'TALVEZ' }] };
  await assert.rejects(criarNotaService(async () => quebrado).listarNotas(1), ContractError);
});

test('lista de notas ausente gera ContractError', async () => {
  await assert.rejects(criarNotaService(async () => ({ turmaId: 1 })).listarNotas(1), ContractError);
});
