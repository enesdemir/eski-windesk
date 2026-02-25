import { Inject, Injectable } from '@nestjs/common';
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Cache } from 'cache-manager'; 
import { ConfigService } from '@nestjs/config';
@Injectable()
export class CacheService {
  constructor(
    private readonly configService: ConfigService,
    @Inject(CACHE_MANAGER) private cacheService: Cache
  ) {}

  async get(endPointName:string,userId:string,...rest:string[]) {

  const data = await this.cacheService.get(`${await this.configService.get('MS-NAME')}/${endPointName}/${userId}/${rest.join('/')}`);
   return data;
  }
 
  async set(value,endPointName:string,userId:string,restKeys:string[],ttl?:number) {
    await this.cacheService.set(`${await this.configService.get('MS-NAME')}/${endPointName}/${userId}/${restKeys.join('/')}`,value,{ttl} as any);

  }
}
