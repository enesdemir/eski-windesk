import ReactDOM from 'react-dom/client';
import { Suspense, StrictMode } from 'react';
import { ApolloProvider } from '@apollo/client';
import { BrowserRouter } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';

import App from './app';
import client from './apollo';

// ----------------------------------------------------------------------

const root = ReactDOM.createRoot(document.getElementById('root') as HTMLElement);

root.render(
  <StrictMode>
    <HelmetProvider>
      <BrowserRouter>
        <ApolloProvider client={client}>
          <Suspense>
            <App />
          </Suspense>
        </ApolloProvider>
      </BrowserRouter>
    </HelmetProvider>
  </StrictMode>
);
