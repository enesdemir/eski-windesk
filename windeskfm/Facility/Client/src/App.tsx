import axios from "axios";
import React, { Suspense, useEffect, useRef, useState } from "react";
import * as Sentry from "@sentry/react";

import useSound from "use-sound";

import emptySound from "../src/sounds/empty-silence.mp3";
import { useAppDispatch } from "./app/hook";
//components
import ScrollToTop from "./components/ScrollToTop";
import FirstLoginSessionPrompt from "./components/Auth/FirstLoginSessionPrompt";
import ContextProvider from "./context";
import { login, setHttpHeaders } from "./features/auth/authSlice";
import { GQLProvider } from "./graphql";
import { HttpHeaders } from "./interfaces/auth";
import keycloak, { initKeycloak, KEYCLOAK_LOCAL_STORAGE_SESSION_ID_KEY } from "./keycloak";
// routes
import Router from "./routes";
import UsersService from "./services/users";
import { useSelector } from "react-redux";
import { RootState } from "./app/store";
import setupTrLocale from "./plugins/i18n/setupTrLocale";
import setupArLocale from "./plugins/i18n/setupArLocale";
import SocketProvider from "./socket/socket.provider";
import { setRoles, setRealmRoles } from "./features/userRoles/rolesReducer";
import { FeatureFlagProvider } from "@signumtte/feature-flag-react-sdk";
import { CallSocketListener } from "./components/CallSocketListener";
import env from "@env";
import { useSocketListener } from "./socket/useSocketListener";

const featureFlagOptions = {
  graphqlEndpoint: env.VITE_API_FEATURE_FLAG_SERVICE_URL,
  applicationName: "CAFM",
  stageName: env.VITE_API_FEATURE_FLAG_STAGE_NAME,
  defaultCustomerInstance: env.VITE_API_FEATURE_FLAG_CUSTOMER_INSTANCE, // for single-tenant mode
  autoSyncInterval: 60 * 1000, // sync every 1 min
  // For React Native, pass your persistence provider (e.g., new AsyncStoragePersistence())
};

