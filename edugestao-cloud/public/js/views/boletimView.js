import { el } from '../utils/dom.js';
import { formatarPercentual } from '../utils/formatacao.js';

export function renderBoletim(container, aluno) {
  container.replaceChildren(
    el('h2', { 'data-cy': 'titulo-boletim' }, `Boletim de ${aluno.nome}`),
    el('p', {}, `Turma: ${aluno.turmaId}`),
    el('p', {}, 'Frequência: ', el('strong', { 'data-cy': 'frequencia' }, formatarPercentual(aluno.frequencia)))
  );
}
