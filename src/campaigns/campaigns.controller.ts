import {
    Controller,
    Delete,
    Get,
    Param,
    Post,
    Put,
    Body,
    Query,
    Req,
    UseGuards,
} from '@nestjs/common';
import { Types } from 'mongoose';
import { CampaignsService } from './campaigns.service.js';
import { CreateCampaignDto } from './dto/create-campaign.dto.js';
import type { CampaignDocument } from './schemas/campaign.schema.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { ParseObjectIdPipe } from '../common/pipes/parse-object-id.pipe.js';
import type { AuthenticatedRequest } from './campaigns.interface.js';

@Controller('campaigns')
@UseGuards(JwtAuthGuard)
export class CampaignsController {
    constructor(private readonly campaignsService: CampaignsService) {}

    @Post()
    async create(
        @Body() dto: CreateCampaignDto,
        @Query('workspaceId', ParseObjectIdPipe) workspaceId: Types.ObjectId,
        @Req() request: AuthenticatedRequest,
    ): Promise<CampaignDocument> {
        return this.campaignsService.create(
            dto,
            workspaceId,
            new ParseObjectIdPipe().transform(request.user.sub),
        );
    }

    @Post(':id/copy')
    async copy(
        @Param('id', ParseObjectIdPipe) id: Types.ObjectId,
        @Query('workspaceId', ParseObjectIdPipe) workspaceId: Types.ObjectId,
        @Req() request: AuthenticatedRequest,
    ): Promise<CampaignDocument> {
        return this.campaignsService.copy(
            id,
            workspaceId,
            new ParseObjectIdPipe().transform(request.user.sub),
        );
    }

    @Get()
    async findAll(
        @Query('workspaceId', ParseObjectIdPipe) workspaceId: Types.ObjectId,
        @Req() request: AuthenticatedRequest,
    ): Promise<CampaignDocument[]> {
        return this.campaignsService.findAll(
            workspaceId,
            new ParseObjectIdPipe().transform(request.user.sub),
        );
    }

    @Get(':id')
    async findOne(
        @Param('id', ParseObjectIdPipe) id: Types.ObjectId,
        @Query('workspaceId', ParseObjectIdPipe) workspaceId: Types.ObjectId,
        @Req() request: AuthenticatedRequest,
    ): Promise<CampaignDocument> {
        return this.campaignsService.findOne(
            id,
            workspaceId,
            new ParseObjectIdPipe().transform(request.user.sub),
        );
    }

    @Put(':id')
    async update(
        @Param('id', ParseObjectIdPipe) id: Types.ObjectId,
        @Query('workspaceId', ParseObjectIdPipe) workspaceId: Types.ObjectId,
        @Body() dto: CreateCampaignDto,
        @Req() request: AuthenticatedRequest,
    ): Promise<CampaignDocument> {
        return this.campaignsService.update(
            id,
            workspaceId,
            new ParseObjectIdPipe().transform(request.user.sub),
            dto,
        );
    }

    @Delete(':id')
    async delete(
        @Param('id', ParseObjectIdPipe) id: Types.ObjectId,
        @Query('workspaceId', ParseObjectIdPipe) workspaceId: Types.ObjectId,
        @Req() request: AuthenticatedRequest,
    ): Promise<CampaignDocument> {
        return this.campaignsService.delete(
            id,
            workspaceId,
            new ParseObjectIdPipe().transform(request.user.sub),
        );
    }
}
