import { el } from '../utils/dom.js';
import { formatarNota, lerNotaDigitada } from '../utils/formatacao.js';

function campoNota(registro, campo, prefixo) {
  const valor = registro[campo] === null ? '' : formatarNota(registro[campo]);
  return el('input', {
    type: 'text',
    inputmode: 'decimal',
    value: valor,
    'data-cy': `${prefixo}-aluno-${registro.alunoId}`,
    'data-aluno': String(registro.alunoId),
    'data-campo': campo,
    'aria-label': `${campo} de ${registro.nome}`,
  });
}

function linhaDoAluno(registro) {
  return el(
    'tr',
    { 'data-cy': `linha-aluno-${registro.alunoId}` },
    el('td', {}, registro.nome),
    el('td', {}, campoNota(registro, 'avaliacao1', 'nota1')),
    el('td', {}, campoNota(registro, 'avaliacao2', 'nota2')),
    el('td', { 'data-cy': `media-aluno-${registro.alunoId}` }, formatarNota(registro.media)),
    el('td', { 'data-cy': `situacao-aluno-${registro.alunoId}` }, registro.situacao)
  );
}

/** Lê os campos da tabela; linhas totalmente vazias (nota ainda não lançada) são ignoradas. */
function coletarNotas(container) {
  const porAluno = new Map();
  container.querySelectorAll('input[data-aluno]').forEach((campo) => {
    const alunoId = Number(campo.dataset.aluno);
    const registro = porAluno.get(alunoId) ?? { alunoId };
    registro[campo.dataset.campo] = lerNotaDigitada(campo.value);
    porAluno.set(alunoId, registro);
  });
  return [...porAluno.values()].filter((r) => !(r.avaliacao1 === null && r.avaliacao2 === null));
}

export function renderNotas(container, dados, { aoSalvar }) {
  const cabecalho = ['Aluno', 'Avaliação 1', 'Avaliação 2', 'Média', 'Situação'];
  const tabela = el(
    'table',
    { 'data-cy': 'tabela-notas' },
    el('thead', {}, el('tr', {}, ...cabecalho.map((titulo) => el('th', {}, titulo)))),
    el('tbody', {}, ...dados.notas.map(linhaDoAluno))
  );
  const botao = el(
    'button',
    { type: 'button', 'data-cy': 'btn-salvar-notas', onclick: () => aoSalvar(coletarNotas(container)) },
    'Salvar notas da turma'
  );
  container.replaceChildren(el('h2', {}, `Lançamento de notas - turma ${dados.turmaId}`), tabela, botao);
}
