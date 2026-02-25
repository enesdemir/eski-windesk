import { Inject, Injectable } from "@nestjs/common";
import { RepositoryEnums } from "src/common/const/repository.enum";
import { ServiceAccountInterface } from "src/common/interface/service.account.interface";
import { RedisService } from "src/redis/service/redis.service";
import { Role, ServiceAccountDto } from "../dto/service.account.dto";




@Injectable()
export class ServiceAccountService {
  /**
   * Get serviceAccountRepository instance from BaseInterfaceRepository
   * @param {ServiceAccountInterface} ServiceAccountInterface
   */
  constructor(
    @Inject(RepositoryEnums.SERVICE_ACCOUNT)
    private readonly serviceAccountRepository: ServiceAccountInterface,
    @Inject(RedisService) private readonly redisService:RedisService
  ) {}


  login(data:ServiceAccountDto): Promise<any> {
    return this.serviceAccountRepository.login(data);
  }

  creatingRole(roles:Role[]){
    return this.serviceAccountRepository.creatingRole(roles);
  }

  addRolesToUser(roles:Role[]){
    return this.serviceAccountRepository.addRolesToUser( roles);
  }

  deletingRole (roles:Role[]){
    return this.serviceAccountRepository.deletingRole(roles);
  }
}