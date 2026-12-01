const request = require('supertest');
const repositorio = require('../../src/data/repositorio');
const { app, obterToken, comToken } = require('../helpers/auth');

describe('API de notas', () => {
  let token;
  beforeAll(async () => {
    token = await obterToken();
  });
  beforeEach(() => repositorio.reset());

  const api = () => ({
    get: (url) => request(app).get(url).set(comToken(token)),
    post: (url, corpo) => request(app).post(url).set(comToken(token)).send(corpo),
  });

  describe('GET /api/notas', () => {
    test('Situação 1 (regressão): Ana (4 e 9) tem média 7,5 e é APROVADA', async () => {
      const res = await api().get('/api/notas?turmaId=1').expect(200);
      const ana = res.body.notas.find((n) => n.alunoId === 1);
      expect(ana.media).toBeCloseTo(7.5, 2);
      expect(ana.situacao).toBe('APROVADO');
    });

    test('aluno sem notas aparece como PENDENTE', async () => {
      const res = await api().get('/api/notas?turmaId=1').expect(200);
      const elisa = res.body.notas.find((n) => n.alunoId === 5);
      expect(elisa).toMatchObject({ avaliacao1: null, avaliacao2: null, media: null, situacao: 'PENDENTE' });
    });

    test('turmaId ausente ou inválido devolve 400', async () => {
      await api().get('/api/notas').expect(400);
      await api().get('/api/notas?turmaId=abc').expect(400);
    });

    test('turma inexistente devolve 404', async () => {
      await api().get('/api/notas?turmaId=99').expect(404);
    });
  });

  describe('POST /api/notas', () => {
    test('lança nota válida e devolve 201 com a média', async () => {
      const res = await api().post('/api/notas', { alunoId: 5, avaliacao1: 6, avaliacao2: 8 }).expect(201);
      expect(res.body).toMatchObject({ alunoId: 5, media: 7.4, situacao: 'APROVADO' });
    });

    test('a nota lançada fica persistida', async () => {
      await api().post('/api/notas', { alunoId: 5, avaliacao1: 2, avaliacao2: 3 }).expect(201);
      const res = await api().get('/api/notas?turmaId=1').expect(200);
      expect(res.body.notas.find((n) => n.alunoId === 5).situacao).toBe('REPROVADO');
    });

    test.each([
      ['negativa', { avaliacao1: -1, avaliacao2: 8 }, 'avaliacao1'],
      ['acima de 10', { avaliacao1: 7, avaliacao2: 10.1 }, 'avaliacao2'],
      ['campo vazio', { avaliacao1: '', avaliacao2: 8 }, 'avaliacao1'],
      ['campo nulo', { avaliacao1: null, avaliacao2: 8 }, 'avaliacao1'],
      ['campo ausente', { avaliacao2: 8 }, 'avaliacao1'],
      ['texto', { avaliacao1: 'abc', avaliacao2: 8 }, 'avaliacao1'],
      ['vírgula decimal', { avaliacao1: '7,5', avaliacao2: 8 }, 'avaliacao1'],
    ])('rejeita nota %s com 400 e não grava nada', async (_descricao, notas, campoComErro) => {
      const res = await api().post('/api/notas', { alunoId: 5, ...notas }).expect(400);
      expect(res.body.detalhes.map((d) => d.campo)).toContain(campoComErro);
      const lista = await api().get('/api/notas?turmaId=1').expect(200);
      expect(lista.body.notas.find((n) => n.alunoId === 5).situacao).toBe('PENDENTE');
    });

    test('aceita os limites 0 e 10', async () => {
      await api().post('/api/notas', { alunoId: 5, avaliacao1: 0, avaliacao2: 10 }).expect(201);
    });

    test('aluno inexistente devolve 404 e alunoId inválido devolve 400', async () => {
      await api().post('/api/notas', { alunoId: 99, avaliacao1: 5, avaliacao2: 5 }).expect(404);
      await api().post('/api/notas', { alunoId: 'x', avaliacao1: 5, avaliacao2: 5 }).expect(400);
    });

    test('JSON malformado devolve 400', async () => {
      const res = await request(app)
        .post('/api/notas')
        .set(comToken(token))
        .set('Content-Type', 'application/json')
        .send('{invalido')
        .expect(400);
      expect(res.body.erro).toBe('JSON inválido');
    });
  });

  describe('POST /api/notas/lote (Situação 4: uma confirmação por turma)', () => {
    test('grava várias notas de uma só vez', async () => {
      const res = await api()
        .post('/api/notas/lote', {
          turmaId: 1,
          notas: [
            { alunoId: 5, avaliacao1: 6, avaliacao2: 8 },
            { alunoId: 3, avaliacao1: 9, avaliacao2: 9 },
          ],
        })
        .expect(200);
      expect(res.body.notas.find((n) => n.alunoId === 3).situacao).toBe('APROVADO');
      expect(res.body.notas.find((n) => n.alunoId === 5).media).toBeCloseTo(7.4, 2);
    });

    test('é atômico: um item inválido impede a gravação de todos', async () => {
      const res = await api()
        .post('/api/notas/lote', {
          turmaId: 1,
          notas: [
            { alunoId: 5, avaliacao1: 6, avaliacao2: 8 },
            { alunoId: 3, avaliacao1: 11, avaliacao2: 9 },
          ],
        })
        .expect(400);
      expect(res.body.detalhes).toEqual([
        { alunoId: 3, campo: 'avaliacao1', motivo: 'deve estar entre 0 e 10' },
      ]);
      const lista = await api().get('/api/notas?turmaId=1').expect(200);
      expect(lista.body.notas.find((n) => n.alunoId === 5).situacao).toBe('PENDENTE');
      expect(lista.body.notas.find((n) => n.alunoId === 3).situacao).toBe('REPROVADO');
    });

    test('rejeita lista vazia, turma inexistente e aluno fora da turma', async () => {
      await api().post('/api/notas/lote', { turmaId: 1, notas: [] }).expect(400);
      await api().post('/api/notas/lote', { turmaId: 99, notas: [{ alunoId: 1, avaliacao1: 5, avaliacao2: 5 }] }).expect(404);
      await api().post('/api/notas/lote', { turmaId: 1, notas: [{ alunoId: 99, avaliacao1: 5, avaliacao2: 5 }] }).expect(400);
      await api().post('/api/notas/lote', { turmaId: 'x', notas: [] }).expect(400);
    });
  });

  describe('GET /api/turmas/:turmaId/boletins (Situação 3)', () => {
    test('gera os boletins da turma em tempo bem inferior a 5 s', async () => {
      const inicio = Date.now();
      const res = await api().get('/api/turmas/1/boletins').expect(200);
      expect(Date.now() - inicio).toBeLessThan(5000);
      expect(res.body.boletins).toHaveLength(5);
      expect(res.body.boletins[0]).toHaveProperty('frequenciaPercentual');
    });

    test('turma inexistente devolve 404 e id inválido devolve 400', async () => {
      await api().get('/api/turmas/99/boletins').expect(404);
      await api().get('/api/turmas/abc/boletins').expect(400);
    });
  });
});
