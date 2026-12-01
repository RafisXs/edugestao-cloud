describe('Boletim do aluno - frequência e quebra de contrato', () => {
  beforeEach(() => {
    cy.resetarDados();
    cy.login();
  });

  it('caminho feliz: exibe a frequência formatada', () => {
    cy.visit('/alunos/1/boletim');
    cy.get('[data-cy="titulo-boletim"]').should('contain.text', 'Ana Souza');
    cy.get('[data-cy="frequencia"]').should('have.text', '96,5%');
  });

  it('Situação 2: campo renomeado no back-end NÃO gera "NaN%" na tela', () => {
    // Simula o back-end devolvendo taxaPresenca no lugar de frequenciaPercentual
    cy.intercept('GET', /\/api\/alunos\/1$/, {
      statusCode: 200,
      body: { id: 1, nome: 'Ana Souza', turmaId: 1, taxaPresenca: 96.5 },
    });

    cy.visit('/alunos/1/boletim');
    cy.get('[data-cy="alerta-erro"]').should('be.visible').and('contain.text', 'formato inesperado');
    cy.get('[data-cy="frequencia"]').should('not.exist');
    cy.get('body').should('not.contain.text', 'NaN');
  });

  it('HTTP 503 ao carregar o boletim mostra aviso amigável', () => {
    cy.intercept('GET', /\/api\/alunos\/1$/, { statusCode: 503, body: { erro: 'Service Unavailable' } });
    cy.visit('/alunos/1/boletim');
    cy.get('[data-cy="alerta-erro"]').should('contain.text', 'temporariamente indisponível');
    cy.get('[data-cy="spinner"]').should('not.exist');
  });
});
