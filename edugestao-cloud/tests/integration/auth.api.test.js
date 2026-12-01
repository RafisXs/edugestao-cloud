const request = require('supertest');
const { app, obterToken, comToken } = require('../helpers/auth');

describe('Autenticação', () => {
  test('login com credenciais corretas devolve token', async () => {
    const res = await request(app)
      .post('/api/login')
      .send({ email: 'professor.teste@escola.edu', senha: 'senha-de-teste' })
      .expect(200);
    expect(typeof res.body.token).toBe('string');
  });

  test.each([
    [{ email: 'professor.teste@escola.edu', senha: 'errada' }],
    [{ email: 'outro@escola.edu', senha: 'senha-de-teste' }],
    [{}],
  ])('login inválido %p devolve 401', async (corpo) => {
    const res = await request(app).post('/api/login').send(corpo).expect(401);
    expect(res.body.erro).toBe('Credenciais inválidas');
  });

  test('rotas /api exigem token', async () => {
    await request(app).get('/api/alunos/1').expect(401);
    await request(app).get('/api/alunos/1').set({ Authorization: 'Bearer invalido' }).expect(401);
  });

  test('token válido libera o acesso', async () => {
    const token = await obterToken();
    await request(app).get('/api/alunos/1').set(comToken(token)).expect(200);
  });

  test('rota /api inexistente devolve 404', async () => {
    const token = await obterToken();
    await request(app).get('/api/nao-existe').set(comToken(token)).expect(404);
  });

  test('health check é público', async () => {
    const res = await request(app).get('/health').expect(200);
    expect(res.body).toEqual({ status: 'ok' });
  });
});
