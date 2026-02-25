import { Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestKafkaService } from '@signumtte/ifmcommon/dist';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';
import { KeycloackUrlGenerator } from 'src/common/class/keyloack.url.generator';
import { ServiceAccountInterface } from 'src/common/interface/service.account.interface';
import { Role, ServiceAccountDto } from '../dto/service.account.dto';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Cache } from 'cache-manager';
const querystring = require('querystring');
import * as jwt from 'jsonwebtoken';
import axios from 'axios';

@Injectable()
export class ServiceAccountRepository implements ServiceAccountInterface {
  constructor(
    private readonly httpService: HttpRequestHandler,
    private readonly keycloackUrlGenerator: KeycloackUrlGenerator,
    private readonly configService: ConfigService,
    @Inject(CACHE_MANAGER) private cacheManager: Cache
  ) {}

  async login(data: ServiceAccountDto): Promise<any> {
    try {
      const { url, client_id, client_secret } = await this.keycloackUrlGenerator.serviceAccountLogin(data?.realm);
      const headers = { 'content-type': 'application/x-www-form-urlencoded' };

      const sendingData = {
        client_id,
        client_secret,
        grant_type: 'client_credentials',
      };

      const receivingData = querystring.stringify(sendingData);
      const response = await this.httpService.post(url, receivingData, headers);

      const cacheKey = `${await this.configService.get('KEYCLOAK_REALM')}-${await this.configService.get('SERVICE_ACCOUNT')}`;

      const {sub} = jwt.decode(response.access_token) as { azp: string, sub: string };

      await this.cacheManager.set(cacheKey+'-ID', sub, { ttl: response.expires_in });
      await this.cacheManager.set(cacheKey, response.access_token, { ttl: response.expires_in });

      return response;
    } catch (error) {
      throw error;
    }
  }

  async addRolesToUser( roles: Role[]) {
    try {
      const configValues = await this.getConfigValues();
      const token = await this.cacheManager.get(configValues.cacheKey);

      const clientUrl = await this.keycloackUrlGenerator.clientsUrlServiceAccount(configValues.realm);
      const client = await this.httpService.get(clientUrl, { authorization: 'Bearer ' + token });

      await this.creatingRole(roles);

      const realmRolesUrl = await this.keycloackUrlGenerator.getRolesByRealm(configValues.realm, client[0].id);
      let realmRoles = await this.httpService.get(realmRolesUrl, { authorization: 'Bearer ' + token });

      realmRoles = realmRoles.map((realmRole) => ({
        name: realmRole.name,
        id: realmRole.id,
      })).filter((role) => roles.map((r) => r.name).includes(role.name));

      const user = await this.getUser();

      // for (const role of realmRoles) {
        const url= await this.keycloackUrlGenerator.addRolesToUserUrl(configValues.realm, user?.id, client[0].id);
        await this.httpService.post(url, realmRoles, { Authorization: 'Bearer ' + token });

        await this.fetchRolesAndCache(user?.id,token as string);

      // }
    } catch (error) {
      if (error.response?.message?.response) {
        throw new Error(error.response.message.response);
      } else {
        throw error;
      }
    }
  }

  async creatingRole(roles: Role[]) {
    try {
      const configValues = await this.getConfigValues();
      const token = await this.cacheManager.get(configValues.cacheKey);

      const clientUrl = await this.keycloackUrlGenerator.clientsUrlServiceAccount(configValues.realm);
      const client = await this.httpService.get(clientUrl, { Authorization: 'Bearer ' + token });

      const url = `${configValues.serviceAccountUrl}${configValues.realm}/clients/${client[0].id}/roles`;

      for (const role of roles) {
        await this.httpService.post(url, role, { Authorization: 'Bearer ' + token });
      }
    } catch (error) {
      throw error;
    }
  }

  async deletingRole(roles: Role[]) {
    try {
      const configValues = await this.getConfigValues();
      const token = await this.cacheManager.get(configValues.cacheKey);

      const {sub} = jwt.decode(token as string) as { sub: string };

      const clientUrl = await this.keycloackUrlGenerator.clientsUrlServiceAccount(configValues.realm);
      const client = await this.httpService.get(clientUrl, { Authorization: 'Bearer ' + token });

      for (const role of roles) {
        const url = `${configValues.serviceAccountUrl}${configValues.realm}/clients/${client[0].id}/roles/${role.name}`;
        await this.httpService.delete(url, { Authorization: 'Bearer ' + token });
      }
      
      await this.fetchRolesAndCache(sub,token as string);

    } catch (error) {
      throw error;
    }
  }

async getUser(){
try {
  const configValues = await this.getConfigValues();
  const token = await this.cacheManager.get(configValues.cacheKey);
  const clientUrl = await this.keycloackUrlGenerator.clientsUrlServiceAccount(configValues.realm);
  const client = await this.httpService.get(clientUrl, { Authorization: 'Bearer ' + token });

  const getUser = await this.keycloackUrlGenerator.getUserByRealm(configValues.realm,client[0].id);

  const user = await this.httpService.get(getUser, { Authorization: 'Bearer ' + token });
  return user;
} catch (error) {
  throw error;
}
}


  private async getConfigValues() {
    const realm = await this.configService.get('KEYCLOAK_REALM');
    const serviceAccount = await this.configService.get('SERVICE_ACCOUNT');
    const serviceAccountUrl = await this.configService.get('SERVICE_ACCOUNT_URL');
    const cacheKey = `${realm}-${serviceAccount}`;

    return { realm, serviceAccount, serviceAccountUrl, cacheKey };
  }


  async fetchRoles(userId: string,authorization?:string): Promise<string[]> {
    try {
        let decodedToken;
        if (authorization) decodedToken = jwt.decode(authorization);

      const config = {
        headers: {
          'content-type': 'application/json',
          Authorization: `Bearer ` + authorization,
        },
      };


      const clientUrl = await this.keycloackUrlGenerator.clientsUrlV2(await this.configService.get('KEYCLOAK_REALM'),decodedToken?.azp);
      const client = await axios.get(clientUrl, config).then((res) => res.data);
    
      const keycloakUrl = 
      process.env.KEYCLOAK_ADMIN_URL +
      process.env.KEYCLOAK_REALM +
      '/users/' +
      userId +
      '/role-mappings' +
      '/clients/' +
      client[0].id ;


      const response = await axios.get(keycloakUrl, config).then((res) => res.data);
      const roles = response.map(role => (role.name));

      return roles;
    } catch (error) {
      throw error
    }
  }

  async fetchRolesAndCache (userId:string,token:string){
    try {
      const fetchRoles = await this.fetchRoles(userId,token);
      await this.cacheManager.set(userId, fetchRoles, 3600 );
    } catch (error) {
      throw error;
    }
  }
}
