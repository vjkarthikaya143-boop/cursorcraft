import {
  WebSocketGateway as WSGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  OnGatewayInit,
  MessageBody,
  ConnectedSocket,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger, UseGuards } from '@nestjs/common';
import { WebSocketService } from './websocket.service';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';

@WSGateway({
  cors: {
    origin: ['http://localhost:3000'],
    credentials: true,
  },
  namespace: '/documents',
})
export class WebSocketGateway implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer() server: Server;
  private logger: Logger = new Logger('WebSocketGateway');

  constructor(
    private webSocketService: WebSocketService,
    private jwtService: JwtService,
    private configService: ConfigService,
  ) { }

  afterInit(server: Server) {
    this.logger.log('WebSocket Gateway initialized');
  }

  async handleConnection(client: Socket) {
    try {
      const token = client.handshake.auth.token || client.handshake.headers.authorization?.replace('Bearer ', '');

      if (!token) {
        this.logger.warn(`Connection rejected: No token provided for client ${client.id}`);
        client.disconnect();
        return;
      }

      const payload = this.jwtService.verify(token, {
        secret: this.configService.get<string>('JWT_SECRET'),
      });

      client.data.user = payload;
      client.data.userId = payload.sub;

      this.logger.log(`Client connected: ${client.id}, User: ${payload.sub}`);

      client.emit('authenticated', { userId: payload.sub });
    } catch (error) {
      this.logger.warn(`Connection rejected: Invalid token for client ${client.id}`);
      client.disconnect();
    }
  }

  handleDisconnect(client: Socket) {
    const userId = client.data.userId;
    this.logger.log(`Client disconnected: ${client.id}, User: ${userId}`);

    if (userId) {
      this.webSocketService.handleDisconnect(userId, client);
    }
  }

  @SubscribeMessage('join-document')
  async handleJoinDocument(
    @MessageBody() data: { documentId: string },
    @ConnectedSocket() client: Socket,
  ) {
    const userId = client.data.userId;
    if (!userId) return;

    await this.webSocketService.joinDocument(userId, data.documentId, client);

    client.join(`document:${data.documentId}`);
    client.emit('joined-document', { documentId: data.documentId });
  }

  @SubscribeMessage('leave-document')
  async handleLeaveDocument(
    @MessageBody() data: { documentId: string },
    @ConnectedSocket() client: Socket,
  ) {
    const userId = client.data.userId;
    if (!userId) return;

    await this.webSocketService.leaveDocument(userId, data.documentId, client);

    client.leave(`document:${data.documentId}`);
    client.emit('left-document', { documentId: data.documentId });
  }

  @SubscribeMessage('cursor-update')
  async handleCursorUpdate(
    @MessageBody() data: { documentId: string; cursorLine: number; cursorCharacter: number; selectionStart?: string; selectionEnd?: string },
    @ConnectedSocket() client: Socket,
  ) {
    const userId = client.data.userId;
    if (!userId) return;

    await this.webSocketService.updateCursor(userId, data.documentId, data, client);
  }

  @SubscribeMessage('content-edit')
  async handleContentEdit(
    @MessageBody() data: { documentId: string; editType: string; contentDelta: string; version: number },
    @ConnectedSocket() client: Socket,
  ) {
    const userId = client.data.userId;
    if (!userId) return;

    await this.webSocketService.handleContentEdit(userId, data, client);
  }

  @SubscribeMessage('presence-update')
  async handlePresenceUpdate(
    @MessageBody() data: { documentId: string; online: boolean },
    @ConnectedSocket() client: Socket,
  ) {
    const userId = client.data.userId;
    if (!userId) return;

    await this.webSocketService.updatePresence(userId, data.documentId, data.online, client);
  }

  @SubscribeMessage('comment-add')
  async handleCommentAdd(
    @MessageBody() data: { documentId: string; text: string; position: { line: number; character: number } },
    @ConnectedSocket() client: Socket,
  ) {
    const userId = client.data.userId;
    if (!userId) return;

    await this.webSocketService.addComment(userId, data, client);
  }

  @SubscribeMessage('comment-resolve')
  async handleCommentResolve(
    @MessageBody() data: { documentId: string; commentId: string },
    @ConnectedSocket() client: Socket,
  ) {
    const userId = client.data.userId;
    if (!userId) return;

    await this.webSocketService.resolveComment(userId, data.commentId, client);
  }
}
