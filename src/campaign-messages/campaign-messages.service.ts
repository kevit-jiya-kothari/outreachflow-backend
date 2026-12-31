import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { Types } from 'mongoose';
import { CampaignMessagesRepository } from './repositories/campaign-messages.repository.js';
import type { CreateCampaignMessageData } from './campaign-message.interface.js';
import { CreateCampaignMessageDto } from './dto/create-campaign-message.dto.js';
import type { CampaignMessageDocument } from './schemas/campaign-message.schema.js';
import { CampaignsService } from '../campaigns/campaigns.service.js';
import { ContactsService } from '../contacts/contacts.service.js';
import { TemplatesService } from '../templates/templates.service.js';
import { EmailService } from '../email/email.service.js';
import { CampaignMessageStatus } from '../common/enums/campaign-message-status.enum.js';
import { CampaignStatus } from '../common/enums/campaign-status.enum.js';
import { CAMPAIGN_MESSAGE_ERRORS } from './campaign-message-error.js';

@Injectable()
export class CampaignMessagesService {
    constructor(
        private readonly campaignMessagesRepository: CampaignMessagesRepository,
        private readonly campaignsService: CampaignsService,
        private readonly contactsService: ContactsService,
        private readonly templatesService: TemplatesService,
        private readonly emailService: EmailService,
    ) {}

    async create(
        dto: CreateCampaignMessageDto,
        workspaceId: Types.ObjectId,
        userId: Types.ObjectId,
    ): Promise<CampaignMessageDocument> {
        const campaign = await this.campaignsService.findOne(
            new Types.ObjectId(dto.campaignId),
            workspaceId,
            userId,
        );

        const contact = await this.contactsService.findOne(
            new Types.ObjectId(dto.contactId),
            workspaceId,
            userId,
        );

        const template = await this.templatesService.findOne(campaign.templateId, workspaceId);

        const data: CreateCampaignMessageData = {
            campaignId: campaign._id,
            contactId: contact._id,
            recipientName: contact.name,
            recipientEmail: contact.email,
            recipientPhone: contact.phone,
            content: template.content,
            status: CampaignMessageStatus.PENDING,
            workspaceId,
            createdBy: userId,
        };

        return this.campaignMessagesRepository.create(data);
    }

    async findAll(
        campaignId: Types.ObjectId,
        workspaceId: Types.ObjectId,
        userId: Types.ObjectId,
    ): Promise<CampaignMessageDocument[]> {
        await this.campaignsService.findOne(campaignId, workspaceId, userId);

        return this.campaignMessagesRepository.findAll({
            campaignId,
            workspaceId,
        });
    }

    async findOne(
        id: Types.ObjectId,
        workspaceId: Types.ObjectId,
        userId: Types.ObjectId,
    ): Promise<CampaignMessageDocument> {
        await this.campaignsService.findAll(workspaceId, userId);

        const message = await this.campaignMessagesRepository.findById(id, { workspaceId });

        if (!message) {
            throw new NotFoundException(CAMPAIGN_MESSAGE_ERRORS.NOT_FOUND);
        }

        return message;
    }

    async generateForCampaign(
        campaignId: Types.ObjectId,
        workspaceId: Types.ObjectId,
        userId: Types.ObjectId,
    ): Promise<{
        totalContacts: number;
        createdCount: number;
        skippedCount: number;
    }> {
        const campaign = await this.campaignsService.findOne(campaignId, workspaceId, userId);

        if (campaign.status !== CampaignStatus.DRAFT) {
            throw new BadRequestException(CAMPAIGN_MESSAGE_ERRORS.ONLY_DRAFT_CAMPAIGN);
        }

        const contacts = await this.contactsService.findByWorkspaceAndTags(
            workspaceId,
            userId,
            campaign.targetTags,
        );

        const template = await this.templatesService.findOne(campaign.templateId, workspaceId);

        const matchingContactIds = contacts.map(contact => contact._id);

        await this.campaignMessagesRepository.deleteOutdatedPendingMessages(
            campaignId,
            workspaceId,
            matchingContactIds,
        );

        let createdCount = 0;
        let skippedCount = 0;

        for (const contact of contacts) {
            const alreadyExists = await this.campaignMessagesRepository.existsForCampaignAndContact(
                campaignId,
                contact._id,
                workspaceId,
            );

            if (alreadyExists) {
                skippedCount++;
                continue;
            }

            const data: CreateCampaignMessageData = {
                campaignId,
                contactId: contact._id,
                recipientName: contact.name,
                recipientEmail: contact.email,
                recipientPhone: contact.phone,
                content: template.content,
                status: CampaignMessageStatus.PENDING,
                workspaceId,
                createdBy: userId,
            };

            await this.campaignMessagesRepository.create(data);

            createdCount++;
        }

        return {
            totalContacts: contacts.length,
            createdCount,
            skippedCount,
        };
    }

    async sendCampaignMessages(
        campaignId: Types.ObjectId,
        workspaceId: Types.ObjectId,
        userId: Types.ObjectId,
    ): Promise<{
        totalMessages: number;
        attemptedCount: number;
        sentCount: number;
        failedCount: number;
    }> {
        const campaign = await this.campaignsService.findOne(campaignId, workspaceId, userId);

        if (campaign.status === CampaignStatus.COMPLETED) {
            throw new BadRequestException(CAMPAIGN_MESSAGE_ERRORS.CAMPAIGN_ALREADY_COMPLETED);
        }

        if (campaign.status === CampaignStatus.RUNNING) {
            throw new BadRequestException(CAMPAIGN_MESSAGE_ERRORS.CAMPAIGN_ALREADY_RUNNING);
        }

        const messages = await this.findAll(campaignId, workspaceId, userId);

        const pendingMessages = messages.filter(
            message => message.status === CampaignMessageStatus.PENDING,
        );

        if (pendingMessages.length === 0) {
            throw new BadRequestException(CAMPAIGN_MESSAGE_ERRORS.NO_PENDING_MESSAGES);
        }

        await this.campaignsService.updateStatus(
            campaignId,
            workspaceId,
            userId,
            CampaignStatus.RUNNING,
        );

        let sentCount = 0;
        let failedCount = 0;

        for (const message of pendingMessages) {
            try {
                await this.emailService.sendCampaignEmail(
                    message.recipientEmail,
                    campaign.name,
                    message.content,
                );

                await this.campaignMessagesRepository.update(
                    message._id,
                    {
                        workspaceId,
                        campaignId,
                    },
                    {
                        status: CampaignMessageStatus.SENT,
                        sentAt: new Date(),
                    },
                );

                sentCount++;
            } catch (error) {
                const errorMessage =
                    error instanceof Error
                        ? error.message
                        : CAMPAIGN_MESSAGE_ERRORS.EMAIL_SEND_FAILED;

                await this.campaignMessagesRepository.update(
                    message._id,
                    {
                        workspaceId,
                        campaignId,
                    },
                    {
                        status: CampaignMessageStatus.FAILED,
                        errorMessage,
                    },
                );

                failedCount++;
            }
        }

        await this.campaignsService.updateStatus(
            campaignId,
            workspaceId,
            userId,
            CampaignStatus.COMPLETED,
        );

        return {
            totalMessages: messages.length,
            attemptedCount: pendingMessages.length,
            sentCount,
            failedCount,
        };
    }
}
