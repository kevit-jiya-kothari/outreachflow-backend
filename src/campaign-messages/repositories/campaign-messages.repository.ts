import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { DeleteResult, Model, Types } from 'mongoose';

import { CampaignMessage } from '../schemas/campaign-message.schema.js';
import { BaseRepository } from '../../common/repositories/base.repository.js';

export interface CreateCampaignMessageData {
    campaignId: Types.ObjectId;
    contactId: Types.ObjectId;
    recipientName: string;
    recipientEmail: string;
    recipientPhone: string;
    content: string;
    status: 'pending' | 'sent' | 'failed';
    sentAt?: Date;
    errorMessage?: string;
    workspaceId: Types.ObjectId;
    createdBy: Types.ObjectId;
}

@Injectable()
export class CampaignMessagesRepository extends BaseRepository<CampaignMessage> {
    constructor(
        @InjectModel(CampaignMessage.name)
        campaignMessageModel: Model<CampaignMessage>,
    ) {
        super(campaignMessageModel);
    }

    // CHECK WHETHER MESSAGE ALREADY EXISTS
    async existsForCampaignAndContact(
        campaignId: Types.ObjectId,
        contactId: Types.ObjectId,
        workspaceId: Types.ObjectId,
    ): Promise<boolean> {
        return this.exists({
            campaignId,
            contactId,
            workspaceId,
        });
    }

    // DELETE OUTDATED PENDING MESSAGES
    async deleteOutdatedPendingMessages(
        campaignId: Types.ObjectId,
        workspaceId: Types.ObjectId,
        matchingContactIds: Types.ObjectId[],
    ): Promise<DeleteResult> {
        return this.deleteMany({
            campaignId,
            workspaceId,
            status: 'pending',
            contactId: {
                $nin: matchingContactIds,
            },
        });
    }
}
