import { Test, TestingModule } from '@nestjs/testing';
import { RedisService } from 'src/redis/service/redis.service';
import { RepositoryEnums } from 'src/common/const/repository.enum';
import { UserFunctionInterface } from 'src/common/interface/user.func.interface';
import { Neo4jLabelEnum } from 'src/common/const/neo4j.label.enum';
import { UserService } from 'src/users/services/users.service';
import { SearchType } from '@signumtte/sgnm-neo4j/dist/constant/pagination.enum';

describe('UserService', () => {
  let service: UserService;
  let userRepository: UserFunctionInterface;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UserService,
        {
          provide: RepositoryEnums.USER,
          useValue: {
            findRoles: jest.fn(),
            findUserGroups: jest.fn(),
            findOneById: jest.fn(),
            findOneRoleById: jest.fn(),
            findOneGroupdById: jest.fn(),
            updateUserGroup: jest.fn(),
            findUsersByRealm: jest.fn(),
            getGroupsMember: jest.fn(),
            getUsersWithSearchString: jest.fn(),
            create: jest.fn(),
            updateUser: jest.fn(),
            getRolesByName: jest.fn(),
            findWithSearchStringByColumn: jest.fn(),
            getRolesWithSearchString: jest.fn(),
            findGroups: jest.fn(),
            deleteUserGroup: jest.fn(),
            addRolesToGroup: jest.fn(),
            deleteRolesFromGroups: jest.fn(),
            getRolesOfUser: jest.fn(),
            getRolesOfGroup: jest.fn(),
            updateUserPassword: jest.fn(),
            addPictureToUser: jest.fn(),
            updatePictureOfUser: jest.fn(),
            deletePictureOfUser: jest.fn(),
            getMultipleGroup: jest.fn(),
            getMultipleUser: jest.fn(),
            getActiveUsers: jest.fn(),
            getUnseenNotificationUsers: jest.fn(),
            deleteNotificationsOfUser: jest.fn(),
            sendMessageToUser: jest.fn(),
            sendMessageToUserWithEmail: jest.fn(),
            gqlUpdateUser: jest.fn(),
            gqlCreateUser: jest.fn(),
            gqlLogin: jest.fn(),
            getSupersetToken: jest.fn(),
            getUserRolesForTask: jest.fn(),
            updateCustomRolesFromUser: jest.fn(),
            deleteCustomRolesFromUser: jest.fn(),
            addCustomRolesToUser: jest.fn(),
            checkUserRolesForTask: jest.fn(),
            impersonateUser: jest.fn(),
            deleteUserSession: jest.fn(),
            getUserSessions: jest.fn(),
            autoRefreshToken: jest.fn(),
            getClientId: jest.fn(),
            getGroupsWithSearchString: jest.fn(),
          },
        },
        {
          provide: RedisService,
          useValue: {}, // RedisService'i mock'ladık, şu an için kullanılmıyor
        },
      ],
    }).compile();

    service = module.get<UserService>(UserService);
    userRepository = module.get<UserFunctionInterface>(RepositoryEnums.USER);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should return a user when found', async () => {
    const userId = '1';
    const header = { realm: 'some-realm', authorization: 'some-token' };
    const mockUser = { id: userId, properties: { username: 'test-user' }, labels: [Neo4jLabelEnum.USER] };

    (userRepository.findOneById as jest.Mock).mockResolvedValue(mockUser);

    const result = await service.findOne(userId, header);

    expect(result).toEqual(mockUser);
    expect(userRepository.findOneById).toHaveBeenCalledWith(userId, header);
  });

  it('should return null when user is not found', async () => {
    const userId = '1';
    const header = { realm: 'some-realm', authorization: 'some-token' };

    (userRepository.findOneById as jest.Mock).mockResolvedValue(null);

    const result = await service.findOne(userId, header);

    expect(result).toBeNull();
    expect(userRepository.findOneById).toHaveBeenCalledWith(userId, header);
  });

  it('should handle errors from the repository', async () => {
    const userId = '1';
    const header = { realm: 'some-realm', authorization: 'some-token' };

    (userRepository.findOneById as jest.Mock).mockRejectedValue(new Error('Something went wrong'));

    await expect(service.findOne(userId, header)).rejects.toThrow('Something went wrong');
  });

  describe('getGroupsMember', () => {
    it('should return group members', async () => {
      const header = { realm: 'some-realm' };
      const mockData = [{ id: '1', username: 'test-user' }];
      jest.spyOn(userRepository, 'getGroupsMember').mockResolvedValue(mockData);

      const result = await service.getGroupsMember('groupId', { page: 1, limit: 10 } as any, header);

      expect(result).toEqual(mockData);
      expect(userRepository.getGroupsMember).toHaveBeenCalledWith('groupId', { page: 1, limit: 10 }, header);
    });

    it('should return an empty array when no members are found', async () => {
      const header = { realm: 'some-realm' };
      jest.spyOn(userRepository, 'getGroupsMember').mockResolvedValue([]);

      const result = await service.getGroupsMember('groupId', { page: 1, limit: 10 } as any, header);

      expect(result).toEqual([]);
      expect(userRepository.getGroupsMember).toHaveBeenCalledWith('groupId', { page: 1, limit: 10 }, header);
    });
  });

  describe('getUsersWithSearchString', () => {
    it('should return users based on search criteria', async () => {
      const header = { realm: 'some-realm' };
      const mockData = [{ id: '1', username: 'test-user' }];
      jest.spyOn(userRepository, 'getUsersWithSearchString').mockResolvedValue(mockData);

      const result = await service.getUsersWithSearchString(
        { searchColumn: 'username', searchString: 'test' },
        { page: 1, limit: 10 } as any,
        header,
      );

      expect(result).toEqual(mockData);
      expect(userRepository.getUsersWithSearchString).toHaveBeenCalledWith(
        { searchColumn: 'username', searchString: 'test' },
        { page: 1, limit: 10 },
        header,
      );
    });

    it('should return an empty array when no users are found', async () => {
      const header = { realm: 'some-realm' };
      jest.spyOn(userRepository, 'getUsersWithSearchString').mockResolvedValue([]);

      const result = await service.getUsersWithSearchString(
        { searchColumn: 'username', searchString: 'test' },
        { page: 1, limit: 10 } as any,
        header,
      );

      expect(result).toEqual([]);
      expect(userRepository.getUsersWithSearchString).toHaveBeenCalledWith(
        { searchColumn: 'username', searchString: 'test' },
        { page: 1, limit: 10 },
        header,
      );
    });
  });

  // create Test Cases
  describe('create', () => {
    it('should successfully create a user', async () => {
      const header = { realm: 'some-realm' };
      const createUserDto = { username: 'test-user', email: 'test@example.com' };
      const mockUser = { id: '1', properties: { username: 'test-user' } };
      jest.spyOn(userRepository, 'create').mockResolvedValue(mockUser);

      const result = await service.create(createUserDto as any, header);

      expect(result).toEqual(mockUser);
      expect(userRepository.create).toHaveBeenCalledWith(createUserDto, header);
    });

    it('should throw an error if the user already exists', async () => {
      const header = { realm: 'some-realm' };
      const createUserDto = { username: 'test-user', email: 'test@example.com' };
      jest.spyOn(userRepository, 'create').mockRejectedValue(new Error('user already exists'));

      await expect(service.create(createUserDto as any, header)).rejects.toThrow('user already exists');
    });
  });

  describe('updateUser', () => {
    it('should successfully update user data', async () => {
      const header = { realm: 'some-realm' };
      const updateUserDto = { username: 'updated-user', email: 'updated@example.com' };
      const mockUser = { id: '1', properties: { username: 'updated-user' } };
      jest.spyOn(userRepository, 'updateUser').mockResolvedValue(mockUser);

      const result = await service.updateUser('1', updateUserDto as any, header);

      expect(result).toEqual(mockUser);
      expect(userRepository.updateUser).toHaveBeenCalledWith('1', updateUserDto, header);
    });

    it('should throw an error if the user is not found', async () => {
      const header = { realm: 'some-realm' };
      const updateUserDto = { username: 'updated-user', email: 'updated@example.com' };
      jest.spyOn(userRepository, 'updateUser').mockRejectedValue(new Error('user not found'));

      await expect(service.updateUser('1', updateUserDto as any, header)).rejects.toThrow('user not found');
    });
  });

  describe('getRolesByName', () => {
    it('should return roles by name', async () => {
      const header = { realm: 'some-realm' };
      const roleName = 'admin';
      const mockRoles = [{ name: roleName }];
      jest.spyOn(userRepository, 'getRolesByName').mockResolvedValue(mockRoles);

      const result = await service.getRolesByName(roleName, header);

      expect(result).toEqual(mockRoles);
      expect(userRepository.getRolesByName).toHaveBeenCalledWith(roleName, header);
    });

    it('should throw an error if roles are not found', async () => {
      const header = { realm: 'some-realm' };
      const roleName = 'admin';
      jest.spyOn(userRepository, 'getRolesByName').mockRejectedValue(new Error('Roles not found'));

      await expect(service.getRolesByName(roleName, header)).rejects.toThrow('Roles not found');
    });
  });

  describe('findWithSearchStringByColumn', () => {
    it('should return users based on search string by column', async () => {
      const header = { realm: 'some-realm' };
      const mockData = [{ id: '1', username: 'test-user' }];
      jest.spyOn(userRepository, 'findWithSearchStringByColumn').mockResolvedValue(mockData);

      const result = await service.findWithSearchStringByColumn(header, {}, 'username', 'test', SearchType.CONTAINS);

      expect(result).toEqual(mockData);
      expect(userRepository.findWithSearchStringByColumn).toHaveBeenCalledWith(
        header,
        {},
        'username',
        'test',
        'CONTAINS',
      );
    });

    it('should throw an error if users are not found', async () => {
      const header = { realm: 'some-realm' };
      jest.spyOn(userRepository, 'findWithSearchStringByColumn').mockRejectedValue(new Error('Users not found'));

      await expect(
        service.findWithSearchStringByColumn(header, {}, 'username', 'test', SearchType.CONTAINS),
      ).rejects.toThrow('Users not found');
    });
  });

  describe('getRolesWithSearchString', () => {
    it('should return roles based on search string', async () => {
      const header = { realm: 'some-realm' };
      const mockRoles = [{ name: 'admin' }];
      jest.spyOn(userRepository, 'getRolesWithSearchString').mockResolvedValue(mockRoles);

      const result = await service.getRolesWithSearchString({} as any, {} as any, header);

      expect(result).toEqual(mockRoles);
      expect(userRepository.getRolesWithSearchString).toHaveBeenCalledWith({}, {}, header);
    });

    it('should throw an error if roles are not found', async () => {
      const header = { realm: 'some-realm' };
      jest.spyOn(userRepository, 'getRolesWithSearchString').mockRejectedValue(new Error('Roles not found'));

      await expect(service.getRolesWithSearchString({} as any, {} as any, header)).rejects.toThrow('Roles not found');
    });
  });

  describe('findGroups', () => {
    it('should return groups', async () => {
      const header = { realm: 'some-realm' };
      const mockGroups = [{ id: '1', name: 'test-group' }];
      jest.spyOn(userRepository, 'findGroups').mockResolvedValue(mockGroups);

      const result = await service.findGroups({} as any, header);

      expect(result).toEqual(mockGroups);
      expect(userRepository.findGroups).toHaveBeenCalledWith({}, header);
    });

    it('should throw an error if groups are not found', async () => {
      const header = { realm: 'some-realm' };
      jest.spyOn(userRepository, 'findGroups').mockRejectedValue(new Error('Groups not found'));

      await expect(service.findGroups({} as any, header)).rejects.toThrow('Groups not found');
    });
  });

  describe('deleteUserGroup', () => {
    it('should delete user group', async () => {
      const header = { realm: 'some-realm' };
      jest.spyOn(userRepository, 'deleteUserGroup').mockResolvedValue('Group deleted successfully');

      const result = await service.deleteUserGroup('1', '2', header);

      expect(result).toEqual('Group deleted successfully');
      expect(userRepository.deleteUserGroup).toHaveBeenCalledWith('1', '2', header);
    });

    it('should throw an error if deletion fails', async () => {
      const header = { realm: 'some-realm' };
      jest.spyOn(userRepository, 'deleteUserGroup').mockRejectedValue(new Error('Group deletion failed'));

      await expect(service.deleteUserGroup('1', '2', header)).rejects.toThrow('Group deletion failed');
    });
  });

  describe('addRolesToGroup', () => {
    it('should add roles to group', async () => {
      const header = { realm: 'some-realm' };
      const rolesForGroupDto = { roles: [{ name: 'admin' }] };
      jest.spyOn(userRepository, 'addRolesToGroup').mockResolvedValue('Roles added successfully');

      const result = await service.addRolesToGroup('1', rolesForGroupDto as any, header);

      expect(result).toEqual('Roles added successfully');
      expect(userRepository.addRolesToGroup).toHaveBeenCalledWith('1', rolesForGroupDto, header);
    });

    it('should throw an error if adding roles fails', async () => {
      const header = { realm: 'some-realm' };
      const rolesForGroupDto = { roles: [{ name: 'admin' }] };
      jest.spyOn(userRepository, 'addRolesToGroup').mockRejectedValue(new Error('Roles addition failed'));

      await expect(service.addRolesToGroup('1', rolesForGroupDto as any, header)).rejects.toThrow(
        'Roles addition failed',
      );
    });
  });

  describe('getRolesOfUser', () => {
    it('should return roles of a user', async () => {
      const header = { realm: 'some-realm' };
      const mockRoles = [{ name: 'admin' }];
      jest.spyOn(userRepository, 'getRolesOfUser').mockResolvedValue(mockRoles);

      const result = await service.getRolesofUser('1', header);

      expect(result).toEqual(mockRoles);
      expect(userRepository.getRolesOfUser).toHaveBeenCalledWith('1', header);
    });

    it('should throw an error if roles are not found', async () => {
      const header = { realm: 'some-realm' };
      jest.spyOn(userRepository, 'getRolesOfUser').mockRejectedValue(new Error('Roles not found'));

      await expect(service.getRolesofUser('1', header)).rejects.toThrow('Roles not found');
    });
  });

  describe('getRolesOfGroup', () => {
    it('should return roles of a group', async () => {
      const header = { realm: 'some-realm' };
      const mockRoles = [{ name: 'admin' }];
      jest.spyOn(userRepository, 'getRolesOfGroup').mockResolvedValue(mockRoles);

      const result = await service.getRolesOfGroup('1', header);

      expect(result).toEqual(mockRoles);
      expect(userRepository.getRolesOfGroup).toHaveBeenCalledWith('1', header);
    });

    it('should throw an error if roles are not found', async () => {
      const header = { realm: 'some-realm' };
      jest.spyOn(userRepository, 'getRolesOfGroup').mockRejectedValue(new Error('Roles not found'));

      await expect(service.getRolesOfGroup('1', header)).rejects.toThrow('Roles not found');
    });
  });

  describe('updateUserPassword', () => {
    it('should successfully update user password', async () => {
      const header = { realm: 'some-realm' };
      const passwordUpdateDto = { password: 'newpassword', re_password: 'newpassword' };
      const mockResponse = 'Password updated successfully';
      jest.spyOn(userRepository, 'updateUserPassword').mockResolvedValue(mockResponse);

      const result = await service.updateUserPassword('1', passwordUpdateDto, header);

      expect(result).toEqual(mockResponse);
      expect(userRepository.updateUserPassword).toHaveBeenCalledWith('1', passwordUpdateDto, header);
    });

    it('should throw an error if passwords do not match', async () => {
      const header = { realm: 'some-realm' };
      const passwordUpdateDto = { password: 'newpassword', re_password: 'differentpassword' };
      jest.spyOn(userRepository, 'updateUserPassword').mockRejectedValue(new Error('Passwords do not match'));

      await expect(service.updateUserPassword('1', passwordUpdateDto, header)).rejects.toThrow(
        'Passwords do not match',
      );
    });
  });

  describe('addPictureToUser', () => {
    it('should successfully add picture to user', async () => {
      const header = { realm: 'some-realm' };
      const file = { fieldname: 'file', buffer: Buffer.from(''), originalname: 'image.png' } as any;
      const mockResponse = 'Picture added successfully';
      jest.spyOn(userRepository, 'addPictureToUser').mockResolvedValue(mockResponse);

      const result = await service.addPictureToUser('1', file, header);

      expect(result).toEqual(mockResponse);
      expect(userRepository.addPictureToUser).toHaveBeenCalledWith('1', file, header);
    });

    it('should throw an error if adding picture fails', async () => {
      const header = { realm: 'some-realm' };
      const file = { fieldname: 'file', buffer: Buffer.from(''), originalname: 'image.png' } as any;
      jest.spyOn(userRepository, 'addPictureToUser').mockRejectedValue(new Error('Failed to add picture'));

      await expect(service.addPictureToUser('1', file, header)).rejects.toThrow('Failed to add picture');
    });
  });

  describe('updatePictureOfUser', () => {
    it('should successfully update picture of user', async () => {
      const header = { realm: 'some-realm' };
      const file = { fieldname: 'file', buffer: Buffer.from(''), originalname: 'new-image.png' } as any;
      const mockResponse = 'Picture updated successfully';
      jest.spyOn(userRepository, 'updatePictureOfUser').mockResolvedValue(mockResponse);

      const result = await service.updatePictureOfUser('1', file, header);

      expect(result).toEqual(mockResponse);
      expect(userRepository.updatePictureOfUser).toHaveBeenCalledWith('1', file, header);
    });

    it('should throw an error if updating picture fails', async () => {
      const header = { realm: 'some-realm' };
      const file = { fieldname: 'file', buffer: Buffer.from(''), originalname: 'new-image.png' } as any;
      jest.spyOn(userRepository, 'updatePictureOfUser').mockRejectedValue(new Error('Failed to update picture'));

      await expect(service.updatePictureOfUser('1', file, header)).rejects.toThrow('Failed to update picture');
    });
  });

  describe('deletePictureOfUser', () => {
    it('should successfully delete picture of user', async () => {
      const header = { realm: 'some-realm' };
      const mockResponse = 'Successfully deleted.';
      jest.spyOn(userRepository, 'deletePictureOfUser').mockResolvedValue(mockResponse);

      const result = await service.deletePictureOfUser('1', header);

      expect(result).toEqual(mockResponse);
      expect(userRepository.deletePictureOfUser).toHaveBeenCalledWith('1', header);
    });

    it('should throw an error if deletion fails', async () => {
      const header = { realm: 'some-realm' };
      jest.spyOn(userRepository, 'deletePictureOfUser').mockRejectedValue(new Error('Failed to delete picture'));

      await expect(service.deletePictureOfUser('1', header)).rejects.toThrow('Failed to delete picture');
    });
  });

  describe('getMultipleGroup', () => {
    it('should return multiple groups', async () => {
      const header = { realm: 'some-realm' };
      const groupGetDto = { groupGetArray: [{ id: '1' }] };
      const mockGroups = [{ id: '1', name: 'group1' }];
      jest.spyOn(userRepository, 'getMultipleGroup').mockResolvedValue(mockGroups);

      const result = await service.getMultipleGroup(groupGetDto, header);

      expect(result).toEqual(mockGroups);
      expect(userRepository.getMultipleGroup).toHaveBeenCalledWith(groupGetDto, header);
    });

    it('should throw an error if groups are not found', async () => {
      const header = { realm: 'some-realm' };
      const groupGetDto = { groupGetArray: [{ id: '1' }] };
      jest.spyOn(userRepository, 'getMultipleGroup').mockRejectedValue(new Error('Groups not found'));

      await expect(service.getMultipleGroup(groupGetDto, header)).rejects.toThrow('Groups not found');
    });
  });

  describe('getMultipleUser', () => {
    it('should return multiple users', async () => {
      const header = { realm: 'some-realm' };
      const userGetDto = { userGetArray: [{ id: '1' }] };
      const mockUsers = [{ id: '1', username: 'user1' }];
      jest.spyOn(userRepository, 'getMultipleUser').mockResolvedValue(mockUsers);

      const result = await service.getMultipleUser(userGetDto, header);

      expect(result).toEqual(mockUsers);
      expect(userRepository.getMultipleUser).toHaveBeenCalledWith(userGetDto, header);
    });

    it('should throw an error if users are not found', async () => {
      const header = { realm: 'some-realm' };
      const userGetDto = { userGetArray: [{ id: '1' }] };
      jest.spyOn(userRepository, 'getMultipleUser').mockRejectedValue(new Error('Users not found'));

      await expect(service.getMultipleUser(userGetDto, header)).rejects.toThrow('Users not found');
    });
  });

  describe('deletePictureOfUser', () => {
    it('should successfully delete picture of user', async () => {
      const header = { realm: 'some-realm' };
      const mockResponse = 'Successfully deleted.';
      jest.spyOn(userRepository, 'deletePictureOfUser').mockResolvedValue(mockResponse);

      const result = await service.deletePictureOfUser('1', header);

      expect(result).toEqual(mockResponse);
      expect(userRepository.deletePictureOfUser).toHaveBeenCalledWith('1', header);
    });

    it('should throw an error if deletion fails', async () => {
      const header = { realm: 'some-realm' };
      jest.spyOn(userRepository, 'deletePictureOfUser').mockRejectedValue(new Error('Failed to delete picture'));

      await expect(service.deletePictureOfUser('1', header)).rejects.toThrow('Failed to delete picture');
    });
  });

  describe('getMultipleGroup', () => {
    it('should return multiple groups', async () => {
      const header = { realm: 'some-realm' };
      const groupGetDto = { groupGetArray: [{ id: '1' }] };
      const mockGroups = [{ id: '1', name: 'group1' }];
      jest.spyOn(userRepository, 'getMultipleGroup').mockResolvedValue(mockGroups);

      const result = await service.getMultipleGroup(groupGetDto, header);

      expect(result).toEqual(mockGroups);
      expect(userRepository.getMultipleGroup).toHaveBeenCalledWith(groupGetDto, header);
    });

    it('should throw an error if groups are not found', async () => {
      const header = { realm: 'some-realm' };
      const groupGetDto = { groupGetArray: [{ id: '1' }] };
      jest.spyOn(userRepository, 'getMultipleGroup').mockRejectedValue(new Error('Groups not found'));

      await expect(service.getMultipleGroup(groupGetDto, header)).rejects.toThrow('Groups not found');
    });
  });

  describe('getMultipleUser', () => {
    it('should return multiple users', async () => {
      const header = { realm: 'some-realm' };
      const userGetDto = { userGetArray: [{ id: '1' }] };
      const mockUsers = [{ id: '1', username: 'user1' }];
      jest.spyOn(userRepository, 'getMultipleUser').mockResolvedValue(mockUsers);

      const result = await service.getMultipleUser(userGetDto, header);

      expect(result).toEqual(mockUsers);
      expect(userRepository.getMultipleUser).toHaveBeenCalledWith(userGetDto, header);
    });

    it('should throw an error if users are not found', async () => {
      const header = { realm: 'some-realm' };
      const userGetDto = { userGetArray: [{ id: '1' }] };
      jest.spyOn(userRepository, 'getMultipleUser').mockRejectedValue(new Error('Users not found'));

      await expect(service.getMultipleUser(userGetDto, header)).rejects.toThrow('Users not found');
    });
  });

  describe('getActiveUsers', () => {
    it('should return active users', async () => {
      const mockActiveUsers = [{ id: '1', username: 'activeUser' }];
      jest.spyOn(userRepository, 'getActiveUsers').mockResolvedValue(mockActiveUsers);

      const result = await service.getActiveUsers('1', '10');

      expect(result).toEqual(mockActiveUsers);
      expect(userRepository.getActiveUsers).toHaveBeenCalledWith('1', '10');
    });

    it('should throw an error if active users are not found', async () => {
      jest.spyOn(userRepository, 'getActiveUsers').mockRejectedValue(new Error('Active users not found'));

      await expect(service.getActiveUsers('1', '10')).rejects.toThrow('Active users not found');
    });
  });

  describe('getUnseenNotificationUsers', () => {
    it('should return unseen notification users', async () => {
      const mockNotifications = [{ id: '1', unseenCount: 5 }];
      jest.spyOn(userRepository, 'getUnseenNotificationUsers').mockResolvedValue(mockNotifications);

      const result = await service.getUnseenNotificationUsers('1');

      expect(result).toEqual(mockNotifications);
      expect(userRepository.getUnseenNotificationUsers).toHaveBeenCalledWith('1');
    });

    it('should throw an error if notifications are not found', async () => {
      jest.spyOn(userRepository, 'getUnseenNotificationUsers').mockRejectedValue(new Error('Notifications not found'));

      await expect(service.getUnseenNotificationUsers('1')).rejects.toThrow('Notifications not found');
    });
  });

  describe('deleteNotificationsOfUser', () => {
    it('should successfully delete notifications of user', async () => {
      const mockResponse = 'Notifications deleted successfully';
      jest.spyOn(userRepository, 'deleteNotificationsOfUser').mockResolvedValue(mockResponse);

      const result = await service.deleteNotificationsOfUser('1');

      expect(result).toEqual(mockResponse);
      expect(userRepository.deleteNotificationsOfUser).toHaveBeenCalledWith('1');
    });

    it('should throw an error if deletion fails', async () => {
      jest
        .spyOn(userRepository, 'deleteNotificationsOfUser')
        .mockRejectedValue(new Error('Failed to delete notifications'));

      await expect(service.deleteNotificationsOfUser('1')).rejects.toThrow('Failed to delete notifications');
    });
  });

  describe('sendMessageToUser', () => {
    it('should send a message to user', async () => {
      const mockData = { id: '1', message: 'Hello' };
      const mockResponse = 'Message sent successfully';
      jest.spyOn(userRepository, 'sendMessageToUser').mockResolvedValue(mockResponse);

      const result = await service.sendMessageToUser(mockData as any);

      expect(result).toEqual(mockResponse);
      expect(userRepository.sendMessageToUser).toHaveBeenCalledWith(mockData);
    });

    it('should throw an error if sending message fails', async () => {
      const mockData = { id: '1', message: 'Hello' };
      jest.spyOn(userRepository, 'sendMessageToUser').mockRejectedValue(new Error('Failed to send message'));

      await expect(service.sendMessageToUser(mockData as any)).rejects.toThrow('Failed to send message');
    });
  });

  describe('sendMessageToUserWithEmail', () => {
    it('should send a message to user with email', async () => {
      const mockData = { id: '1', email: 'user@example.com', message: 'Hello' };
      const mockResponse = 'Message with email sent successfully';
      jest.spyOn(userRepository, 'sendMessageToUserWithEmail').mockResolvedValue(mockResponse);

      const result = await service.sendMessageToUserWithEmail(mockData as any);

      expect(result).toEqual(mockResponse);
      expect(userRepository.sendMessageToUserWithEmail).toHaveBeenCalledWith(mockData);
    });

    it('should throw an error if sending message with email fails', async () => {
      const mockData = { id: '1', email: 'user@example.com', message: 'Hello' };
      jest
        .spyOn(userRepository, 'sendMessageToUserWithEmail')
        .mockRejectedValue(new Error('Failed to send message with email'));

      await expect(service.sendMessageToUserWithEmail(mockData as any)).rejects.toThrow(
        'Failed to send message with email',
      );
    });
  });

  describe('gqlLogin', () => {
    it('should login a user via GraphQL', async () => {
      const header = { realm: 'some-realm' };
      const mockLoginInput = { username: 'user', password: 'pass' };
      const mockResponse = { accessToken: 'abc123' };
      jest.spyOn(userRepository, 'gqlLogin').mockResolvedValue(mockResponse);

      const result = await service.gqlLogin(mockLoginInput, header);

      expect(result).toEqual(mockResponse);
      expect(userRepository.gqlLogin).toHaveBeenCalledWith(mockLoginInput, header);
    });

    it('should throw an error if login fails', async () => {
      const header = { realm: 'some-realm' };
      const mockLoginInput = { username: 'user', password: 'pass' };
      jest.spyOn(userRepository, 'gqlLogin').mockRejectedValue(new Error('Failed to login'));

      await expect(service.gqlLogin(mockLoginInput, header)).rejects.toThrow('Failed to login');
    });
  });

  describe('getSupersetToken', () => {
    it('should return Superset token', async () => {
      const header = { realm: 'some-realm' };
      const mockInput = { resources: [{ type: 'dashboard', id: '1' }] };
      const mockResponse = { token: 'supersetToken' };
      jest.spyOn(userRepository, 'getSupersetToken').mockResolvedValue(mockResponse);

      const result = await service.getSupersetToken(mockInput, header);

      expect(result).toEqual(mockResponse);
      expect(userRepository.getSupersetToken).toHaveBeenCalledWith(mockInput, header);
    });

    it('should throw an error if Superset token is not generated', async () => {
      const header = { realm: 'some-realm' };
      const mockInput = { resources: [{ type: 'dashboard', id: '1' }] };
      jest.spyOn(userRepository, 'getSupersetToken').mockRejectedValue(new Error('Failed to generate Superset token'));

      await expect(service.getSupersetToken(mockInput, header)).rejects.toThrow('Failed to generate Superset token');
    });
  });

  describe('deleteUserSession', () => {
    it('should delete a user session', async () => {
      const header = { realm: 'some-realm' };
      const mockResponse = 'Session deleted successfully';
      jest.spyOn(userRepository, 'deleteUserSession').mockResolvedValue(mockResponse);

      const result = await service.deleteUserSession('sessionId', header);

      expect(result).toEqual(mockResponse);
      expect(userRepository.deleteUserSession).toHaveBeenCalledWith('sessionId', header);
    });

    it('should throw an error if session deletion fails', async () => {
      const header = { realm: 'some-realm' };
      jest.spyOn(userRepository, 'deleteUserSession').mockRejectedValue(new Error('Failed to delete session'));

      await expect(service.deleteUserSession('sessionId', header)).rejects.toThrow('Failed to delete session');
    });
  });

  describe('impersonateUser', () => {
    it('should impersonate a user', async () => {
      const header = { realm: 'some-realm' };
      const mockResponse = 'User impersonated successfully';
      jest.spyOn(userRepository, 'impersonateUser').mockResolvedValue(mockResponse);

      const result = await service.impersonateUser('userId', header);

      expect(result).toEqual(mockResponse);
      expect(userRepository.impersonateUser).toHaveBeenCalledWith('userId', header);
    });

    it('should throw an error if impersonation fails', async () => {
      const header = { realm: 'some-realm' };
      jest.spyOn(userRepository, 'impersonateUser').mockRejectedValue(new Error('Failed to impersonate user'));

      await expect(service.impersonateUser('userId', header)).rejects.toThrow('Failed to impersonate user');
    });
  });

  describe('checkUserRolesForTask', () => {
    it('should check user roles for a task', async () => {
      const header = { realm: 'some-realm' };
      const mockData = { userIds: [{ id: 'userId' }], roleNames: [{ name: 'roleName' }], workSpaceId: 'workspaceId' };
      const mockResponse = ['roleCheckResult'];
      jest.spyOn(userRepository, 'checkUserRolesForTask').mockResolvedValue(mockResponse);

      const result = await service.checkUserRolesForTask(mockData, header);

      expect(result).toEqual(mockResponse);
      expect(userRepository.checkUserRolesForTask).toHaveBeenCalledWith(mockData, header);
    });

    it('should throw an error if role check fails', async () => {
      const header = { realm: 'some-realm' };
      const mockData = { userIds: [{ id: 'userId' }], roleNames: [{ name: 'roleName' }], workSpaceId: 'workspaceId' };
      jest.spyOn(userRepository, 'checkUserRolesForTask').mockRejectedValue(new Error('Failed to check roles'));

      await expect(service.checkUserRolesForTask(mockData, header)).rejects.toThrow('Failed to check roles');
    });
  });

  describe('addCustomRolesToUser', () => {
    it('should add custom roles to a user', async () => {
      const header = { realm: 'some-realm' };
      const mockData = { userIds: [{ id: 'userId' }], roleNames: [{ name: 'roleName' }], workSpaceId: 'workspaceId' };
      const mockResponse = 'Roles added successfully';
      jest.spyOn(userRepository, 'addCustomRolesToUser').mockResolvedValue(mockResponse);

      const result = await service.addCustomRolesToUser(mockData, header);

      expect(result).toEqual(mockResponse);
      expect(userRepository.addCustomRolesToUser).toHaveBeenCalledWith(mockData, header);
    });

    it('should throw an error if adding roles fails', async () => {
      const header = { realm: 'some-realm' };
      const mockData = { userIds: [{ id: 'userId' }], roleNames: [{ name: 'roleName' }], workSpaceId: 'workspaceId' };
      jest.spyOn(userRepository, 'addCustomRolesToUser').mockRejectedValue(new Error('Failed to add roles'));

      await expect(service.addCustomRolesToUser(mockData, header)).rejects.toThrow('Failed to add roles');
    });
  });

  describe('deleteCustomRolesFromUser', () => {
    it('should delete custom roles from a user', async () => {
      const header = { realm: 'some-realm' };
      const mockData = { userIds: [{ id: 'userId' }], roleNames: [{ name: 'roleName' }], workSpaceId: 'workspaceId' };
      const mockResponse = 'Roles deleted successfully';
      jest.spyOn(userRepository, 'deleteCustomRolesFromUser').mockResolvedValue(mockResponse);

      const result = await service.deleteCustomRolesFromUser(mockData, header);

      expect(result).toEqual(mockResponse);
      expect(userRepository.deleteCustomRolesFromUser).toHaveBeenCalledWith(mockData, header);
    });

    it('should throw an error if deleting roles fails', async () => {
      const header = { realm: 'some-realm' };
      const mockData = { userIds: [{ id: 'userId' }], roleNames: [{ name: 'roleName' }], workSpaceId: 'workspaceId' };
      jest.spyOn(userRepository, 'deleteCustomRolesFromUser').mockRejectedValue(new Error('Failed to delete roles'));

      await expect(service.deleteCustomRolesFromUser(mockData, header)).rejects.toThrow('Failed to delete roles');
    });
  });

  describe('updateCustomRolesFromUser', () => {
    it('should update custom roles of a user', async () => {
      const header = { realm: 'some-realm' };
      const mockData = { userIds: [{ id: 'userId' }], roleNames: [{ name: 'roleName' }], workSpaceId: 'workspaceId' };
      const mockResponse = 'Roles updated successfully';
      jest.spyOn(userRepository, 'updateCustomRolesFromUser').mockResolvedValue(mockResponse);

      const result = await service.updateCustomRolesFromUser(mockData, header);

      expect(result).toEqual(mockResponse);
      expect(userRepository.updateCustomRolesFromUser).toHaveBeenCalledWith(mockData, header);
    });

    it('should throw an error if updating roles fails', async () => {
      const header = { realm: 'some-realm' };
      const mockData = { userIds: [{ id: 'userId' }], roleNames: [{ name: 'roleName' }], workSpaceId: 'workspaceId' };
      jest.spyOn(userRepository, 'updateCustomRolesFromUser').mockRejectedValue(new Error('Failed to update roles'));

      await expect(service.updateCustomRolesFromUser(mockData, header)).rejects.toThrow('Failed to update roles');
    });
  });

  describe('getUserRolesForTask', () => {
    it('should return roles of a user for a specific task', async () => {
      const header = { realm: 'some-realm' };
      const mockData = { userIds: [{ id: 'userId' }], workSpaceId: 'workspaceId' };
      const mockResponse = ['role1', 'role2'];
      jest.spyOn(userRepository, 'getUserRolesForTask').mockResolvedValue(mockResponse);

      const result = await service.getUserRolesForTask(mockData, header);

      expect(result).toEqual(mockResponse);
      expect(userRepository.getUserRolesForTask).toHaveBeenCalledWith(mockData, header);
    });

    it('should throw an error if roles for task are not found', async () => {
      const header = { realm: 'some-realm' };
      const mockData = { userIds: [{ id: 'userId' }], workSpaceId: 'workspaceId' };
      jest.spyOn(userRepository, 'getUserRolesForTask').mockRejectedValue(new Error('Roles not found'));

      await expect(service.getUserRolesForTask(mockData, header)).rejects.toThrow('Roles not found');
    });
  });

  describe('getUserSessions', () => {
    it('should return user sessions', async () => {
      const header = { realm: 'some-realm' };
      const mockSession = { id: 'sessionId', data: 'sessionData' };
      jest.spyOn(userRepository, 'getUserSessions').mockResolvedValue(mockSession);

      const result = await service.getUserSessions('sessionId', header);

      expect(result).toEqual(mockSession);
      expect(userRepository.getUserSessions).toHaveBeenCalledWith('sessionId', header);
    });

    it('should throw an error if sessions are not found', async () => {
      const header = { realm: 'some-realm' };
      jest.spyOn(userRepository, 'getUserSessions').mockRejectedValue(new Error('Sessions not found'));

      await expect(service.getUserSessions('sessionId', header)).rejects.toThrow('Sessions not found');
    });
  });

  describe('addPictureToUser', () => {
    it('should add a picture to a user', async () => {
      const header = { realm: 'some-realm' };
      const mockFile = { fieldname: 'file', buffer: Buffer.from('file content'), originalname: 'profile.jpg' };
      const mockResponse = 'Picture added successfully';
      jest.spyOn(userRepository, 'addPictureToUser').mockResolvedValue(mockResponse);

      const result = await service.addPictureToUser('userId', mockFile as any, header);

      expect(result).toEqual(mockResponse);
      expect(userRepository.addPictureToUser).toHaveBeenCalledWith('userId', mockFile, header);
    });

    it('should throw an error if adding picture fails', async () => {
      const header = { realm: 'some-realm' };
      const mockFile = { fieldname: 'file', buffer: Buffer.from('file content'), originalname: 'profile.jpg' };
      jest.spyOn(userRepository, 'addPictureToUser').mockRejectedValue(new Error('Failed to add picture'));

      await expect(service.addPictureToUser('userId', mockFile as any, header)).rejects.toThrow(
        'Failed to add picture',
      );
    });
  });

  describe('updatePictureOfUser', () => {
    it('should update the picture of a user', async () => {
      const header = { realm: 'some-realm' };
      const mockFile = { fieldname: 'file', buffer: Buffer.from('file content'), originalname: 'profile.jpg' };
      const mockResponse = 'Picture updated successfully';
      jest.spyOn(userRepository, 'updatePictureOfUser').mockResolvedValue(mockResponse);

      const result = await service.updatePictureOfUser('userId', mockFile as any, header);

      expect(result).toEqual(mockResponse);
      expect(userRepository.updatePictureOfUser).toHaveBeenCalledWith('userId', mockFile, header);
    });

    it('should throw an error if updating picture fails', async () => {
      const header = { realm: 'some-realm' };
      const mockFile = { fieldname: 'file', buffer: Buffer.from('file content'), originalname: 'profile.jpg' };
      jest.spyOn(userRepository, 'updatePictureOfUser').mockRejectedValue(new Error('Failed to update picture'));

      await expect(service.updatePictureOfUser('userId', mockFile as any, header)).rejects.toThrow(
        'Failed to update picture',
      );
    });
  });

  describe('getMultipleGroup', () => {
    it('should return multiple groups', async () => {
      const header = { realm: 'some-realm' };
      const mockGroups = [
        { id: 'groupId1', name: 'Group 1' },
        { id: 'groupId2', name: 'Group 2' },
      ];
      jest.spyOn(userRepository, 'getMultipleGroup').mockResolvedValue(mockGroups);

      const result = await service.getMultipleGroup(
        { groupGetArray: [{ id: 'groupId1' }, { id: 'groupId2' }] },
        header,
      );

      expect(result).toEqual(mockGroups);
      expect(userRepository.getMultipleGroup).toHaveBeenCalledWith(
        { groupGetArray: [{ id: 'groupId1' }, { id: 'groupId2' }] },
        header,
      );
    });

    it('should throw an error if retrieving groups fails', async () => {
      const header = { realm: 'some-realm' };
      jest.spyOn(userRepository, 'getMultipleGroup').mockRejectedValue(new Error('Failed to retrieve groups'));

      await expect(
        service.getMultipleGroup({ groupGetArray: [{ id: 'groupId1' }, { id: 'groupId2' }] }, header),
      ).rejects.toThrow('Failed to retrieve groups');
    });
  });

  describe('autoRefreshToken', () => {
    it('should refresh token automatically', async () => {
      const header = { realm: 'some-realm' };
      const mockInput = { refreshToken: 'some-refresh-token' };
      const mockResponse = { accessToken: 'newAccessToken' };
      jest.spyOn(userRepository, 'autoRefreshToken').mockResolvedValue(mockResponse);

      const result = await service.autoRefreshToken(mockInput, header);

      expect(result).toEqual(mockResponse);
      expect(userRepository.autoRefreshToken).toHaveBeenCalledWith(mockInput, header);
    });

    it('should throw an error if token refresh fails', async () => {
      const header = { realm: 'some-realm' };
      const mockInput = { refreshToken: 'some-refresh-token' };
      jest.spyOn(userRepository, 'autoRefreshToken').mockRejectedValue(new Error('Failed to refresh token'));

      await expect(service.autoRefreshToken(mockInput, header)).rejects.toThrow('Failed to refresh token');
    });
  });

  describe('getGroupsWithSearchString', () => {
    it('should return groups based on search string', async () => {
      const header = { realm: 'some-realm' };
      const mockGroups = [{ id: 'groupId1', name: 'Group 1' }];
      jest.spyOn(userRepository, 'getGroupsWithSearchString').mockResolvedValue(mockGroups);

      const result = await service.getGroupsWithSearchString(
        { searchColumn: 'name', searchString: 'Group' },
        { page: 1, limit: 10 } as any,
        header,
      );

      expect(result).toEqual(mockGroups);
      expect(userRepository.getGroupsWithSearchString).toHaveBeenCalledWith(
        { searchColumn: 'name', searchString: 'Group' },
        { page: 1, limit: 10 },
        header,
      );
    });

    it('should throw an error if no groups are found', async () => {
      const header = { realm: 'some-realm' };
      jest.spyOn(userRepository, 'getGroupsWithSearchString').mockRejectedValue(new Error('No groups found'));

      await expect(
        service.getGroupsWithSearchString(
          { searchColumn: 'name', searchString: 'Group' },
          { page: 1, limit: 10 } as any,
          header,
        ),
      ).rejects.toThrow('No groups found');
    });
  });

  describe('getRolesWithSearchString', () => {
    it('should return roles based on search string', async () => {
      const header = { realm: 'some-realm' };
      const mockRoles = [{ id: 'roleId1', name: 'Role 1' }];
      jest.spyOn(userRepository, 'getRolesWithSearchString').mockResolvedValue(mockRoles);

      const result = await service.getRolesWithSearchString(
        { searchColumn: 'name', searchString: 'Role' },
        { page: 1, limit: 10 } as any,
        header,
      );

      expect(result).toEqual(mockRoles);
      expect(userRepository.getRolesWithSearchString).toHaveBeenCalledWith(
        { searchColumn: 'name', searchString: 'Role' },
        { page: 1, limit: 10 },
        header,
      );
    });

    it('should throw an error if no roles are found', async () => {
      const header = { realm: 'some-realm' };
      jest.spyOn(userRepository, 'getRolesWithSearchString').mockRejectedValue(new Error('No roles found'));

      await expect(
        service.getRolesWithSearchString(
          { searchColumn: 'name', searchString: 'Role' },
          { page: 1, limit: 10 } as any,
          header,
        ),
      ).rejects.toThrow('No roles found');
    });
  });

  describe('findRoles', () => {
    it('should return roles', async () => {
      const header = { realm: 'some-realm' };
      const mockRoles = [{ id: 'roleId1', name: 'Role 1' }];
      jest.spyOn(userRepository, 'findRoles').mockResolvedValue(mockRoles);

      const result = await service.findRoles({ page: 1, limit: 10 } as any, header);

      expect(result).toEqual(mockRoles);
      expect(userRepository.findRoles).toHaveBeenCalledWith({ page: 1, limit: 10 }, header);
    });

    it('should throw an error if no roles are found', async () => {
      const header = { realm: 'some-realm' };
      jest.spyOn(userRepository, 'findRoles').mockRejectedValue(new Error('No roles found'));

      await expect(service.findRoles({ page: 1, limit: 10 } as any, header)).rejects.toThrow('No roles found');
    });
  });

  describe('findGroups', () => {
    it('should return groups', async () => {
      const header = { realm: 'some-realm' };
      const mockGroups = [{ id: 'groupId1', name: 'Group 1' }];
      jest.spyOn(userRepository, 'findGroups').mockResolvedValue(mockGroups);

      const result = await service.findGroups({ page: 1, limit: 10 } as any, header);

      expect(result).toEqual(mockGroups);
      expect(userRepository.findGroups).toHaveBeenCalledWith({ page: 1, limit: 10 }, header);
    });

    it('should throw an error if no groups are found', async () => {
      const header = { realm: 'some-realm' };
      jest.spyOn(userRepository, 'findGroups').mockRejectedValue(new Error('No groups found'));

      await expect(service.findGroups({ page: 1, limit: 10 } as any, header)).rejects.toThrow('No groups found');
    });
  });

  describe('findUserGroups', () => {
    it('should return user groups', async () => {
      const header = { realm: 'some-realm' };
      const mockGroups = [{ id: 'groupId1', name: 'Group 1' }];
      jest.spyOn(userRepository, 'findUserGroups').mockResolvedValue(mockGroups);

      const result = await service.findUserGroups('userId1', header);

      expect(result).toEqual(mockGroups);
      expect(userRepository.findUserGroups).toHaveBeenCalledWith('userId1', header);
    });

    it('should throw an error if no user groups are found', async () => {
      const header = { realm: 'some-realm' };
      jest.spyOn(userRepository, 'findUserGroups').mockRejectedValue(new Error('No user groups found'));

      await expect(service.findUserGroups('userId1', header)).rejects.toThrow('No user groups found');
    });
  });

  describe('findOneGroupdById', () => {
    it('should return a group by ID', async () => {
      const header = { realm: 'some-realm' };
      const mockGroup = { id: 'groupId1', name: 'Group 1' };
      jest.spyOn(userRepository, 'findOneGroupdById').mockResolvedValue(mockGroup);

      const result = await service.findOneGroupdById('groupId1', header);

      expect(result).toEqual(mockGroup);
      expect(userRepository.findOneGroupdById).toHaveBeenCalledWith('groupId1', header);
    });

    it('should throw an error if group is not found', async () => {
      const header = { realm: 'some-realm' };
      jest.spyOn(userRepository, 'findOneGroupdById').mockRejectedValue(new Error('Group not found'));

      await expect(service.findOneGroupdById('groupId1', header)).rejects.toThrow('Group not found');
    });
  });

  describe('findOneRoleById', () => {
    it('should return a role by ID', async () => {
      const header = { realm: 'some-realm' };
      const mockRole = { id: 'roleId1', name: 'Role 1' };
      jest.spyOn(userRepository, 'findOneRoleById').mockResolvedValue(mockRole);

      const result = await service.findOneRoleById('roleId1', header);

      expect(result).toEqual(mockRole);
      expect(userRepository.findOneRoleById).toHaveBeenCalledWith('roleId1', header);
    });

    it('should throw an error if role is not found', async () => {
      const header = { realm: 'some-realm' };
      jest.spyOn(userRepository, 'findOneRoleById').mockRejectedValue(new Error('Role not found'));

      await expect(service.findOneRoleById('roleId1', header)).rejects.toThrow('Role not found');
    });
  });

  describe('updateUserGroup', () => {
    it('should update a user group', async () => {
      const header = { realm: 'some-realm' };
      const mockResponse = 'User group updated successfully';
      jest.spyOn(userRepository, 'updateUserGroup').mockResolvedValue(mockResponse);

      const result = await service.updateUserGroup('userId1', 'groupId1', header);

      expect(result).toEqual(mockResponse);
      expect(userRepository.updateUserGroup).toHaveBeenCalledWith('userId1', 'groupId1', header);
    });

    it('should throw an error if updating user group fails', async () => {
      const header = { realm: 'some-realm' };
      jest.spyOn(userRepository, 'updateUserGroup').mockRejectedValue(new Error('Failed to update user group'));

      await expect(service.updateUserGroup('userId1', 'groupId1', header)).rejects.toThrow(
        'Failed to update user group',
      );
    });
  });

  describe('deleteUserGroup', () => {
    it('should delete a user group', async () => {
      const header = { realm: 'some-realm' };
      const mockResponse = 'User group deleted successfully';
      jest.spyOn(userRepository, 'deleteUserGroup').mockResolvedValue(mockResponse);

      const result = await service.deleteUserGroup('userId1', 'groupId1', header);

      expect(result).toEqual(mockResponse);
      expect(userRepository.deleteUserGroup).toHaveBeenCalledWith('userId1', 'groupId1', header);
    });

    it('should throw an error if deleting user group fails', async () => {
      const header = { realm: 'some-realm' };
      jest.spyOn(userRepository, 'deleteUserGroup').mockRejectedValue(new Error('Failed to delete user group'));

      await expect(service.deleteUserGroup('userId1', 'groupId1', header)).rejects.toThrow(
        'Failed to delete user group',
      );
    });
  });

  describe('addRolesToGroup', () => {
    it('should add roles to a group', async () => {
      const header = { realm: 'some-realm' };
      const mockResponse = 'Roles added to group successfully';
      jest.spyOn(userRepository, 'addRolesToGroup').mockResolvedValue(mockResponse);

      const result = await service.addRolesToGroup('groupId1', { roles: [{ name: 'Role 1' }] } as any, header);

      expect(result).toEqual(mockResponse);
      expect(userRepository.addRolesToGroup).toHaveBeenCalledWith('groupId1', { roles: [{ name: 'Role 1' }] }, header);
    });

    it('should throw an error if adding roles to group fails', async () => {
      const header = { realm: 'some-realm' };
      jest.spyOn(userRepository, 'addRolesToGroup').mockRejectedValue(new Error('Failed to add roles to group'));

      await expect(service.addRolesToGroup('groupId1', { roles: [{ name: 'Role 1' }] } as any, header)).rejects.toThrow(
        'Failed to add roles to group',
      );
    });
  });
});
