import test from 'node:test';
import assert from 'node:assert/strict';
import { criarHttpClient } from '../../public/js/services/httpClient.js';
import { HttpError, NetworkError } from '../../public/js/services/errors.js';

const resposta = (status, corpo) => ({ ok: status >= 200 && status < 300, status, json: async () => corpo });

test('devolve o JSON quando a resposta é 200', async () => {
  const http = criarHttpClient({ fetchImpl: async () => resposta(200, { ok: true }), obterToken: () => null });
  assert.deepEqual(await http('/api/x'), { ok: true });
});

test('envia o token no cabeçalho Authorization', async () => {
  let cabecalhos;
  const http = criarHttpClient({
    fetchImpl: async (_url, opcoes) => {
      cabecalhos = opcoes.headers;
      return resposta(200, {});
    },
    obterToken: () => 'abc',
  });
  await http('/api/x');
  assert.equal(cabecalhos.Authorization, 'Bearer abc');
});

test('serializa o corpo como JSON em POST', async () => {
  let opcoesEnviadas;
  const http = criarHttpClient({
    fetchImpl: async (_url, opcoes) => {
      opcoesEnviadas = opcoes;
      return resposta(200, {});
    },
    obterToken: () => null,
  });
  await http('/api/x', { method: 'POST', body: { a: 1 } });
  assert.equal(opcoesEnviadas.method, 'POST');
  assert.equal(opcoesEnviadas.body, '{"a":1}');
  assert.equal(opcoesEnviadas.headers['Content-Type'], 'application/json');
});

test('HTTP 503 vira HttpError com status 503', async () => {
  const http = criarHttpClient({ fetchImpl: async () => resposta(503, { erro: 'x' }), obterToken: () => null });
  await assert.rejects(http('/api/x'), (erro) => erro instanceof HttpError && erro.status === 503);
});

test('falha de rede vira NetworkError', async () => {
  const http = criarHttpClient({
    fetchImpl: async () => {
      throw new TypeError('failed to fetch');
    },
    obterToken: () => null,
  });
  await assert.rejects(http('/api/x'), NetworkError);
});

test('corpo que não é JSON não derruba o cliente', async () => {
  const http = criarHttpClient({
    fetchImpl: async () => ({
      ok: false,
      status: 503,
      json: async () => {
        throw new SyntaxError('inválido');
      },
    }),
    obterToken: () => null,
  });
  await assert.rejects(http('/api/x'), (erro) => erro instanceof HttpError && erro.corpo === null);
});
