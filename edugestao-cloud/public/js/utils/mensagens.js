import { ContractError, HttpError, NetworkError } from '../services/errors.js';

function descreverDetalhe(detalhe) {
  const prefixo = detalhe.alunoId ? `Aluno ${detalhe.alunoId} - ` : '';
  return `${prefixo}${detalhe.campo}: ${detalhe.motivo}`;
}

/** Traduz qualquer erro técnico em uma mensagem amigável para o professor. */
export function mensagemDeErro(erro) {
  if (erro instanceof HttpError) {
    if (erro.status === 503) return 'O serviço está temporariamente indisponível. Tente novamente em instantes.';
    if (erro.status === 401) return 'Sessão expirada. Faça login novamente.';
    if (erro.status === 404) return 'O recurso solicitado não foi encontrado.';
    if (erro.status === 400) {
      const detalhes = erro.corpo?.detalhes;
      if (Array.isArray(detalhes) && detalhes.length > 0) {
        return `Verifique os dados informados: ${detalhes.map(descreverDetalhe).join('; ')}.`;
      }
      return erro.corpo?.erro ?? 'Dados inválidos.';
    }
    if (erro.status >= 500) return 'O servidor encontrou um problema. Tente novamente em instantes.';
    return 'Não foi possível concluir a operação.';
  }
  if (erro instanceof NetworkError) return 'Sem conexão com o servidor. Verifique a internet e tente novamente.';
  if (erro instanceof ContractError) return 'Os dados recebidos estão em formato inesperado. Avise a equipe técnica.';
  return 'Ocorreu um erro inesperado. Tente novamente.';
}
