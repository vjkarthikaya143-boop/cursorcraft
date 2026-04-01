import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { DocumentsService } from './documents.service';
import { CreateDocumentDto } from './dto/create-document.dto';
import { UpdateDocumentDto } from './dto/update-document.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { GetUser } from '../auth/decorators/get-user.decorator';
import { User } from '@prisma/client';

@ApiTags('Documents')
@Controller('documents')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class DocumentsController {
  constructor(private readonly documentsService: DocumentsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new document' })
  @ApiResponse({ status: 201, description: 'Document successfully created' })
  create(@Body() createDocumentDto: CreateDocumentDto, @GetUser() user: User) {
    return this.documentsService.create(createDocumentDto, user.id);
  }

  @Get()
  @ApiOperation({ summary: 'Get all documents' })
  @ApiResponse({ status: 200, description: 'Documents retrieved successfully' })
  findAll(@GetUser() user: User) {
    return this.documentsService.findAll(user.id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get document by ID' })
  @ApiResponse({ status: 200, description: 'Document retrieved successfully' })
  @ApiResponse({ status: 404, description: 'Document not found' })
  findOne(@Param('id') id: string, @GetUser() user: User) {
    return this.documentsService.findById(id, user.id);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update document' })
  @ApiResponse({ status: 200, description: 'Document updated successfully' })
  update(@Param('id') id: string, @Body() updateDocumentDto: UpdateDocumentDto, @GetUser() user: User) {
    return this.documentsService.update(id, updateDocumentDto, user.id);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete document' })
  @ApiResponse({ status: 200, description: 'Document deleted successfully' })
  remove(@Param('id') id: string, @GetUser() user: User) {
    return this.documentsService.remove(id, user.id);
  }

  @Get(':id/edits')
  @ApiOperation({ summary: 'Get document edit history' })
  @ApiResponse({ status: 200, description: 'Edit history retrieved successfully' })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  getEditHistory(@Param('id') id: string, @GetUser() user: User, @Query('limit') limit?: number) {
    return this.documentsService.getEditHistory(id, user.id, limit);
  }

  @Post(':id/edits')
  @ApiOperation({ summary: 'Add an edit to document' })
  @ApiResponse({ status: 201, description: 'Edit added successfully' })
  addEdit(
    @Param('id') id: string,
    @GetUser() user: User,
    @Body() body: { editType: string; contentDelta: string; version: number },
  ) {
    return this.documentsService.addEdit(id, user.id, body.editType as any, body.contentDelta, body.version);
  }
}
