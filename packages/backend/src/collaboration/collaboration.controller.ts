import { Controller, Get, Post, Body, Param, Delete, UseGuards, Put } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { CollaborationService } from './collaboration.service';
import { UpdateCursorDto } from './dto/update-cursor.dto';
import { CreateCommentDto } from './dto/create-comment.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { GetUser } from '../auth/decorators/get-user.decorator';
import { User } from '@prisma/client';

@ApiTags('Collaboration')
@Controller('documents/:documentId')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class CollaborationController {
  constructor(private readonly collaborationService: CollaborationService) {}

  @Get('presence')
  @ApiOperation({ summary: 'Get document presence' })
  @ApiResponse({ status: 200, description: 'Document presence retrieved successfully' })
  getPresence(@Param('documentId') documentId: string, @GetUser() user: User) {
    return this.collaborationService.getDocumentPresence(documentId, user.id);
  }

  @Put('presence')
  @ApiOperation({ summary: 'Update user presence in document' })
  @ApiResponse({ status: 200, description: 'Presence updated successfully' })
  updatePresence(@Param('documentId') documentId: string, @GetUser() user: User, @Body() body: { online: boolean }) {
    return this.collaborationService.updatePresence(documentId, user.id, body.online);
  }

  @Get('cursors')
  @ApiOperation({ summary: 'Get document cursors' })
  @ApiResponse({ status: 200, description: 'Document cursors retrieved successfully' })
  getCursors(@Param('documentId') documentId: string, @GetUser() user: User) {
    return this.collaborationService.getDocumentCursors(documentId, user.id);
  }

  @Post('cursors')
  @ApiOperation({ summary: 'Update cursor position' })
  @ApiResponse({ status: 200, description: 'Cursor position updated successfully' })
  updateCursor(@Param('documentId') documentId: string, @GetUser() user: User, @Body() updateCursorDto: UpdateCursorDto) {
    return this.collaborationService.updateCursor(documentId, user.id, updateCursorDto);
  }

  @Get('comments')
  @ApiOperation({ summary: 'Get document comments' })
  @ApiResponse({ status: 200, description: 'Document comments retrieved successfully' })
  getComments(@Param('documentId') documentId: string, @GetUser() user: User) {
    return this.collaborationService.getDocumentComments(documentId, user.id);
  }

  @Post('comments')
  @ApiOperation({ summary: 'Create a comment' })
  @ApiResponse({ status: 201, description: 'Comment created successfully' })
  createComment(@Param('documentId') documentId: string, @GetUser() user: User, @Body() createCommentDto: CreateCommentDto) {
    return this.collaborationService.createComment(documentId, user.id, createCommentDto);
  }

  @Put('comments/:commentId/resolve')
  @ApiOperation({ summary: 'Resolve a comment' })
  @ApiResponse({ status: 200, description: 'Comment resolved successfully' })
  resolveComment(@Param('commentId') commentId: string, @GetUser() user: User) {
    return this.collaborationService.resolveComment(commentId, user.id);
  }
}
