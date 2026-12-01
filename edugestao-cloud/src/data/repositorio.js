'use strict';

/**
 * Repositório em memória (substitui o banco em nuvem do cenário).
 * Em um projeto real, esta camada seria trocada por um acesso ao banco,
 * sem alterar rotas nem regras de negócio.
 */
const ALUNOS_SEED = [
  { id: 1, nome: 'Ana Souza', turmaId: 1, frequenciaPercentual: 96.5 },
  { id: 2, nome: 'Bruno Lima', turmaId: 1, frequenciaPercentual: 88 },
  { id: 3, nome: 'Carla Dias', turmaId: 1, frequenciaPercentual: 72.5 },
  { id: 4, nome: 'Diego Alves', turmaId: 1, frequenciaPercentual: 100 },
  { id: 5, nome: 'Elisa Rocha', turmaId: 1, frequenciaPercentual: 81 },
];

// Aluno 5 propositalmente sem notas lançadas (situação PENDENTE).
const NOTAS_SEED = {
  1: { avaliacao1: 4, avaliacao2: 9 },
  2: { avaliacao1: 8, avaliacao2: 7 },
  3: { avaliacao1: 5, avaliacao2: 5 },
  4: { avaliacao1: 10, avaliacao2: 10 },
};

let alunos;
let notas;

function reset() {
  alunos = ALUNOS_SEED.map((aluno) => ({ ...aluno }));
  notas = new Map(Object.entries(NOTAS_SEED).map(([id, nota]) => [Number(id), { ...nota }]));
}
reset();

function buscarAluno(id) {
  const aluno = alunos.find((item) => item.id === id);
  return aluno ? { ...aluno } : null;
}

function listarAlunosDaTurma(turmaId) {
  return alunos.filter((aluno) => aluno.turmaId === turmaId).map((aluno) => ({ ...aluno }));
}

function turmaExiste(turmaId) {
  return alunos.some((aluno) => aluno.turmaId === turmaId);
}

function obterNota(alunoId) {
  return { avaliacao1: null, avaliacao2: null, ...(notas.get(alunoId) ?? {}) };
}

function salvarNota(alunoId, avaliacao1, avaliacao2) {
  notas.set(alunoId, { avaliacao1, avaliacao2 });
}

function registrosDaTurma(turmaId) {
  return listarAlunosDaTurma(turmaId).map((aluno) => ({
    alunoId: aluno.id,
    nome: aluno.nome,
    ...obterNota(aluno.id),
  }));
}

module.exports = {
  reset,
  buscarAluno,
  listarAlunosDaTurma,
  turmaExiste,
  obterNota,
  salvarNota,
  registrosDaTurma,
};
