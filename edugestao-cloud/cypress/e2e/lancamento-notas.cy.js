describe('Lançamento de notas da turma', () => {
  beforeEach(() => {
    cy.resetarDados();
    cy.login();
    cy.visit('/turmas/1/notas');
  });

  it('Situação 1 (regressão E2E): exibe a média correta e a situação de cada aluno', () => {
    cy.get('[data-cy="media-aluno-1"]').should('have.text', '7,5');
    cy.get('[data-cy="situacao-aluno-1"]').should('have.text', 'APROVADO');
    cy.get('[data-cy="situacao-aluno-3"]').should('have.text', 'REPROVADO');
    cy.get('[data-cy="situacao-aluno-5"]').should('have.text', 'PENDENTE');
  });

  it('Situação 4: lança a nota e confirma UMA vez para a turma toda', () => {
    cy.get('[data-cy="nota1-aluno-5"]').type('6');
    cy.get('[data-cy="nota2-aluno-5"]').type('8');
    cy.get('[data-cy="btn-salvar-notas"]').click();
    cy.get('[data-cy="msg-sucesso"]').should('be.visible');
    cy.get('[data-cy="media-aluno-5"]').should('have.text', '7,4');
    cy.get('[data-cy="situacao-aluno-5"]').should('have.text', 'APROVADO');
  });

  it('aceita vírgula como separador decimal', () => {
    cy.get('[data-cy="nota1-aluno-5"]').type('6,5');
    cy.get('[data-cy="nota2-aluno-5"]').type('8');
    cy.get('[data-cy="btn-salvar-notas"]').click();
    cy.get('[data-cy="media-aluno-5"]').should('have.text', '7,55');
  });

  it('borda: nota acima de 10 é rejeitada com mensagem clara', () => {
    cy.get('[data-cy="nota1-aluno-5"]').type('11');
    cy.get('[data-cy="nota2-aluno-5"]').type('8');
    cy.get('[data-cy="btn-salvar-notas"]').click();
    cy.get('[data-cy="alerta-erro"]').should('be.visible').and('contain.text', 'entre 0 e 10');
    cy.get('[data-cy="situacao-aluno-5"]').should('have.text', 'PENDENTE');
  });

  it('borda: nota em formato inválido é rejeitada', () => {
    cy.get('[data-cy="nota1-aluno-5"]').type('abc');
    cy.get('[data-cy="nota2-aluno-5"]').type('8');
    cy.get('[data-cy="btn-salvar-notas"]').click();
    cy.get('[data-cy="alerta-erro"]').should('be.visible').and('contain.text', 'deve ser um número');
  });

  it('borda: campo vazio em apenas uma avaliação é rejeitado', () => {
    cy.get('[data-cy="nota1-aluno-5"]').type('7');
    cy.get('[data-cy="btn-salvar-notas"]').click();
    cy.get('[data-cy="alerta-erro"]').should('be.visible').and('contain.text', 'valor obrigatório');
  });
});
