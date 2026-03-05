describe('Home Page Flow', () => {
  beforeEach(() => {
    cy.env(['KEYCLOAK_URL']).then((envMap) => {
      const keycloakUrl = envMap.KEYCLOAK_URL || 'http://localhost:8081';

      cy.intercept('GET', '**/auth/realms/chaos-commander/.well-known/openid-configuration', {
        statusCode: 200,
        body: {
          issuer: `${keycloakUrl}/auth/realms/chaos-commander`,
          authorization_endpoint: `${keycloakUrl}/auth/realms/chaos-commander/protocol/openid-connect/auth`,
          token_endpoint: `${keycloakUrl}/auth/realms/chaos-commander/protocol/openid-connect/token`,
        }
      }).as('keycloakConfig');

      cy.intercept('GET', '**/auth/realms/chaos-commander/protocol/openid-connect/auth*', (req) => {
        const url = new URL(req.url);
        const redirectUri = url.searchParams.get('redirect_uri');
        const state = url.searchParams.get('state');

        if (redirectUri && redirectUri.includes('silent-check-sso')) {
          req.redirect(`${redirectUri}#error=login_required&state=${state}`);
        } else {
          req.reply('<html><body>Mock Auth Page</body></html>');
        }
      });
    });
  });

  it('loads the platform and displays the hero title', () => {
    cy.visit('/');
    cy.contains('ChaO(p)s').should('be.visible');
    cy.contains('Login to ChaO(p)s').should('be.visible');
  });
});
