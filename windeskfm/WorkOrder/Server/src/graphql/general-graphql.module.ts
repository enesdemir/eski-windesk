import { Module } from '@nestjs/common';
import { GraphQLModule } from '@nestjs/graphql';
// import { Neo4jGraphQL, /makeAugmentedSchema } from '@neo4j/graphql';
import { Neo4jGraphQL } from 'sgnm-neo4j-graphql';
import { Neo4jService } from '@signumtte/sgnm-neo4j/dist';
import { Driver } from 'neo4j-driver';
import { ApolloDriver } from '@nestjs/apollo';
import { ConfigModule, ConfigService } from '@nestjs/config';
import introspectedSchema from './type-defs/introspected';
import { HttpModule } from '@nestjs/axios';
import { CACHE_MANAGER, CacheModule } from '@nestjs/cache-manager';
import { Cache } from 'cache-manager';
import axios from 'axios';
import { ApolloServerPluginLandingPageLocalDefault } from '@apollo/server/plugin/landingPage/default';
import { convertDbUTCLocalDateTimeToDatetimeForCurrentTimeZone } from 'src/common/func/common.func';
import moment from 'moment';
import { IsUrl } from 'class-validator';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import * as http from 'http';
import * as https from 'https';
import { StateNameDataLoader } from './dataloaders/state-name.dataloader';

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
  const getUserToken = async () => {
    try {
      let token;
      token = await cacheManager.get('KC_TOKEN');

      if (!token) {
        const userUrl = await configService.get('USER_URL');
        const username = await configService.get('WORKORDER_USER_NAME');
        const password = await configService.get('WORKORDER_USER_PASS');
   


        const loginResponse = await axios.post(
          `${userUrl}/login`,
          {
            username,
            password,
          },
          {},
        );

        token = loginResponse.data.token_type + ' ' + loginResponse.data.access_token;
      }
      return token;
    } catch (e) {
      throw e;
    }
  };

  const vNodeHandler = async ({ urlType, url, ...restOfArgs }) => {
    try {
      if (urlType.toLowerCase() === 'post') {
        const req = await axios.post(url, restOfArgs?.payload ? restOfArgs.payload : {}, {
          headers: {
            Authorization: await getUserToken(),
         
          },
          httpAgent: new http.Agent({ keepAlive: true }),
          httpsAgent: new https.Agent({ keepAlive: true })
        });

        return req.data;
      } else {
        const req = await axios.get(url, {
          headers: {
            Authorization: await getUserToken(),
           
          },
          httpAgent: new http.Agent({ keepAlive: true }),
          httpsAgent: new https.Agent({ keepAlive: true })
        });
        return req.data;
      }
    } catch (e) {
      console.error(e);
    }
  };
  const driver = neo4jService.getDriver() as unknown as Driver;
  
  // Create DataLoader instance for batching state name queries
  const stateNameDataLoader = new StateNameDataLoader(neo4jService);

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
    resolvers: {
      // MaintenanceMain: {
        TaskGeneral: {
          selectedStateName: async ({ selectedState }) => {
            if (!selectedState) return null;
            // Use DataLoader to batch and cache the database calls
            return await stateNameDataLoader.load(+selectedState);
          },
        },
      Component: {
        componentOriginal: async ({ urlType, url, targetLabels, referenceLabel }) => {
          return await vNodeHandler({
            urlType,
            url,
          });
        },
      },
      FacilityStructure: {
        facilityStructureOriginal: async ({ urlType, url, referenceId, referenceLabel }) => {
          let a = await vNodeHandler({
            urlType,
            url,
            payload: {
              identifier: `${referenceId}`,
              label: referenceLabel,
            },
          });

          return a;
        },
      },
      System: {
        SystemOriginal: async ({ urlType, url, referenceId, referenceLabel }) => {
          return await vNodeHandler({
            urlType,
            url,
          });
        },
      },
       UserVirtualWorkSpace: {
      //   userOriginal: async ({ urlType, url, referenceId, referenceLabel }) => {
      //     return await vNodeHandler({
      //       urlType,
      //       url,
      //     });
      //   },
      //   nameOriginal: async ({ urlType, url, referenceId, referenceLabel }) => {

      //     let realUrl = url.toString().startsWith('http') ? url : await configService.get(url);
      //     let urlSplit = realUrl.split('/');
      //     // if (urlSplit.length < 5 || (urlSplit.length == 5 && urlSplit[5] == '')) {
      //     //   realUrl = realUrl + `/${referenceId}`;
      //     // }
      //     for(let i=0; i < urlSplit?.length; i++){
      //       if (urlSplit[i] == 'user') {
      //         if (i + 1 == urlSplit?.length) {
      //           realUrl = realUrl + `/${referenceId}`;
      //         }
      //         else {
      //           if (urlSplit[i + 1] == '') {
      //             realUrl = realUrl + `${referenceId}`;
      //           }
      //         }  
      //       }
      //     }

      //     let result = await vNodeHandler({
      //       urlType,
      //       url: realUrl,
      //     });

      //     if (result) {
      //       let res =
      //         result?.properties?.firstName &&
      //         result?.properties?.firstName != '' &&
      //         result?.properties?.lastName &&
      //         result?.properties?.lastName != ''
      //           ? result?.properties?.firstName + ' ' + result?.properties?.lastName
      //           : result?.properties?.username;
      //       return res;
      //     } else {
      //       return referenceId;
      //       //return 'User Not Found';
      //     }
      //   },
      },

      CheckItemValue: {
        inputValueParsed: async ({ inputValue }) => {
          console.log('-------------------------------------------------------------------', inputValue);
          const ivp = inputValue ? JSON.parse(inputValue) : { z: '1' };
          return ivp;
        },
      },
      // Call: {
      //   componentParsed: async ({ component }) => {
      //     console.log('-------------------------------------------------------------------', component);
      //     const ivp = component ? JSON.parse(component) : { z: '1' };
      //     return ivp;
      //   },
        
      //   requestTypeParsed: async ({ requestType }) => {
      //     console.log('-------------------------------------------------------------------', requestType);
      //     const ivp = requestType ? JSON.parse(requestType) : { z: '1' };
      //     return ivp;
      //   },
      // },
      Technician: {
        userOriginal: async ({ urlType, url, referenceId, referenceLabel }) => {
          return await vNodeHandler({
            urlType,
            url,
          });
        },
      },
      WorkingHours: {
        startEndTime: async ({ startTime, endTime }) => {
          let x = { startTime, endTime };
          convertDbUTCLocalDateTimeToDatetimeForCurrentTimeZone(x);
          return x;
        },
      },
      FacilityStructureVirtualTask: {
        nameOriginal: async ({ urlType, url, referenceId, referenceLabel }) => {
          const realUrl = url.toString().startsWith('http') ? url + '/thin' : (await configService.get(url)) + '/thin';
          let a = await vNodeHandler({
            urlType,
            url: realUrl,
            payload: {
              identifier: `${referenceId}`,
              label: referenceLabel,
            },
          });

          return a ? a?.properties?.name : '';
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
