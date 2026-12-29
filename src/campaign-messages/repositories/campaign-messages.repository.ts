import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { DeleteResult, Model, Types } from 'mongoose';
import { CampaignMessage } from '../schemas/campaign-message.schema.js';
import { BaseRepository } from '../../common/repositories/base.repository.js';
import { CampaignMessageStatus } from '../../common/enums/campaign-message-status.enum.js';

export interface CreateCampaignMessageData {
    campaignId: Types.ObjectId;
    contactId: Types.ObjectId;
    recipientName: string;
    recipientEmail: string;
    recipientPhone: string;
    content: string;
    status: CampaignMessageStatus;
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

    async deleteOutdatedPendingMessages(
        campaignId: Types.ObjectId,
        workspaceId: Types.ObjectId,
        matchingContactIds: Types.ObjectId[],
    ): Promise<DeleteResult> {
        return this.deleteMany({
            campaignId,
            workspaceId,
            status: CampaignMessageStatus.PENDING,
            contactId: {
                $nin: matchingContactIds,
            },
        });
    }
}
