import { setContext } from '@apollo/client/link/context';
import { ApolloClient, InMemoryCache, createHttpLink } from '@apollo/client';

import { CONFIG } from 'src/config-global';

// Apollo HTTP bağlantısı
const httpLink = createHttpLink({
  uri: CONFIG.global.api_url, // GraphQL endpoint
});

// Authorization header eklemek için context link
const authLink = setContext(async (_, { headers }) =>
  // Keycloak'tan token al
  // const token = await keycloak.token;

  ({
    headers: {
      ...headers,
      // Authorization: token ? `Bearer ${token}` : '',
    },
  })
);

// Apollo Client'i oluştur
const client = new ApolloClient({
  link: authLink.concat(httpLink), // authLink'i httpLink ile birleştir
  cache: new InMemoryCache(),
});

export default client;
