import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { Types } from 'mongoose';
import { CampaignsRepository } from './repositories/campaigns.repository.js';
import type { CreateCampaignData } from './campaigns.interface.js';
import { CreateCampaignDto } from './dto/create-campaign.dto.js';
import type { CampaignDocument } from './schemas/campaign.schema.js';
import { TemplatesService } from '../templates/templates.service.js';
import { WorkspaceMembersService } from '../workspace-members/workspace-members.service.js';
import { CampaignStatus } from '../common/enums/campaign-status.enum.js';
import { CAMPAIGN_ERRORS } from './campaign-error.js';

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
            throw new ForbiddenException(CAMPAIGN_ERRORS.NOT_WORKSPACE_MEMBER);
        }
    }

    private async validateTemplate(
        templateId: string | Types.ObjectId,
        workspaceId: Types.ObjectId,
    ): Promise<void> {
        await this.templatesService.findOne(new Types.ObjectId(templateId), workspaceId);
    }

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
            status: CampaignStatus.DRAFT,
            ...(dto.scheduledAt && {
                scheduledAt: new Date(dto.scheduledAt),
            }),
            workspaceId,
            createdBy: userId,
        };

        return this.campaignsRepository.create(data);
    }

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
            throw new NotFoundException(CAMPAIGN_ERRORS.NOT_FOUND);
        }

        await this.validateTemplate(campaign.templateId, workspaceId);

        const data: CreateCampaignData = {
            name: `Copy of ${campaign.name}`,
            templateId: campaign.templateId,
            targetTags: campaign.targetTags,
            status: CampaignStatus.DRAFT,
            ...(campaign.scheduledAt && {
                scheduledAt: campaign.scheduledAt,
            }),
            workspaceId,
            createdBy: userId,
        };

        return this.campaignsRepository.create(data);
    }

    async findAll(
        workspaceId: Types.ObjectId,
        userId: Types.ObjectId,
    ): Promise<CampaignDocument[]> {
        await this.checkWorkspaceMembership(workspaceId, userId);

        return this.campaignsRepository.findAll({
            workspaceId,
        });
    }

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
            throw new NotFoundException(CAMPAIGN_ERRORS.NOT_FOUND);
        }

        return campaign;
    }

    async update(
        id: Types.ObjectId,
        workspaceId: Types.ObjectId,
        userId: Types.ObjectId,
        dto: Partial<CreateCampaignDto> & {
            status?: CampaignStatus;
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
            throw new NotFoundException(CAMPAIGN_ERRORS.NOT_FOUND);
        }

        if (existingCampaign.status !== CampaignStatus.DRAFT) {
            throw new ForbiddenException(CAMPAIGN_ERRORS.ONLY_DRAFT_CAN_BE_UPDATED);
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
            throw new NotFoundException(CAMPAIGN_ERRORS.NOT_FOUND);
        }

        return campaign;
    }

    async updateStatus(
        id: Types.ObjectId,
        workspaceId: Types.ObjectId,
        userId: Types.ObjectId,
        status: CampaignStatus.RUNNING | CampaignStatus.COMPLETED,
    ): Promise<CampaignDocument> {
        await this.checkWorkspaceMembership(workspaceId, userId);

        const existingCampaign: CampaignDocument | null = await this.campaignsRepository.findById(
            id,
            {
                workspaceId,
            },
        );

        if (!existingCampaign) {
            throw new NotFoundException(CAMPAIGN_ERRORS.NOT_FOUND);
        }

        if (
            (status === CampaignStatus.RUNNING &&
                existingCampaign.status !== CampaignStatus.DRAFT) ||
            (status === CampaignStatus.COMPLETED &&
                existingCampaign.status !== CampaignStatus.RUNNING)
        ) {
            throw new ForbiddenException(CAMPAIGN_ERRORS.INVALID_STATUS_TRANSITION);
        }

        const campaign: CampaignDocument | null = await this.campaignsRepository.update(
            id,
            { workspaceId },
            {
                status,
                ...(status === CampaignStatus.COMPLETED && {
                    completedAt: new Date(),
                }),
            },
        );

        if (!campaign) {
            throw new NotFoundException(CAMPAIGN_ERRORS.NOT_FOUND);
        }

        return campaign;
    }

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
            throw new NotFoundException(CAMPAIGN_ERRORS.NOT_FOUND);
        }

        return campaign;
    }
}
