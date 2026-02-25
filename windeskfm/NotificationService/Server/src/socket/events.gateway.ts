import {
  SubscribeMessage,
  WebSocketGateway,
  OnGatewayConnection,
  OnGatewayDisconnect,
  WebSocketServer,
  MessageBody,
  ConnectedSocket,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import * as jwtDecode from 'jwt-decode';

@WebSocketGateway({
   cors: {
    origin: '*',
  },
  namespace: '/',
  path: process.env.NODE_ENV === 'production' ?  "/notification-api/socket.io" : '/socket.io', //path to this microservice on isitio
})
export class SocketGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  // Map to store multiple connections per user: userId -> Set of sockets
  public clients: Map<string, Set<Socket>> = new Map();
  // Map to store socket to user mapping for quick lookups
  public socketToUser: Map<Socket, string> = new Map();

  handleConnection(client: Socket) {
    const userId = this.getUserIdFromClient(client);
    const tabId = this.getTabIdFromClient(client);
    console.log(`User ${userId} connected with tab ${tabId}`);

    if (userId) {
      // Add socket to user's set of connections
      if (!this.clients.has(userId)) {
        this.clients.set(userId, new Set());
      }
      this.clients.get(userId)?.add(client);
      this.socketToUser.set(client, userId);
      
      console.log(`Total connections for user ${userId}: ${this.clients.get(userId)?.size}`);
      console.log(`Total active users: ${this.clients.size}`);
    }
    else {
      client.disconnect();
    }
  }

  handleDisconnect(client: Socket) {
    const userId = this.socketToUser.get(client);
    if (userId) {
      // Remove socket from user's set of connections
      const userSockets = this.clients.get(userId);
      if (userSockets) {
        userSockets.delete(client);
        // If no more connections for this user, remove the user entry
        if (userSockets.size === 0) {
          this.clients.delete(userId);
        }
      }
      this.socketToUser.delete(client);
      
      console.log(`User ${userId} disconnected. Remaining connections: ${userSockets?.size || 0}`);
    }
  }

  private getUserIdFromClient(client: Socket): string | null {
    if (!client || !client.handshake) {
      console.warn('Client or handshake is undefined');
      return null;
    }
    
    // Try to get token from auth object (works with WebSocket transport)
    let token = client.handshake.auth?.token;
    
    // Fallback to headers (for backwards compatibility with polling)
    if (!token) {
      token = client.handshake.headers.authorization;
    }
    
    if (token) {
      try {
        const decoded = jwtDecode.jwtDecode(token);
        return decoded.sub;
      } catch (err) {
        console.error('JWT decode error:', err);
        return null;
      }
    }
    return null;
  }

  private getTabIdFromClient(client: Socket): string | null {
    return client.handshake.auth?.tabId || null;
  }

  public emitEventToUser(userId: string, event: string, payload: any) {
    const userSockets = this.clients.get(userId);
    if (userSockets) {
      // Emit to all tabs/connections for this user
      userSockets.forEach(socket => {
        socket.emit('event', {
          payload,
          type: event
        });
      });
    }
  }

  public emitEventToOneTabOfUser(userId: string, event: string, payload: any) {
    const userSockets = this.clients.get(userId);
    if (userSockets && userSockets.size > 0) {
      // Get the first available socket connection for this user
      const firstSocket = userSockets.values().next().value;
      if (firstSocket && firstSocket.connected) {
        firstSocket.emit('event', {
          payload,
          type: event
        });
        console.log(`Event '${event}' emitted to single tab for user: ${userId}, tab: ${this.getTabIdFromClient(firstSocket)}`);
        return true;
      }
    }
    console.warn(`No available connection found for user: ${userId}`);
    return false;
  }

  emitEventToMultipleUsers(userIds: string[], event: string, payload: any) {
    userIds.forEach((userId) => {
      const userSockets = this.clients.get(userId);
      if (userSockets) {
        // Emit to all tabs/connections for each user
        userSockets.forEach(socket => {
          socket.emit('event', {
            payload,
            type: event
          });
        });
      }
    });
  }

 
  public emitEventToChannel(channelName: string, event: string, payload: any) {
    console.log(`Emitting event to channel: ${channelName}`, 'SocketGateway',event, JSON.stringify(payload,null,2));
    this.server.to(channelName).emit('event', {
      payload,
      type: event
    });

  }

  // Kullanıcıyı belirli bir kanala katılma
  @SubscribeMessage('join-channel')
  handleJoinChannel(@MessageBody() data: { channelName: string }, @ConnectedSocket() client: Socket) {
    const userId = this.getUserIdFromClient(client);
    const tabId = this.getTabIdFromClient(client);
    if (userId && data.channelName) {
      client.join(data.channelName);
      console.log(`User ${userId} (tab: ${tabId}) joined channel: ${data.channelName}`);
      client.emit('event', {
        type: 'channel-joined',
        payload: { channelName: data.channelName }
      });
    }
  }

  // Kullanıcıyı belirli bir kanaldan ayrılma
  @SubscribeMessage('leave-channel')
  handleLeaveChannel(@MessageBody() data: { channelName: string }, @ConnectedSocket() client: Socket) {
    const userId = this.getUserIdFromClient(client);
    const tabId = this.getTabIdFromClient(client);
    if (userId && data.channelName) {
      client.leave(data.channelName);
      console.log(`User ${userId} (tab: ${tabId}) left channel: ${data.channelName}`);
      client.emit('event', {
        type: 'channel-left',
        payload: { channelName: data.channelName }
      });
    }
  }
}
