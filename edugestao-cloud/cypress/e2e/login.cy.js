describe('Login (caminho feliz e falha)', () => {
  it('professor autenticado vê o painel', () => {
    cy.visit('/');
    cy.get('[data-cy="campo-email"]').type('professor.teste@escola.edu');
    cy.get('[data-cy="campo-senha"]').type('senha-de-teste');
    cy.get('[data-cy="btn-login"]').click();
    cy.get('[data-cy="link-notas"]').should('be.visible');
  });

  it('credenciais inválidas exibem mensagem de erro', () => {
    cy.visit('/');
    cy.get('[data-cy="campo-email"]').type('professor.teste@escola.edu');
    cy.get('[data-cy="campo-senha"]').type('senha-errada');
    cy.get('[data-cy="btn-login"]').click();
    cy.get('[data-cy="alerta-erro"]').should('be.visible').and('contain.text', 'inválidos');
    cy.get('[data-cy="link-notas"]').should('not.exist');
  });

  it('rota protegida sem login redireciona para o login', () => {
    cy.visit('/turmas/1/notas');
    cy.get('[data-cy="form-login"]').should('be.visible');
  });
});
