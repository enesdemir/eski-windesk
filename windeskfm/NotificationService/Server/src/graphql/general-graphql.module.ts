import { Module } from '@nestjs/common';
import { GraphQLModule } from '@nestjs/graphql';
import { Neo4jService } from '@signumtte/sgnm-neo4j/dist';
import { Driver } from 'neo4j-driver';
import { ApolloDriver } from '@nestjs/apollo';
import { ConfigModule, ConfigService } from '@nestjs/config';
import introspectedSchema from './type-defs/introspected';
import { HttpModule } from '@nestjs/axios';
import { CACHE_MANAGER, CacheModule } from '@nestjs/cache-manager';
import { Cache } from 'cache-manager';
import { ApolloServerPluginLandingPageLocalDefault } from '@apollo/server/plugin/landingPage/default';
import { Neo4jGraphQL } from '@neo4j/graphql';

/**
 *
 * @note there is an issue with http request
 * handler, can't be injected to useFactory method
 */
export const gqlProviderFactory = async (
  neo4jService: Neo4jService,
  configService: ConfigService,
  cacheManager: Cache,
) => {
  const driver = neo4jService.getDriver() as unknown as Driver;

  const typeDefs = introspectedSchema;

  const neoSchema = new Neo4jGraphQL({
    typeDefs,
    driver,
    features: {
      authorization: {
        verify: false,
        key: {
          url: `${configService.get<string>('KEYCLOAK_URL')}/realms/${configService.get<string>(
            'KEYCLOAK_REALM',
          )}/protocol/openid-connect/certs`,
          // issuer: `${configService.get<string>('KEYCLOAK_URL')}/realms/${configService.get<string>('KEYCLOAK_REALM')}`,
        },
      },
      filters: {
        String: {
          MATCHES: true,
        },
        ID: {
          MATCHES: true,
        },
      },
    },
    debug: true,
  });

  const schema = await neoSchema.getSchema();

  return {
    path: '/general-graphql',
    server: {
      path: '/general-graphql',
      cors: true,
    },
    playground: false,
    plugins: [ApolloServerPluginLandingPageLocalDefault()],
    introspection: true,
    schema,
    context: async ({ req }) => {
      return {
        token: req.get('authorization'),
        workspaceId: +req.get('workspaceId'),
        sessionConfig: { database: await configService.get<string>('NEO4J_DATABASE') },
      };
    },
  };
};

@Module({
  imports: [
    CacheModule.register(),
    HttpModule.register({
      timeout: 10000,
    }),
    ConfigModule,
    GraphQLModule.forRootAsync({
      driver: ApolloDriver,
      useFactory: async (neo4jService: Neo4jService, configService: ConfigService, cacheManager: Cache) =>
        gqlProviderFactory(neo4jService, configService, cacheManager),
      inject: [Neo4jService, ConfigService, CACHE_MANAGER],
    }),
  ],
})
export class GeneralGraphqlModule {}
