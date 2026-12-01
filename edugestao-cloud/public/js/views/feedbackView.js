import { el } from '../utils/dom.js';

const areaAlerta = () => document.getElementById('alerta-area');
const areaStatus = () => document.getElementById('status');

export function limparAlerta() {
  areaAlerta().replaceChildren();
}

export function mostrarErro(mensagem, { aoTentarNovamente } = {}) {
  limparAlerta();
  const filhos = [el('p', {}, mensagem)];
  if (aoTentarNovamente) {
    filhos.push(
      el('button', { type: 'button', 'data-cy': 'btn-tentar-novamente', onclick: aoTentarNovamente }, 'Tentar novamente')
    );
  }
  areaAlerta().append(el('div', { class: 'alerta alerta-erro', role: 'alert', 'data-cy': 'alerta-erro' }, ...filhos));
}

export function mostrarSucesso(mensagem) {
  limparAlerta();
  areaAlerta().append(el('div', { class: 'alerta alerta-sucesso', role: 'status', 'data-cy': 'msg-sucesso' }, mensagem));
}

export function mostrarCarregando(ativo) {
  areaStatus().replaceChildren();
  if (ativo) {
    areaStatus().append(el('div', { class: 'spinner', 'data-cy': 'spinner', 'aria-busy': 'true' }, 'Carregando...'));
  }
}
