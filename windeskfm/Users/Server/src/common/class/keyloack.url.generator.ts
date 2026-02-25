import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PaginationParams } from '../dto/pagination.query';
const axios = require('axios');

@Injectable()
export class KeycloackUrlGenerator {
  constructor(private readonly configService: ConfigService) {}

  async usersUrl(realm: string, pagination?: PaginationParams) {
    let url = (await this.configService.get('KEYCLOAK_ADMIN_URL')) + realm + '/users/';
    if (pagination) {
      const { page, limit, skip } = pagination;
      url = url + '?first=' + skip + '&max=' + limit;
    }

    return url;
  }

  async usersUrlWithCount(realm: string) {
    let url = (await this.configService.get('KEYCLOAK_ADMIN_URL')) + realm + '/users/count';

    return url;
  }

  async usersUrlWithSearchBySearchField(
    realm: string,
    searchField: string = 'search',
    searchString: string,
    exact = false,
  ) {
    let url = '';
    if (exact) {
      url =
        (await this.configService.get('KEYCLOAK_ADMIN_URL')) +
        realm +
        '/users/' +
        `?${searchField}=${searchString}&exact=true`;
    } else {
      url =
        (await this.configService.get('KEYCLOAK_ADMIN_URL')) + realm + '/users/' + `?${searchField}=${searchString}`;
    }

    return url;
  }

  async usersUrlWithSearchBySearchFieldAndCount(realm: string, searchField: string = 'search', searchString: string) {
    let url = '';

    url =
      (await this.configService.get('KEYCLOAK_ADMIN_URL')) +
      realm +
      '/users/count/' +
      `?${searchField}=${searchString}`;

    return url;
  }

  async groupsUrlWithSearchBySearchField(
    realm: string,
    searchField: string = 'search',
    searchString: string,
    exact = false,
  ) {
    let url = '';
    if (exact) {
      url =
        (await this.configService.get('KEYCLOAK_ADMIN_URL')) +
        realm +
        '/groups/' +
        `?${searchField}=${searchString}&exact=true`;
    } else {
      url =
        (await this.configService.get('KEYCLOAK_ADMIN_URL')) + realm + '/groups/' + `?${searchField}=${searchString}`;
    }

    return url;
  }

  async groupsUrlWithSearchBySearchFieldAndCount(realm: string, searchField: string = 'search', searchString: string) {
    let url = '';

    url =
      (await this.configService.get('KEYCLOAK_ADMIN_URL')) +
      realm +
      '/groups/count/' +
      `?${searchField}=${searchString}`;

    return url;
  }

  async rolesUrlWithSearchBySearchField(
    realm: string,
    searchField: string = 'search',
    searchString: string,
    exact = false,
  ) {
    let url = '';
    if (exact) {
      url =
        (await this.configService.get('KEYCLOAK_ADMIN_URL')) +
        realm +
        '/roles/' +
        `?${searchField}=${searchString}&exact=true`;
    } else {
      url =
        (await this.configService.get('KEYCLOAK_ADMIN_URL')) + realm + '/roles/' + `?${searchField}=${searchString}`;
    }

    return url;
  }

  async clientsUrl(realm) {
    const url =
      (await this.configService.get('KEYCLOAK_ADMIN_URL')) +
      realm +
      '/clients/?clientId=' +
      (await this.configService.get('KEYCLOAK_CLIENT_ID')) +
      '&exact=true';

    return url;
  }

  async usersUrlWithId(realm: string, user_id: string) {
    const url = (await this.configService.get('KEYCLOAK_ADMIN_URL')) + realm + '/users/' + user_id;

    return url;
  }

  async getUserGroupsUrl(realm: string, user_id: string) {
    const url = (await this.configService.get('KEYCLOAK_ADMIN_URL')) + realm + '/users/' + user_id + '/groups';

    return url;
  }

  async groupsUrl(realm: string, pagination?: PaginationParams) {
    let url = (await this.configService.get('KEYCLOAK_ADMIN_URL')) + realm + '/groups/';
    if (pagination) {
      const { skip, limit } = pagination;
      url = url + '?first=' + skip + '&max=' + limit;
    }

    return url;
  }

  async groupsUrlWithCount(realm: string) {
    let url = (await this.configService.get('KEYCLOAK_ADMIN_URL')) + realm + '/groups/count';

    return url;
  }

  async login(realm: string) {
    const url = (await this.configService.get('KEYCLOAK_LOGIN_URL')) + realm + '/protocol/openid-connect/token';
    const client_id = await this.configService.get('KEYCLOAK_CLIENT_ID');
    const client_secret = await this.configService.get('KEYCLOAK_CLIENT_SECRET');
    const grant_type = 'password';

    return { url, client_id, client_secret, grant_type };
  }

  async logout(realm: string) {
    const url = (await this.configService.get('KEYCLOAK_URL')) + '/realms/' + realm + '/protocol/openid-connect/logout';
    const client_id = await this.configService.get('KEYCLOAK_CLIENT_ID');
    const client_secret = await this.configService.get('KEYCLOAK_CLIENT_SECRET');
    const grant_type = 'password';

    return { url, client_id, client_secret, grant_type };
  }

