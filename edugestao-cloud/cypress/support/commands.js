const EMAIL_PADRAO = 'professor.teste@escola.edu';
const SENHA_PADRAO = 'senha-de-teste';

/** Faz login pela API e guarda o token (reutilizado entre testes com cy.session). */
Cypress.Commands.add('login', (email = EMAIL_PADRAO, senha = SENHA_PADRAO) => {
  cy.session(
    [email, senha],
    () => {
      cy.request('POST', '/api/login', { email, senha }).then(({ body }) => {
        window.localStorage.setItem('token', body.token);
      });
    },
    {
      validate() {
        cy.request({
          url: '/api/alunos/1',
          headers: { Authorization: `Bearer ${window.localStorage.getItem('token')}` },
          failOnStatusCode: false,
        })
          .its('status')
          .should('eq', 200);
      },
    }
  );
});

/** Devolve os dados do servidor de teste ao estado inicial. */
Cypress.Commands.add('resetarDados', () => {
  cy.request('POST', '/__test__/reset');
});
