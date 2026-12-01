const request = require('supertest');
const app = require('../../src/app');

async function obterToken() {
  const resposta = await request(app)
    .post('/api/login')
    .send({ email: 'professor.teste@escola.edu', senha: 'senha-de-teste' });
  return resposta.body.token;
}

const comToken = (token) => ({ Authorization: `Bearer ${token}` });

module.exports = { app, obterToken, comToken };