  async autoRefreshToken(realm: string) {
    const url = (await this.configService.get('KEYCLOAK_URL')) + '/realms/' + realm + '/protocol/openid-connect/token';
    const client_id = await this.configService.get('KEYCLOAK_CLIENT_ID');
    const client_secret = await this.configService.get('KEYCLOAK_CLIENT_SECRET');
    const grant_type = 'refresh_token';

    return { url, client_id, client_secret, grant_type };
  }

  async checkAccessToken(realm: string) {
    const url =
      (await this.configService.get('KEYCLOAK_URL')) + '/realms/' + realm + '/protocol/openid-connect/userinfo';

    return { url };
  }

  async groupsUrlforMembers(realm: string, groupdId: string, pagination?: PaginationParams) {
    let url = (await this.configService.get('KEYCLOAK_ADMIN_URL')) + realm + '/groups/' + groupdId + '/members';
    if (pagination) {
      const { skip, limit } = pagination;
      url = url + '?first=' + skip + '&max=' + limit;
    }

    return url;
  }

  async groupsUrlForRoles(realm, group_id, client_id) {
    const url =
      (await this.configService.get('KEYCLOAK_ADMIN_URL')) +
      realm +
      '/groups/' +
      group_id +
      '/role-mappings/clients/' +
      client_id;

    return url;
  }

  async groupsUrlWithId(realm, group_id) {
    const url = (await this.configService.get('KEYCLOAK_ADMIN_URL')) + realm + '/groups/' + group_id;

    return url;
  }

  async rolesUrl(realm, client_id, pagination?: PaginationParams, searchString?: string) {
    let url = (await this.configService.get('KEYCLOAK_ADMIN_URL')) + realm + '/clients/' + client_id + '/roles/';

    if (pagination) {
      const { skip, limit } = pagination;
      url = url + '?first=' + skip + '&max=' + limit;
    }

    return url;
  }

  async rolesUrlWithSearchString(realm, client_id, searchString?: string, exact = false) {
    let url = (await this.configService.get('KEYCLOAK_ADMIN_URL')) + realm + '/clients/' + client_id + '/roles/';

    if (searchString) {
      url = url + '?search=' + searchString;
    }

    if (exact) {
      url = url + `&exact=true`;
    }

    return url;
  }

  async rolesUrlForComposite(realm, client_id, role_name) {
    let url =
      (await this.configService.get('KEYCLOAK_ADMIN_URL')) +
      realm +
      '/clients/' +
      client_id +
      '/roles/' +
      role_name +
      '/composites';
    return url;
  }

  async rolesUrlWithId(realm, client_id, role_id) {
    const url =
      (await this.configService.get('KEYCLOAK_ADMIN_URL')) + realm + '/clients/' + client_id + '/roles/' + role_id;
    return url;
  }

  async userGropsUrl(realm, user_id) {
    const url = (await this.configService.get('KEYCLOAK_ADMIN_URL')) + realm + '/users/' + user_id + '/groups';

    return url;
  }

  async assignUserToGroupUrl(realm, user_id, group_id) {
    const url =
      (await this.configService.get('KEYCLOAK_ADMIN_URL')) + realm + '/users/' + user_id + '/groups/' + group_id;
    return url;
  }

  async addRolesToUserUrl(realm, user_id, client_id) {
    const url =
      (await this.configService.get('KEYCLOAK_ADMIN_URL')) +
      realm +
      '/users/' +
      user_id +
      '/role-mappings' +
      '/clients/' +
      client_id;

    return url;
  }

  async getRolesOfUserUrl(realm, user_id, client_id) {
    const url =
      (await this.configService.get('KEYCLOAK_ADMIN_URL')) +
      realm +
      '/users/' +
      user_id +
      '/role-mappings' +
      '/clients/' +
      client_id;

    return url;
  }

  async getAllRolesOfUserUrl(realm, user_id) {
    const url = (await this.configService.get('KEYCLOAK_ADMIN_URL')) + realm + '/users/' + user_id + '/role-mappings';

    return url;
  }

  async getRolesOfGroupUrl(realm, group_id, client_id) {
    const url =
      (await this.configService.get('KEYCLOAK_ADMIN_URL')) +
      realm +
      '/groups/' +
      group_id +
      '/role-mappings' +
      '/clients/' +
      client_id;

    return url;
  }

  async deleteRolesOfUserUrl(realm, user_id, client_id) {
    const url =
      (await this.configService.get('KEYCLOAK_ADMIN_URL')) +
      realm +
      '/users/' +
      user_id +
      '/role_mappings' +
      '/clients/' +
      client_id;

    return url;
  }

  async usersUrlWithIdForUpdate(realm: string, user_id: string) {
    const url = (await this.configService.get('KEYCLOAK_ADMIN_URL')) + realm + '/users/' + user_id;

    return url;
  }

