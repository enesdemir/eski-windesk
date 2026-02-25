/* eslint-disable @typescript-eslint/no-unused-vars */
import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { HttpException, Inject, Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SchedulerRegistry } from '@nestjs/schedule';
import { Neo4jService } from '@signumtte/sgnm-neo4j/dist';
import { Cache } from 'cache-manager';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';
import { KeycloackUrlGenerator } from 'src/common/class/keyloack.url.generator';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import { RelationName } from 'src/common/const/relation.name.enum';
import { DateFormat } from 'src/users/dto/create-user.dto';
import { UserForNeo4j } from 'src/users/entities/user.entity';
import { UserService } from 'src/users/services/users.service';
import { CronRepoInterface } from './cron.interface';

const querystring = require('querystring');
// eslint-disable-next-line @typescript-eslint/no-var-requires
const CronJob = require('cron').CronJob;
// eslint-disable-next-line @typescript-eslint/no-var-requires
const moment = require('moment');

import { AscendingEnum } from '@signumtte/sgnm-neo4j/dist/constant/pagination.enum';
import { ServiceAccountService } from 'src/users/services/service.account.service';
import { UtilsService } from 'src/utils/service/utils.service';
@Injectable()
export class CronRepository implements CronRepoInterface {
  constructor(
    private readonly neo4jService: Neo4jService,
    private readonly httpService: HttpRequestHandler,
    private readonly configService: ConfigService,
    private readonly keyclockUrlGenerator: KeycloackUrlGenerator,
    private schedulerRegistry: SchedulerRegistry,
    private keycloackUrlGenerator: KeycloackUrlGenerator,
    private readonly serviceAccountService: ServiceAccountService,
    private readonly userService: UserService,


    @Inject(CACHE_MANAGER)
    private cacheManager: Cache,
    private readonly utilsService: UtilsService,
  ) { }

  private logger = new Logger(CronRepository.name);

    async dropDbConnections() {
      // if(process.env.FEATURE_FLAG_CUSTOMER !== 'Al-Hakeem') return 
      const connections = await this.neo4jService.read(`CALL dbms.listConnections()`);
      console.log('Active connections:', connections.length);

      const connectionIds = connections.records.map((conn: any) => conn?._fields[0]);
      console.log('Connection IDs:', connectionIds);

      if (connectionIds.length > 0) {
        await Promise.all(
          connectionIds.map(async (id: any) => {
            await this.neo4jService.write(`CALL dbms.killConnection('${id}')`);
          }),
        );
        console.log('Connections killed.');
      } else {
        console.log('No active connections to kill.');
      }
      const activeConnections = await this.neo4jService.read(`CALL dbms.listConnections()`);
      console.log('Active connections after killing:', activeConnections.records.length);
    }

  addNewJob(jobName: string, time: string) {
    const job = new CronJob(`${time} * * * * *`, () => {
      console.log(`time (${time}) for job ${jobName} to run!`);
    });

    this.schedulerRegistry.addCronJob(jobName, job);
    job.start();

    console.log(`Job ${jobName} added for every ${time} seconds`);
  }

  stopCronJob(jobName: string) {
    const job = this.schedulerRegistry.getCronJob(jobName);

    console.log(job.lastDate());
  }
  //@Cron('* * * * * *')
  getCronJobs() {
    const jobs = this.schedulerRegistry.getCronJobs();
    // diff between dates
    const date = '2022-12-23 10:00:28';
    const start = moment(date, 'YYYY-MM-DD');
    const end = moment('2019-03-15 10:00:28', 'YYYY-MM-DD');

    console.log(moment.duration(end.diff(start)).asDays());

    jobs.forEach((value, key, map) => {
      console.log('key:', key);
    });
  }

