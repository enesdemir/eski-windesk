import 'src/global.css';

// ----------------------------------------------------------------------

import { useEffect, useState } from 'react';

import { Router } from 'src/routes/sections';

import { useScrollToTop } from 'src/hooks/use-scroll-to-top';

import { ThemeProvider } from 'src/theme/theme-provider';

import { ProgressBar } from 'src/components/progress-bar';
import { MotionLazy } from 'src/components/animate/motion-lazy';
import { SettingsDrawer, defaultSettings, SettingsProvider } from 'src/components/settings';

import { AuthProvider } from 'src/auth/context/jwt';

import keycloak from './auth/keyclaok';

// ----------------------------------------------------------------------

export default function App() {

  useScrollToTop();
  useEffect(() => {

     //keycloak login function
     keycloak.onTokenExpired = function () {
      keycloak
        .updateToken(5)
        .catch(function () {
          console.log("Failed to refresh the token, or the session has expired");
        });
    };

    !keycloak.didInitialize && keycloak
        .init({
          onLoad: "login-required", checkLoginIframe: false, enableLogging: true,
          redirectUri: `${window.location.origin}/dashboard`, // Ensure this matches your app's URL
        })
        .then((auth) => {
          if (!auth) {
            console.warn("User is not authenticated");
          }
        })
        .catch(() => {
          console.error("Authenticated Failed");
        })
  }, []);
  return (
    <AuthProvider>
      <SettingsProvider settings={defaultSettings}>
        <ThemeProvider>
          <MotionLazy>
            <ProgressBar />
            <SettingsDrawer />
            <Router />
          </MotionLazy>
        </ThemeProvider>
      </SettingsProvider>
    </AuthProvider>
  );
}
