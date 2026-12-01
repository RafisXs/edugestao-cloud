import { validarNotasTurma } from './contrato.js';

export function criarNotaService(http) {
  return {
    async listarNotas(turmaId) {
      return validarNotasTurma(await http(`/api/notas?turmaId=${encodeURIComponent(turmaId)}`));
    },
    async salvarLote(turmaId, notas) {
      return validarNotasTurma(await http('/api/notas/lote', { method: 'POST', body: { turmaId, notas } }));
    },
  };
}
