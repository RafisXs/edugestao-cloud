import { validarAluno } from './contrato.js';

export function criarAlunoService(http) {
  return {
    async buscarAluno(id) {
      const dto = validarAluno(await http(`/api/alunos/${encodeURIComponent(id)}`));
      return { id: dto.id, nome: dto.nome, turmaId: dto.turmaId, frequencia: dto.frequenciaPercentual };
    },
  };
}
