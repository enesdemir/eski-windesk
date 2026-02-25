import { HttpException, Inject, Injectable } from '@nestjs/common';
import { Neo4jService } from '@signumtte/sgnm-neo4j';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import { RelationName } from 'src/common/const/relation.name.enum';
import { ConfigService } from '@nestjs/config';
import { RoleInterface } from '../../common/interface/role.interface';
import { KeycloackUrlGenerator } from 'src/common/class/keyloack.url.generator';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';
import { CompositeSubRolesDto, RoleCreateDto } from '../dto/role.dto';
import { rolesData } from '../data';
import { UserRepository } from 'src/users/repositories/user.repository';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { UserFunctionInterface } from 'src/common/interface/user.func.interface';
import { UtilsRepoInterface } from 'src/utils/utils.interface';
import { UtilsService } from 'src/utils/service/utils.service';


/**
 * Role Repository For Database Reactions
 */
@Injectable()
export class RoleRepository implements RoleInterface {
  constructor(
    private readonly neo4jService: Neo4jService,
    private readonly configService: ConfigService,
    private readonly keycloackUrlGenerator: KeycloackUrlGenerator,
    private readonly httpService: HttpRequestHandler,
    private readonly utilsService: UtilsService,
  ) { }
  async findAll(header: any): Promise<any> {
    try {
      const { realm } = header;

      const roles = await this.neo4jService.findChildrensByLabelsAndFilters(
        [Neo4jLabelEnum.ROLES],
        { realm, isDeleted: false },
        [Neo4jLabelEnum.ROLE],
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        1,
      );

      const data = roles.map((role) => {
        role['_fields'][1].properties['id'] = role['_fields'][1].identity.low;
        return role['_fields'][1];
      });

      return data;
    } catch (error) {
      throw error;
    }
  }

