import { Controller, Post, Body, Headers, Get, Query, NotFoundException, Res } from '@nestjs/common';
import { SocketGateway } from './events.gateway';
import { UserRoles } from 'src/common/const/keycloak.role.enum';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiGatewayTimeoutResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Roles, Unprotected } from 'nest-keycloak-connect';
import { NestKafkaService } from '@signumtte/ifmcommon/dist';
import { SocketService } from './socket.service';

@ApiTags('spare')
@Controller('socket-controller')
export class SocketController {
  constructor(private readonly notificationGateway: SocketGateway, private readonly kafkaService: NestKafkaService) {}

  @Post('send')
  @Unprotected()
  async sendNotification(@Headers() header) {
    try {
      // const x = await this.kafkaService.producerSendMessage('sendEmail', 'test');
      const y = await this.kafkaService.producerSendMessage('notification', JSON.stringify([{
        userId: 'ab377dc9-ccba-4c49-9e7c-136fc6cc7727',
        payload: {
          name: 'Test Notification123',
          description: 'This is a test notification',
          type: 'Task',
          taskId: 147,
        },
      }]));
      // console.log(x);

      return `Notification sent to user `;
    } catch (error) {
      console.error(error);
      throw error
    }
  }



  @Get('online-users')
  @Unprotected()
  async getOnlineUsers(@Headers() header) {
    try {
      // Get online users (just the user IDs)
      const onlineUsers = Array.from(this.notificationGateway.clients.keys());
      
      // Get socket-to-user mapping with serializable data (socket ID instead of socket object)
      const socketToUserInfo = Array.from(this.notificationGateway.socketToUser.entries()).map(([socket, userId]) => ({
        socketId: socket.id,
        userId: userId,
        tabId: socket.handshake.auth?.tabId || 'unknown',
        connected: socket.connected,
        connectionTime: socket.handshake.time
      }));

      // Group socket info by userId
      const socketsByUser = socketToUserInfo.reduce((acc, socketInfo) => {
        if (!acc[socketInfo.userId]) {
          acc[socketInfo.userId] = [];
        }
        acc[socketInfo.userId].push({
          socketId: socketInfo.socketId,
          tabId: socketInfo.tabId,
          connected: socketInfo.connected,
          connectionTime: socketInfo.connectionTime
        });
        return acc;
      }, {} as Record<string, Array<{socketId: string, tabId: string, connected: boolean, connectionTime: string}>>);

      // Get user connection counts
      const userConnectionCounts = {};
      this.notificationGateway.clients.forEach((sockets, userId) => {
        userConnectionCounts[userId] = sockets.size;
      });

      return {
        onlineUsers,
        // socketToUserInfo,
        socketsByUser,
        userConnectionCounts,
        totalUsers: onlineUsers.length,
        totalConnections: socketToUserInfo.length
      };
    } catch (error) {
      console.error(error);
      throw error
    }
  }
}

@Controller('karel')
export class KarelController {
  constructor(private readonly notificationGateway: SocketGateway,private readonly socketService: SocketService) {}

  @Get('call')
  @Unprotected()
  async emitCallEvent(@Query() query: Record<string, any>, @Body() body: any, @Headers() headers: any, @Res() res: any) {
    try {
    const userId =   await this.socketService.getUserIdByUsername(query.username);
      if (!userId) {
        throw new NotFoundException(`User with username ${query.username} not found`);
      }
      
      // Emit to only one tab of the user instead of all tabs
      const success = await this.notificationGateway.emitEventToOneTabOfUser(userId, 'call', query);
      
      if (success) {
        return res
          .status(200)
          .send(`
            <!doctype html>
            <html>
              <head><title>Closing...</title></head>
              <body>
                <script>
                  // Try to close immediately
                  window.close();

                  // Fallback: if blocked, redirect to a light "done" page
                  setTimeout(() => {
                    if (!window.closed) {
                      window.location.href = 'about:blank';
                    }
                  }, 200);
                </script>
              </body>
            </html>
          `);
      }
      
      return {
        success: success,
        message: success ? 'Call event sent to user tab' : 'No available connection for user'
      };
    } catch (error) {
      console.error(error);
      throw error
    }
  }
}
