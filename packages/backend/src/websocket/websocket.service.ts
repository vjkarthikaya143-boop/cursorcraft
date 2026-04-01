import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { DocumentsService } from '../documents/documents.service';
import { CollaborationService } from '../collaboration/collaboration.service';
import { Socket } from 'socket.io';
import { EditType } from '@prisma/client';
import * as Y from 'yjs';

@Injectable()
export class WebSocketService {
  private logger = new Logger(WebSocketService.name);
  private documentStates = new Map<string, Y.Doc>();

  constructor(
    private prisma: PrismaService,
    private documentsService: DocumentsService,
    private collaborationService: CollaborationService,
  ) {}

  async handleDisconnect(userId: string, client: Socket) {
    for (const room of client.rooms) {
      if (room.startsWith('document:')) {
        const documentId = room.replace('document:', '');
        await this.leaveDocument(userId, documentId, client);
      }
    }
  }

  async joinDocument(userId: string, documentId: string, client: Socket) {
    try {
      await this.documentsService.findById(documentId, userId);
      
      await this.collaborationService.updatePresence(documentId, userId, true);
      
      const presence = await this.collaborationService.getDocumentPresence(documentId, userId);
      const cursors = await this.collaborationService.getDocumentCursors(documentId, userId);
      
      client.to(`document:${documentId}`).emit('user-joined', {
        userId,
        presence,
      });

      client.emit('document-state', {
        presence,
        cursors,
      });

      this.logger.log(`User ${userId} joined document ${documentId}`);
    } catch (error) {
      this.logger.error(`Error joining document: ${error.message}`);
      client.emit('error', { message: 'Failed to join document' });
    }
  }

  async leaveDocument(userId: string, documentId: string, client: Socket) {
    try {
      await this.collaborationService.updatePresence(documentId, userId, false);
      
      client.to(`document:${documentId}`).emit('user-left', {
        userId,
      });

      this.logger.log(`User ${userId} left document ${documentId}`);
    } catch (error) {
      this.logger.error(`Error leaving document: ${error.message}`);
    }
  }

  async updateCursor(userId: string, documentId: string, cursorData: any, client: Socket) {
    try {
      const cursor = await this.collaborationService.updateCursor(documentId, userId, cursorData);
      
      client.to(`document:${documentId}`).emit('cursor-updated', {
        userId,
        cursor,
      });

      this.logger.log(`Cursor updated for user ${userId} in document ${documentId}`);
    } catch (error) {
      this.logger.error(`Error updating cursor: ${error.message}`);
      client.emit('error', { message: 'Failed to update cursor' });
    }
  }

  async handleContentEdit(userId: string, editData: any, client: Socket) {
    try {
      await this.documentsService.addEdit(
        editData.documentId,
        userId,
        editData.editType as EditType,
        editData.contentDelta,
        editData.version,
      );

      client.to(`document:${editData.documentId}`).emit('content-edited', {
        userId,
        editData,
      });

      this.logger.log(`Content edit by user ${userId} in document ${editData.documentId}`);
    } catch (error) {
      this.logger.error(`Error handling content edit: ${error.message}`);
      client.emit('error', { message: 'Failed to apply edit' });
    }
  }

  async updatePresence(userId: string, documentId: string, online: boolean, client: Socket) {
    try {
      const presence = await this.collaborationService.updatePresence(documentId, userId, online);
      
      client.to(`document:${documentId}`).emit('presence-updated', {
        userId,
        presence,
      });

      this.logger.log(`Presence updated for user ${userId} in document ${documentId}: ${online}`);
    } catch (error) {
      this.logger.error(`Error updating presence: ${error.message}`);
    }
  }

  async addComment(userId: string, commentData: any, client: Socket) {
    try {
      const comment = await this.collaborationService.createComment(
        commentData.documentId,
        userId,
        commentData,
      );

      client.to(`document:${commentData.documentId}`).emit('comment-added', {
        userId,
        comment,
      });

      client.emit('comment-added', {
        userId,
        comment,
      });

      this.logger.log(`Comment added by user ${userId} in document ${commentData.documentId}`);
    } catch (error) {
      this.logger.error(`Error adding comment: ${error.message}`);
      client.emit('error', { message: 'Failed to add comment' });
    }
  }

  async resolveComment(userId: string, commentId: string, client: Socket) {
    try {
      const comment = await this.collaborationService.resolveComment(commentId, userId);
      
      client.to(`document:${comment.documentId}`).emit('comment-resolved', {
        userId,
        comment,
      });

      client.emit('comment-resolved', {
        userId,
        comment,
      });

      this.logger.log(`Comment resolved by user ${userId}: ${commentId}`);
    } catch (error) {
      this.logger.error(`Error resolving comment: ${error.message}`);
      client.emit('error', { message: 'Failed to resolve comment' });
    }
  }

  getDocumentState(documentId: string): Y.Doc {
    if (!this.documentStates.has(documentId)) {
      this.documentStates.set(documentId, new Y.Doc());
    }
    return this.documentStates.get(documentId);
  }

  cleanupDocumentState(documentId: string) {
    this.documentStates.delete(documentId);
  }
}