  async usersUrlForResetPassword(realm: string, user_id: string) {
    const url = (await this.configService.get('KEYCLOAK_ADMIN_URL')) + realm + '/users/' + user_id + '/reset-password';

    return url;
  }

  async getUserSessionUrl(realm: string, user_id: string) {
    const url = (await this.usersUrl(realm)) + user_id + '/sessions/';

    return url;
  }

  async deleteUserSessionUrl(realm: string, session_id: string) {
    const url = (await this.configService.get('KEYCLOAK_ADMIN_URL')) + realm + '/sessions/' + session_id;

    return url;
  }

  async serviceAccountLogin(realm: string) {
    const url = (await this.configService.get('KEYCLOAK_LOGIN_URL')) + realm + '/protocol/openid-connect/token';
    const client_id = await this.configService.get('KEYCLOAK_SERVICE_ACCOUNT_CLIENT_ID');
    const client_secret = await this.configService.get('KEYCLOAK_SERVICE_ACCOUNT_CLIENT_SECRET');

    return { url, client_id, client_secret };
  }

  async clientsUrlServiceAccount(realm) {
    const url =
      (await this.configService.get('KEYCLOAK_ADMIN_URL')) +
      realm +
      '/clients/?clientId=' +
      (await this.configService.get('KEYCLOAK_SERVICE_ACCOUNT_CLIENT_ID')) +
      '&exact=true';

    return url;
  }

  async getRolesByClientId(header, client_id) {
    const { realm, authorization } = header;
    const headers = {
      Authorization: authorization,
      'Content-Type': 'application/json',
    };
    const url = (await this.configService.get('KEYCLOAK_ADMIN_URL')) + realm + '/clients/';
    const realms = await axios.get(url, { headers });
    const clients = realms.data;

    const targetClient = clients.find((client) => client.clientId === client_id);
    return url + targetClient.id + '/roles';
  }

  async getRolesByRealm(realm, client_id) {
    const url = (await this.configService.get('KEYCLOAK_ADMIN_URL')) + realm + '/clients/' + client_id + '/roles';

    return url;
  }

  async getUserByRealm(realm, client_id) {
    const url =
      (await this.configService.get('KEYCLOAK_ADMIN_URL')) + realm + '/clients/' + client_id + '/service-account-user';

    return url;
  }

  async clientsUrlV2(realm, azp: string) {
    const url =
      (await this.configService.get('KEYCLOAK_ADMIN_URL')) + realm + '/clients/?clientId=' + azp + '&exact=true';

    return url;
  }

  async deleteRoleById(realm, id) {
    const url = (await this.configService.get('KEYCLOAK_ADMIN_URL')) + realm + '/roles-by-id/' + id;

    return url;
  }

  async getRoleId(client_id, role_name, header) {
    const { realm, authorization } = header;
    const headers = {
      Authorization: authorization,
      'Content-Type': 'application/json',
    };
    const get_client_url = (await this.configService.get('KEYCLOAK_ADMIN_URL')) + realm + '/clients/';
    const realms = await axios.get(get_client_url, { headers });
    const clients = realms.data;

    const targetClient = clients.find((client) => client.clientId === client_id);

    const url =
      (await this.configService.get('KEYCLOAK_ADMIN_URL')) +
      realm +
      '/clients/' +
      targetClient.id +
      '/roles/' +
      role_name;

    return url;
  }

  async getAddRoleToComposite(compositeRoleId, header) {
    const { realm } = header;
    const url =
      (await this.configService.get('KEYCLOAK_ADMIN_URL')) + realm + '/roles-by-id/' + compositeRoleId + '/composites';

    return url;
  }

  async getCompositeSubRoles(compositeRoleId, header) {
    const { realm } = header;
    const url =
      (await this.configService.get('KEYCLOAK_ADMIN_URL')) + realm + '/roles-by-id/' + compositeRoleId + '/composites';

    return url;
  }

  async resetPasswordEmail(userId, realm) {
    const url =
      (await this.configService.get('KEYCLOAK_ADMIN_URL')) + realm + '/users/' + userId + '/execute-actions-email';

    return url;
  }

  async getUserByEmail(email, realm) {
    const url = (await this.configService.get('KEYCLOAK_ADMIN_URL')) + realm + '/users?email=' + email;

    return url;
  }

  async getRemoveCompositeRolesUrl(compositeRoleId: string, header) {
    const { realm } = header;
    const url =
      (await this.configService.get('KEYCLOAK_ADMIN_URL')) + realm + '/roles-by-id/' + compositeRoleId + '/composites';

    return url;
  }

  async getUserRequiredActionsUrl(userId: string): Promise<string> {
    const realm = await this.configService.get('KEYCLOAK_REALM');
    const url =
      (await this.configService.get('KEYCLOAK_ADMIN_URL')) + `${realm}/users/${userId}?userProfileMetadata=true`;

    return url;
  }
}
