import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';

import { Types } from 'mongoose';

import {
    CampaignMessagesRepository,
    CreateCampaignMessageData,
} from './repositories/campaign-messages.repository.js';

import { CreateCampaignMessageDto } from './dto/create-campaign-message.dto.js';
import { CampaignMessageDocument } from './schemas/campaign-message.schema.js';

import { CampaignsService } from '../campaigns/campaigns.service.js';
import { ContactsService } from '../contacts/contacts.service.js';
import { TemplatesService } from '../templates/templates.service.js';
import { EmailService } from '../email/email.service.js';

@Injectable()
export class CampaignMessagesService {
    constructor(
        private readonly campaignMessagesRepository: CampaignMessagesRepository,
        private readonly campaignsService: CampaignsService,
        private readonly contactsService: ContactsService,
        private readonly templatesService: TemplatesService,
        private readonly emailService: EmailService,
    ) {}

    // CREATE CAMPAIGN MESSAGE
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
            status: 'pending',
            workspaceId,
            createdBy: userId,
        };

        return this.campaignMessagesRepository.create(data);
    }

    // GET ALL MESSAGES FOR A CAMPAIGN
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

    // GET SINGLE CAMPAIGN MESSAGE
    async findOne(
        id: Types.ObjectId,
        workspaceId: Types.ObjectId,
        userId: Types.ObjectId,
    ): Promise<CampaignMessageDocument> {
        await this.campaignsService.findAll(workspaceId, userId);

        const message = await this.campaignMessagesRepository.findById(id, { workspaceId });

        if (!message) {
            throw new NotFoundException('Campaign message not found');
        }

        return message;
    }

    // GENERATE MESSAGES FOR ALL MATCHING CONTACTS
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

        if (campaign.status !== 'draft') {
            throw new BadRequestException('Messages can only be generated for draft campaigns.');
        }

        const contacts = await this.contactsService.findByWorkspaceAndTags(
            workspaceId,
            userId,
            campaign.targetTags,
        );

        const template = await this.templatesService.findOne(campaign.templateId, workspaceId);

        // Get IDs of contacts matching the latest target tags.
        const matchingContactIds = contacts.map(contact => contact._id);

        // Remove outdated pending messages.
        // Sent and failed messages are never deleted.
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
                status: 'pending',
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

    // SEND PENDING CAMPAIGN MESSAGES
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

        if (campaign.status === 'completed') {
            throw new BadRequestException('This campaign has already been completed.');
        }

        if (campaign.status === 'running') {
            throw new BadRequestException('This campaign is already running.');
        }

        const messages = await this.findAll(campaignId, workspaceId, userId);

        const pendingMessages = messages.filter(message => message.status === 'pending');

        if (pendingMessages.length === 0) {
            throw new BadRequestException('No pending messages available to send.');
        }

        // Mark campaign as running.
        await this.campaignsService.updateStatus(campaignId, workspaceId, userId, 'running');

        let sentCount = 0;
        let failedCount = 0;

        // Send emails one by one.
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
                        status: 'sent',
                        sentAt: new Date(),
                    },
                );

                sentCount++;
            } catch (error) {
                const errorMessage =
                    error instanceof Error ? error.message : 'Unable to send campaign email.';

                await this.campaignMessagesRepository.update(
                    message._id,
                    {
                        workspaceId,
                        campaignId,
                    },
                    {
                        status: 'failed',
                        errorMessage,
                    },
                );

                failedCount++;
            }
        }

        // Mark campaign as completed after all attempts.
        await this.campaignsService.updateStatus(campaignId, workspaceId, userId, 'completed');

        return {
            totalMessages: messages.length,
            attemptedCount: pendingMessages.length,
            sentCount,
            failedCount,
        };
    }
}
