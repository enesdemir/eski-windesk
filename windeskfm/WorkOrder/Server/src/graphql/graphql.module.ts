import { Module } from '@nestjs/common';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloDriver } from '@nestjs/apollo';
import { join } from 'path';
import { ApolloServerPluginLandingPageLocalDefault } from '@apollo/server/plugin/landingPage/default';
import { BackendSdk_GraphQL_Types } from '@signumtte/backend-sdk';

@Module({
  imports: [
    GraphQLModule.forRoot<any>({
      driver: ApolloDriver,
      typePaths: [join(process.cwd(), 'src/**/schema/*.gql'), join(process.cwd(), BackendSdk_GraphQL_Types)],
      definitions: {
        path: join(process.cwd(), 'src/graphql/gql-types.ts'),
      },
      context: (args) => args,
      playground: false,
      plugins: [ApolloServerPluginLandingPageLocalDefault()],
      introspection: true,
    }),
  ],
})
export class GraphqlModule { }
