import { HttpError, NetworkError } from './errors.js';

/**
 * Cliente HTTP único do front-end. Não conhece o DOM.
 * fetchImpl e obterToken são injetáveis para facilitar os testes unitários.
 */
export function criarHttpClient({
  fetchImpl = (...args) => globalThis.fetch(...args),
  obterToken = () => globalThis.localStorage?.getItem('token'),
} = {}) {
  return async function requisitar(caminho, { method = 'GET', body } = {}) {
    const headers = { Accept: 'application/json' };
    const token = obterToken();
    if (token) headers.Authorization = `Bearer ${token}`;

    const opcoes = { method, headers };
    if (body !== undefined) {
      headers['Content-Type'] = 'application/json';
      opcoes.body = JSON.stringify(body);
    }

    let resposta;
    try {
      resposta = await fetchImpl(caminho, opcoes);
    } catch (erro) {
      throw new NetworkError(erro);
    }

    let corpo = null;
    try {
      corpo = await resposta.json();
    } catch {
      corpo = null;
    }

    if (!resposta.ok) throw new HttpError(resposta.status, corpo);
    return corpo;
  };
}
