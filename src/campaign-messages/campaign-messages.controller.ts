import {
    BadRequestException,
    Body,
    Controller,
    Get,
    Param,
    Post,
    Query,
    Req,
    UseGuards,
} from '@nestjs/common';

import type { Request } from 'express';
import { Types } from 'mongoose';
import { CampaignMessagesService } from './campaign-messages.service.js';
import { CreateCampaignMessageDto } from './dto/create-campaign-message.dto.js';
import { CampaignMessageDocument } from './schemas/campaign-message.schema.js';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';

interface AuthenticatedRequest extends Request {
    user: {
        sub: string;
        email: string;
    };
}

@Controller('campaign-messages')
@UseGuards(JwtAuthGuard)
export class CampaignMessagesController {
    constructor(private readonly campaignMessagesService: CampaignMessagesService) {}

    private parseObjectId(id: string): Types.ObjectId {
        if (!Types.ObjectId.isValid(id)) {
            throw new BadRequestException('Invalid ID');
        }

        return new Types.ObjectId(id);
    }

    // CREATE CAMPAIGN MESSAGE
    @Post()
    async create(
        @Body() dto: CreateCampaignMessageDto,
        @Query('workspaceId') workspaceId: string,
        @Req() request: AuthenticatedRequest,
    ): Promise<CampaignMessageDocument> {
        return this.campaignMessagesService.create(
            dto,
            this.parseObjectId(workspaceId),
            this.parseObjectId(request.user.sub),
        );
    }

    // GENERATE MESSAGES FOR A CAMPAIGN
    @Post('campaign/:campaignId/generate')
    async generateForCampaign(
        @Param('campaignId') campaignId: string,
        @Query('workspaceId') workspaceId: string,
        @Req() request: AuthenticatedRequest,
    ): Promise<{
        totalContacts: number;
        createdCount: number;
        skippedCount: number;
    }> {
        return this.campaignMessagesService.generateForCampaign(
            this.parseObjectId(campaignId),
            this.parseObjectId(workspaceId),
            this.parseObjectId(request.user.sub),
        );
    }

    // SEND CAMPAIGN EMAILS
    @Post('campaign/:campaignId/send')
    async sendCampaignMessages(
        @Param('campaignId') campaignId: string,
        @Query('workspaceId') workspaceId: string,
        @Req() request: AuthenticatedRequest,
    ): Promise<{
        totalMessages: number;
        attemptedCount: number;
        sentCount: number;
        failedCount: number;
    }> {
        return this.campaignMessagesService.sendCampaignMessages(
            this.parseObjectId(campaignId),
            this.parseObjectId(workspaceId),
            this.parseObjectId(request.user.sub),
        );
    }

    // GET ALL MESSAGES FOR A CAMPAIGN
    @Get('campaign/:campaignId')
    async findAll(
        @Param('campaignId') campaignId: string,
        @Query('workspaceId') workspaceId: string,
        @Req() request: AuthenticatedRequest,
    ): Promise<CampaignMessageDocument[]> {
        return this.campaignMessagesService.findAll(
            this.parseObjectId(campaignId),
            this.parseObjectId(workspaceId),
            this.parseObjectId(request.user.sub),
        );
    }

    // GET SINGLE CAMPAIGN MESSAGE
    @Get(':id')
    async findOne(
        @Param('id') id: string,
        @Query('workspaceId') workspaceId: string,
        @Req() request: AuthenticatedRequest,
    ): Promise<CampaignMessageDocument> {
        return this.campaignMessagesService.findOne(
            this.parseObjectId(id),
            this.parseObjectId(workspaceId),
            this.parseObjectId(request.user.sub),
        );
    }
}
