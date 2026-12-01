describe('Lançamento de notas - resiliência a falha do servidor (HTTP 503)', () => {
  beforeEach(() => {
    cy.resetarDados();
    cy.login();
  });

  it('exibe mensagem amigável de erro e não trava a interface', () => {
    // Intercepta qualquer chamada a /api/notas e simula indisponibilidade
    cy.intercept(/\/api\/notas/, {
      statusCode: 503,
      body: { erro: 'Service Unavailable' },
      delay: 300,
    }).as('notasIndisponivel');

    cy.visit('/turmas/1/notas');
    cy.wait('@notasIndisponivel').its('response.statusCode').should('eq', 503);

    // Mensagem amigável visível ao professor
    cy.get('[data-cy="alerta-erro"]')
      .should('be.visible')
      .and('contain.text', 'temporariamente indisponível');

    // A interface não ficou travada: sem carregamento infinito e com opção de nova tentativa
    cy.get('[data-cy="spinner"]').should('not.exist');
    cy.get('[data-cy="btn-tentar-novamente"]').should('be.enabled');

    // Nenhum "NaN" ou "undefined" vazou para a tela
    cy.get('body').should('not.contain.text', 'NaN').and('not.contain.text', 'undefined');
  });

  it('permite tentar novamente quando o servidor volta', () => {
    // Só a primeira chamada falha; a seguinte vai para o servidor real
    cy.intercept({ url: /\/api\/notas/, times: 1 }, { statusCode: 503, body: { erro: 'Service Unavailable' } });

    cy.visit('/turmas/1/notas');
    cy.get('[data-cy="alerta-erro"]').should('be.visible');
    cy.get('[data-cy="btn-tentar-novamente"]').click();

    cy.get('[data-cy="tabela-notas"]').should('be.visible');
    cy.get('[data-cy="alerta-erro"]').should('not.exist');
  });

  it('falha 503 ao SALVAR mantém o que o professor digitou', () => {
    cy.visit('/turmas/1/notas');
    cy.get('[data-cy="tabela-notas"]').should('be.visible');
    cy.intercept('POST', /\/api\/notas\/lote/, { statusCode: 503, body: { erro: 'Service Unavailable' } });

    cy.get('[data-cy="nota1-aluno-5"]').type('6');
    cy.get('[data-cy="nota2-aluno-5"]').type('8');
    cy.get('[data-cy="btn-salvar-notas"]').click();

    cy.get('[data-cy="alerta-erro"]').should('contain.text', 'temporariamente indisponível');
    cy.get('[data-cy="nota1-aluno-5"]').should('have.value', '6');
    cy.get('[data-cy="nota2-aluno-5"]').should('have.value', '8');
  });
});
