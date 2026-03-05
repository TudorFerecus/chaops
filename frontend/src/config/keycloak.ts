import Keycloak, { KeycloakConfig } from 'keycloak-js';

const config: KeycloakConfig = {
  url: import.meta.env.VITE_KEYCLOAK_URL || 'http://10.0.3.4:8080',
  realm: import.meta.env.VITE_KEYCLOAK_REALM || 'ChaosPlatform',
  clientId: import.meta.env.VITE_KEYCLOAK_CLIENT_ID || 'chaos-frontend',
};

const keycloak = new Keycloak(config);

export default keycloak;
