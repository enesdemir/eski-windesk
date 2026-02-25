import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PaginationParams } from '@signumtte/ifmcommon/dist';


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

  async rolesUrlWithSearchString(realm, client_id, searchString?: string) {
    let url = (await this.configService.get('KEYCLOAK_ADMIN_URL')) + realm + '/clients/' + client_id + '/roles/';

    if (searchString) {
      url = url + '?search=' + searchString;
    }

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

  async clientsUrlV2(realm,azp:string) {
    const url =
      (await this.configService.get('KEYCLOAK_ADMIN_URL')) +
      realm +
      '/clients/?clientId=' +
      azp +
      '&exact=true';

    return url;
  }
}