function App() {
  setupTrLocale();
  setupArLocale();

  const workSpaceId = useSelector((state: RootState) => state.defaultWorkSpace.items.id);
  const dispatch = useAppDispatch();
  let headers = useRef<HttpHeaders>({
    Authorization: "",
    userid: "",
    username: "",
    user: "",
  });

  const [showFirstLoginPrompt, setShowFirstLoginPrompt] = useState(false);
  const [firstLoginSessionId, setFirstLoginSessionId] = useState<string | null>(null);

  const updateAxiosHeaders = () => {
    axios.defaults.headers.common = {
      ...axios.defaults.headers.common,
      ...headers.current,
      ...(!!workSpaceId && { workSpaceId: `${workSpaceId}` }),
    };
  };
  const [play] = useSound(emptySound);
  //---EXPLAIN---
  //Google chrome needs another trigger before it can run notification sound we added blank sound to trigger it
  //https://developer.chrome.com/blog/autoplay/

  useEffect(() => {
    play();
  }, [play]);

  useEffect(() => {
    updateAxiosHeaders();
  }, [workSpaceId]);

  useEffect(() => {
    //keycloak login function
    keycloak.onTokenExpired = function () {
      keycloak
        .updateToken(5)
        .then(function (refreshed) {
          if (refreshed) {
            // write any code you required here
          }
        })
        .catch(function () {
          console.log("Failed to refresh the token, or the session has expired");
        });
    };

    initKeycloak({ onLoad: "login-required", checkLoginIframe: false, enableLogging: true })
      .then((auth) => {
        if (!auth) {
          window.location.reload();
        } else {
          headers.current["Authorization"] = "Bearer " + keycloak.token;
          updateAxiosHeaders();
          keycloak.loadUserInfo().then((res: any) => {
            headers.current["userid"] = res.sub;
            if (process.env.NODE_ENV === "production") {
              Sentry.setUser({
                id: res.sub,
                username: res.preferred_username, // Kullanıcı adı
                email: res.email, // Kullanıcı emaili
              });
            }
          });

          // Excel exportlarda dosya ismine kullanıcı adını vermek için header'e kullanıcı ismini ekledik.
          keycloak.loadUserInfo().then((res: any) => {
            headers.current["username"] = res.preferred_username;
            updateAxiosHeaders();
          });
          UsersService.userInfo(keycloak.tokenParsed?.sub as string)
            .then(async (res) => {
              const roles = keycloak.resourceAccess?.ifm_facility_client?.roles || [];
              const realmRoles = keycloak.realmAccess?.roles || [];
              dispatch(setRoles(roles));
              dispatch(setRealmRoles(realmRoles));
              dispatch(
                login({
                  id: keycloak.tokenParsed ? (keycloak.tokenParsed.sub as string) : "",
                  type: keycloak.resourceAccess ? keycloak.resourceAccess?.ifm_facility_client?.roles[0] : "",
                  token: keycloak.token ? keycloak.token : "",
                  realm: keycloak.realm ? keycloak.realm : "",
                  firstName: res.data.properties.firstName
                    ? res.data.properties.firstName
                    : keycloak.tokenParsed
                      ? keycloak.tokenParsed.given_name
                      : "No Name",
                  lastName: res.data.properties.lastName ? res.data.properties.lastName : "",
                  username: res.data.properties.username,
                  imageUrl: res.data.properties.imageUrl,
                  dateFormat: res.data.properties.dateFormat,
                  timeZone: res.data.properties.timeZone,
                  language: res.data.properties.language,
                  key: res.data.properties.key,
                  roles: keycloak.resourceAccess ? keycloak.resourceAccess?.ifm_facility_client?.roles : [],
                  realmRoles: keycloak.realmAccess ? keycloak.realmAccess.roles : [],
                }),
              );
            })
            .catch((err) => {
              const roles = keycloak.resourceAccess?.ifm_facility_client?.roles || [];
              const realmRoles = keycloak.realmAccess?.roles || [];
              dispatch(setRoles(roles));
              dispatch(setRealmRoles(realmRoles));
              dispatch(
                login({
                  id: keycloak.tokenParsed ? (keycloak.tokenParsed.sub as string) : "",
                  type: keycloak.resourceAccess ? keycloak.resourceAccess?.ifm_facility_client?.roles[0] : "",
                  token: keycloak.token ? keycloak.token : "",
                  realm: keycloak.realm ? keycloak.realm : "",
                  firstName: keycloak.tokenParsed ? keycloak.tokenParsed.given_name : "No Name",
                  lastName: "",
                  username: "",
                  imageUrl: "",
                  dateFormat: "",
                  timeZone: "",
                  language: "",
                  key: "",
                  roles: keycloak.resourceAccess ? keycloak.resourceAccess?.ifm_facility_client?.roles : [],
                  realmRoles: keycloak.realmAccess ? keycloak.realmAccess.roles : [],
                }),
              );
            });

          // HTTP authentication does not support non-ISO-8859-1 characters (Türkçe karakterleri desteklemiyor)
          let user = {
            id: keycloak.tokenParsed ? keycloak.tokenParsed.sub : "",
            username: keycloak.tokenParsed ? keycloak.tokenParsed.preferred_username : "",
            // name: keycloak.tokenParsed ?  keycloak.tokenParsed.given_name : "",
            // surname: keycloak.tokenParsed ? keycloak.tokenParsed.family_name : "",
            email: keycloak.tokenParsed ? keycloak.tokenParsed.email : "",
            locale: keycloak.tokenParsed ? keycloak.tokenParsed.locale : "",
          };

          headers.current["user"] = JSON.stringify(user);
          updateAxiosHeaders();
        }
      })
      .catch(() => {
        console.error("Authenticated Failed");
      })
      .then(() => {
        // navigate("/")
        dispatch(setHttpHeaders(headers.current));
      });

      keycloak.onAuthSuccess = () => {
        const currentSessionId = keycloak.tokenParsed?.sid;
        const storedSessionId = typeof window !== "undefined" ? localStorage.getItem(KEYCLOAK_LOCAL_STORAGE_SESSION_ID_KEY) : null;
  
        if (currentSessionId && storedSessionId !== currentSessionId) {
          console.log("Keycloak auth success - first login for this browser session");
          if (typeof window !== "undefined") {
            localStorage.setItem(KEYCLOAK_LOCAL_STORAGE_SESSION_ID_KEY, currentSessionId);
          }
          setFirstLoginSessionId(currentSessionId);
          setShowFirstLoginPrompt(true);
        } else {
          console.log("Keycloak auth success - session already known");
          setFirstLoginSessionId(currentSessionId ?? null);
          setShowFirstLoginPrompt(false);
        }
      };
  }, [dispatch]);

  return (
    <ContextProvider>
      <GQLProvider>
        <FeatureFlagProvider options={featureFlagOptions}>
          <SocketProvider>
            <CallSocketListener />
            <ScrollToTop />
            <FirstLoginSessionPrompt
              visible={showFirstLoginPrompt}
              sessionId={firstLoginSessionId ?? undefined}
              onContinue={() => setShowFirstLoginPrompt(false)}
              onTerminateOthers={() => setShowFirstLoginPrompt(false)}
            />
            <Suspense fallback={null}>
              <Router />
            </Suspense>
          </SocketProvider>
        </FeatureFlagProvider>
      </GQLProvider>
    </ContextProvider>
  );
}

export default App;
