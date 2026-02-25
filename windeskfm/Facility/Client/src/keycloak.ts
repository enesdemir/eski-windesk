import env from "@env";
import Keycloak, { type KeycloakConfig, type KeycloakInitOptions } from "keycloak-js";

const keycloakConfig: KeycloakConfig = {
  url: env.VITE_API_KEYCLOAK + "/auth",
  realm: env.VITE_API_KEYCLOAK_REALM as string,
  clientId: env.VITE_API_KEYCLOAK_CLIENTID as string,
}

const keycloak = new Keycloak(keycloakConfig);

let initPromise: Promise<boolean> | null = null;

export const initKeycloak = (options: KeycloakInitOptions = {}) => {
  if (!initPromise) {
    initPromise = keycloak.init(options);
  }

  return initPromise;
};

export const KEYCLOAK_LOCAL_STORAGE_SESSION_ID_KEY = "kc-session-id";

export default keycloak;
