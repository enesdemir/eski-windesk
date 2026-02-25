import { RoleCreateDto } from "src/role/dto/role.dto";


export interface RoleInterface {
    findAll(header);

    deleteAllKeycloakRoles(header);
    addKeycloakRoles(data: RoleCreateDto, header);

    syncKeycloakRoles(header);
}