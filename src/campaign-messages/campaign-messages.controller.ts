import { Body, Controller, Get, Param, Post, Query, Req, UseGuards } from '@nestjs/common';
import { Types } from 'mongoose';
import { CampaignMessagesService } from './campaign-messages.service.js';
import { CreateCampaignMessageDto } from './dto/create-campaign-message.dto.js';
import type { CampaignMessageDocument } from './schemas/campaign-message.schema.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { ParseObjectIdPipe } from '../common/pipes/parse-object-id.pipe.js';
import type { AuthenticatedRequest } from './campaign-message.interface.js';

@Controller('campaign-messages')
@UseGuards(JwtAuthGuard)
export class CampaignMessagesController {
    constructor(private readonly campaignMessagesService: CampaignMessagesService) {}

    @Post()
    async create(
        @Body() dto: CreateCampaignMessageDto,
        @Query('workspaceId', ParseObjectIdPipe) workspaceId: Types.ObjectId,
        @Req() request: AuthenticatedRequest,
    ): Promise<CampaignMessageDocument> {
        return this.campaignMessagesService.create(
            dto,
            workspaceId,
            new ParseObjectIdPipe().transform(request.user.sub),
        );
    }

    @Post('campaign/:campaignId/generate')
    async generateForCampaign(
        @Param('campaignId', ParseObjectIdPipe) campaignId: Types.ObjectId,
        @Query('workspaceId', ParseObjectIdPipe) workspaceId: Types.ObjectId,
        @Req() request: AuthenticatedRequest,
    ): Promise<{
        totalContacts: number;
        createdCount: number;
        skippedCount: number;
    }> {
        return this.campaignMessagesService.generateForCampaign(
            campaignId,
            workspaceId,
            new ParseObjectIdPipe().transform(request.user.sub),
        );
    }

    @Post('campaign/:campaignId/send')
    async sendCampaignMessages(
        @Param('campaignId', ParseObjectIdPipe) campaignId: Types.ObjectId,
        @Query('workspaceId', ParseObjectIdPipe) workspaceId: Types.ObjectId,
        @Req() request: AuthenticatedRequest,
    ): Promise<{
        totalMessages: number;
        attemptedCount: number;
        sentCount: number;
        failedCount: number;
    }> {
        return this.campaignMessagesService.sendCampaignMessages(
            campaignId,
            workspaceId,
            new ParseObjectIdPipe().transform(request.user.sub),
        );
    }

    @Get('campaign/:campaignId')
    async findAll(
        @Param('campaignId', ParseObjectIdPipe) campaignId: Types.ObjectId,
        @Query('workspaceId', ParseObjectIdPipe) workspaceId: Types.ObjectId,
        @Req() request: AuthenticatedRequest,
    ): Promise<CampaignMessageDocument[]> {
        return this.campaignMessagesService.findAll(
            campaignId,
            workspaceId,
            new ParseObjectIdPipe().transform(request.user.sub),
        );
    }

    @Get(':id')
    async findOne(
        @Param('id', ParseObjectIdPipe) id: Types.ObjectId,
        @Query('workspaceId', ParseObjectIdPipe) workspaceId: Types.ObjectId,
        @Req() request: AuthenticatedRequest,
    ): Promise<CampaignMessageDocument> {
        return this.campaignMessagesService.findOne(
            id,
            workspaceId,
            new ParseObjectIdPipe().transform(request.user.sub),
        );
    }
}
