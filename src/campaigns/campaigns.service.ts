import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';

import { Types } from 'mongoose';

import { CampaignsRepository, CreateCampaignData } from './repositories/campaigns.repository.js';

import { CreateCampaignDto } from './dto/create-campaign.dto.js';
import { CampaignDocument } from './schemas/campaign.schema.js';

import { TemplatesService } from '../templates/templates.service.js';
import { WorkspaceMembersService } from '../workspace-members/workspace-members.service.js';

@Injectable()
export class CampaignsService {
    constructor(
        private readonly campaignsRepository: CampaignsRepository,
        private readonly templatesService: TemplatesService,
        private readonly workspaceMembersService: WorkspaceMembersService,
    ) {}

    private async checkWorkspaceMembership(
        workspaceId: Types.ObjectId,
        userId: Types.ObjectId,
    ): Promise<void> {
        const isMember = await this.workspaceMembersService.isWorkspaceMember(workspaceId, userId);

        if (!isMember) {
            throw new ForbiddenException('You are not a member of this workspace');
        }
    }

    private async validateTemplate(
        templateId: string | Types.ObjectId,
        workspaceId: Types.ObjectId,
    ): Promise<void> {
        await this.templatesService.findOne(new Types.ObjectId(templateId), workspaceId);
    }

    // CREATE CAMPAIGN
    async create(
        dto: CreateCampaignDto,
        workspaceId: Types.ObjectId,
        userId: Types.ObjectId,
    ): Promise<CampaignDocument> {
        await this.checkWorkspaceMembership(workspaceId, userId);

        await this.validateTemplate(dto.templateId, workspaceId);

        const data: CreateCampaignData = {
            name: dto.name,
            templateId: new Types.ObjectId(dto.templateId),
            targetTags: dto.targetTags,
            status: 'draft',
            ...(dto.scheduledAt && {
                scheduledAt: new Date(dto.scheduledAt),
            }),
            workspaceId,
            createdBy: userId,
        };

        return this.campaignsRepository.create(data);
    }

    // COPY CAMPAIGN
    async copy(
        id: Types.ObjectId,
        workspaceId: Types.ObjectId,
        userId: Types.ObjectId,
    ): Promise<CampaignDocument> {
        await this.checkWorkspaceMembership(workspaceId, userId);

        const campaign: CampaignDocument | null = await this.campaignsRepository.findById(id, {
            workspaceId,
        });

        if (!campaign) {
            throw new NotFoundException('Campaign not found');
        }

        await this.validateTemplate(campaign.templateId, workspaceId);

        const data: CreateCampaignData = {
            name: `Copy of ${campaign.name}`,
            templateId: campaign.templateId,
            targetTags: campaign.targetTags,
            status: 'draft',
            ...(campaign.scheduledAt && {
                scheduledAt: campaign.scheduledAt,
            }),
            workspaceId,
            createdBy: userId,
        };

        return this.campaignsRepository.create(data);
    }

    // GET ALL CAMPAIGNS
    async findAll(
        workspaceId: Types.ObjectId,
        userId: Types.ObjectId,
    ): Promise<CampaignDocument[]> {
        await this.checkWorkspaceMembership(workspaceId, userId);

        return this.campaignsRepository.findAll({
            workspaceId,
        });
    }

    // GET SINGLE CAMPAIGN
    async findOne(
        id: Types.ObjectId,
        workspaceId: Types.ObjectId,
        userId: Types.ObjectId,
    ): Promise<CampaignDocument> {
        await this.checkWorkspaceMembership(workspaceId, userId);

        const campaign: CampaignDocument | null = await this.campaignsRepository.findById(id, {
            workspaceId,
        });

        if (!campaign) {
            throw new NotFoundException('Campaign not found');
        }

        return campaign;
    }

    // UPDATE CAMPAIGN
    // Only draft campaigns can be edited.
    async update(
        id: Types.ObjectId,
        workspaceId: Types.ObjectId,
        userId: Types.ObjectId,
        dto: Partial<CreateCampaignDto> & {
            status?: 'draft' | 'running' | 'completed';
        },
    ): Promise<CampaignDocument> {
        await this.checkWorkspaceMembership(workspaceId, userId);

        const existingCampaign: CampaignDocument | null = await this.campaignsRepository.findById(
            id,
            {
                workspaceId,
            },
        );

        if (!existingCampaign) {
            throw new NotFoundException('Campaign not found');
        }

        if (existingCampaign.status !== 'draft') {
            throw new ForbiddenException('Only draft campaigns can be updated.');
        }

        if (dto.templateId !== undefined) {
            await this.validateTemplate(dto.templateId, workspaceId);
        }

        const data: Partial<CreateCampaignData> = {
            ...(dto.name !== undefined && {
                name: dto.name,
            }),
            ...(dto.templateId !== undefined && {
                templateId: new Types.ObjectId(dto.templateId),
            }),
            ...(dto.targetTags !== undefined && {
                targetTags: dto.targetTags,
            }),
            ...(dto.status !== undefined && {
                status: dto.status,
            }),
            ...(dto.scheduledAt !== undefined && {
                scheduledAt: new Date(dto.scheduledAt),
            }),
        };

        const campaign: CampaignDocument | null = await this.campaignsRepository.update(
            id,
            { workspaceId },
            data,
        );

        if (!campaign) {
            throw new NotFoundException('Campaign not found');
        }

        return campaign;
    }

    // INTERNAL CAMPAIGN STATUS UPDATE
    // Used by CampaignMessagesService during sending.
    async updateStatus(
        id: Types.ObjectId,
        workspaceId: Types.ObjectId,
        userId: Types.ObjectId,
        status: 'running' | 'completed',
    ): Promise<CampaignDocument> {
        await this.checkWorkspaceMembership(workspaceId, userId);

        const existingCampaign: CampaignDocument | null = await this.campaignsRepository.findById(
            id,
            {
                workspaceId,
            },
        );

        if (!existingCampaign) {
            throw new NotFoundException('Campaign not found');
        }

        if (
            (status === 'running' && existingCampaign.status !== 'draft') ||
            (status === 'completed' && existingCampaign.status !== 'running')
        ) {
            throw new ForbiddenException('Invalid campaign status transition.');
        }

        const campaign: CampaignDocument | null = await this.campaignsRepository.update(
            id,
            { workspaceId },
            {
                status,
                ...(status === 'completed' && { completedAt: new Date() }),
            },
        );

        if (!campaign) {
            throw new NotFoundException('Campaign not found');
        }

        return campaign;
    }

    // DELETE CAMPAIGN
    async delete(
        id: Types.ObjectId,
        workspaceId: Types.ObjectId,
        userId: Types.ObjectId,
    ): Promise<CampaignDocument> {
        await this.checkWorkspaceMembership(workspaceId, userId);

        const campaign: CampaignDocument | null = await this.campaignsRepository.delete(id, {
            workspaceId,
        });

        if (!campaign) {
            throw new NotFoundException('Campaign not found');
        }

        return campaign;
    }
}
