import { Module } from '@nestjs/common';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloDriver } from '@nestjs/apollo';
import { ApolloServerPluginLandingPageLocalDefault } from '@apollo/server/plugin/landingPage/default';

@Module({
  imports: [
    GraphQLModule.forRoot<any>({
      driver: ApolloDriver,
      typePaths: ['./../**/schema/*.gql'],
      definitions: {
        path: './src/graphql/gql-types.ts',
      },
      plugins: [ApolloServerPluginLandingPageLocalDefault()],
      introspection: true,
      playground: false,
      context: (args) => args,
    }),
  ],
})
export class GraphqlModule {}
