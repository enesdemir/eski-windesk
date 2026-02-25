import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { UserFunctionInterface } from '../src/common/interface/user.func.interface';
import { AppModule } from '../src/app.module';
import { RepositoryEnums } from '../src/common/const/repository.enum';
import { Neo4jLabelEnum } from '../src/common/const/neo4j.label.enum';



describe('UserService (e2e)', () => {
  let app: INestApplication;
  let userRepository: UserFunctionInterface;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();

    userRepository = app.get<UserFunctionInterface>(RepositoryEnums.USER);
  });

  afterAll(async () => {
    await app.close();
  });

  it('/users/:id (GET) should return a user when found', async () => {
    const userId = '1';
    const header = { realm: 'some-realm', authorization: 'some-token' };
    const mockUser = { id: userId, properties: { username: 'test-user' }, labels: [Neo4jLabelEnum.USER] };

    // Mock repository response
    jest.spyOn(userRepository, 'findOneById').mockResolvedValue(mockUser);

    const response = await request(app.getHttpServer())
      .get(`/users/${userId}`)
      .set(header)
      .expect(200);

    expect(response.body).toEqual(mockUser);
    expect(userRepository.findOneById).toHaveBeenCalledWith(userId, header);
  });

  it('/users/:id (GET) should return 404 when user is not found', async () => {
    const userId = '1';
    const header = { realm: 'some-realm', authorization: 'some-token' };

    // Mock repository response
    jest.spyOn(userRepository, 'findOneById').mockResolvedValue(null);

    const response = await request(app.getHttpServer())
      .get(`/users/${userId}`)
      .set(header)
      .expect(404);

    expect(response.body).toEqual({
      statusCode: 404,
      message: 'User not found',
    });
    expect(userRepository.findOneById).toHaveBeenCalledWith(userId, header);
  });

  it('/users/:id (GET) should handle repository errors', async () => {
    const userId = '1';
    const header = { realm: 'some-realm', authorization: 'some-token' };

    // Mock repository to throw an error
    jest.spyOn(userRepository, 'findOneById').mockRejectedValue(new Error('Something went wrong'));

    const response = await request(app.getHttpServer())
      .get(`/users/${userId}`)
      .set(header)
      .expect(500);

    expect(response.body).toEqual({
      statusCode: 500,
      message: 'Internal server error',
    });
  });
});