  async createUsers(offset: number = 0) {
    try {
      const realm = await this.configService.get('KEYCLOAK_REALM');
      this.logger.log(`[createUsers] Creating users for realm: ${realm}`);
      const access_token = await this.utilsService.getAdminToken();
      this.logger.log(`[createUsers] Access token: ${access_token}`);
      const url = await this.keyclockUrlGenerator.usersUrl(realm, { limit: 2000, page: 1, skip: offset * 2000, orderBy: AscendingEnum.ASCENDING });
      //const url = await this.keyclockUrlGenerator.usersUrl(realm);
      const users = await this.httpService.get(url, { Authorization: `Bearer ${access_token}` });
if(!users.length){
return;
}

      this.logger.log(`[createUsers] Users count: ${users.length}`);
      const loginData = await this.keyclockUrlGenerator.login(realm);
      const username = await this.configService.get('KEYCLOAK_USER');
      const password = await this.configService.get('KEYCLOAK_PASSWORD');

      const data = {
        username,
        password,
        client_id: loginData.client_id,
        client_secret: loginData.client_secret,
        grant_type: 'password',
      };

      const data2 = querystring.stringify(data);
      const headers = { 'content-type': 'application/x-www-form-urlencoded' };
      this.logger.log(`[createUsers] Login data: ${data2}`);
      const loginResponse = await this.httpService.post(loginData.url, data2, headers);
      const authorization = 'Bearer ' + loginResponse.access_token;

      this.logger.log(`[createUsers] Login response: ${JSON.stringify(loginResponse)}`);


      let usersNode;
      try {
        usersNode = await this.neo4jService.findChildrensByLabelsAndFilters(
        ['Root'],
        { isDeleted: false, realm },
        ['Users'],
        { realm },
        RelationName.PARENT_OF,
        {},
        1,
      );
      }
      catch(e1) {
        this.logger.error(`[createUsers] User main node not found: ${e1}`);
        return
      }

      this.logger.log(`[createUsers] Users node: ${JSON.stringify(usersNode)}`);
      
      if (!usersNode || usersNode?.length == 0) {
        this.logger.error(`[createUsers] Users node not found`);
        return
      }

      // for (let i = 0; i < users.length; i++) {
      for (let i  in  users) {
        //await new Promise(resolve => setTimeout(resolve, Math.floor(Math.random() * (500 - 50 + 1)) + 50));
        this.logger.log(`[createUsers] For loop User: ${JSON.stringify(users[i])}`);

        if (!users[i]?.id || !users[i]?.username) {
          this.logger.error(`[createUsers] User id or username is missing: ${JSON.stringify(users[i])}`);
          continue
        }

        if (!users[i]?.email || !users[i]?.firstName || !users[i]?.lastName) {
          this.logger.warn(`[createUsers] Some fields are missing: ${JSON.stringify(users[i])}`);
        }

        const userForNeo = await this.neo4jService.findChildrensByIdAndFilters(
          usersNode[0].get('children').identity.low,
          usersNode[0].get('children').labels,
          {},
          ['User'],
          { referenceId: users[i]?.id },
          RelationName.PARENT_OF,
          {},
          1,
        );
        this.logger.log(`[createUsers] User for neo: ${JSON.stringify(userForNeo)}`);

        const kid = users[i].id;
        const username = users[i].username;
        const lastName = users[i]?.lastName ?? '';
        const firstName = users[i]?.firstName ?? '';
        const email = users[i]?.email ?? '';
        const enabled = users[i]?.enabled ?? true;

        if (userForNeo.length) {
          // update existing user
          const existingUser = userForNeo[0].get('children').properties;
          if (
            existingUser.firstName !== firstName ||
            existingUser.lastName !== lastName ||
            existingUser.email !== email ||
            existingUser.isActive !== enabled ||
            existingUser.isDeleted === true
          ) {
            await this.neo4jService.updateByIdAndFilter(
              userForNeo[0].get('children').identity.low,
              userForNeo[0].get('children').labels,
              {},
              [],
              {
                firstName: firstName ? firstName : '',
                lastName: lastName ? lastName : '',
                email: email ? email : '',
                isActive: enabled,
                isDeleted: false
              },
            );
          }
        } else {
          const userEntity = new UserForNeo4j();
          userEntity['referenceId'] = kid;
          userEntity['lastName'] = lastName ? lastName : '';
          userEntity['firstName'] = firstName ? firstName : '';
          userEntity['username'] = username;
          userEntity['email'] = email ? email : '';
          userEntity['isActive'] = enabled;
          // userEntity['timeZone'] = moment.tz.guess();
          // userEntity['language'] = 'tr';
          // userEntity['dateFormat'] = DateFormat.Format_1;

          this.logger.log(`[createUsers] User entity: ${JSON.stringify(userEntity)}`);
        
          let user;
          try {
            user = await this.neo4jService.createNode(userEntity, ['User']);
          }
          catch(e2) {
            this.logger.error(`[createUsers] Error creating user: ${e2}`);
          }
           



         try {
          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
            usersNode[0].get('children').identity.low,
            usersNode[0].get('children').labels,
            {},
            user.identity.low,
            user.labels,
            {},
            RelationName.PARENT_OF,
            { isDeleted: false },
          );
         } 
         catch (e3) {
            this.logger.error(`[createUsers] Error adding relation: ${e3}`);
         }



          if (user) {
            const getWorkSpacesUrl = await this.configService.get('WORKSPACE_URL') + '/get/All/WorkSpaces/On/Realm'
            const workSpaces = await this.httpService.get(getWorkSpacesUrl, { authorization });
            if (workSpaces?.length == 1) {



              const setUserWorkSpaceDefaultUrl = await this.configService.get('WORKSPACE_URL')+
                `/addDefaultWorkSpace/${workSpaces?.[0]?.node?.id?.toString()}/${user?.properties?.referenceId}/true`;

              try {
                await this.httpService.post(setUserWorkSpaceDefaultUrl, {}, { authorization });
              }
              catch (error) {
                this.logger.error(`[createUsers] Error setting user workspace default: ${error}`);
              }

            }
          }




        }
      }
      await this.createUsers(offset + 1);
    } catch (error) {
      this.logger.error(`[createUsers] Error creating users: ${error}`);
      throw error;
    }
    this.logger.log(`[createUsers] Completed`);
  } 

  async deleteUsers() {
    try {
      const realm = await this.configService.get('KEYCLOAK_REALM');
      this.logger.log(`[deleteUsers] Deleting users for realm: ${realm}`);
      const access_token = await this.utilsService.getAdminToken();
      this.logger.log(`[deleteUsers] Access token: ${access_token}`);
      const url = await this.keyclockUrlGenerator.usersUrl(realm, { limit: 10000, page: 0, skip: 0, orderBy: AscendingEnum.ASCENDING });
      const usersInKeycloak = await this.httpService.get(url, { Authorization: `Bearer ${access_token}` });
      this.logger.log(`[deleteUsers] Users in keycloak: ${JSON.stringify(usersInKeycloak)}`);
      const usersNode = await this.neo4jService.findChildrensByLabelsAndFilters(
        ['Root'],
        { isDeleted: false, realm },
        ['Users'],
        { isDeleted: false, realm },
        RelationName.PARENT_OF,
        { isDeleted: false },
        1,
      );
      this.logger.log(`[deleteUsers] Users node: ${JSON.stringify(usersNode)}`);
      const usersInDB = await this.neo4jService.findChildrensByIdAndFilters(usersNode[0].get('children').identity.low, usersNode[0].get('children').labels, {}, ['User'], { isDeleted: false }, RelationName.PARENT_OF, { isDeleted: false }, 10000);
      this.logger.log(`[deleteUsers] Users in db: ${JSON.stringify(usersInDB)}`);
      const mappedUsersInDB = usersInDB.map((user) => {
        return user.get('children').properties;
      });
      this.logger.log(`[deleteUsers] Users in db: ${JSON.stringify(mappedUsersInDB)}`);
      for (let i = 0; i < mappedUsersInDB.length; i++) {
        const correspondingUser = usersInKeycloak.find((user) => user.id === mappedUsersInDB[i].referenceId);
        this.logger.log(`[deleteUsers] Corresponding user: ${JSON.stringify(correspondingUser)}`);
        if (!correspondingUser) {
          await this.neo4jService.updateByIdAndFilter(
            usersInDB[i].get('children').identity.low,
            usersInDB[i].get('children').labels,
            { isDeleted: false },
            [],
            { isDeleted: true }
          );
        }
      }

    } catch (error) {
      this.logger.error(`[deleteUsers] Error deleting users: ${error}`);
      throw error;
    }
  }

  async createMainRoles() {
    try {
      //get the credentials for getting user roles from keycloack
      //// const { authorization } = await this.handleUserLogin();
      const access_token = await this.utilsService.getAdminToken();
      const realm = await this.configService.get('KEYCLOAK_REALM');
      const clientUrl = await this.keycloackUrlGenerator.clientsUrl(realm);
      const client = await this.httpService.get(clientUrl, {
        Authorization: `Bearer ${access_token}`,
      });
      const clientId = client[0].id;

      const url = await this.configService.get('KEYCLOAK_ADMIN_URL');

      //* get the roles in keycloak
      const getUserRoles = await this.httpService.get(`${url}${realm}/clients/${clientId}/roles`, { Authorization: `Bearer ${access_token}` });

      const mainRolesNodeRootExist = await this.neo4jService.findByLabelAndFilters(['MainRolesNode'], { realm });

      const rolesRootNode = mainRolesNodeRootExist[0].get('n');

      //* get the roles in database
      const mainRolesNodeInDB = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.MAIN_ROLES_NODE], {
        realm,
        isDeleted: false,
      });

      let getMainRolesInDB = await this.neo4jService.findChildrensByIdAndFilters(
        mainRolesNodeInDB[0].get('n').identity.low,
        mainRolesNodeInDB[0].get('n').labels,
        {},
        [Neo4jLabelEnum.MAIN_ROLE],
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        1,
      );

      const mainRolesInDB = getMainRolesInDB.map((role) => {
        return role.get('children').properties;
      });

      try {
        await Promise.all(
          getUserRoles.map(async (userRole) => {
            // Find corresponding role in mainRolesInDb
            const correspondingRole = mainRolesInDB.find((roleInDB: any) => roleInDB.referenceId === userRole.id);

            // If corresponding role not found in our db create it
            if (!correspondingRole) {
              const createItemRole = await this.neo4jService.createNode(
                {
                  name: userRole?.name || '',
                  displayName: userRole?.name || '',
                  referenceId: userRole?.id || '',
                  realm: realm,
                  clientRole: userRole?.clientRole || false,
                  canDelete: false,
                  isDeleted: false,
                  isActive: true,
                },
                ['MainRole'],
              );

              await this.neo4jService.addRelations(createItemRole.identity.low, rolesRootNode.identity.low);
            } else {
              // Compare properties and update "name", "displayName" and "clientRole" properties if necessary
              if (!this.compareObjects(userRole, correspondingRole)) {
                await this.neo4jService.updateByLabelAndFilter(
                  [Neo4jLabelEnum.MAIN_ROLE],
                  { referenceId: correspondingRole?.referenceId, isDeleted: false },
                  [Neo4jLabelEnum.MAIN_ROLE],
                  { name: userRole?.name, displayName: userRole?.name, clientRole: userRole?.clientRole },
                );
              } else {
                //note role already exist
              }
            }
          }),
        );

        await Promise.all(
          mainRolesInDB.map(async (roleInDB: any) => {
            const correspondingRole = getUserRoles.find((userRole: any) => userRole.id === roleInDB.referenceId);

            const roleNodeRecord = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.MAIN_ROLE], {
              referenceId: roleInDB?.referenceId,
              isDeleted: false,
            });

            if (!correspondingRole) {
              console.log('DELETE-----------------------------');
              await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
                //delete relation between MAIN_ROLES_NODE and MAIN_ROLE
                rolesRootNode.identity.low,
                [Neo4jLabelEnum.MAIN_ROLES_NODE],
                { realm: realm, isDeleted: false },
                roleNodeRecord[0].get('n').identity.low, //MAIN_ROLE id in db
                roleNodeRecord[0].get('n').labels, //MAIN_ROLE
                { referenceId: roleInDB?.referenceId, isDeleted: false },
                RelationName.PARENT_OF,
                { isDeleted: false },
                { isDeleted: true },
              );
              await this.neo4jService.updateByLabelAndFilter(
                //delete MAIN_ROLE node
                [Neo4jLabelEnum.MAIN_ROLE],
                { referenceId: roleInDB?.referenceId, isDeleted: false },
                [Neo4jLabelEnum.MAIN_ROLE],
                { isDeleted: true },
              );
            }
          }),
        );
      } catch (error) {
        throw new HttpException(error + ' CHILD NODES COULD NOT BE ADDED', 500);
      }
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

  async createCompositeRoles() {
    try {
      //get the credentials for getting user roles from keycloack
      ////const { authorization } = await this.handleUserLogin();
      const access_token = await this.utilsService.getAdminToken();
      const realm = await this.configService.get('KEYCLOAK_REALM');
      const clientUrl = await this.keycloackUrlGenerator.clientsUrl(realm);
      const client = await this.httpService.get(clientUrl, {
        Authorization: `Bearer ${access_token}`,
      });
      const clientId = client[0].id;

      const url = await this.configService.get('KEYCLOAK_ADMIN_URL');

      //* get the roles in keycloak
      let compositeRoles = [];
      const getUserRoles = await this.httpService
        .get(`${url}${realm}/clients/${clientId}/roles`, { Authorization: `Bearer ${access_token}` })
        .then((res) => {
          compositeRoles = res.filter((role: any) => role.composite);
          console.log(
            '*----------------------------------------------',
            compositeRoles,
            '-----------------------------------',
          );
          return compositeRoles;
        })
        .catch((err) => {
          console.log(err);
          return [];
        });

      const composietRolesNodeRootExist = await this.neo4jService.findByLabelAndFilters(['CompositeRolesNode'], {
        realm,
      });

      const rolesRootNode = composietRolesNodeRootExist[0].get('n');

      //* get the roles in database
      const compositeRolesNodeInDB = await this.neo4jService.findByLabelAndFilters(
        [Neo4jLabelEnum.COMPOSITE_ROLES_NODE],
        {
          realm,
          isDeleted: false,
        },
      );

      let getCompositeRolesInDB = await this.neo4jService.findChildrensByIdAndFilters(
        compositeRolesNodeInDB[0].get('n').identity.low,
        compositeRolesNodeInDB[0].get('n').labels,
        {},
        [Neo4jLabelEnum.COMPOSITE_ROLE],
        { isDeleted: false },
        RelationName.PARENT_OF,
        { isDeleted: false },
        1,
      );

      const compositeRolesInDB = getCompositeRolesInDB.map((role) => {
        return role.get('children').properties;
      });

      try {
        await Promise.all(
          getUserRoles.map(async (userRole) => {
            // Find corresponding role in compositeRolesInDb
            const correspondingRole = compositeRolesInDB.find((roleInDB: any) => roleInDB.referenceId === userRole.id);

            // If corresponding role not found in our db create it
            if (!correspondingRole) {
              const subRolesUrl = await this.keycloackUrlGenerator.getCompositeSubRoles(userRole.id, { realm });
              const subRoles = await this.httpService.get(subRolesUrl, { Authorization: `Bearer ${access_token}` });
              const createItemRole = await this.neo4jService.createNode(
                {
                  name: userRole?.name || '',
                  displayName: userRole?.name || '',
                  referenceId: userRole?.id || '',
                  realm: realm,
                  clientRole: userRole?.clientRole || false,
                  canDelete: false,
                  isDeleted: false,
                  isActive: true,
                  description: userRole?.description || '',
                  subs: subRoles.map((subRole: any) => subRole.name),
                },
                ['CompositeRole'],
              );

              await this.neo4jService.addRelations(createItemRole.identity.low, rolesRootNode.identity.low);
            } else {
              // Compare properties and update "name", "displayName" and "clientRole" properties if necessary
              console.log(this.compareObjects(userRole, correspondingRole), '--->', userRole, correspondingRole);
              if (!this.compareObjects(userRole, correspondingRole)) {
                await this.neo4jService.updateByLabelAndFilter(
                  [Neo4jLabelEnum.COMPOSITE_ROLE],
                  { referenceId: correspondingRole?.referenceId, isDeleted: false },
                  [Neo4jLabelEnum.COMPOSITE_ROLE],
                  {
                    name: userRole?.name,
                    displayName: userRole?.name,
                    clientRole: userRole?.clientRole,
                    description: userRole?.description,
                  },
                );
              } else {
                //note role already exist
                console.log('role already exist');
              }
            }
          }),
        );

        await Promise.all(
          compositeRolesInDB.map(async (roleInDB: any) => {
            const correspondingRole = getUserRoles.find((userRole: any) => userRole.id === roleInDB.referenceId);

            const roleNodeRecord = await this.neo4jService.findByLabelAndFilters([Neo4jLabelEnum.COMPOSITE_ROLE], {
              referenceId: roleInDB?.referenceId,
              isDeleted: false,
            });

            if (!correspondingRole) {
              await this.neo4jService.updateRelationByIdWithRelationNameAndFilters(
                //delete relation between COMPOSITE_ROLES_NODE and COMPOSITE_ROLE
                rolesRootNode.identity.low,
                [Neo4jLabelEnum.COMPOSITE_ROLES_NODE],
                { realm: realm, isDeleted: false },
                roleNodeRecord[0].get('n').identity.low, //COMPOSITE_ROLE id in db
                roleNodeRecord[0].get('n').labels, //COMPOSITE_ROLE
                { referenceId: roleInDB?.referenceId, isDeleted: false },
                RelationName.PARENT_OF,
                { isDeleted: false },
                { isDeleted: true },
              );
              await this.neo4jService.updateByLabelAndFilter(
                //delete COMPOSITE_ROLE node
                [Neo4jLabelEnum.COMPOSITE_ROLE],
                { referenceId: roleInDB?.referenceId, isDeleted: false },
                [Neo4jLabelEnum.COMPOSITE_ROLE],
                { isDeleted: true },
              );
            }
          }),
        );
      } catch (error) {
        throw new HttpException(error + ' CHILD NODES COULD NOT BE ADDED', 500);
      }
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

  compareObjects(obj1: any, obj2: any) {
    return (
      obj1?.name === obj2?.name &&
      obj1?.clientRole === obj2?.clientRole &&
      obj1?.name === obj2?.displayName &&
      obj1?.description === obj2?.description
    );
  }

  async createApplicationGroups() {
    try {
      const realm = await this.configService.get('KEYCLOAK_REALM');
      const access_token = await this.utilsService.getAdminToken();
      const url = await this.keyclockUrlGenerator.groupsUrl(realm);
      let groups = await this.httpService.get(url, { Authorization: `Bearer ${access_token}` });

      groups = groups.filter((group) => {
        if (!group.name.includes('__workspace_')) {
          return group;
        }
      });

      const ApplicationGroupsNode = await this.neo4jService.findChildrensByLabelsAndFilters(
        ['Groups'],
        { isDeleted: false, realm },
        ['ApplicationGroups'],
        { isDeleted: false, realm },
        RelationName.PARENT_OF,
        { isDeleted: false },
        1,
      );

      for (let index = 0; index < groups.length; index++) {
        const applicationGroupForNeo = await this.neo4jService.findChildrensByIdAndFilters(
          ApplicationGroupsNode[0].get('children').identity.low,
          ApplicationGroupsNode[0].get('children').labels,
          {},
          ['ApplicationGroup'],
          { isDeleted: false, referenceId: groups[index].id },
          RelationName.PARENT_OF,
          { isDeleted: false },
          1,
        );

        if (!applicationGroupForNeo.length) {
          let groupForNeo4j = new UserForNeo4j();
          groupForNeo4j['referenceId'] = groups[index].id;
          groupForNeo4j['name'] = groups[index].name;
          //let groupObject = assignDtoPropToEntity(groupForNeo4j, { referenceId: group.id, name: group.name });

          let applicationGroup = await this.neo4jService.createNode(groupForNeo4j, ['ApplicationGroup']);

          await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
            ApplicationGroupsNode[0]['_fields'][1].identity.low,
            ApplicationGroupsNode[0]['_fields'][1].labels,
            {},
            applicationGroup.identity.low,
            applicationGroup.labels,
            {},
            RelationName.PARENT_OF,
            { isDeleted: false },
          );

          const url = await this.keyclockUrlGenerator.groupsUrlforMembers(
            realm,
            applicationGroup.properties.referenceId,
          );

          const groupMembers = await this.httpService.get(url, { Authorization: `Bearer ${access_token}` });

          if (groupMembers.length > 0) {
            for (let index = 0; index < groupMembers.length; index++) {
              const user = await this.neo4jService.findByLabelAndFilters(['User'], {
                referenceId: groupMembers[index].id,
                isDeleted: false,
              });

              const addRelation = await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
                applicationGroup.identity.low,
                applicationGroup.labels,
                {},
                user[0].get('n').identity.low,
                user[0].get('n').labels,
                {},
                'HAS_MEMBER',
                { isDeleted: false },
              );
            }
          }
        }
      }
    } catch (error) {
      throw new HttpException(error, 500);
    }
  }

  async handleUserLogin() {
    try {
      const realm = await this.configService.get('KEYCLOAK_REALM');
      const access_token = await this.utilsService.getAdminToken();
      const url = await this.keyclockUrlGenerator.usersUrl(realm);
      const authorization = `Bearer ${access_token}`;

      return { url, authorization };
    } catch (e) {
      throw e;
    }
  }

  async reloginServiceAccount() {
    try {
      const response = await this.serviceAccountService.login({ realm: await this.configService.get('KEYCLOAK_REALM') });
      await this.cacheManager.set(`${await this.configService.get('KEYCLOAK_REALM')}-${await this.configService.get('SERVICE_ACCOUNT')}`, response.access_token, { ttl: 60 * 60 * 24 });

    } catch (error) {
      throw error;
    }
  }

  async addServiceUser(): Promise<any> {
    try {
      const url = await this.keycloackUrlGenerator.getUserByRealm(await this.configService.get('KEYCLOAK_REALM'), await this.configService.get('SERVICE_ACCOUNT_UUID'));
      // const key =await this.cacheManager.get(await this.configService.get("KEYCLOAK_REALM")+'-'+await this.configService.get("SERVICE_ACCOUNT"));
      const access_token = await this.utilsService.getAdminToken();

      const headers = { 'content-type': 'application/x-www-form-urlencoded', 'authorization': `Bearer ${access_token}` }

      const response = await this.httpService.get(url, headers);

      const usersNode = await this.neo4jService.findChildrensByLabelsAndFilters(
        ['Root'],
        { isDeleted: false, realm: await this.configService.get('KEYCLOAK_REALM') },
        ['Users'],
        { isDeleted: false, realm: await this.configService.get('KEYCLOAK_REALM') },
        RelationName.PARENT_OF,
        { isDeleted: false },
        1,
      );

      const userForNeo = await this.neo4jService.findChildrensByIdAndFilters(
        usersNode[0].get('children').identity.low,
        usersNode[0].get('children').labels,
        {},
        ['User'],
        { isDeleted: false, referenceId: response.id, username: response.username },
        RelationName.PARENT_OF,
        { isDeleted: false },
        1,
      );

      if (!userForNeo.length) {
        const userEntity = new UserForNeo4j();

        userEntity['referenceId'] = response.id;
        userEntity['lastName'] = '';
        userEntity['firstName'] = '';
        userEntity['username'] = response.username;
        userEntity['email'] = '';
        userEntity['timeZone'] = moment.tz.guess();
        userEntity['language'] = 'tr';
        userEntity['dateFormat'] = DateFormat.Format_1;

        const user = await this.neo4jService.createNode(userEntity, ['User']);

        await this.neo4jService.addRelationByIdWithRelationNameAndFilters(
          usersNode[0].get('children').identity.low,
          usersNode[0].get('children').labels,
          {},
          user.identity.low,
          user.labels,
          {},
          RelationName.PARENT_OF,
          { isDeleted: false },
        );
      }

      return response;
    } catch (error) {
      throw error;
    }
  }
}
