import { el } from '../utils/dom.js';

export function renderLogin(container, { aoEntrar }) {
  const email = el('input', { type: 'email', id: 'email', 'data-cy': 'campo-email', autocomplete: 'username', required: '' });
  const senha = el('input', { type: 'password', id: 'senha', 'data-cy': 'campo-senha', autocomplete: 'current-password', required: '' });
  const formulario = el(
    'form',
    {
      'data-cy': 'form-login',
      onsubmit: (evento) => {
        evento.preventDefault();
        aoEntrar(email.value, senha.value);
      },
    },
    el('label', { for: 'email' }, 'E-mail'),
    email,
    el('label', { for: 'senha' }, 'Senha'),
    senha,
    el('button', { type: 'submit', 'data-cy': 'btn-login' }, 'Entrar')
  );
  container.replaceChildren(el('h2', {}, 'Entrar'), formulario);
}

export function renderInicio(container) {
  container.replaceChildren(
    el('h2', {}, 'Painel do professor'),
    el(
      'div',
      { class: 'acoes' },
      el('a', { href: '/turmas/1/notas', 'data-cy': 'link-notas' }, 'Lançar notas da turma 1'),
      el('a', { href: '/alunos/1/boletim', 'data-cy': 'link-boletim' }, 'Ver boletim do aluno 1')
    )
  );
}
