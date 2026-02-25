import { Inject, Injectable, OnModuleInit } from '@nestjs/common';
import { UtilsRepoInterface } from '../utils.interface';
import { ConfigService } from '@nestjs/config';
import { OgmService } from 'src/ogm/ogm.service';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import axios from 'axios';
import { Cache } from 'cache-manager';
const querystring = require('querystring');

@Injectable()
export class UtilsRepository implements UtilsRepoInterface {
  constructor(@Inject(CACHE_MANAGER) private cacheManager: Cache, private readonly configService: ConfigService) {}
  async getAdminToken(): Promise<string> {
    try {
      let access_token;
      const token = await this.cacheManager.get('ADM-TKN');
      if (!token) {
        const keycloakUrl = await this.configService.get('KEYCLOAK_URL');
        //   const realm = await this.configService.get('KEYCLOAK_REALM');
        //     const tokenUrl = `${keycloakUrl}/realms/${realm}/protocol/openid-connect/token`;
        const tokenUrl = `${keycloakUrl}/realms/master/protocol/openid-connect/token`;

        const data = querystring.stringify({
          grant_type: 'password',
          client_id: 'admin-cli',
          username: await this.configService.get('KEYCLOAK_ADMIN_USERNAME'),
          password: await this.configService.get('KEYCLOAK_ADMIN_PASSWORD'),
        });

        const response = await axios.post(tokenUrl, data, {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
          },
        });

        access_token = response.data.access_token;
        await this.cacheManager.set('ADM-TKN', access_token, { ttl: 15 });
      } else {
        access_token = token;
      }
      return access_token;
    } catch (error) {
      console.error('Keycloak admin login error:', error.message);
      throw new Error('Keycloak admin authentication failed');
    }
  }
}
