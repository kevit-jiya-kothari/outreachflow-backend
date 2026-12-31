import {
    Body,
    Controller,
    Delete,
    Get,
    Param,
    Post,
    Put,
    Query,
    Req,
    UseGuards,
} from '@nestjs/common';
import { Types } from 'mongoose';
import { ContactsService } from './contacts.service.js';
import { CreateContactDto } from './dto/create-contact.dto.js';
import { ContactDocument } from './schemas/contact.schema.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { ParseObjectIdPipe } from '../common/pipes/parse-object-id.pipe.js';
import type { AuthenticatedRequest } from './contacts.interface.js';

@Controller('contacts')
@UseGuards(JwtAuthGuard)
export class ContactsController {
    constructor(private readonly contactsService: ContactsService) {}

    @Post()
    async create(
        @Body() dto: CreateContactDto,
        @Query('workspaceId', ParseObjectIdPipe) workspaceId: Types.ObjectId,
        @Req() request: AuthenticatedRequest,
    ): Promise<ContactDocument> {
        return this.contactsService.create(
            dto,
            workspaceId,
            new ParseObjectIdPipe().transform(request.user.sub),
        );
    }

    @Get()
    async findAll(
        @Query('workspaceId', ParseObjectIdPipe) workspaceId: Types.ObjectId,
        @Req() request: AuthenticatedRequest,
    ): Promise<ContactDocument[]> {
        return this.contactsService.findAll(
            workspaceId,
            new ParseObjectIdPipe().transform(request.user.sub),
        );
    }

    @Get(':id')
    async findOne(
        @Param('id', ParseObjectIdPipe) id: Types.ObjectId,
        @Query('workspaceId', ParseObjectIdPipe) workspaceId: Types.ObjectId,
        @Req() request: AuthenticatedRequest,
    ): Promise<ContactDocument> {
        return this.contactsService.findOne(
            id,
            workspaceId,
            new ParseObjectIdPipe().transform(request.user.sub),
        );
    }

    @Put(':id')
    async update(
        @Param('id', ParseObjectIdPipe) id: Types.ObjectId,
        @Query('workspaceId', ParseObjectIdPipe) workspaceId: Types.ObjectId,
        @Body() dto: CreateContactDto,
        @Req() request: AuthenticatedRequest,
    ): Promise<ContactDocument> {
        return this.contactsService.update(
            id,
            workspaceId,
            new ParseObjectIdPipe().transform(request.user.sub),
            dto,
        );
    }

    @Delete(':id')
    async remove(
        @Param('id', ParseObjectIdPipe) id: Types.ObjectId,
        @Query('workspaceId', ParseObjectIdPipe) workspaceId: Types.ObjectId,
        @Req() request: AuthenticatedRequest,
    ): Promise<ContactDocument> {
        return this.contactsService.remove(
            id,
            workspaceId,
            new ParseObjectIdPipe().transform(request.user.sub),
        );
    }
}
