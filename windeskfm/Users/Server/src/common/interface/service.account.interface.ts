import { Role, ServiceAccountDto } from "src/users/dto/service.account.dto";

export interface ServiceAccountInterface {

    login(data:ServiceAccountDto): Promise<any>;
    creatingRole(roles:Role[]): Promise<any>;
    deletingRole(roles:Role[]): Promise<any>;
    addRolesToUser( roles: Role[]): Promise<any>;
}