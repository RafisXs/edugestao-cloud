const {
  PESOS,
  NotaInvalidaError,
  validarNota,
  calcularMedia,
  obterSituacao,
  validarLancamento,
  gerarResultado,
  fecharTurma,
} = require('../../src/services/gradeService');

describe('calcularMedia - média ponderada (A1 = 0,3 e A2 = 0,7)', () => {
  test.each([
    [4, 9, 7.5],
    [10, 0, 3.0],
    [0, 10, 7.0],
    [6, 6, 6.0],
    [0, 0, 0],
    [10, 10, 10],
    [8, 7, 7.3],
  ])('A1=%p, A2=%p => média %p', (a1, a2, esperado) => {
    expect(calcularMedia(a1, a2)).toBeCloseTo(esperado, 2);
  });

  test('regressão Situação 1: os pesos não podem estar invertidos', () => {
    expect(calcularMedia(4, 9)).toBeCloseTo(7.5, 2); // com pesos trocados daria 5,5
    expect(calcularMedia(9, 4)).toBeCloseTo(5.5, 2);
    expect(calcularMedia(4, 9)).not.toBeCloseTo(5.5, 2);
  });

  test('os pesos somam 1', () => {
    expect(PESOS.avaliacao1 + PESOS.avaliacao2).toBeCloseTo(1, 10);
  });
});

describe('validarNota - casos de borda', () => {
  test.each([[0], [10], [5.5], [0.01], [9.99]])('aceita %p', (valor) => {
    expect(validarNota(valor)).toBe(valor);
  });

  test.each([
    [-0.1, 'entre'],
    [-5, 'entre'],
    [10.1, 'entre'],
    [100, 'entre'],
    [null, 'obrigatório'],
    [undefined, 'obrigatório'],
    ['', 'obrigatório'],
    ['abc', 'número'],
    ['7,5', 'número'],
    [NaN, 'número'],
    [Infinity, 'número'],
    [true, 'número'],
  ])('rejeita %p (%s)', (valor, trecho) => {
    expect(() => validarNota(valor, 'avaliacao1')).toThrow(NotaInvalidaError);
    expect(() => validarNota(valor, 'avaliacao1')).toThrow(new RegExp(trecho));
  });
});

describe('situação do aluno', () => {
  test('limite de aprovação em 6,0', () => {
    expect(obterSituacao(6)).toBe('APROVADO');
    expect(obterSituacao(5.99)).toBe('REPROVADO');
    expect(obterSituacao(10)).toBe('APROVADO');
    expect(obterSituacao(0)).toBe('REPROVADO');
  });

  test('sem média fica PENDENTE', () => {
    expect(obterSituacao(null)).toBe('PENDENTE');
    expect(obterSituacao(undefined)).toBe('PENDENTE');
  });
});

describe('validarLancamento', () => {
  test('lançamento válido não gera erros', () => {
    expect(validarLancamento({ avaliacao1: 7, avaliacao2: 8 })).toEqual([]);
  });

  test('coleta os erros de todos os campos', () => {
    const erros = validarLancamento({ avaliacao1: -1, avaliacao2: 'x' });
    expect(erros.map((e) => e.campo)).toEqual(['avaliacao1', 'avaliacao2']);
  });

  test('lançamento ausente gera erro nos dois campos', () => {
    expect(validarLancamento(undefined)).toHaveLength(2);
  });
});

describe('gerarResultado e fecharTurma', () => {
  test('aluno com notas é calculado', () => {
    expect(gerarResultado({ alunoId: 1, nome: 'Ana', avaliacao1: 4, avaliacao2: 9 })).toEqual({
      alunoId: 1,
      nome: 'Ana',
      avaliacao1: 4,
      avaliacao2: 9,
      media: 7.5,
      situacao: 'APROVADO',
    });
  });

  test('aluno sem notas fica PENDENTE e sem média', () => {
    const resultado = gerarResultado({ alunoId: 5, nome: 'Elisa' });
    expect(resultado.media).toBeNull();
    expect(resultado.situacao).toBe('PENDENTE');
  });

  test('fecharTurma processa todos os registros', () => {
    const resultado = fecharTurma([
      { alunoId: 1, nome: 'A', avaliacao1: 4, avaliacao2: 9 },
      { alunoId: 2, nome: 'B', avaliacao1: 5, avaliacao2: 5 },
    ]);
    expect(resultado.map((r) => r.situacao)).toEqual(['APROVADO', 'REPROVADO']);
  });

  test('Situação 3 (nível unitário): 400 turmas de 40 alunos em menos de 5 s', () => {
    const registros = Array.from({ length: 40 }, (_, i) => ({
      alunoId: i + 1,
      nome: `Aluno ${i + 1}`,
      avaliacao1: i % 11,
      avaliacao2: (i * 3) % 11,
    }));
    const inicio = Date.now();
    for (let turma = 0; turma < 400; turma += 1) fecharTurma(registros);
    expect(Date.now() - inicio).toBeLessThan(5000);
  });
});
