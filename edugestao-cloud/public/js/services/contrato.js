import { ContractError } from './errors.js';

const ehNumero = (valor) => typeof valor === 'number' && Number.isFinite(valor);
const ehNumeroOuNulo = (valor) => valor === null || ehNumero(valor);
const SITUACOES = ['APROVADO', 'REPROVADO', 'PENDENTE'];

function exigirObjeto(dto, nome) {
  if (dto === null || typeof dto !== 'object' || Array.isArray(dto)) {
    throw new ContractError(`${nome}: resposta não é um objeto`);
  }
}

/** Verifica as propriedades que o front-end consome do contrato "Aluno". */
export function validarAluno(dto) {
  exigirObjeto(dto, 'Aluno');
  if (!Number.isInteger(dto.id)) throw new ContractError('Aluno.id ausente ou inválido');
  if (typeof dto.nome !== 'string' || dto.nome === '') throw new ContractError('Aluno.nome ausente ou inválido');
  if (!Number.isInteger(dto.turmaId)) throw new ContractError('Aluno.turmaId ausente ou inválido');
  if (!ehNumero(dto.frequenciaPercentual)) {
    throw new ContractError('Aluno.frequenciaPercentual ausente ou não numérico');
  }
  return dto;
}

export function validarNotasTurma(dto) {
  exigirObjeto(dto, 'NotasTurma');
  if (!Number.isInteger(dto.turmaId)) throw new ContractError('NotasTurma.turmaId ausente ou inválido');
  if (!Array.isArray(dto.notas)) throw new ContractError('NotasTurma.notas ausente ou inválido');
  dto.notas.forEach((item, indice) => {
    exigirObjeto(item, `NotasTurma.notas[${indice}]`);
    if (!Number.isInteger(item.alunoId)) throw new ContractError(`notas[${indice}].alunoId inválido`);
    if (typeof item.nome !== 'string') throw new ContractError(`notas[${indice}].nome inválido`);
    for (const campo of ['avaliacao1', 'avaliacao2', 'media']) {
      if (!ehNumeroOuNulo(item[campo])) throw new ContractError(`notas[${indice}].${campo} inválido`);
    }
    if (!SITUACOES.includes(item.situacao)) throw new ContractError(`notas[${indice}].situacao inválida`);
  });
  return dto;
}
