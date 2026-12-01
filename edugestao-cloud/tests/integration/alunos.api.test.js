const request = require('supertest');
const { app, obterToken, comToken } = require('../helpers/auth');

describe('GET /api/alunos/:id', () => {
  let token;
  beforeAll(async () => {
    token = await obterToken();
  });

  test('devolve o aluno com frequenciaPercentual', async () => {
    const res = await request(app).get('/api/alunos/1').set(comToken(token)).expect(200);
    expect(res.body).toEqual({ id: 1, nome: 'Ana Souza', turmaId: 1, frequenciaPercentual: 96.5 });
  });

  test('aluno inexistente devolve 404', async () => {
    const res = await request(app).get('/api/alunos/999').set(comToken(token)).expect(404);
    expect(res.body.erro).toMatch(/não encontrado/);
  });

  test.each([['abc'], ['0'], ['-1'], ['1.5']])('id inválido %p devolve 400', async (id) => {
    await request(app).get(`/api/alunos/${id}`).set(comToken(token)).expect(400);
  });
});
