import { criarHttpClient } from './services/httpClient.js';
import { criarAuthService } from './services/authService.js';
import { criarAlunoService } from './services/alunoService.js';
import { criarNotaService } from './services/notaService.js';
import { HttpError } from './services/errors.js';
import { mensagemDeErro } from './utils/mensagens.js';
import { el } from './utils/dom.js';
import { limparAlerta, mostrarCarregando, mostrarErro, mostrarSucesso } from './views/feedbackView.js';
import { renderInicio, renderLogin } from './views/loginView.js';
import { renderBoletim } from './views/boletimView.js';
import { renderNotas } from './views/notasView.js';

const http = criarHttpClient();
const auth = criarAuthService(http, window.localStorage);
const alunos = criarAlunoService(http);
const notas = criarNotaService(http);
const app = document.getElementById('app');

function tratarErro(erro, tentarNovamente) {
  if (erro instanceof HttpError && erro.status === 401) {
    auth.sair();
    window.location.assign('/');
    return;
  }
  mostrarErro(mensagemDeErro(erro), { aoTentarNovamente: tentarNovamente });
}

/** Executa uma ação assíncrona com spinner e tratamento de erro padronizado. */
async function comFeedback(acao, tentarNovamente) {
  limparAlerta();
  mostrarCarregando(true);
  try {
    return await acao();
  } catch (erro) {
    tratarErro(erro, tentarNovamente);
    return null;
  } finally {
    mostrarCarregando(false);
  }
}

function renderMenu() {
  const menu = document.getElementById('menu');
  menu.replaceChildren();
  if (!auth.estaAutenticado()) return;
  menu.append(
    el(
      'button',
      {
        type: 'button',
        'data-cy': 'btn-sair',
        onclick: () => {
          auth.sair();
          window.location.assign('/');
        },
      },
      'Sair'
    )
  );
}

async function entrar(email, senha) {
  limparAlerta();
  try {
    await auth.entrar(email, senha);
    window.location.assign('/');
  } catch (erro) {
    if (erro instanceof HttpError && erro.status === 401) {
      mostrarErro('E-mail ou senha inválidos.');
    } else {
      mostrarErro(mensagemDeErro(erro));
    }
  }
}

function paginaInicial() {
  if (auth.estaAutenticado()) renderInicio(app);
  else renderLogin(app, { aoEntrar: entrar });
}

async function paginaNotas(turmaId) {
  const carregar = async () => {
    const dados = await comFeedback(() => notas.listarNotas(turmaId), carregar);
    if (dados) renderNotas(app, dados, { aoSalvar: salvar });
  };
  const salvar = async (lista) => {
    const dados = await comFeedback(() => notas.salvarLote(turmaId, lista), () => salvar(lista));
    if (dados) {
      renderNotas(app, dados, { aoSalvar: salvar });
      mostrarSucesso('Notas salvas com sucesso.');
    }
  };
  await carregar();
}

async function paginaBoletim(alunoId) {
  const carregar = async () => {
    const aluno = await comFeedback(() => alunos.buscarAluno(alunoId), carregar);
    if (aluno) renderBoletim(app, aluno);
  };
  await carregar();
}

function iniciar() {
  renderMenu();
  const caminho = window.location.pathname;
  const rotaNotas = caminho.match(/^\/turmas\/(\d+)\/notas\/?$/);
  const rotaBoletim = caminho.match(/^\/alunos\/(\d+)\/boletim\/?$/);

  if ((rotaNotas || rotaBoletim) && !auth.estaAutenticado()) {
    window.location.assign('/');
    return;
  }
  if (rotaNotas) paginaNotas(Number(rotaNotas[1]));
  else if (rotaBoletim) paginaBoletim(Number(rotaBoletim[1]));
  else paginaInicial();
}

iniciar();
