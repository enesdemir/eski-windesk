import Keycloak from 'keycloak-js';

const keycloak = new Keycloak({
  url: import.meta.env.VITE_GLOB_KEYCLOAK_URL,
  realm: import.meta.env.VITE_GLOB_KEYCLOAK_REALM,
  clientId: import.meta.env.VITE_GLOB_KEYCLOAK_CLIENT_ID,
});

export default keycloak;
