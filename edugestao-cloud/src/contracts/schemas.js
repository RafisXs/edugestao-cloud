'use strict';

/**
 * Contratos (JSON Schema) das respostas da API.
 * Espelham o arquivo openapi.yaml e são usados em dois lugares:
 *  - pelo back-end, para validar o DTO antes de responder;
 *  - pelos testes de contrato (Jest + Supertest).
 * additionalProperties: false faz com que renomear/adicionar campos sem aviso quebre o build.
 */
const nota = {
  anyOf: [{ type: 'number', minimum: 0, maximum: 10 }, { type: 'null' }],
};

const Aluno = {
  title: 'Aluno',
  type: 'object',
  additionalProperties: false,
  required: ['id', 'nome', 'turmaId', 'frequenciaPercentual'],
  properties: {
    id: { type: 'integer', minimum: 1 },
    nome: { type: 'string', minLength: 1 },
    turmaId: { type: 'integer', minimum: 1 },
    frequenciaPercentual: { type: 'number', minimum: 0, maximum: 100 },
  },
};

const NotaResultado = {
  title: 'NotaResultado',
  type: 'object',
  additionalProperties: false,
  required: ['alunoId', 'nome', 'avaliacao1', 'avaliacao2', 'media', 'situacao'],
  properties: {
    alunoId: { type: 'integer', minimum: 1 },
    nome: { type: 'string', minLength: 1 },
    avaliacao1: nota,
    avaliacao2: nota,
    media: nota,
    situacao: { type: 'string', enum: ['APROVADO', 'REPROVADO', 'PENDENTE'] },
  },
};

const NotasTurma = {
  title: 'NotasTurma',
  type: 'object',
  additionalProperties: false,
  required: ['turmaId', 'notas'],
  properties: {
    turmaId: { type: 'integer', minimum: 1 },
    notas: { type: 'array', items: NotaResultado },
  },
};

const BoletinsTurma = {
  title: 'BoletinsTurma',
  type: 'object',
  additionalProperties: false,
  required: ['turmaId', 'boletins'],
  properties: {
    turmaId: { type: 'integer', minimum: 1 },
    boletins: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['alunoId', 'nome', 'media', 'situacao', 'frequenciaPercentual'],
        properties: {
          alunoId: { type: 'integer', minimum: 1 },
          nome: { type: 'string', minLength: 1 },
          media: nota,
          situacao: { type: 'string', enum: ['APROVADO', 'REPROVADO', 'PENDENTE'] },
          frequenciaPercentual: { type: 'number', minimum: 0, maximum: 100 },
        },
      },
    },
  },
};

const Login = {
  title: 'Login',
  type: 'object',
  additionalProperties: false,
  required: ['token', 'usuario'],
  properties: {
    token: { type: 'string', minLength: 1 },
    usuario: {
      type: 'object',
      additionalProperties: false,
      required: ['nome'],
      properties: { nome: { type: 'string', minLength: 1 } },
    },
  },
};

const Erro = {
  title: 'Erro',
  type: 'object',
  additionalProperties: false,
  required: ['erro'],
  properties: {
    erro: { type: 'string', minLength: 1 },
    detalhes: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['campo', 'motivo'],
        properties: {
          alunoId: { type: 'integer', minimum: 1 },
          campo: { type: 'string' },
          motivo: { type: 'string' },
        },
      },
    },
  },
};

module.exports = { Aluno, NotaResultado, NotasTurma, BoletinsTurma, Login, Erro };
