import { assignDtoPropToEntity, Neo4jService } from '@signumtte/sgnm-neo4j/dist';
import { RelationDirection } from '@signumtte/sgnm-neo4j/dist/constant/relation.direction.enum';
import { generateUuid } from 'src/common/baseobject/base.virtual.node.object';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import { RelationName } from 'src/common/const/relation.name.enum';
import { Injectable } from '@nestjs/common';
import { User } from './entities/user.entity';
import { UserService } from '../users/services/users.service';
import { CreateUserDto, DateFormat } from 'src/users/dto/create-user.dto';
import { KeycloackUrlGenerator } from 'src/common/class/keyloack.url.generator';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';
import { ConfigService } from '@nestjs/config';
import { UtilsService } from 'src/utils/service/utils.service';

@Injectable()
export class OrganizationService {
  constructor(
    private readonly neo4jService: Neo4jService, 
    private readonly userService: UserService,
    private readonly keycloackUrlGenerator: KeycloackUrlGenerator,
    private readonly httpService: HttpRequestHandler,
    private readonly configService: ConfigService,
    private readonly utilsService: UtilsService
  ) {}

  async createFacility(realm: string) {
    try {
      const realmUniqness = await this.neo4jService.findByLabelAndFilters(['Root'], { realm });

      if (realmUniqness.length > 0) {
        return 'cannot add node';
      }

      const user = new User();
      user.realm = realm;

      const users = new User();
      users.realm = realm;

      const groups = new User();
      groups.realm = realm;

      const cronJobs = new User();
      cronJobs.realm = realm;

      const decisionModelNotations = new User();
      decisionModelNotations.realm = realm;

      const roles = new User();
      roles.realm = realm;

      const organizationInfo = {
        name: realm,
      };
      const usersInfo = {
        name: realm + 'Users',
      };
      const groupsInfo = {
        name: realm + 'Groups',
      };
      const cronJobsInfo = {
        name: realm + 'CronJobs',
      };

      const decisionModelNotationsInfo = {
        name: realm + 'DecisionModelNotations',
      };

      const rolesInfo = {
        name: realm + 'Roles',
      };

      const classification = new User();
      classification.realm = realm;

      const languageMain = new User();
      languageMain.realm = realm;

      const employeeMain = new User();
      employeeMain.realm = realm;

      const classificationInfo = {
        name: realm + 'Classification',
      };
      const languageMainInfo = {
        name: realm + 'LanguageMain',
      };

      const employeeMainInfo = {
        name: realm + 'EmployeeMain',
      };

      const finalClassificationObject = assignDtoPropToEntity(classification, classificationInfo);
      const finalLanguageMainObject = assignDtoPropToEntity(languageMain, languageMainInfo);
      const finalEmployeeMainObject = assignDtoPropToEntity(employeeMain, employeeMainInfo);

      const finalOrganizationObject = assignDtoPropToEntity(user, organizationInfo);
      const finalUsersObject = assignDtoPropToEntity(users, usersInfo);
      const finalGroupsObject = assignDtoPropToEntity(groups, groupsInfo);
      const finalCronJobsObject = assignDtoPropToEntity(cronJobs, cronJobsInfo);
      const finalDecisionModelNotationsObject = assignDtoPropToEntity(
        decisionModelNotations,
        decisionModelNotationsInfo,
      );
      const rolesObject = assignDtoPropToEntity(roles, rolesInfo);

      //create  node with multi or single label
      const organizationNode = await this.neo4jService.createNode(finalOrganizationObject, [Neo4jLabelEnum.ROOT]);
      const usersNode = await this.neo4jService.createNode(finalUsersObject, [Neo4jLabelEnum.USERS]);
      const groupsNode = await this.neo4jService.createNode(finalGroupsObject, [Neo4jLabelEnum.GROUPS]);
      const cronJobsNode = await this.neo4jService.createNode(finalCronJobsObject, ['CronJobs']);
      const rolesNode = await this.neo4jService.createNode(rolesObject, ['Roles']);
      const mainRolesNode = await this.neo4jService.createNode(rolesObject, ['MainRolesNode']);
      const compositeRolesNode = await this.neo4jService.createNode(rolesObject, ['CompositeRolesNode']);

      const decisionModelNotationsNode = await this.neo4jService.createNode(finalDecisionModelNotationsObject, [
        'DecisionModelNotations',
      ]);

      const classificationNode = await this.neo4jService.createNode(finalClassificationObject, [
        Neo4jLabelEnum.CLASSIFICATION,
      ]);
      const languageMainNode = await this.neo4jService.createNode(finalLanguageMainObject, [
        Neo4jLabelEnum.LANGUAGE_MAIN,
      ]);
      const employeeMainNode = await this.neo4jService.createNode(finalEmployeeMainObject, [
        Neo4jLabelEnum.EMPLOYEE_MAIN,
      ]);

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        organizationNode.identity.low,
        organizationNode.labels,
        { isDeleted: false },
        cronJobsNode.identity.low,
        cronJobsNode.labels,
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        RelationDirection.RIGHT,
      );
      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        organizationNode.identity.low,
        organizationNode.labels,
        { isDeleted: false },
        usersNode.identity.low,
        usersNode.labels,
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        RelationDirection.RIGHT,
      );
      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        organizationNode.identity.low,
        organizationNode.labels,
        { isDeleted: false },
        groupsNode.identity.low,
        groupsNode.labels,
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        RelationDirection.RIGHT,
      );

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        organizationNode.identity.low,
        organizationNode.labels,
        { isDeleted: false },
        decisionModelNotationsNode.identity.low,
        decisionModelNotationsNode.labels,
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        RelationDirection.RIGHT,
      );

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        organizationNode.identity.low,
        organizationNode.labels,
        { isDeleted: false },
        rolesNode.identity.low,
        rolesNode.labels,
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        RelationDirection.RIGHT,
      );

      //note for main roles node
      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        organizationNode.identity.low,
        organizationNode.labels,
        { isDeleted: false },
        mainRolesNode.identity.low,
        mainRolesNode.labels,
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        RelationDirection.RIGHT,
      );

      //note for composite roles node
      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        organizationNode.identity.low,
        organizationNode.labels,
        { isDeleted: false },
        compositeRolesNode.identity.low,
        compositeRolesNode.labels,
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        RelationDirection.RIGHT,
      );

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        organizationNode.identity.low,
        organizationNode.labels,
        { isDeleted: false },
        classificationNode.identity.low,
        classificationNode.labels,
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        RelationDirection.RIGHT,
      );
      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        organizationNode.identity.low,
        organizationNode.labels,
        { isDeleted: false },
        languageMainNode.identity.low,
        languageMainNode.labels,
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        RelationDirection.RIGHT,
      );
      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        organizationNode.identity.low,
        organizationNode.labels,
        { isDeleted: false },
        employeeMainNode.identity.low,
        employeeMainNode.labels,
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        RelationDirection.RIGHT,
      );

      const infraFirstLevelChildren = await this.neo4jService.findChildrensByLabelsOneLevel(
        ['Infra'],
        { realm: 'Signum' },
        [],
        {},
      );

      infraFirstLevelChildren.map(async (node) => {
        const replicableNodes = await this.neo4jService.findChildrensByIdAndFilters(
          node.get('children').identity.low,
          node.get('children').labels,
          { isDeleted: false },
          [],
          { canCopied: true, isRoot: true },
          RelationName.PARENT_OF,
          { isDeleted: false },
          1,
        );
        replicableNodes.forEach((element) => {
          console.log(element);
        });

        //target realm node(Classification,Types)
        const targetRealmNode = await this.neo4jService.findByLabelAndFilters(node.get('children').labels, { realm });

        replicableNodes.map(async (replicableNode) => {
          console.log(replicableNode.get('children'));
          replicableNode.get('children').properties.realm = realm;
          const key = generateUuid();
          replicableNode.get('children').properties.key = key;
          const createdNodes = await this.neo4jService.createNode(
            replicableNode.get('children').properties,
            replicableNode.get('children').labels,
          );

          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
            targetRealmNode[0].get('n').identity.low,
            targetRealmNode[0].get('n').labels,
            { isDeleted: false },
            createdNodes.identity.low,
            createdNodes.labels,
            { isDeleted: false },
            RelationName.PARENT_OF,
            { isDeleted: false },
            RelationDirection.RIGHT,
          );
          console.log(replicableNode.get('children').labels);

          const root = await this.neo4jService.findByLabelAndFilters(replicableNode.get('children').labels, {
            realm: 'Signum',
          });

          const targetRoot = await this.neo4jService.findByLabelAndFilters(replicableNode.get('children').labels, {
            realm,
          });

          await this.neo4jService.copySubGrapFromOneNodeToAnotherById(
            root[0].get('n').identity.low,
            targetRoot[0].get('n').identity.low,
            'PARENT_OF',
          );

          const replicableNodesChilds = await this.neo4jService.findChildrensByLabelsAndFilters(
            createdNodes.labels,
            { realm, isDeleted: false },
            [],
            { isDeleted: false },
            RelationName.PARENT_OF,
            { isDeleted: false },
            '',
          );

          if (replicableNodesChilds.length) {
            replicableNodesChilds.map(async (node) => {
              const key = generateUuid();

              // await this.neo4jService.updateByIdAndFilter(node.get('children').identity.low, {}, [], { key });
              await this.neo4jService.updateByIdAndFilter(
                node.get('children').identity.low,
                node.get('children').labels,
                { isDeleted: false },
                [],
                { key },
              );
            });
          }
        });
      });
    } catch (e) {
      console.log(e);
      throw e;
    }
  }

  //Sıfırdan yaratmalarda yukarıdaki fonksiyonun çalıştırılması yeterli olacaktır.
  async createFacility1(realm: string) {
    try {
      const realmUniqness = await this.neo4jService.findByLabelAndFilters(['Root'], { realm });

      if (realmUniqness.length == 0) {
        return 'real root node not found';
      }

      const organizationNode = realmUniqness[0]?.get('n');

      const classification = new User();
      classification.realm = realm;

      const languageMain = new User();
      languageMain.realm = realm;

      const employeeMain = new User();
      employeeMain.realm = realm;

      const classificationInfo = {
        name: realm + 'Classification',
      };
      const languageMainInfo = {
        name: realm + 'LanguageMain',
      };

      const employeeMainInfo = {
        name: realm + 'EmployeeMain',
      };

      const finalClassificationObject = assignDtoPropToEntity(classification, classificationInfo);
      const finalLanguageMainObject = assignDtoPropToEntity(languageMain, languageMainInfo);
      const finalEmployeeMainObject = assignDtoPropToEntity(employeeMain, employeeMainInfo);

      //create  node with multi or single label

      const classificationNode = await this.neo4jService.createNode(finalClassificationObject, [
        Neo4jLabelEnum.CLASSIFICATION,
      ]);
      const languageMainNode = await this.neo4jService.createNode(finalLanguageMainObject, [
        Neo4jLabelEnum.LANGUAGE_MAIN,
      ]);
      const employeeMainNode = await this.neo4jService.createNode(finalEmployeeMainObject, [
        Neo4jLabelEnum.EMPLOYEE_MAIN,
      ]);

      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        organizationNode.identity.low,
        organizationNode.labels,
        { isDeleted: false },
        classificationNode.identity.low,
        classificationNode.labels,
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        RelationDirection.RIGHT,
      );
      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        organizationNode.identity.low,
        organizationNode.labels,
        { isDeleted: false },
        languageMainNode.identity.low,
        languageMainNode.labels,
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        RelationDirection.RIGHT,
      );
      await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
        organizationNode.identity.low,
        organizationNode.labels,
        { isDeleted: false },
        employeeMainNode.identity.low,
        employeeMainNode.labels,
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        RelationDirection.RIGHT,
      );

      const infraFirstLevelChildren = [];
      const infraFirstLevelChildren1 = await this.neo4jService.findChildrensByLabelsAndFilters(
        ['Infra'],
        { realm: 'Signum' },
        [],
        { name: 'Classification' },
        RelationName.PARENT_OF,
        { isDeleted: false },
        1,
        false,
      );
      infraFirstLevelChildren.push(infraFirstLevelChildren1[0]);
      const infraFirstLevelChildren2 = await this.neo4jService.findChildrensByLabelsAndFilters(
        ['Infra'],
        { realm: 'Signum' },
        [],
        { name: 'Languages' },
        RelationName.PARENT_OF,
        { isDeleted: false },
        1,
        false,
      );
      infraFirstLevelChildren.push(infraFirstLevelChildren2[0]);
      const infraFirstLevelChildren3 = await this.neo4jService.findChildrensByLabelsAndFilters(
        ['Infra'],
        { realm: 'Signum' },
        [],
        { name: 'EmployeeMain' },
        RelationName.PARENT_OF,
        { isDeleted: false },
        1,
        false,
      );
      infraFirstLevelChildren.push(infraFirstLevelChildren3[0]);

      infraFirstLevelChildren.map(async (node) => {
        const replicableNodes = await this.neo4jService.findChildrensByIdAndFilters(
          node.get('children').identity.low,
          node.get('children').labels,
          { isDeleted: false },
          [],
          { canCopied: true, isRoot: true },
          RelationName.PARENT_OF,
          { isDeleted: false },
          1,
        );
        replicableNodes.forEach((element) => {
          console.log(element);
        });
        infraFirstLevelChildren.push(infraFirstLevelChildren3[0]);

        //target realm node(Classification,Types)
        const targetRealmNode = await this.neo4jService.findByLabelAndFilters(node.get('children').labels, { realm });

        replicableNodes.map(async (replicableNode) => {
          console.log(replicableNode.get('children'));
          replicableNode.get('children').properties.realm = realm;
          const key = generateUuid();
          replicableNode.get('children').properties.key = key;
          const createdNodes = await this.neo4jService.createNode(
            replicableNode.get('children').properties,
            replicableNode.get('children').labels,
          );

          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
            targetRealmNode[0].get('n').identity.low,
            targetRealmNode[0].get('n').labels,
            { isDeleted: false },
            createdNodes.identity.low,
            createdNodes.labels,
            { isDeleted: false },
            RelationName.PARENT_OF,
            { isDeleted: false },
            RelationDirection.RIGHT,
          );
          console.log(replicableNode.get('children').labels);

          const root = await this.neo4jService.findByLabelAndFilters(replicableNode.get('children').labels, {
            realm: 'Signum',
          });

          const targetRoot = await this.neo4jService.findByLabelAndFilters(replicableNode.get('children').labels, {
            realm,
          });

          await this.neo4jService.copySubGrapFromOneNodeToAnotherById(
            root[0].get('n').identity.low,
            targetRoot[0].get('n').identity.low,
            'PARENT_OF',
          );

          const replicableNodesChilds = await this.neo4jService.findChildrensByLabelsAndFilters(
            createdNodes.labels,
            { realm, isDeleted: false },
            [],
            { isDeleted: false },
            RelationName.PARENT_OF,
            { isDeleted: false },
            '',
          );

          if (replicableNodesChilds.length) {
            replicableNodesChilds.map(async (node) => {
              const key = generateUuid();

              // await this.neo4jService.updateByIdAndFilter(node.get('children').identity.low, {}, [], { key });
              await this.neo4jService.updateByIdAndFilter(
                node.get('children').identity.low,
                node.get('children').labels,
                { isDeleted: false },
                [],
                { key },
              );
            });
          }
        });
      });
    } catch (e) {
      console.log(e);
      throw e;
    }
  }

  async createAdminUsers(realm: string) {
    try {
      // Define the admin users to create
      const adminUsers = [
        {
          username: 'systemuser1',
          firstName: 'System',
          lastName: 'User1',
          email: 'systemuser1@signumtte.com',
          password: 'systemuser1'
        },
        {
          username: 'systemuser2',
          firstName: 'System',
          lastName: 'User2',
          email: 'systemuser2@signumtte.com',
          password: 'systemuser2'
        },
        {
          username: 'workorderuser',
          firstName: 'Work Order',
          lastName: 'User',
          email: 'workorderuser@signumtte.com',
          password: 'workorderuser'
        }
      ];
      
      const createdUsers = [];
      
      // Get admin token for Keycloak operations
      const access_token = await this.utilsService.getAdminToken();
      
      // Create each admin user
      for (const adminUserData of adminUsers) {
        const adminUser = new CreateUserDto();
        adminUser.username = adminUserData.username;
        adminUser.firstName = adminUserData.firstName;
        adminUser.lastName = adminUserData.lastName;
        adminUser.email = adminUserData.email;
        adminUser.credentials = [
          {
            type: 'password',
            value: adminUserData.password,
            temporary: false,
          },
        ];
        adminUser.language = 'en';
        adminUser.timeZone = 'Europe/Istanbul';
        adminUser.dateFormat = DateFormat.Format_1;
        adminUser.title = "Admin";
        
        console.log(`Creating admin user: ${adminUser.username}`);
        
        // Create the admin user
        const createdUser = await this.userService.create(adminUser, { realm });
        createdUsers.push(createdUser);
        
        // Get user ID by searching for the created user
        const usersUrl = await this.keycloackUrlGenerator.usersUrl(realm);
        const users = await this.httpService.get(`${usersUrl}?username=${adminUser.username}&exact=true`, { 
          Authorization: `Bearer ${access_token}` 
        });
        
        if (!users || users.length === 0) {
          console.log(`Created user ${adminUser.username} not found in Keycloak, skipping role assignments`);
          continue;
        }
        
                const userId = users[0].id;
        
        // 1. Get and assign all roles from KEYCLOAK_CLIENT_ID in current realm
        const clientUrl = await this.keycloackUrlGenerator.clientsUrl(realm);
        const clients = await this.httpService.get(clientUrl, { Authorization: `Bearer ${access_token}` });
        
        if (clients && clients.length > 0) {
          const clientId = clients[0].id;
          
          // Get all roles from the KEYCLOAK_CLIENT_ID
          const getAllRolesUrl = await this.keycloackUrlGenerator.rolesUrlWithSearchString(realm, clientId);
          const allRoles = await this.httpService.get(getAllRolesUrl, { Authorization: `Bearer ${access_token}` });
          
          if (allRoles && allRoles.length > 0) {
            // Format roles for assignment (only need id and name)
            const rolesToAssign = allRoles.map(role => ({
              id: role.id,
              name: role.name
            }));
            
            // Assign all roles to the admin user
            const addRolesUrl = await this.keycloackUrlGenerator.addRolesToUserUrl(realm, userId, clientId);
            await this.httpService.post(addRolesUrl, rolesToAssign, { Authorization: `Bearer ${access_token}` });
            
            console.log(`Successfully assigned ${rolesToAssign.length} roles from KEYCLOAK_CLIENT_ID to admin user ${adminUser.username}`);
          }
        }

        // 2. Assign realm-level roles to the user
        try {
          const realmRolesUrl = `${await this.configService.get('KEYCLOAK_ADMIN_URL')}${realm}/roles`;
          const realmRoles = await this.httpService.get(realmRolesUrl, { Authorization: `Bearer ${access_token}` });
          
          if (realmRoles && realmRoles.length > 0) {
            // Get all realm roles for assignment
            const rolesToAssign = realmRoles.map(role => ({
              id: role.id,
              name: role.name
            }));
            
            const realmRolesAssignUrl = `${await this.configService.get('KEYCLOAK_ADMIN_URL')}${realm}/users/${userId}/role-mappings/realm`;
            await this.httpService.post(realmRolesAssignUrl, rolesToAssign, { Authorization: `Bearer ${access_token}` });
            
            console.log(`Successfully assigned ${rolesToAssign.length} realm roles to admin user ${adminUser.username}`);
          }
        } catch (error) {
          console.log(`Error assigning realm roles to ${adminUser.username}:`, error.message);
        }

        // 3. Get and assign all roles from realm-management client in current realm
        try {
          const realmManagementClientUrl = `${await this.configService.get('KEYCLOAK_ADMIN_URL')}${realm}/clients?clientId=realm-management&exact=true`;
          const realmManagementClients = await this.httpService.get(realmManagementClientUrl, { Authorization: `Bearer ${access_token}` });
          
          if (realmManagementClients && realmManagementClients.length > 0) {
            const realmManagementClientId = realmManagementClients[0].id;
            
            // Get all roles from realm-management client
            const realmManagementRolesUrl = `${await this.configService.get('KEYCLOAK_ADMIN_URL')}${realm}/clients/${realmManagementClientId}/roles`;
            const realmManagementRoles = await this.httpService.get(realmManagementRolesUrl, { Authorization: `Bearer ${access_token}` });
            
            if (realmManagementRoles && realmManagementRoles.length > 0) {
              const realmManagementRolesToAssign = realmManagementRoles.map(role => ({
                id: role.id,
                name: role.name
              }));
              
              // Assign realm-management client roles to the admin user
              const addRealmManagementRolesUrl = await this.keycloackUrlGenerator.addRolesToUserUrl(realm, userId, realmManagementClientId);
              await this.httpService.post(addRealmManagementRolesUrl, realmManagementRolesToAssign, { Authorization: `Bearer ${access_token}` });
              
              console.log(`Successfully assigned ${realmManagementRolesToAssign.length} roles from realm-management client to admin user ${adminUser.username}`);
            }
          }
        } catch (error) {
          console.log(`Error assigning realm-management client roles to ${adminUser.username}:`, error.message);
        }

        // 4. Get and assign all roles from account client in current realm
        try {
          const accountClientUrl = `${await this.configService.get('KEYCLOAK_ADMIN_URL')}${realm}/clients?clientId=account&exact=true`;
          const accountClients = await this.httpService.get(accountClientUrl, { Authorization: `Bearer ${access_token}` });
          
          if (accountClients && accountClients.length > 0) {
            const accountClientId = accountClients[0].id;
            
            // Get all roles from account client
            const accountRolesUrl = `${await this.configService.get('KEYCLOAK_ADMIN_URL')}${realm}/clients/${accountClientId}/roles`;
            const accountRoles = await this.httpService.get(accountRolesUrl, { Authorization: `Bearer ${access_token}` });
            
            if (accountRoles && accountRoles.length > 0) {
              const accountRolesToAssign = accountRoles.map(role => ({
                id: role.id,
                name: role.name
              }));
              
              // Assign account client roles to the admin user
              const addAccountRolesUrl = await this.keycloackUrlGenerator.addRolesToUserUrl(realm, userId, accountClientId);
              await this.httpService.post(addAccountRolesUrl, accountRolesToAssign, { Authorization: `Bearer ${access_token}` });
              
              console.log(`Successfully assigned ${accountRolesToAssign.length} roles from account client to admin user ${adminUser.username}`);
            }
          }
        } catch (error) {
          console.log(`Error assigning account client roles to ${adminUser.username}:`, error.message);
        }

        console.log(`Successfully created and configured admin user: ${adminUser.username}`);
      }
      
      return createdUsers;
    } catch (e) {
      console.log(e);
      throw e;
    }
  }
}