  async deleteAllKeycloakRoles(header: any) {
    try {
      const { realm } = header;
      const access_token = await this.utilsService.getAdminToken();
      const clientId = await this.configService.get('CLIENT_ID');
      const url = await this.keycloackUrlGenerator.getRolesByRealm(realm, clientId);
      const roles = await this.httpService.get(url, { Authorization: `Bearer ${access_token}` });

      for (const role of roles) {
        const url = await this.keycloackUrlGenerator.deleteRoleById(realm, role.id);
        await this.httpService.delete(url, { Authorization: `Bearer ${access_token}` }).catch((err) => {
          throw err;
        });
      }
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

  async addKeycloakRoles(header) {
    try {
      const { realm } = header;
      const access_token = await this.utilsService.getAdminToken();
      const clientId = await this.configService.get('KEYCLOAK_CLIENT_ID');
      const create_role_url = await this.keycloackUrlGenerator.getRolesByClientId(header, clientId);
      const mapCompositeToSubRoleIds = {};

      for (const role of rolesData.sub) {
        const { name, description } = role;
        try {
          await this.httpService.post(create_role_url, { name, description }, { Authorization: `Bearer ${access_token}` });
        } catch (err) {
          if (err.response?.message?.response?.data?.errorMessage?.includes('Role with name')) {
            console.warn(`Sub-role "${name}" already exists. Skipping creation.`);
          } else {
            throw err;
          }
        }
        const get_role_id_url = await this.keycloackUrlGenerator.getRoleId(clientId, role.name, header);
        const subRoleId = await this.httpService.get(get_role_id_url, { Authorization: `Bearer ${access_token}` });
        for (const compositeRoleId of role.relatedCompositeRoles) {
          if (!mapCompositeToSubRoleIds[compositeRoleId]) {
            mapCompositeToSubRoleIds[compositeRoleId] = [];
          }
          mapCompositeToSubRoleIds[compositeRoleId].push(subRoleId.id);
        }
      }

      for (const role of rolesData.composite) {
        const { id, name, description } = role;
        try {
          await this.httpService.post(create_role_url, { name, description }, { Authorization: `Bearer ${access_token}` });
        } catch (err) {
          if (err.response?.message?.response?.data?.errorMessage?.includes('Role with name')) {
            console.warn(`Composite-role "${name}" already exists. Skipping creation.`);
          } else {
            throw err;
          }
        }
        const get_role_id_url = await this.keycloackUrlGenerator.getRoleId(clientId, role.name, header);
        const compositeRoleId = await this.httpService.get(get_role_id_url, { Authorization: `Bearer ${access_token}` });

        const url = await this.keycloackUrlGenerator.getAddRoleToComposite(compositeRoleId.id, header);

        const subRoleIdsOfComposite = mapCompositeToSubRoleIds[id]
          ? mapCompositeToSubRoleIds[id].map((sub) => ({ id: sub }))
          : [];
        if (subRoleIdsOfComposite.length > 0) {
          await this.httpService.post(url, subRoleIdsOfComposite, { Authorization: `Bearer ${access_token}` }).catch((err) => {
            throw err;
          });
        }
      }
      return 'ok';
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

  async getCompositeSubRoles({ compositeRoleId }: CompositeSubRolesDto, header: any) {
    try {
      //   const { } = header;
      const access_token = await this.utilsService.getAdminToken();
      const url = await this.keycloackUrlGenerator.getCompositeSubRoles(compositeRoleId, header);
      const roles = await this.httpService.get(url, { Authorization: `Bearer ${access_token}` });
      return { roles };
    } catch (error) {
      throw error;
    }
  }

  async syncKeycloakRoles(header) {
    try {
      const { realm } = header;
      const access_token = await this.utilsService.getAdminToken();
      const clientId = await this.configService.get('KEYCLOAK_CLIENT_ID');
      const create_role_url = await this.keycloackUrlGenerator.getRolesByClientId(header, clientId);
      const mapCompositeToSubRoleIds = {};

      for (const role of rolesData.sub) {
        const { name, description, relatedCompositeRoles } = role;
        const get_role_id_url = await this.keycloackUrlGenerator.getRoleId(clientId, name, header);
        let subRoleId;

        try {
          subRoleId = await this.httpService.get(get_role_id_url, { Authorization: `Bearer ${access_token}` });
        } catch (err) {
          await this.httpService.post(create_role_url, { name, description }, { Authorization: `Bearer ${access_token}` });
          subRoleId = await this.httpService.get(get_role_id_url, { Authorization: `Bearer ${access_token}` });
        }
        for (const compositeRoleId of relatedCompositeRoles) {
          if (!mapCompositeToSubRoleIds[compositeRoleId]) {
            mapCompositeToSubRoleIds[compositeRoleId] = [];
          }
          mapCompositeToSubRoleIds[compositeRoleId].push(subRoleId.id);
        }
      }

      for (const role of rolesData.composite) {
        const { id, name, description } = role;
        const get_role_id_url = await this.keycloackUrlGenerator.getRoleId(clientId, name, header);
        let compositeRoleId;

        try {
          compositeRoleId = await this.httpService.get(get_role_id_url, { Authorization: `Bearer ${access_token}` });
        } catch (err) {
          await this.httpService.post(create_role_url, { name, description }, { Authorization: `Bearer ${access_token}` });
          compositeRoleId = await this.httpService.get(get_role_id_url, { Authorization: `Bearer ${access_token}` });
        }

        const url = await this.keycloackUrlGenerator.getAddRoleToComposite(compositeRoleId.id, header);
        const subRoleIdsOfComposite = mapCompositeToSubRoleIds[id]
          ? mapCompositeToSubRoleIds[id].map((sub) => ({ id: sub }))
          : [];


        const existingSubRoles = await this.httpService.get(
          await this.keycloackUrlGenerator.getCompositeSubRoles(compositeRoleId.id, header),
          { Authorization: `Bearer ${access_token}` }
        );


        const subRoleIdsToKeep = new Set(subRoleIdsOfComposite.map(r => r.id));
        const rolesToRemove = existingSubRoles.filter(
          role => !subRoleIdsToKeep.has(role.id)
        ).map(({ id }) => ({ id }))


        if (rolesToRemove.length > 0) {
          const deleteUrl = await this.keycloackUrlGenerator.getRemoveCompositeRolesUrl(compositeRoleId.id, header);
          await this.httpService.delete(url, { Authorization: `Bearer ${access_token}` }, rolesToRemove);
        }

        if (subRoleIdsOfComposite.length > 0) {
          await this.httpService.post(url, subRoleIdsOfComposite, { Authorization: `Bearer ${access_token}` });
        }
      }

      return 'ok';
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

}
