import { Controller, HttpException, UseFilters, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { EventPattern, Payload, RpcException } from '@nestjs/microservices';
import { Unprotected } from 'nest-keycloak-connect';
import { Neo4jService } from '@signumtte/sgnm-neo4j/dist';
import { HttpRequestHandler } from 'src/common/class/http.request.helper.class';
import { CustomRpcExceptionFilter, NestKafkaService } from '@signumtte/ifmcommon/dist';
import { I18nService } from 'nestjs-i18n';
// import novu from 'src/common/configs/novu.config';
// import { a } from 'pino-loki/shared/pino-loki.a65eb127';

@UseFilters(new CustomRpcExceptionFilter())
@Controller('workSpaceListener')
@Unprotected()
export class TaskListenerController {
  constructor(
    private readonly neo4jService: Neo4jService,
    private readonly httpService: HttpRequestHandler,
    private readonly configService: ConfigService,
    private readonly i18n: I18nService,
    private readonly kafkaService: NestKafkaService,
  ) {}

  mobileNotificationLogger = new Logger('Mobile Notification');

  @EventPattern('sendNotification')
  async sendNotification(@Payload() data) {
    try {
      const { users, id, currentUser, usersWithProperties, description, name, authorization } = data;

      const withoutCurrentUser = users.filter((user) => user != currentUser);
      console.log('WEB-withoutCurrentUser', withoutCurrentUser.length);

      const kafkaObject = await Promise.all(
        withoutCurrentUser.map(async (currentUser, index) => {
          const user: any = await this.httpService
            .get(`${await this.configService.get('USER_URL')}/${currentUser}`, { authorization })
            .then((response) => response)
            .catch((err) => {
              throw new HttpException(err, 500);
            });

          return {
            userId: currentUser,
            payload: {
              name: 'Task Added',
              description: this.i18n.t('greet.TASK_ADDED', { args: { name }, lang: user?.properties?.language }),
              type: 'Task',
              taskId: id,
            },
          };
        }),
      );

      this.kafkaService.producerSendMessage('notification', JSON.stringify(kafkaObject));

      // for (let i = 0; i < withoutCurrentUser.length; i++) {
      //   const user: any = await this.httpService
      //     .get(`${await this.configService.get('USER_URL')}/${withoutCurrentUser[i]}`, { authorization })
      //     .then((response) => response)
      //     .catch((err) => {
      //       throw new HttpException(err, 500);
      //     });

      //   await novu().trigger('task', {
      //     to: {
      //       subscriberId: withoutCurrentUser[i],
      //     },
      //     payload: {
      //       content: this.i18n.t('greet.TASK_ADDED', { args: { name }, lang: user?.properties?.language }),
      //     },
      //   });
      // }

      const withoutCurrentUserWithProperties = usersWithProperties.filter(
        (user) => user.properties.referenceId != currentUser,
      );

      console.log('WEB-withoutCurrentUserWithProperties', withoutCurrentUserWithProperties.length);
      // mobil notification
      for (let i = 0; i < withoutCurrentUserWithProperties.length; i++) {
        console.log('MOBILLLLL-withoutCurrentUserWithProperties', withoutCurrentUserWithProperties);
        console.log('MOBILLLLL-withoutCurrentUserWithProperties.length', withoutCurrentUserWithProperties.length);
        if (withoutCurrentUserWithProperties[i].properties.firebaseToken) {
          await this.httpService
            .post(
              this.configService.get('FIREBASE_NOTIFICATION_URL'),
              {
                to: withoutCurrentUserWithProperties[i].properties.firebaseToken,
                notification: {
                  body: description,
                  OrganizationId: '2',
                  content_available: true,
                  priority: 'high',
                  title: id + '-' + name,
                  sound: 'default',
                },
                data: {
                  taskName: name,
                  taskDescription: description,
                  taskId: id,
                },
              },
              {
                authorization: 'key=' + this.configService.get('FIREBASE_ACCESS_TOKEN'),
              },
            )
            .catch((err) => {
              this.mobileNotificationLogger.error(err);
            });
        }
      }
    } catch (error) {
      throw error;
    }
  }

  @EventPattern('sendNotificationWhenTaskStateChanged')
  async sendNotificationWhenTaskStateChanged(@Payload() data) {
    try {
      const { users, id, currentUser, taskName, stateName, authorization } = data;

      const withoutCurrentUser = users.filter((user) => user != currentUser);

      const kafkaObject = await Promise.all(
        withoutCurrentUser.map(async (currentUser, index) => {
          const user: any = await this.httpService
            .get(`${await this.configService.get('USER_URL')}/${currentUser}`, { authorization })
            .then((response) => response)
            .catch((err) => {
              throw new HttpException(err, 500);
            });

          return {
            userId: currentUser,
            payload: {
              name: 'Task State Changed',
              description: this.i18n.t('greet.STATE_CHANGED', {
                args: { taskName, stateName },
                lang: user?.properties?.language,
              }),
              type: 'Task',
              taskId: id,
            },
          };
        }),
      );

      this.kafkaService.producerSendMessage('notification', JSON.stringify(kafkaObject));

      // for (let i = 0; i < withoutCurrentUser.length; i++) {
      //   const user: any = await this.httpService
      //     .get(`${await this.configService.get('USER_URL')}/${withoutCurrentUser[i]}`, { authorization })
      //     .then((response) => response)
      //     .catch((err) => {
      //       throw new HttpException(err, 500);
      //     });

      //   await novu().trigger('task-state', {
      //     to: {
      //       subscriberId: withoutCurrentUser[i],
      //     },
      //     payload: {
      //       content: this.i18n.t('greet.STATE_CHANGED', {
      //         args: { taskName, stateName },
      //         lang: user?.properties?.language,
      //       }),
      //     },
      //   });
      // }
    } catch (error) {
      throw new Error(error);
    }
  }

  @EventPattern('sendEmailWhenMaterialRequested')
  async sendEmailWhenMaterialRequested(@Payload() data) {
    try {
      const { users, currentUser, header } = data;
      const { authorization } = header;

      let usersArray = [];
      for (let i = 0; i < users.users.length; i++) {
        const user: any = await this.httpService
          .get(`${await this.configService.get('USER_URL')}/${users.users[i]}`, { authorization })
          .then((response) => response)
          .catch((err) => {
            throw new HttpException(err, 500);
          });

        if (!user) {
          throw new HttpException('user bulunamadı', 404);
        } else {
          if (user?.properties?.email?.length > 0) {
            usersArray.push(user);
          }
        }
      }

      for (let index = 0; index < usersArray.length; index++) {
        let materialString: string = this.i18n.t('greet.EMAIL_REQUESTED_MATERIAL', {
          lang: usersArray[index].properties?.language,
        });
        users.requestedMaterials.map(async (material) => {
          materialString += this.i18n.t('greet.EMAIL_REQUESTED_MATERIALS', {
            args: { materialName: material.name, amount: material.amount },
            lang: usersArray[index].properties?.language,
          });

          //   await novu().trigger('warehouse-task-email', {
          //   to: {
          //     subscriberId: usersArray[index].properties?.referenceId,
          //     email: usersArray[index].properties?.email
          //   },
          //    payload: {
          //     greet:this.i18n.t('greet.EMAIL_GREETING',{lang: usersArray[index].properties?.language}),
          //     user: this.i18n.t('greet.EMAIL_USER',{args:{user:users.technicalUser},lang: usersArray[index].properties?.language}),
          //     taskId: this.i18n.t('greet.EMAIL_TASK_NO',{args:{taskId:users.taskId},lang: usersArray[index].properties?.language}),
          //     materials: materialString,
          //     check:this.i18n.t('greet.EMAIL_CHECK_INBOX',{lang: usersArray[index].properties?.language}),
          //     greet2:this.i18n.t('greet.EMAIL_GREETING_2',{lang: usersArray[index].properties?.language})}
          //  });
        });
      }
    } catch (error) {
      throw new Error(error);
    }
  }

  @EventPattern('sendNotificationWhenTaskHadRejected')
  async sendNotificationWhenTaskHadRejected(@Payload() data) {
    try {
      const { users, id, response, taskName, authorization, rejectDescription, language } = data;

      console.log('users', users);
      console.log('response', response);

      const kafkaObject = await Promise.all(
        users.map(async (currentUser, index) => {
          const user: any = await this.httpService
            .get(`${await this.configService.get('USER_URL')}/${currentUser}`, { authorization })
            .then((response) => response)
            .catch((err) => {
              throw new HttpException(err, 500);
            });

          return {
            userId: currentUser,
            payload: {
              name: 'Task Rejected',
              description: this.i18n.t('greet.TASK_REJECTED', {
                args: { taskName, reason: response, rejectDescription },
                lang: user?.properties?.language,
              }),
              type: 'Task',
              taskId: id,
            },
          };
        }),
      );

      this.kafkaService.producerSendMessage('notification', JSON.stringify(kafkaObject));

      // for (let i = 0; i < users.length; i++) {
      //   const user: any = await this.httpService
      //     .get(`${await this.configService.get('USER_URL')}/${users[i]}`, { authorization })
      //     .then(
      //       (response) =>
      //         // console.log(
      //         //   '----------------------------------------------------------------------------------------------------response',
      //         //   response,
      //         // ),
      //         response,
      //     )
      //     .catch((err) => {
      //       throw new HttpException(err, 500);
      //     });

      //   await novu().trigger('task-rejected', {
      //     to: {
      //       subscriberId: users[i],
      //     },
      //     payload: {
      //       content: this.i18n.t('greet.TASK_REJECTED', {
      //         args: { taskName, reason: response, rejectDescription },
      //         lang: user?.properties?.language,
      //       }),
      //     },
      //   });
      // }
    } catch (error) {
      throw new Error(error);
    }
  }

  @EventPattern('sendNotificationWhenMaterialRequestApproved')
  async sendNotificationWhenMaterialRequestApproved(@Payload() data) {
    try {
      const { users, id, currentUser, taskName, authorization } = data;

      const withoutCurrentUser = users.filter((user) => user != currentUser);

      const kafkaObject = await Promise.all(
        withoutCurrentUser.map(async (currentUser, index) => {
          const user: any = await this.httpService
            .get(`${await this.configService.get('USER_URL')}/${currentUser}`, { authorization })
            .then((response) => response)
            .catch((err) => {
              throw new HttpException(err, 500);
            });

          return {
            userId: currentUser,
            payload: {
              name: 'Material Request Approved',
              description: this.i18n.t('greet.MATERIAL_REQUEST_APPROVED', {
                args: { taskName },
                lang: user?.properties?.language,
              }),
              type: 'Task',
              taskId: id,
            },
          };
        }),
      );

      this.kafkaService.producerSendMessage('notification', JSON.stringify(kafkaObject));

      // for (let i = 0; i < withoutCurrentUser.length; i++) {
      //   const user: any = await this.httpService
      //     .get(`${await this.configService.get('USER_URL')}/${withoutCurrentUser[i]}`, { authorization })
      //     .then((response) => response)
      //     .catch((err) => {
      //       throw new HttpException(err, 500);
      //     });

      //   await novu().trigger('material-request-approved', {
      //     to: {
      //       subscriberId: withoutCurrentUser[i],
      //     },
      //     payload: {
      //       content: this.i18n.t('greet.MATERIAL_REQUEST_APPROVED', {
      //         args: { taskName },
      //         lang: user?.properties?.language,
      //       }),
      //     },
      //   });
      // }
    } catch (error) {
      throw new Error(error);
    }
  }

  @EventPattern('sendNotificationWhenMaterialRequestRejected')
  async sendNotificationWhenMaterialRequestRejected(@Payload() data) {
    try {
      const { users, id, currentUser, response, taskName, authorization } = data;

      const withoutCurrentUser = users.filter((user) => user != currentUser);

      const kafkaObject = await Promise.all(
        withoutCurrentUser.map(async (currentUser, index) => {
          const user: any = await this.httpService
            .get(`${await this.configService.get('USER_URL')}/${currentUser}`, { authorization })
            .then((response) => response)
            .catch((err) => {
              throw new HttpException(err, 500);
            });

          return {
            userId: currentUser,
            payload: {
              name: 'Material Request Rejected',
              description: this.i18n.t('greet.MATERIAL_REQUEST_REJECTED', {
                args: { taskName, reason: response },
                lang: user?.properties?.language,
              }),
              type: 'Task',
              taskId: id,
            },
          };
        }),
      );

      this.kafkaService.producerSendMessage('notification', JSON.stringify(kafkaObject));

      // for (let i = 0; i < withoutCurrentUser.length; i++) {
      //   const user: any = await this.httpService
      //     .get(`${await this.configService.get('USER_URL')}/${withoutCurrentUser[i]}`, { authorization })
      //     .then((response) => response)
      //     .catch((err) => {
      //       throw new HttpException(err, 500);
      //     });

      //   await novu().trigger('material-request-rejected', {
      //     to: {
      //       subscriberId: withoutCurrentUser[i],
      //     },
      //     payload: {
      //       content: this.i18n.t('greet.MATERIAL_REQUEST_REJECTED', {
      //         args: { reason: '' },
      //         lang: user?.properties?.language,
      //       }),
      //     },
      //   });
      // }
    } catch (error) {
      throw new Error(error);
    }
  }
}
