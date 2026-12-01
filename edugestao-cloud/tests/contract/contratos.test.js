const request = require('supertest');
const { validar } = require('../../src/contracts/validator');
const repositorio = require('../../src/data/repositorio');
const { app, obterToken, comToken } = require('../helpers/auth');

describe('Schema Aluno (contrato de GET /api/alunos/:id)', () => {
  const valido = { id: 1, nome: 'Ana', turmaId: 1, frequenciaPercentual: 96.5 };

  test('aceita um objeto conforme o contrato', () => {
    expect(validar('Aluno', valido).valido).toBe(true);
  });

  test('Situação 2: campo renomeado (taxaPresenca) VIOLA o contrato', () => {
    const quebrado = { id: 1, nome: 'Ana', turmaId: 1, taxaPresenca: 96.5 };
    const { valido: ok, erros } = validar('Aluno', quebrado);
    expect(ok).toBe(false);
    expect(erros.join(' ')).toMatch(/frequenciaPercentual/);
    expect(erros.join(' ')).toMatch(/taxaPresenca/);
  });

  test('tipo errado (string) viola o contrato', () => {
    expect(validar('Aluno', { ...valido, frequenciaPercentual: '96.5' }).valido).toBe(false);
  });

  test.each([[-1], [100.1]])('frequência fora de 0-100 (%p) viola o contrato', (valor) => {
    expect(validar('Aluno', { ...valido, frequenciaPercentual: valor }).valido).toBe(false);
  });

  test('campo extra não documentado viola o contrato', () => {
    expect(validar('Aluno', { ...valido, extra: true }).valido).toBe(false);
  });

  test('contrato desconhecido gera exceção', () => {
    expect(() => validar('Inexistente', {})).toThrow(/desconhecido/);
  });
});

describe('Respostas reais da API respeitam os contratos', () => {
  let token;

  beforeAll(async () => {
    token = await obterToken();
  });
  beforeEach(() => repositorio.reset());

  test('GET /api/alunos/1 -> Aluno', async () => {
    const res = await request(app).get('/api/alunos/1').set(comToken(token)).expect(200);
    expect(validar('Aluno', res.body)).toEqual({ valido: true, erros: [] });
    expect(res.body).toHaveProperty('frequenciaPercentual');
    expect(res.body).not.toHaveProperty('taxaPresenca');
  });

  test('GET /api/notas?turmaId=1 -> NotasTurma', async () => {
    const res = await request(app).get('/api/notas?turmaId=1').set(comToken(token)).expect(200);
    expect(validar('NotasTurma', res.body).valido).toBe(true);
  });

  test('POST /api/notas -> NotaResultado', async () => {
    const res = await request(app)
      .post('/api/notas')
      .set(comToken(token))
      .send({ alunoId: 5, avaliacao1: 6, avaliacao2: 8 })
      .expect(201);
    expect(validar('NotaResultado', res.body).valido).toBe(true);
  });

  test('GET /api/turmas/1/boletins -> BoletinsTurma', async () => {
    const res = await request(app).get('/api/turmas/1/boletins').set(comToken(token)).expect(200);
    expect(validar('BoletinsTurma', res.body).valido).toBe(true);
  });

  test('POST /api/login -> Login', async () => {
    const res = await request(app)
      .post('/api/login')
      .send({ email: 'professor.teste@escola.edu', senha: 'senha-de-teste' })
      .expect(200);
    expect(validar('Login', res.body).valido).toBe(true);
  });

  test('respostas de erro seguem o contrato Erro', async () => {
    const res = await request(app)
      .post('/api/notas')
      .set(comToken(token))
      .send({ alunoId: 1, avaliacao1: 11, avaliacao2: 'abc' })
      .expect(400);
    expect(validar('Erro', res.body).valido).toBe(true);
    expect(res.body.detalhes).toHaveLength(2);
  });
});
