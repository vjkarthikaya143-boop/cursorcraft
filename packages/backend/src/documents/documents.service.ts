import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Document, EditType } from '@prisma/client';
import { CreateDocumentDto } from './dto/create-document.dto';
import { UpdateDocumentDto } from './dto/update-document.dto';

@Injectable()
export class DocumentsService {
  constructor(private prisma: PrismaService) { }

  async create(createDocumentDto: CreateDocumentDto, userId: string): Promise<Document> {
    const slug = this.generateSlug(createDocumentDto.title);

    return this.prisma.document.create({
      data: {
        ...createDocumentDto,
        slug,
        createdBy: userId,
      },
      include: {
        creator: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });
  }

  async findAll(userId: string): Promise<Document[]> {
    return this.prisma.document.findMany({
      where: {
        OR: [
          { public: true },
          { createdBy: userId },
        ],
      },
      include: {
        creator: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        _count: {
          select: {
            cursors: true,
            presence: true,
          },
        },
      },
      orderBy: {
        updatedAt: 'desc',
      },
    });
  }

  async findById(id: string, userId: string): Promise<Document> {
    const document = await this.prisma.document.findUnique({
      where: { id },
      include: {
        creator: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        cursors: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                avatarUrl: true,
              },
            },
          },
        },
        presence: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                avatarUrl: true,
              },
            },
          },
        },
        edits: {
          orderBy: {
            timestamp: 'desc',
          },
          take: 50,
          include: {
            user: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
        comments: {
          where: {
            resolved: false,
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
            createdAt: 'desc',
          },
        },
      },
    });

    if (!document) {
      throw new NotFoundException('Document not found');
    }

    if (!document.public && document.createdBy !== userId) {
      throw new ForbiddenException('Access denied');
    }

    return document;
  }

  async update(id: string, updateDocumentDto: UpdateDocumentDto, userId: string): Promise<Document> {
    const document = await this.findById(id, userId);

    if (document.createdBy !== userId) {
      throw new ForbiddenException('Only the document creator can update the document');
    }

    // Generate slug if title is being updated
    if (updateDocumentDto.title) {
      const slug = this.generateSlug(updateDocumentDto.title);
      return this.prisma.document.update({
        where: { id },
        data: {
          ...updateDocumentDto,
          slug,
          updatedAt: new Date(),
        },
        include: {
          creator: true,
          _count: {
            select: {
              cursors: true,
              presence: true,
              comments: true,
            },
          },
        },
      });
    }

    return this.prisma.document.update({
      where: { id },
      data: {
        ...updateDocumentDto,
        updatedBy: userId,
        version: {
          increment: 1,
        },
        updatedAt: new Date(),
      },
      include: {
        creator: true,
        _count: {
          select: {
            cursors: true,
            presence: true,
            comments: true,
          },
        },
      },
    });
  }

  async remove(id: string, userId: string): Promise<Document> {
    const document = await this.findById(id, userId);

    if (document.createdBy !== userId) {
      throw new ForbiddenException('Only the document creator can delete the document');
    }

    return this.prisma.document.delete({
      where: { id },
    });
  }

  async addEdit(documentId: string, userId: string, editType: EditType, contentDelta: string, version: number) {
    return this.prisma.edit.create({
      data: {
        documentId,
        userId,
        editType,
        contentDelta,
        version,
      },
    });
  }

  async getEditHistory(documentId: string, userId: string, limit = 100) {
    await this.findById(documentId, userId);

    return this.prisma.edit.findMany({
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
        timestamp: 'desc',
      },
      take: limit,
    });
  }

  private generateSlug(title: string): string {
    return title
      .toLowerCase()
      .replace(/[^a-z0-9 -]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim();
  }
}
