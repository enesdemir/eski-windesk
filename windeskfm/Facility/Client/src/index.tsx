console.log("NODE_ENV", process.env.NODE_ENV);
if (process.env.NODE_ENV === "production") {
  import("./instrument");
}
import * as Sentry from "@sentry/react";
import React from "react";
import { HelmetProvider } from "react-helmet-async";
import { Provider } from "react-redux";
import { BrowserRouter } from "react-router-dom";
import App from "./App";
import store from "./app/store";
import "./i18n";
import "./index.css";
import "./values/colors.scss";
import reportWebVitals from "./reportWebVitals";
import { createRoot } from "react-dom/client";
import { Error } from "./layouts/App/pages/Error";
const container = document.getElementById("root");
const root = createRoot(container as HTMLElement); // createRoot(container!) if you use TypeScript
root.render(
  <React.Fragment>
    <HelmetProvider>
      <BrowserRouter>
        <Sentry.ErrorBoundary fallback={<Error />} showDialog>
          <Provider store={store}>
            <App />
          </Provider>
        </Sentry.ErrorBoundary>
      </BrowserRouter>
    </HelmetProvider>
  </React.Fragment>,
);

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals();
