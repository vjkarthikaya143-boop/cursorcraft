import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Cursor, Presence } from '@prisma/client';
import { UpdateCursorDto } from './dto/update-cursor.dto';
import { CreateCommentDto } from './dto/create-comment.dto';

@Injectable()
export class CollaborationService {
  constructor(private prisma: PrismaService) {}

  async updateCursor(documentId: string, userId: string, updateCursorDto: UpdateCursorDto): Promise<Cursor> {
    const color = this.generateUserColor(userId);
    
    return this.prisma.cursor.upsert({
      where: {
        documentId_userId: {
          documentId,
          userId,
        },
      },
      update: {
        ...updateCursorDto,
        color,
        lastSeen: new Date(),
      },
      create: {
        documentId,
        userId,
        ...updateCursorDto,
        color,
      },
    });
  }

  async getDocumentCursors(documentId: string, userId: string): Promise<Cursor[]> {
    return this.prisma.cursor.findMany({
      where: { documentId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            avatarUrl: true,
          },
        },
      },
      orderBy: {
        lastSeen: 'desc',
      },
    });
  }

  async updatePresence(documentId: string, userId: string, online: boolean = true): Promise<Presence> {
    const color = this.generateUserColor(userId);
    
    return this.prisma.presence.upsert({
      where: {
        documentId_userId: {
          documentId,
          userId,
        },
      },
      update: {
        online,
        color,
        lastSeen: new Date(),
      },
      create: {
        documentId,
        userId,
        online,
        color,
      },
    });
  }

  async getDocumentPresence(documentId: string, userId: string): Promise<Presence[]> {
    return this.prisma.presence.findMany({
      where: { 
        documentId,
        online: true,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            avatarUrl: true,
          },
        },
      },
      orderBy: {
        lastSeen: 'desc',
      },
    });
  }

  async createComment(documentId: string, userId: string, createCommentDto: CreateCommentDto): Promise<any> {
    return this.prisma.comment.create({
      data: {
        documentId,
        userId,
        text: createCommentDto.text,
        position: JSON.stringify(createCommentDto.position),
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            avatarUrl: true,
          },
        },
      },
    });
  }

  async getDocumentComments(documentId: string, userId: string): Promise<any[]> {
    return this.prisma.comment.findMany({
      where: { documentId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            avatarUrl: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async resolveComment(commentId: string, userId: string): Promise<any> {
    const comment = await this.prisma.comment.findUnique({
      where: { id: commentId },
    });

    if (!comment) {
      throw new NotFoundException('Comment not found');
    }

    if (comment.userId !== userId) {
      throw new ForbiddenException('Only the comment author can resolve comments');
    }

    return this.prisma.comment.update({
      where: { id: commentId },
      data: { resolved: true },
    });
  }

  async cleanupOfflinePresence(): Promise<void> {
    const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
    
    await this.prisma.presence.updateMany({
      where: {
        lastSeen: {
          lt: fiveMinutesAgo,
        },
        online: true,
      },
      data: {
        online: false,
      },
    });

    await this.prisma.cursor.deleteMany({
      where: {
        lastSeen: {
          lt: fiveMinutesAgo,
        },
      },
    });
  }

  private generateUserColor(userId: string): string {
    const colors = [
      '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7',
      '#DDA0DD', '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E2',
      '#F8B739', '#52B788', '#E76F51', '#8E44AD', '#3498DB'
    ];
    
    const hash = userId.split('').reduce((a, b) => {
      a = ((a << 5) - a) + b.charCodeAt(0);
      return a & a;
    }, 0);
    
    return colors[Math.abs(hash) % colors.length];
  }
}
